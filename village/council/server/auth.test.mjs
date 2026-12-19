import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {randomBytes} from 'node:crypto'
import {createAuth,VERSION,SESSION_SECONDS} from './auth.mjs'

const ip='192.0.2.30', phone='13800000001', name='甲某某'
function suite(t,provider) {
  const db=new DatabaseSync(':memory:')
  t.after(()=>db.close())
  const secret=randomBytes(32)
  let ts=1798100000000, sent=[]
  const service=createAuth({
    db,secret, now:()=>ts,
    sendCode:async (phone,code)=>{
      sent.push({phone,code})
      return provider?.(phone,code)
    }
  })
  const staff=(role='verifier',phone='13800000002')=>service.provision({phone,name:'核验人员',role,memberKey:'STAFF-'+role})
  const enter=(args={})=>service.login({phone,code:sent.at(-1)?.code,terms:VERSION,privacy:true,ip,...args})
  const add=async(number=phone,real=name)=>{
    await service.requestCode(number,ip)
    return enter({phone:number,name:real})
  }
  const count=table=>db.prepare('SELECT COUNT(*) AS n FROM '+table).get().n
  const tick=seconds=>{ts+=seconds*1000}
  return {db,secret,service,sent,staff,enter,add,count,tick}
}
const fails=status=>error=>error.status===status && !error.message.includes(phone)
const keys = ['alias','id','reason','role','status','terms']

test('startup rejects missing, short or inconsistent secrets',t=>{
  const {db}=suite(t)
  for(const secret of [undefined, 'too-short',randomBytes(32)]) assert.throws(()=>createAuth({db,secret}),fails(503))
})

test('normalization, server-enforced contract, first registration, no identity fields and no OTP replay',async t=>{
  const {db,service:a,enter,sent,count,staff}=suite(t)
  assert.deepEqual(await a.requestCode('+86 138-0000-0001',ip),{ok:true,expiresIn:300,retryAfter:60})
  assert.equal(sent[0].phone,'+86'+phone)
  assert.match(sent[0].code,/^\d{6}$/)
  assert.throws(()=>enter({name,privacy:false}),fails(400))
  assert.throws(()=>enter({name,terms:VERSION+'x'}),fails(400))
  assert.throws(()=>enter({name:'13800000001'}),fails(400))
  assert.throws(()=>enter(),fails(422))
  const {token,user}=enter({name})
  assert.deepEqual(Object.keys(user).sort(),keys)
  assert.equal(user.status,'pending')
  assert.equal(user.role,'resident')
  assert.match(user.alias,/^村民-/)
  assert.equal(user.terms,VERSION)
  assert.deepEqual(a.session(token),user)
  assert.equal(count('auth_consent'),1)
  assert.equal(count('auth_codes'),0)
  assert.throws(()=>enter({name}),fails(401))
  const raw=db.prepare('SELECT * FROM accounts').get()
  assert(!JSON.stringify(raw).includes(phone))
  assert(!Buffer.from(raw.phone_box).toString().includes(phone))
  assert(!Buffer.from(raw.name_box).toString().includes(name))
  assert(!JSON.stringify(db.prepare('SELECT * FROM auth_sessions').get()).includes(token))
  const verifier=staff()
  assert.throws(()=>a.pending(user),fails(403))
  assert.throws(()=>a.pending({...user,role:'verifier',status:'verified'}),fails(403))
  assert.deepEqual(a.pending(verifier),[{...user,name,phone:'+86'+phone}])
  assert.throws(()=>a.setRole(user.id,'organizer'),fails(409))
  assert.throws(()=>a.verify(verifier,{id:verifier.id,approve:true,memberKey:'fake'}),fails(403))
  assert.throws(()=>a.verify(verifier,{id:user.id,approve:'false'}),fails(400))
  assert.throws(()=>a.verify(verifier,{id:user.id,approve:true,memberKey:'13800000001'}),fails(400))
  const verified=a.verify(verifier,{id:user.id,approve:true,memberKey:'LS-001'})
  assert.equal(verified.status,'verified')
  assert.equal(verified.alias,user.alias)
  assert.deepEqual(Object.keys(verified).sort(),keys)
  assert.deepEqual(a.session(token),verified)
  assert.deepEqual(a.pending(verifier),[])
  assert.throws(()=>a.verify(verifier,{id:user.id,approve:false,reason:'否'}),fails(409))
})

test('rejection is private and permits resubmission, verified names cannot be overwritten',async t=>{
  const {service:a,add,staff,enter,tick}=suite(t)
  const verifier=staff()
  const {user,token}=await add()
  const reject=reason=>a.verify(verifier,{id:user.id,approve:false,reason})
  assert.throws(()=>reject(''),fails(400))
  assert.throws(()=>reject(phone),fails(400))
  const rejected=reject('姓名与名册不一致，请核对。')
  assert.equal(rejected.status,'rejected')
  assert.equal(a.session(token).reason,'姓名与名册不一致，请核对。')
  tick(61)
  await a.requestCode(phone,ip)
  assert.deepEqual(enter().user,rejected)
  tick(61)
  const again=await add(phone,'乙某某')
  assert.equal(again.user.status,'pending')
  assert.equal(again.user.id,user.id)
  assert.equal(again.user.reason,'')
  assert.equal(a.pending(verifier)[0].name,'乙某某')
  assert.throws(()=>a.verify(verifier,{id:user.id,approve:true,memberKey:'staff-verifier'}),fails(409))
  a.verify(verifier,{id:user.id,approve:true,memberKey:'ls001'})
  tick(61)
  assert.equal((await add(phone,'丙某某')).user.status,'verified')
  assert.equal(a.pending(verifier).length,0)
  assert.throws(()=>a.provision({phone,name,role:'resident',memberKey:'other'}),fails(409))
  assert.throws(()=>a.provision({phone:'13800000003',name,role:'resident',memberKey:'ＬＳ００１'}),fails(409))
})

