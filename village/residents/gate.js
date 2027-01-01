'use strict'
;(()=>{
 const $=id=>document.getElementById(id)
 const view=$('view'),notice=$('notice')
 const fragment=['#private','#public','#mine','#archive'].includes(location.hash)?location.hash:''
 const routes={'#private':'只告诉小组','#public':'村内实名讨论','#mine':'我的回音','#archive':'公共问答档案'}
 let state,busy=false,timer
 function el(tag,cls,...items){const n=document.createElement(tag);n.className=cls;n.append(...items);return n}
 const hint=t=>el('p','hint',t)
 const detail=(title,...items)=>el('details','',el('summary','',title),...items)
 function btn(title,action,cls='primary'){
  const b=el('button',cls,title);b.type='button';b.onclick=()=>{if(!busy)action()};return b
 }
 function warn(msg=''){notice.hidden=!msg;notice.textContent=msg;if(msg){notice.focus();notice.scrollIntoView({block:'center'})}}
 function screen(title,...nodes){
  clearInterval(timer);warn()
  const h=el('h1','',title);h.tabIndex=-1
  view.replaceChildren(el('section','',h,...nodes));h.focus({preventScroll:true})
  window.scrollTo(0,0)
 }
 function field(label,placeholder,type,max,auto='off'){
  const n=el('input','');Object.assign(n,{type,placeholder,maxLength:max,autocomplete:auto,required:true,spellcheck:false})
  return {n,node:el('label','field',label,n)}
 }
 function check(label){
  const n=el('input','');n.type='checkbox';n.autocomplete='off'
  return {n,node:el('label','check',n,el('span','',label))}
 }
 async function request(path,body){
  const response=await fetch('/yishi/api/'+path,{method:body?'POST':'GET',credentials:'same-origin',mode:'same-origin',cache:'no-store',redirect:'error',
   headers:{'Content-Type':'application/json','X-Village-Request':'1'},body:body?JSON.stringify(body):undefined,
   signal:globalThis.AbortSignal?.timeout?.(30000)})
  const data=await response.json()
  if(!response.ok)throw {user:data.error}
  return data
 }
 async function task(work){
  if(busy)return
  busy=true;view.inert=true;view.setAttribute('aria-busy','true');warn()
  try{await work()}
  catch(e){warn(e.user||'暂时无法确认结果，请刷新查进度，先别重复提交。')}
  finally{view.inert=false;busy=false;view.removeAttribute('aria-busy')}
 }
 const help=()=>detail('找谁办理？',el('p','','居民小组指定经办人核实身份、处理留言并回复。'+state.privacy.contact),hint('不便上网，可直接当面向居民小组反映。不参加不影响线下办理。'))
 const rules=()=>detail('发言公约与复核',el('p','','可以反对方案、追问费用或批评工作。请说具体的事，不辱骂、不威胁、不捏造事实，不公开别人的家庭隐私。'),
  el('p','','村内发言先审核。违规内容会退回或隐藏，并说明原句、理由和修改建议。可在「我的回音」申请复核，由另一位无利害关系者线下复核。'),
  el('p','','选择“只告诉小组”，只有你和指定经办人能看见。若事情涉及经办人本人，请直接联系居民小组，由其他人员线下复核。'))
 function privacy(){return detail('个人资料说明',el('p','','指定经办人用姓名和手机号核实身份、联系你。阿里云接收手机号，用于发送和核验短信。选择村内实名讨论后，姓名随发言展示。小组答复后，这组问答会登上村内公开留言板。手机号不公开。'),el('p','',state.privacy.crossBorderNotice),el('p','','登记和留言会通过 FormSubmit 提醒经办人。提醒只含办理类别、编号和工作台入口，不附姓名、手机号或留言内容。申请和举报始终私下办理。'),el('p','',state.privacy.retention),el('p','',state.privacy.contact))}
 function home(){
  document.body.classList.remove('compact')
  const lead=el('p','',fragment?routes[fragment]+' · 请先验证本人身份。':'让每个人都有声音，让村庄因参与而更有力量。')
  screen('老市议事厅',lead,
   ...(state.preview?[hint('这是预览页，请从老市村官网登记。')]:[btn('手机注册 / 登录',credentials)]),
   hint('首次登记请填真实姓名和本人手机号。居民小组核实村民身份后就能进入。已登记的村民用短信登录。'),
   hint('意见、诉求可选村内公开或私下反映。申请、举报只给经办人。'),help(),rules(),privacy())
 }
 function credentials(){
  document.body.classList.add('compact')
  const name=field('真实姓名','请输入本人姓名','text',45,'name')
  const phone=field('本人手机号（+86）','11 位大陆手机号','tel',16,'tel-national')
  phone.n.inputMode='tel'
  const ok=check('我已阅读个人资料说明和发言公约，同意用姓名和手机号核验身份。')
  const overseas=check('我单独同意上述资料在境外处理和存储。')
  function send(){task(async()=>{
   const data={intent:'mobile',name:name.n.value.trim(),phone:phone.n.value.replace(/[ -]/g,'').replace(/^\+86/,''),
     consent:ok.n.checked,crossConsent:overseas.n.checked,terms:state.terms}
   if(!data.name||!/^1[3-9]\d{9}$/.test(data.phone))return warn('请核对真实姓名和 11 位手机号。')
   if(!data.consent||!data.crossConsent)return warn('请先看完说明，愿意参加再分别勾选。')
   const r=await request('send',data)
   verify(data,r.uncertain)
  })}
  screen('手机注册 / 登录',hint('首次登记需核实本村身份。已登记请填原来的姓名和手机号。'),
   name.node,phone.node,
   hint('资料由境外服务托管。可选择线下办理。'),privacy(),rules(),ok.node,overseas.node,
   btn('获取短信验证码',send),btn('返回',home,'back'))
 }
 function verify(data,uncertain){
  const code=field('短信验证码','输入 6 位数字','text',6,'one-time-code')
  code.n.inputMode='numeric'
  const ok=btn('验证并继续',()=>task(async()=>{
   if(!/^\d{6}$/.test(code.n.value))return warn('请填写短信中的六位数字。')
   const result=await request('verify',{...data,code:code.n.value})
   code.n.value=''
   if(result.stage==='active')return location.replace('/yishi/hall/'+fragment)
   await refresh()
  }))
  const resend=btn('重新获取',()=>task(async()=>{const r=await request('send',data);verify(data,r.uncertain)}),'back')
  const expire=Date.now()+60000
  const tick=()=>{const left=Math.max(0,Math.ceil((expire-Date.now())/1000));resend.disabled=left>0;resend.textContent=left?left+' 秒后可重发':'重新获取验证码';if(!left)clearInterval(timer)}
  screen('核对手机',el('p','safety',(uncertain?'暂未确认发送结果，请先查看短信。':'短信已受理。')+'手机尾号 '+data.phone.slice(-4)+'，5 分钟内有效。'),
   code.node,hint('只在本页输入验证码，不要告诉任何人。'),ok,el('div','actions',resend,btn('重新填写',credentials,'back')))
  timer=setInterval(tick,1000);tick();code.n.focus()
 }
 const logout=()=>btn('退出登录',()=>task(async()=>{await request('logout',{});location.replace('/yishi/')}),'back')
 async function refresh(){
  try{state=await request('status')}catch{
   state=null
   screen('老市议事厅',el('p','safety','暂时连不上议事厅。'),hint('请稍后重试，或当面向居民小组反映。不要在群里发手机号、验证码或私下反映的内容。'),btn('重新连接',()=>task(refresh)))
   return
  }
  const stage=state.stage
  if(!state.privacy)return screen('老市议事厅',hint('暂未开放。如有疑问，请通过微信私信指定经办人。若事情涉及经办人本人，请直接联系居民小组，由其他人员线下复核。'),btn('重新查看',()=>task(refresh),'secondary'))
  if(stage==='closed')return screen('老市议事厅',el('p','safety','暂未开放登记与发言'),el('p','','开放后，用本人手机登记，核实本村身份后就能参与。'),
   el('div','path',el('b','','村内实名讨论'),hint('审核通过后，已核验村民能看到姓名、原话和回复。'),el('b','','只告诉小组'),hint('只有你和指定经办人能看到姓名、原话和回复。')),
   btn('查看开放状态',()=>task(refresh),'secondary'),help(),rules(),privacy())
  if(stage==='idle')return home()
  if(stage==='active')return location.replace('/yishi/hall/'+fragment)
  const ticket=el('div','ticket',el('p','','我的登记号'),el('strong','',state.ref));ticket.lastChild.id='ref'
  const withdraw=btn('撤回申请',()=>task(async()=>{
    if(!confirm('撤回会删除此次申请。确定撤回吗？'))return
    await request('withdraw',{ref:state.ref,confirm:true});await refresh()
  }),'back')
  if(stage==='pending'){
   screen('登记已提交',ticket,el('p','','请等居民小组核实你的村民身份。核验通过后，本页会自动进入议事厅。'),
    ...(state.needsContact?[el('p','safety','登记已保存，但提醒邮件可能没送到。请在微信上私信指定经办人，附上登记号，不用重新申请。')]:[]),
    hint('不用一直等。离开后可从原入口登录查看。申请有效期 7 天。不要把验证码发给任何人。'),
    btn('查看核验结果',()=>task(refresh)),el('div','actions',withdraw,logout()),help())
   timer=setInterval(checkApproval,20000)
   return
  }
  if(stage==='rejected'){
   const n=field('更正姓名','填写正确的姓名','text',45)
   return screen('请补充核对',ticket,el('p','safety',state.reason),n.node,btn('重新提交',()=>task(async()=>{
    await request('correct',{name:n.n.value.trim(),ref:state.ref});await refresh()
   })),el('div','actions',withdraw,logout()),help())
  }
  screen('请联系核验人',el('p','safety',state.reason||'登记已暂停。'),help(),logout())
 }
 let polling=false
 async function checkApproval(){
  if(polling||busy||state?.stage!=='pending'||document.hidden)return
  polling=true
  const current=state
  try{
   const next=await request('status')
   if(!busy&&current===state&&(next.stage!=='pending'||next.needsContact!==current.needsContact||next.ref!==current.ref))await task(refresh)
  }catch{}finally{polling=false}
 }
 document.addEventListener('visibilitychange',checkApproval)
 $('zoom').onclick=()=>$('zoom').setAttribute('aria-pressed',document.body.classList.toggle('large'))
 window.addEventListener('pagehide',()=>{clearInterval(timer);view.replaceChildren();state=null})
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
 screen('老市议事厅',hint('正在查看登记状态…'),btn('重新读取',()=>task(refresh),'secondary'))
 task(refresh)
})()
