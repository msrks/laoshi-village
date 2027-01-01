import {serveResidents} from './residents/web.mjs'
const residentViews={} // bundled by package.py
// Expose only the public form identifier, never the encrypted inbox or activation URL.
// Private messages go directly from the visitor's browser to the approved provider.
const sites=new Set(['https://www.laoshivillage.org','https://laoshivillage.org'])
const answer=(value,status=200)=>Response.json(value,{status,headers:{
  'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'
}})
// The only upstream path is the anonymous website guestbook. Never forward cookies,
 // the form ID, contact details, resident headers or an arbitrary target URL.
const guestEndpoint='https://laoshi-resident-trial.safarifang.chatgpt.site/visitor-qa'
async function guests(request,url){
 const write=request.method==='POST'
 if(!write&&request.method!=='GET')return answer({error:'method'},405)
 if(write&&(!sites.has(url.origin)||request.headers.get('Origin')!==url.origin||
  request.headers.get('X-Website-Question')!=='1'||!request.headers.get('Content-Type')?.startsWith('application/json')))return answer({error:'origin'},403)
 const page=url.searchParams.get('page')||'0'
 if(!/^\d{1,5}$/.test(page))return answer({error:'page'},400)
 const opts={method:request.method,headers:{'Accept':'application/json'},redirect:'manual',signal:AbortSignal.timeout(11500)}
 if(write){
  if(Number(request.headers.get('Content-Length')||0)>12000)return answer({error:'size'},413)
  const input=await request.json().catch(()=>null)
  if(!input||input.consent!=='visitor-web-v1'||input.website!==''||
    ![input.topic,input.body,input.requestId].every(v=>typeof v==='string')||input.body.length>2000||
    !/^[a-f0-9]{32}$/.test(input.requestId)||input.topic.length>36)return answer({error:'input'},400)
  const {topic,body,requestId,consent,website}=input
  opts.body=JSON.stringify({topic,body,requestId,consent,website})
  opts.headers={'Content-Type':'application/json','X-Village-Request':'1',Origin:url.origin}
 }
 try{
  const upstream=await fetch(guestEndpoint+(write?'':'?page='+page),opts)
  if(!upstream.ok)return answer({error:'guest'},[400,409,422,429].includes(upstream.status)?upstream.status:503)
  const res=await upstream.json()
  if(write){
   if(!res.received||!/^[A-F0-9]{10}$/.test(res.receipt))return answer({error:'receipt'},503)
   return answer({received:true,receipt:res.receipt})
  }
  const items=res.items.map(({topic,question,answer,published})=>({topic,question,answer,published}))
  return answer({items,more:res.more===true})
 }catch{return answer({error:'offline'},503)}
}
export default {
  async fetch(request,env){
    const url=new URL(request.url)
    if(url.pathname==='/yishi'||url.pathname.startsWith('/yishi/'))return serveResidents(request,url,residentViews)
    if(url.pathname==='/api/visitor-qa')return guests(request,url)
    if(url.pathname!=='/api/contact')return env.ASSETS.fetch(request)
    if(request.method!=='GET')return answer({sent:false},405)
    const formId=env.LAOSHI_PUBLIC_FORM
    if(!sites.has(url.origin)||typeof formId!=='string'||!/^[0-9a-f]{32}$/i.test(formId))return answer({available:false})
    return answer({available:true,formId})
  }
}
