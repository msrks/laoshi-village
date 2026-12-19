import {test} from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {rehearsal} from './app.mjs'
import {VERSION} from './auth.mjs'

async function start(t){
  let clock=Date.now()
  const codes=new Map(),server=rehearsal({displayCode:(p,c)=>codes.set(p.slice(-1),c),now:()=>clock})
  await once(server,'listening')
  t.after(()=>server.close())
  const url='http://127.0.0.1:'+server.address().port
  function client(){
    let id='',cookie=''
    async function call(path,data,status=200,extra={}){
      const hdr={'X-Village-Request':'1','Content-Type':'application/json',Cookie:cookie,Origin:url,'X-Village-Account':String(id),...extra}
      const response=await fetch(url+'/api/'+path,{headers:hdr,...(data===undefined?{}:{method:'POST',body:JSON.stringify(data)})})
      const value=await response.json()
      assert.equal(response.status,status,path+' '+(value.error||''))
      assert.equal(response.headers.get('cache-control'),'no-store')
      const session=response.headers.get('set-cookie')
      if(session){
        assert.match(session,/HttpOnly; SameSite=Strict/)
        assert(!value.token)
        cookie=session.split(';')[0]
      }
      if(path==='state'&&value.user)id=value.user.id
      return value
    }
    const state=()=>call('state')
    async function login(n){
      const phone='1380000000'+n
      const result=await call('code',{phone})
      assert(result.ok&&!('code' in result))
      await call('login',{phone,name:'测试'+'甲乙丙丁戊己庚辛壬'[n-1],code:codes.get(String(n)),terms:VERSION,privacy:true})
      return (await state()).user
    }
    return {state,login,call,act:(action,input,status=200)=>call('act',{action,input},status)}
  }
  return {url,client,advance:n=>{clock+=n}}
}

test('HTTP · 本机演练拒绝跨站请求、真实号码、角色伪造及跨标签换号',async t=>{
  const {url,client}=await start(t)
  const page=await fetch(url+'/')
  assert.match(page.headers.get('content-security-policy'),/frame-ancestors 'none'/)
  assert.match(await page.text(),/本机演练/)
  for(const path of ['/app.mjs','/server/auth.mjs','/test.db','/api/realNameFor?id=1'])assert.notEqual((await fetch(url+path)).status,200)
  const anon=client()
  assert.equal((await anon.state()).user,null)
  await anon.call('code',{phone:'13800000000'},400)
  await anon.call('code',{phone:'13800000001'},403,{Origin:'https://example.org'})
  await anon.call('code',{},403,{'X-Village-Request':'0'})
  await anon.call('code',{x:'x'.repeat(25000)},413)
  await anon.call('act',{action:'post',role:'organizer'},401)
  await anon.login(5)
  await anon.call('act',{action:'post',input:{}},401,{'X-Village-Account':'2'})
  await anon.call('verify',{id:1,approve:true,role:'verifier'},403)
  await anon.call('logout',{})
  assert.equal((await anon.state()).user,null)
})

test('HTTP · 手机登录、核验、开题、实名初审、举报、限言、异人复核及会话到期',async t=>{
  const {client,advance}=await start(t)
  const [applicant,admin,mod,review,group,neighbor]=Array.from({length:6},client)
  const newUser=await applicant.login(6)
  assert.equal(newUser.status,'pending')
  assert.equal((await applicant.state()).forum,null)
  await admin.login(1)
  assert.equal((await admin.state()).pending[0].name,'测试己')
  await admin.call('verify',{id:newUser.id,approve:true,memberKey:'TEST-6'})
  assert.equal((await applicant.state()).user.name,'测试己')
  await group.login(4)
  const topicId='priority'
  await group.act('setTopic',{id:topicId,open:true})
  const post={topicId,private:false,body:'同等条件下，能否公开抽签？'}
  await applicant.act('post',post,400)
  const {id}=await applicant.act('post',{...post,publicConsent:true})
  await neighbor.login(5)
  assert.equal((await neighbor.state()).forum.posts.length,0)
  await mod.login(2)
  await mod.act('moderate',{id,decision:'publish'})
  const [item]=(await neighbor.state()).forum.posts
  assert.equal(item.name,'测试己')
  assert(!item.phone&&!item.alias)
  await neighbor.act('report',{id,reason:'测试报告，请核对原句'})
  await mod.act('moderate',{id,decision:'mute1',rule:'第2条',reason:'模拟错误处置，供复核演练'})
  assert.equal((await neighbor.state()).forum.posts.length,0)
  await applicant.act('appeal',{id,reason:'原文仅提出抽签程序问题，请恢复。'})
  await review.login(3)
  await review.act('review',{id,decision:'restore',reason:'问题针对程序，未攻击个人。'})
  assert.equal((await neighbor.state()).forum.posts[0].name,'测试己')
  advance(12*60*60*1000+1)
  assert.equal((await neighbor.state()).forum,null)
})

test('HTTP · 私下反映经人工改写转交，发言人与小组之间仅以转办号对应',async t=>{
  const {client}=await start(t)
  const [author,admin,group,mod,reader]=Array.from({length:5},client)
  await author.login(5)
  await admin.login(1)
  await group.login(4)
  await mod.login(2)
  await reader.login(3)
  const body='我家门前有一棵示例树，核对时可能遗漏了申请材料。'
  const {id}=await author.act('post',{topicId:'other',private:true,privateConsent:true,body})
  assert.equal((await admin.state()).forum.privateQueue[0].name,'测试戊')
  assert.equal((await group.state()).forum.inbox.length,0)
  for(const redacted of [body,'测试戊请核对材料'])await admin.act('forward',{id,redacted,confirmed:true},400)
  const redacted='请公布漏登材料的补正流程。'
  await admin.act('forward',{id,redacted,confirmed:true})
  const [notice]=(await group.state()).forum.inbox
  assert.equal(notice.body,redacted)
  assert.match(notice.id,/^C-/)
  for(const actor of [group,mod,reader]){
    const s=JSON.stringify(await actor.state())
    assert(!s.includes('示例树')&&!s.includes('测试戊')&&!s.includes('13800000005'))
  }
  await group.act('reply',{id:notice.id,body:'已安排核对。'})
  assert.equal((await author.state()).forum.mine[0].reply,'已安排核对。')
  assert.equal((await admin.state()).forum.privateQueue.length,0)
})