test('OTP is short-lived, limited to five guesses, protected by a per-phone cooldown',async t=>{
  const {service:a,enter,sent,count,tick}=suite(t)
  await a.requestCode(phone,ip)
  await assert.rejects(a.requestCode('+86'+phone,'192.0.2.2'),fails(429))
  const wrong=sent.at(-1).code==='000000'?'999999':'000000'
  for(let i=0;i<5;i++) assert.throws(()=>enter({code:wrong,name}),fails(401))
  assert.equal(count('auth_codes'),0)
  assert.throws(()=>enter({name}),fails(401))
  tick(61)
  await a.requestCode(phone,ip)
  tick(300)
  assert.throws(()=>enter({name}),fails(401))
  for(let i=0;i<3;i++){await a.requestCode(phone,ip);tick(61)}
  await assert.rejects(a.requestCode(phone,ip),fails(429))
  assert.equal(sent.length,5)
  tick(86401)
  a.sweep()
  assert.equal(count('auth_rates'),0)
})

test('shared IP throttled and malformed numbers never trigger SMS',async t=>{
  const {service:a,sent}=suite(t)
  for(const v of [null,'','+123',13800000001,'12345678901']) await assert.rejects(a.requestCode(v,ip),fails(400))
  for(let i=0;i<15;i++) await a.requestCode('138000010'+String(i).padStart(2,'0'),ip)
  await assert.rejects(a.requestCode(phone,ip),fails(429))
  assert.equal(sent.length,15)
})

test('a failed provider cannot activate a code or expose a vendor error',async t=>{
  const {db,secret,service:a,enter,count,tick}=suite(t,()=>{throw new Error('Private provider data '+phone)})
  await assert.rejects(a.requestCode(phone,ip),fails(503))
  assert.equal(count('auth_codes'),0)
  assert.throws(()=>enter({name}),fails(401))
  tick(61)
  await assert.rejects(createAuth({db,secret}).requestCode(phone,ip),fails(503))
  await assert.rejects(createAuth({db,secret,now:()=>1798100061000,sendCode:async()=>false}).requestCode(phone,ip),fails(503))
  assert.equal(count('auth_codes'),0)
})

test('late delivery cannot replace a newer challenge, pending deliveries never authenticate',async t=>{
  let unblock
  const {service:a,enter,tick}=suite(t,()=>!unblock?new Promise(ok=>{unblock=ok}):true)
  const request=a.requestCode(phone,ip)
  assert.throws(()=>enter({name}),fails(401))
  tick(61)
  await a.requestCode(phone,ip)
  unblock(true)
  await assert.rejects(request,fails(409))
  assert.equal(enter({name}).user.status,'pending')
})

test('staff cannot be appointed by registration; stale permissions, rotated and expired tokens are refused',async t=>{
  const {service:a,staff,add,enter,tick,db}=suite(t)
  const m=staff('verifier',phone)
  await a.requestCode(phone,ip)
  const one=enter()
  assert.equal(one.user.role,'verifier')
  tick(60)
  const two=await add()
  assert.equal(a.session(one.token),null)
  assert.equal(a.session(two.token).id,m.id)
  a.setRole(m.id,'resident')
  assert.throws(()=>a.pending(two.user),fails(403))
  assert.equal(a.session(two.token),null)
  tick(60)
  const three=await add()
  assert.equal(three.user.role,'resident')
  db.prepare('UPDATE accounts SET terms=? WHERE id=?').run('expired',m.id)
  assert.equal(a.session(three.token),null)
  tick(60)
  const four=await add()
  a.logout(four.token)
  assert.equal(a.session(four.token),null)
  assert.equal(a.session(''),null)
  tick(60)
  await a.requestCode(phone,ip)
  const five=enter({role:'organizer',status:'verified'})
  assert.equal(a.session(five.token).role,'resident')
  tick(SESSION_SECONDS)
  assert.equal(a.session(five.token),null)
})

test('swapping encrypted fields between accounts fails closed',async t=>{
  const {db,service:a,staff,add}=suite(t)
  const m=staff()
  const {user}=await add()
  db.prepare('UPDATE accounts SET name_box=(SELECT name_box FROM accounts WHERE id=?) WHERE id=?').run(m.id,user.id)
  assert.throws(()=>a.pending(m),fails(503))
})

test('name resolver only returns verified names and never leaks to the session or exposes a phone',async t=>{
  const {service:a,staff,add,db}=suite(t)
  const verifier=staff()
  const {user,token}=await add()
  assert.throws(()=>a.realNameFor(user.id),fails(403))
  assert.throws(()=>a.realNameFor(999),fails(403))
  assert.throws(()=>a.realNameFor('1'),fails(400))
  a.verify(verifier,{id:user.id,approve:true,memberKey:'LS-012'})
  assert.equal(a.realNameFor(user.id),name)
  assert.deepEqual(Object.keys(a.session(token)).sort(),keys)
  const other=await add('13800000003','某某乙')
  a.verify(verifier,{id:other.user.id,approve:false,reason:'待线下补充核对。'})
  assert.throws(()=>a.realNameFor(other.user.id),fails(403))
  db.prepare('UPDATE accounts SET name_box=(SELECT name_box FROM accounts WHERE id=?) WHERE id=?').run(verifier.id,user.id)
  assert.throws(()=>a.realNameFor(user.id),fails(503))
})
