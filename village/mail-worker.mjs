// Expose only the public form identifier, never the encrypted inbox or activation URL.
// Private messages go directly from the visitor's browser to the approved provider.
const sites=new Set(['https://www.laoshivillage.org','https://laoshivillage.org'])
const answer=(value,status=200)=>Response.json(value,{status,headers:{
  'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',Allow:'GET'
}})
export default {
  async fetch(request,env){
    const url=new URL(request.url)
    if(url.pathname!=='/api/contact')return env.ASSETS.fetch(request)
    if(request.method!=='GET')return answer({sent:false},405)
    const formId=env.LAOSHI_PUBLIC_FORM
    if(!sites.has(url.origin)||typeof formId!=='string'||!/^[0-9a-f]{32}$/i.test(formId))return answer({available:false})
    return answer({available:true,formId})
  }
}
