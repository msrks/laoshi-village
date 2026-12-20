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
