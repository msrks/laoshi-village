// Offline. No live mail recipient, no outbound requests.
import assert from 'node:assert/strict'
import worker from './mail-worker.mjs'
import {topics} from './contact.mjs'
import fs from 'node:fs'
const site='https://www.laoshivillage.org'
const id='0123456789abcdef0123456789abcdef'
const privateInbox='private@example.org'
const read=(env,origin=site,method='GET')=>worker.fetch(new Request(origin+'/api/contact',{method}),env)
const data={LAOSHI_PUBLIC_FORM:id,LAOSHI_INBOX:privateInbox}
for(const origin of [site,'https://laoshivillage.org']){
  const ok=await read(data,origin)
  assert.equal(ok.headers.get('Cache-Control'),'no-store')
  assert.deepEqual(await ok.json(),{available:true,formId:id})
}
for(const broken of [undefined,privateInbox,id+'/',id+'?extra=1',id+'#',id+'\n','https://example.org/']){
  assert.deepEqual(await (await read({...data,LAOSHI_PUBLIC_FORM:broken})).json(),{available:false})
}
assert.deepEqual(await (await read(data,'https://preview.pages.dev')).json(),{available:false})
assert.equal((await read(data,site,'POST')).status,405)
for(const path of ['index.html','cn/contact/index.html','en/index.html','en/contact/index.html']){
  const html=fs.readFileSync(new URL('./dist/'+path,import.meta.url),'utf8')
  for(const [key,cn] of topics)assert(html.includes('value="'+key+'" data-label="'+cn+'"'))
  assert(!html.includes(privateInbox))
}
console.log('Verified contact topics, approved host and public form ID checks without sending email.')

// Only the standalone, approved guestbook can appear on the public website.
const readQA=(path='',options={})=>worker.fetch(new Request(site+'/api/visitor-qa'+path,options),data)
const question={body:'请问怎么预约？',topic:'visit',requestId:'f'.repeat(32),consent:'visitor-web-v1',website:''}
const options={method:'POST',headers:{'Content-Type':'application/json',Origin:site,'X-Website-Question':'1',Cookie:'mock-cookie','Authorization':'dummy'},body:JSON.stringify({...question,email:privateInbox,name:'private'})}
const row={topic:'visit',question:question.body,answer:'欢迎来访。',published:123456789}
let calls=0
const nativeFetch=globalThis.fetch
try{
  globalThis.fetch=async(url,init)=>{
    calls++
    assert.equal(init.redirect,'manual')
    assert.equal(new Headers(init.headers).has('Cookie'),false)
    assert.equal(new Headers(init.headers).has('Authorization'),false)
    assert.equal(new URL(url).origin,'https://laoshi-resident-trial.safarifang.chatgpt.site')
    assert.equal(new URL(url).pathname,'/visitor-qa')
    if(init.method==='POST'){
      assert.deepEqual(JSON.parse(init.body),question)
      assert.equal(init.headers.Origin,site)
      return Response.json({received:true,receipt:'F'.repeat(10),email:privateInbox})
    }
    assert.equal(new URL(url).search,'?page=2')
    return Response.json({items:[{...row,email:privateInbox,name:'private',id:'private'}],more:false})
  }
  assert.equal((await readQA('',{...options,headers:{...options.headers,Origin:'https://example.org'}})).status,403)
  assert.equal((await readQA('',{...options,body:JSON.stringify({...question,consent:false})})).status,400)
  assert.equal((await readQA('?page=-1')).status,400)
  assert.equal(calls,0)
  assert.deepEqual(await (await readQA('',options)).json(),{received:true,receipt:'F'.repeat(10)})
  assert.deepEqual(await (await readQA('?page=2')).json(),{items:[row],more:false})
  assert.equal(calls,2)
  globalThis.fetch=async()=>Response.redirect('https://example.org/')
  assert.equal((await readQA()).status,503)
}finally{globalThis.fetch=nativeFetch}
console.log('Verified guestbook consent, field isolation, origin and redirect handling offline.')
