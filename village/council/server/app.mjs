// Standalone rehearsal only. In-memory database, fixed fictional identities, no SMS gateway.
import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {randomBytes} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {createAuth, VERSION, SESSION_SECONDS} from './auth.mjs'
import {createForum} from './discuss.mjs'
import {seedTopics} from '../agenda.mjs'
import {hall} from '../page.mjs'

const assets = new Map([
  ['/site.css','../../site.css','text/css'], ['/laoshi-ink.woff','../../laoshi-ink.woff','font/woff'],
  ['/hall.css','../hall.css','text/css'], ['/meeting.webp','../../images/meeting.webp','image/webp'],
  ['/hall.js','../hall.js','text/javascript'], ['/member.js','../member.js','text/javascript'],
  ['/member.css','../member.css','text/css']
].map(([url,path,mime])=>[url,{mime,data:readFileSync(new URL(path,import.meta.url))}]))
const {body}=hall({t:s=>s,tr:pair=>pair[0],esc:s=>s,link:()=>'<a href="/">模拟议事</a>',
  icon:()=>'',img:()=>'<img src="/meeting.webp" alt="村民围坐议事">',
  live:{badge:'本机演练 · 虚构资料',notice:'本机练习。只能使用示例身份和虚构内容，关闭服务后清空。不会实际发短信，也不会交给居民小组。',
    contact:'本机练习没有线下收件人。正式启用前须公布独立复核人、回避办法和线下受理渠道。',
    privacy:'演练数据仅在本机内存使用。请勿输入真实资料。'}})
const html=`<!doctype html><html lang="zh-Hans"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>老市议事厅 · 本机演练</title><link rel="stylesheet" href="/site.css"><link rel="stylesheet" href="/hall.css">
<link rel="stylesheet" href="/member.css"><script defer src="/hall.js"></script><script defer src="/member.js"></script>
<body class="inner"><main class="wrap inside">${body}</main></body></html>`
const fail=(status,message)=>{throw Object.assign(new Error(message),{status})}
const checkObject=v=>{if(!v||typeof v!=='object'||Array.isArray(v))fail(400,'请检查填写内容。'); return v}
async function read(req){
  if(req.headers['content-type']?.split(';')[0]!=='application/json')fail(415,'请选择网页中的操作。')
  const parts=[]
  let size=0
  for await (const chunk of req){
    if((size+=chunk.length)>24576)fail(413,'内容过长。')
    parts.push(chunk)
  }
  try{return checkObject(JSON.parse(Buffer.concat(parts).toString('utf8')))}
  catch{fail(400,'请求格式无法识别。')}
}
const people=Array.from('甲乙丙丁戊己庚辛壬',(letter,i)=>({
  name:'测试'+letter, phone:'1380000000'+(i+1), role:['verifier','moderator','reviewer','organizer','resident'][i],memberKey:'TEST-'+(i+1)
}))
const cookie=(token='')=>'LaoshiRehearsal='+token+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+(token?SESSION_SECONDS:0)
export function rehearsal({now=Date.now,displayCode,port=0}={}){
  if(typeof displayCode!=='function')throw Error('需要本机演练验证码输出。')
  const db=new DatabaseSync(':memory:')
  db.exec('PRAGMA foreign_keys=ON; PRAGMA temp_store=MEMORY')
  const auth=createAuth({db,secret:randomBytes(32),sendCode:displayCode,now})
  const forum=createForum({db,topics:seedTopics,version:VERSION,realNameFor:auth.realNameFor,now})
  for(const person of people.filter(p=>p.role))auth.provision(person)
  const server=createServer({requestTimeout:12000,headersTimeout:9000},async(req,res)=>{
    const send=(obj,status=200,mime='application/json; charset=utf-8')=>{
      res.writeHead(status,{'Content-Type':mime})
      res.end(mime.startsWith('application/json')?JSON.stringify(obj):obj)
    }
    res.setHeader('Cache-Control','no-store')
    res.setHeader('Content-Security-Policy',"default-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
    res.setHeader('Cross-Origin-Resource-Policy','same-origin')
    res.setHeader('Referrer-Policy','no-referrer')
    res.setHeader('X-Content-Type-Options','nosniff')
    try{
      const host='127.0.0.1:'+server.address().port
      if(req.headers.host!==host)fail(403,'只允许本机访问。')
      const {method,url,headers}=req
      if(method==='GET'){
        if(url==='/')return send(html,200,'text/html; charset=utf-8')
        if(assets.has(url)){const {mime,data}=assets.get(url);return send(data,200,mime)}
      }
      if(!url.startsWith('/api/'))fail(404,'未找到。')
      if(headers['x-village-request']!=='1'||(headers.origin&&headers.origin!=='http://'+host))fail(403,'请从议事厅页面操作。')
      const token=/(?:^|;\s*)LaoshiRehearsal=([A-Za-z0-9_-]+)/.exec(headers.cookie||'')?.[1]
      if(method==='GET'&&url==='/api/state'){
        const user=auth.session(token),valid=user?.status==='verified'
        return send({mode:'test',version:VERSION,user:valid?{...user,name:auth.realNameFor(user.id)}:user,
          forum:valid?forum.state(user):null,pending:valid&&user.role==='verifier'?auth.pending(user):[]})
      }
      if(method!=='POST')fail(405,'请检查操作方式。')
      if(headers.origin!=='http://'+host)fail(403,'请从议事厅页面操作。')
      const data=await read(req)
      if(url==='/api/code'||url==='/api/login'){
        const p=people.find(p=>p.phone===data.phone)
        if(!p||(data.name&&p.name!==data.name))fail(400,'演练仅允许页面列出的测试号码及对应的虚构姓名。')
        const ip=req.socket.remoteAddress
        if(url==='/api/code')return send(await auth.requestCode(p.phone,ip))
        const result=auth.login({...data,ip})
        auth.logout(token)
        res.setHeader('Set-Cookie',cookie(result.token))
        return send({ok:true})
      }
      const user=auth.session(token)
      if(!user||headers['x-village-account']!==String(user.id))fail(401,'账号已切换或登录失效，请重新确认身份。')
      if(url==='/api/logout'){
        auth.logout(token)
        res.setHeader('Set-Cookie',cookie())
        return send({ok:true})
      }
      if(url==='/api/verify'){
        auth.verify(user,data)
        return send({ok:true})
      }
      if(url==='/api/act'){
        if(!['post','forward','reply','report','moderate','appeal','review','topic','setTopic'].includes(data.action))fail(400,'不支持该操作。')
        return send(forum.act(user,data.action,checkObject(data.input))||{})
      }
      fail(404,'未找到。')
    }catch(e){
      if(Number.isInteger(e.status)&&e.status>=400&&e.status<500)return send({error:e.message},e.status)
      send({error:'本机演练服务暂时无法处理。'},503)
    }
  })
  server.on('close',()=>db.close())
  return server.listen(port,'127.0.0.1')
}
if(import.meta.main){
  if(process.argv[2]!=='--demo')throw Error('此版本仅供本机演练，请加 --demo。')
  const server=rehearsal({port:4317,displayCode:(phone,code)=>console.log('模拟账号尾号'+phone.slice(-1)+'　演练验证码 '+code)})
  server.on('listening',()=>console.log('仅供虚构数据练习 http://127.0.0.1:4317/#member （关闭本进程后清空）'))
}
