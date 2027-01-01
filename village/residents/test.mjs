import assert from 'node:assert/strict'
import fs from 'node:fs'
import {serveResidents} from './web.mjs'
const host='https://laoshivillage.org', preview='https://village-review.laoshivillage.pages.dev'
const views={}
for(const asset of ['index.html','gate.css','gate.js','hall/index.html','hall/style.css','hall/app.js']){
 const text=fs.readFileSync(new URL(asset,import.meta.url),'utf8')
 assert(!/chatgpt\.site|谭[熙喜]云|谭村长|邀请码|\/desk\/|localStorage|sessionStorage|window\.open/.test(text))
 views['/yishi/'+asset.replace('index.html','')]=['text/plain',text]
}
const run=async(path,body,extra={},domain=host)=>{
 const u=new URL('/yishi/'+path,domain)
 const r=await serveResidents(new Request(u,{method:body?'POST':'GET',headers:{'Content-Type':'application/json',Origin:domain,'X-Village-Request':'1',...extra},body:body&&JSON.stringify(body)}),u,views)
 assert.match(r.headers.get('Cache-Control'),/no-store/)
 assert.match(r.headers.get('Content-Security-Policy'),/frame-ancestors 'none'/)
 return r
}
const initial=globalThis.fetch
let calls=0
const sample={intent:'mobile',consent:true,crossConsent:true,name:'模拟居民',phone:'13800000001',terms:'test'}
const ticket='__Host-laoshi-check='+'f'.repeat(64),seat='__Host-laoshi-seat='+'e'.repeat(64)
try{
 globalThis.fetch=async(url,opts)=>{
  calls++
  const u=new URL(url)
  assert.equal(u.origin,'https://laoshi-resident-trial.safarifang.chatgpt.site')
  assert.equal(opts.redirect,'manual')
  assert.equal(opts.headers.get('Origin'),host)
  assert(!opts.headers.has('Authorization'))
  assert(!opts.headers.has('Referer'))
  if(u.pathname==='/api/status'){
   assert.equal(opts.body,'{}')
   assert(!opts.headers.has('Cookie'))
   return Response.json({stage:'idle',privacy:{},terms:'test'})
  }
  if(u.pathname==='/api/send'){
   assert.deepEqual(JSON.parse(opts.body),sample)
   assert(!opts.headers.has('Cookie'))
   return Response.json({ok:true},{headers:{'Set-Cookie':ticket+'; Path=/; Secure; HttpOnly; SameSite=Strict'}})
  }
  if(u.pathname==='/api/verify'){
   assert.equal(opts.headers.get('Cookie'),ticket)
   return Response.json({ok:true,stage:'pending'},{headers:{'Set-Cookie':seat+'; Path=/; Secure; HttpOnly; SameSite=Strict'}})
  }
  throw Error('Unexpected operation')
 }
 assert((await (await run('')).text()).includes('/yishi/gate.js'))
 assert.equal((await run('',null,{},'https://www.laoshivillage.org')).headers.get('Location'),host+'/yishi/')
 assert.equal((await run('hall/')).headers.get('Location'),'/yishi/')
 assert.equal((await run('api/hall')).status,401)
 assert.equal((await run('api/status?jump=1')).status,403)
 assert.equal((await run('api/status',null,{'Sec-Fetch-Site':'cross-site'})).status,403)
 for(const p of ['api/desk','desk/status','api/verify','api/post','api/UNKNOWN','api/archive'])assert.notEqual((await run(p,{})).status,200)
 for(const h of [{Origin:'https://other.invalid'},{'X-Village-Request':''},{'Content-Type':'text/plain'}])assert.equal((await run('api/send',sample,h)).status,403)
 assert.equal((await run('api/send',sample,{},preview)).status,403)
 assert.equal((await run('api/send',{...sample,crossConsent:false})).status,403)
 assert.equal((await run('api/send',{...sample,note:'x'.repeat(13000)})).status,413)
 assert.equal(calls,0)
 const restricted={Cookie:'unrelated=foo; __Host-laoshi-desk='+'c'.repeat(64),Authorization:'not-a-token',Referer:host}
 const check=await run('api/status',null,{...restricted,Cookie:seat},preview)
 assert.equal((await check.json()).preview,true)
 const sent=await run('api/send',{...sample,extra:'omitted'},restricted)
 assert.equal(sent.status,200)
 assert.match(sent.headers.get('Set-Cookie'),/Secure; HttpOnly; SameSite=Strict; Max-Age=300/)
 const verified=await run('api/verify',{...sample,code:'123456'},{...restricted,Cookie:restricted.Cookie+'; '+ticket})
 assert.equal(verified.status,200)
 assert.equal(verified.headers.getSetCookie().length,2)
 assert(verified.headers.getSetCookie()[0].startsWith(seat))
 assert(!JSON.stringify(await verified.json()).includes(seat))
 assert.equal(calls,3)
 for(const r of [Response.redirect('https://other.invalid/'),new Response('unexpected html',{status:403}),Response.json({ok:true})]){
  globalThis.fetch=async()=>r
  assert.equal((await run('api/send',sample)).status,503)
 }
}finally{globalThis.fetch=initial}
console.log('Verified website resident views, same-origin writes, isolated cookies, preview read-only mode and error handling offline.')
