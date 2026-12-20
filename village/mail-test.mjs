// Offline tests only. Every outbound request goes to an in-process mock.
import assert from 'node:assert/strict'
import worker from './mail-worker.mjs'
import {topics} from './contact.mjs'
const env={LAOSHI_INBOX:'destination@example.org'}
const site='https://www.laoshivillage.org'
const inbox=site+'/api/contact'
const valid={topic:'study',email:'abc+tag@example.org',name:'',website:'',consent:true,message:'请问可以预约研学吗？'}
const cache=new Map(), calls=[]
let upstream={success:'true',message:'Thanks for your submission!'}
globalThis.caches={default:{match:k=>cache.get(k),put:(k,v)=>cache.set(k,v)}}
globalThis.fetch=async (url,opts)=>{
  calls.push([url,opts])
  if(upstream==='moved')return Response.redirect('https://example.org/elsewhere',307)
  if(upstream==='offline')throw Error('Simulated disconnection')
  if(upstream==='html')return new Response('<html>Unavailable</html>')
  if(upstream==='limited')return new Response('busy',{status:429})
  return new Response(JSON.stringify(upstream),{headers:{'Content-Type':'text/html; charset=UTF-8'}})
}
const post=(changed={},options={},config=env)=>worker.fetch(new Request(inbox,{
  method:'POST',headers:{Origin:site,'content-type':'application/json','cf-connecting-ip':'192.0.2.11'},
  body:JSON.stringify({...valid,...changed}),...options
}),config)
const ready=await worker.fetch(new Request(inbox),env)
assert.deepEqual(await ready.json(),{available:true})
assert.equal(ready.headers.get('Cache-Control'),'no-store')
assert.deepEqual(await (await worker.fetch(new Request(inbox),{})).json(),{available:false})
assert.deepEqual(await (await worker.fetch(new Request(inbox.replace('www.laoshivillage.org','preview.pages.dev')),env)).json(),{available:false})
assert.equal((await post({}, {}, {})).status,503)
assert.equal((await post({}, {headers:{Origin:'https://example.org','content-type':'application/json'}})).status,403)
assert.equal((await post({}, {headers:{Origin:site,'content-type':'text/plain'}})).status,415)
assert.equal((await post({}, {body:'{' })).status,400)
for(const change of [{message:' \n '},{message:'x'.repeat(2001)},{message:'x'.repeat(20000)},{name:'x'.repeat(81)},{name:'forged\nheader'},{email:'a@example.org\r\nBcc:other@example.org'},{email:'a@example.org,b@example.net'},{email:'@invalid'},{consent:'yes'},{consent:false},{website:'bot'},{topic:'nonsense'}]){
  assert.equal((await post(change)).status,400)
}
assert.equal(calls.length,0)
for(const [topic,cn] of topics){
  cache.clear()
  const res=await post({topic,_cc:'other@example.org',_subject:'forged',to:'other@example.org'})
  assert.deepEqual(await res.json(),{sent:true})
  const [url,args]=calls.at(-1), data=JSON.parse(args.body)
  assert.equal(url,'https://formsubmit.co/ajax/'+env.LAOSHI_INBOX)
  assert.equal(args.redirect,'manual')
  assert.equal(data.email,valid.email)
  assert.equal(data['留言'],valid.message)
  assert.equal(data._subject,'【老市村网站留言】'+cn)
  assert(!args.body.includes('other@example.org'))
  const [k,v]=[...cache][0]
  assert(!k.includes('192.0.2.11'))
  assert.equal(v.headers.get('cache-control'),'public, max-age=60')
  assert.equal((await post()).status,429)
}
for(const val of [{success:'false'},{success:true,message:'Please activate your form'},'html','offline','limited','moved']){
  cache.clear()
  upstream=val
  const res=await post()
  assert.equal(res.status,val==='limited'?429:502)
  assert.deepEqual(await res.json(),{sent:false})
}
upstream={success:true}
cache.clear()
assert.deepEqual((await Promise.all([post(),post()])).map(x=>x.status).sort(),[200,429])
console.log('Verified contact routing, validation, recipient, consent, duplicate suppression, retry and upstream errors without sending email.')
