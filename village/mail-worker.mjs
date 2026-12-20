// Only /api/contact is routed here by Cloudflare Pages. The receiver is a
// production secret. No client-supplied recipient, subject line or redirect.
const hosts=new Set(['https://laoshivillage.org','https://www.laoshivillage.org'])
const labels=new Map([
  ['general','一般留言与建议'], ['garden-help','社区花园协作'], ['study','自然教育与研学'],
  ['books','书单与物资'], ['cooperate','机构与项目合作'], ['volunteer','志愿参与'], ['visit','参访预约']
])
const answer=(body,status=200,extra={})=>Response.json(body,{status,headers:{
  'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',...extra
}})
const reject=status=>answer({sent:false},status)
const limited=()=>answer({sent:false},429,{'Retry-After':'60'})
const validEmail=value=>typeof value==='string' && value.length<=254 &&
  /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i.test(value) &&
  value.indexOf('@')<=64 && !/[\r\n]/.test(value)
function parse(input){
  if(!input || input.consent!==true || input.website!=='' || !labels.has(input.topic))return
  if(typeof input.message!=='string'||typeof input.name!=='string'||!validEmail(input.email))return
  if(input.name.length>80 || input.message.length>2000 || !input.message.trim())return
  if(/[\u0000-\u001f\u007f]/.test(input.name)||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(input.message))return
  const topic=labels.get(input.topic)
  return {
    _subject:'【老市村网站留言】'+topic,
    _template:'table',_captcha:'false',
    '主题':topic,'称呼':input.name.trim()||'未填写',email:input.email,
    '留言':input.message.trim()
  }
}
async function readBody(request){
  const max=16384
  if(!request.body || Number(request.headers.get('content-length'))>max)return
  const reader=request.body.getReader(), bytes=new Uint8Array(max)
  let length=0
  for(;;) {
    const {value,done}=await reader.read()
    if(done)break
    if(length+value.byteLength>max){await reader.cancel();return}
    bytes.set(value,length)
    length+=value.byteLength
  }
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(0,length)))
}
// Short-lived, best-effort limits per edge location. Neither message text
// nor an IP address is placed in the cache. Also suppress simultaneous clicks.
const pending=new Set()
async function guardKey(request,seed){
  const address=request.headers.get('cf-connecting-ip')||'unavailable'
  const bytes=new TextEncoder().encode(seed+'|'+address)
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
  const id=[...hash].map(n=>n.toString(16).padStart(2,'0')).join('')
  return 'https://www.laoshivillage.org/__mail-limits/'+id
}
async function forward(data,receiver){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12500)
  try{
    const result=await fetch('https://formsubmit.co/ajax/'+receiver,{
      // Pages supports manual mode. Reject redirects below without forwarding any fields.
      method:'POST',redirect:'manual',signal:controller.signal,
      headers:{'Content-Type':'application/json','Accept':'application/json',
        'Referer':'https://www.laoshivillage.org/cn/contact/','Origin':'https://www.laoshivillage.org'},
      body:JSON.stringify(data)
    })
    if(result.status===429)return limited()
    // FormSubmit may return JSON with a text/html content type. Require a
    // positive JSON result and never forward its response body to a visitor.
    if(!result.ok)return reject(502)
    const report=await result.json()
    if(![true,'true'].includes(report.success)||/activat|confirm your (email|form)|captcha/i.test(report.message||''))return reject(502)
    return answer({sent:true})
  }catch{return reject(502)}
  finally{clearTimeout(timer)}
}
async function handle(request,env){
  const url=new URL(request.url)
  if(url.pathname!=='/api/contact')return env.ASSETS.fetch(request)
  const receiver=env.LAOSHI_INBOX
  const available=hosts.has(url.origin) && typeof receiver==='string' &&
    (/^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(receiver)||/^[a-f0-9]{32}$/i.test(receiver))
  if(request.method==='GET')return answer({available})
  if(request.method!=='POST')return answer({sent:false},405,{Allow:'GET, POST'})
  if(!available)return reject(503)
  if(request.headers.get('Origin')!==url.origin)return reject(403)
  if(request.headers.get('Content-Type')?.split(';')[0].trim()!=='application/json')return reject(415)
  let data
  try{data=parse(await readBody(request))}catch{return reject(400)}
  if(!data)return reject(400)
  const key=await guardKey(request,receiver)
  if(pending.has(key))return limited()
  pending.add(key)
  try{
    const cache=caches.default
    if(await cache.match(key))return limited()
    await cache.put(key,new Response('1',{headers:{'Cache-Control':'public, max-age=60'}}))
    return await forward(data,receiver)
  }finally{pending.delete(key)}
}
export default {
  async fetch(request,env){
    try{return await handle(request,env)}
    catch{return reject(503)}
  }
}
