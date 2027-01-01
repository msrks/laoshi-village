// First-party resident UI. No general proxy, office, guestbook or private data in the build.
const villageSite='https://laoshivillage.org'
const residentService='https://laoshi-resident-trial.safarifang.chatgpt.site/api/'
const actions=new Set(['send','verify','logout','correct','withdraw','post','appeal','archive','archive-choice','archive-remove'])
const residentPolicy={
 'Cache-Control':'private, no-store, no-transform, max-age=0',
 'X-Frame-Options':'DENY','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin',
 'X-Robots-Tag':'noindex, nofollow, noarchive',
 'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'; object-src 'none'",
 'Permissions-Policy':'microphone=(), camera=(), geolocation=()',
 'Cross-Origin-Resource-Policy':'same-origin'
}
const webResult=(data,code=200,extra={})=>Response.json(data,{status:code,headers:{...residentPolicy,...extra}})
const offline=()=>webResult({error:'暂时无法确认结果，请稍后查进度，先别重复提交。'},503)
const gateRedirect=location=>new Response(null,{status:302,headers:{...residentPolicy,Location:location}})
function residentSession(req,kind) {
 const matches=(req.headers.get('Cookie')||'').split(/;\s*/).filter(s=>s.startsWith('__Host-laoshi-'+kind+'='))
 if(matches.length!==1||!/^[a-f0-9]{64}$/.test(matches[0].split('=').slice(1).join('=')))return ''
 return matches[0]
}
function issueCookie(kind,value,ttl){
 return '__Host-laoshi-'+kind+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+ttl
}
function sessionValue(headers,kind){
 const list=headers.getSetCookie?.()||headers.getAll?.('Set-Cookie')||[headers.get('Set-Cookie')||'']
 const expected='__Host-laoshi-'+kind+'='
 const pair=list.filter(row=>row.startsWith(expected)).map(row=>row.slice(expected.length).split(';')[0])
 if(pair.length!==1||!/^[a-f0-9]{64}$/.test(pair[0]))throw Error('Session unavailable')
 return pair[0]
}
// Only fixed JSON operations on the existing, owner-controlled resident service.
// No user-selected URL, unrelated cookies, network identifiers or arbitrary headers from the browser.
async function callResidentService(op,req,preview,body){
 const status=op==='status'
 const headers=new Headers({'Accept':'application/json','X-Village-Request':'1','X-Village-Client':'laoshi-web-v1',Origin:villageSite})
 if(!preview){
  const auth=[residentSession(req,'seat')]
  if(op==='verify')auth.push(residentSession(req,'check'))
  if(auth.some(Boolean))headers.set('Cookie',auth.filter(Boolean).join('; '))
  const ref=req.headers.get('X-Resident-Ref')
  if(ref&&/^\d{8}$/.test(ref))headers.set('X-Resident-Ref',ref)
 }
 const opts={headers,method:op==='hall'?'GET':'POST',redirect:'manual',signal:AbortSignal.timeout(status?10500:24500)}
 if(opts.method==='POST'){
  headers.set('Content-Type','application/json')
  opts.body=status?'{}':body
 }
 const response=await fetch(residentService+op,opts)
 if(!/^application\/json\b/i.test(response.headers.get('Content-Type')||''))return offline()
 const data=await response.json()
 if(!response.ok){
  if(![400,401,403,404,409,413,422,429,502,503].includes(response.status)||typeof data?.error!=='string')return offline()
  return webResult({error:data.error.slice(0,300)},response.status)
 }
 if(!data||typeof data!=='object'||Array.isArray(data))return offline()
 if(status){
  if(!['idle','pending','active','closed','rejected','suspended'].includes(data.stage))return offline()
  if(preview){
   if(data.stage!=='idle'&&data.stage!=='closed')return offline()
   return webResult({stage:data.stage,privacy:data.privacy,mode:data.mode,terms:data.terms,preview:true})
  }
 }
 if(op==='hall'&&(!Array.isArray(data.topics)||!Array.isArray(data.mine)))return offline()
 const output=webResult(data)
 if(op==='send'||op==='verify'){
  if(data.ok!==true)return offline()
  const kind=op==='send'?'check':'seat'
  output.headers.append('Set-Cookie',issueCookie(kind,sessionValue(response.headers,kind),kind==='check'?300:86400))
 }
 if(op==='verify'||op==='logout'||op==='withdraw')output.headers.append('Set-Cookie',issueCookie('check','',0))
 if(op==='logout'||op==='withdraw')output.headers.append('Set-Cookie',issueCookie('seat','',0))
 return output
}
export async function serveResidents(req,url,views){
 const path=url.pathname,method=req.method,read=method==='GET'||method==='HEAD'
 const preview=/^https:\/\/(?:[a-z0-9-]+\.)?laoshivillage\.pages\.dev$/.test(url.origin)
 const allowedView=Object.prototype.hasOwnProperty.call(views,path)
 const forbidden=()=>webResult({error:'请从老市村官网进入议事厅。'},403)
 if(read&&url.origin==='https://www.laoshivillage.org'&&(allowedView||path==='/yishi'))return gateRedirect(villageSite+(path==='/yishi'?'/yishi/':path))
 if(!preview&&url.origin!==villageSite)return forbidden()
 if(read&&path==='/yishi')return gateRedirect('/yishi/')
 try{
  if(allowedView){
   if(!read)return forbidden()
   if(path.startsWith('/yishi/hall/')){
    if(preview||!residentSession(req,'seat'))return gateRedirect('/yishi/')
    const check=await callResidentService('status',req,false)
    if(!check.ok||(await check.json()).stage!=='active')return gateRedirect('/yishi/')
   }
   const [type,text]=views[path]
   return new Response(method==='HEAD'?null:text,{headers:{...residentPolicy,'Content-Type':type+'; charset=utf-8'}})
  }
  if(!path.startsWith('/yishi/api/')||url.search)return forbidden()
  const op=path.slice('/yishi/api/'.length)
  if(req.headers.get('X-Village-Request')!=='1')return forbidden()
  const context=req.headers.get('Sec-Fetch-Site')
  if(context&&context!=='same-origin')return forbidden()
  if(preview&&op!=='status')return forbidden()
  if(method==='GET'&&(op==='status'||op==='hall')){
   if(op==='hall'&&!residentSession(req,'seat'))return webResult({error:'请先核实身份。'},401)
   return await callResidentService(op,req,preview)
  }
  if(!actions.has(op)||method!=='POST'||req.headers.get('Origin')!==villageSite||
    req.headers.get('Content-Type')?.split(';')[0]!=='application/json')return forbidden()
  if(!['send','verify'].includes(op)&&!residentSession(req,'seat'))return webResult({error:'请先核实身份。'},401)
  if(op==='verify'&&!residentSession(req,'check'))return webResult({error:'请在收到验证码的原页面继续，或重新获取。'},409)
  const limit=12288
  if(Number(req.headers.get('Content-Length')||0)>=limit)return webResult({error:'内容过长。'},413)
  const reader=req.body?.getReader()
  if(!reader)return forbidden()
  const decoder=new TextDecoder()
  let size=0,raw=''
  while(true){
   const {value,done}=await reader.read()
   if(done)break
   size+=value.byteLength
   if(size>=limit){await reader.cancel();return webResult({error:'内容过长。'},413)}
   raw+=decoder.decode(value,{stream:true})
  }
  let input
  try{input=JSON.parse(raw+decoder.decode())}catch{return webResult({error:'请检查填写内容。'},400)}
  if(!input||typeof input!=='object'||Array.isArray(input))return forbidden()
  if(['send','verify'].includes(op)){
   if(input.intent!=='mobile'||input.consent!==true||input.crossConsent!==true)return forbidden()
   const {intent,consent,crossConsent,name,phone,terms,code}=input
   input={intent,consent,crossConsent,name,phone,terms,...(op==='verify'?{code}:{})}
  }
  return await callResidentService(op,req,false,JSON.stringify(input))
 }catch{return offline()}
}
