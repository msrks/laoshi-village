// Private contact is separate from the forum. No message or contact details in URLs or storage.
;(()=>{
  const section=document.getElementById('contact')
  const form=section?.querySelector('.v-form')
  if(!form) return
  const t=(cn,en)=>document.documentElement.lang==='en'?en:cn
  const status=section.querySelector('.v-status')
  const wait=section.querySelector('.v-wait')
  const again=section.querySelector('.v-again')
  const submit=form.querySelector('[type="submit"]')
  const field=key=>form.elements.namedItem(key)
  const topic=field('topic')
  const api='/api/contact'
  const unavailable=t('暂时无法在线发送，请稍后再试，或通过微信公众号联系。','Online messaging is temporarily unavailable. Please try again later or use WeChat.')
  function feedback(text,error=false) {
    status.toggleAttribute('data-error',error)
    status.textContent=text
  }
  function choose(key) {
    if([...topic.options].some(o=>o.value===key)) topic.value=key
  }
  const requested=new URLSearchParams(location.search).get('inquiry')
  choose(requested || location.hash.slice(1))
  for (const entry of document.querySelectorAll('[data-inquiry]')) {
    entry.addEventListener('click',()=>choose(entry.dataset.inquiry))
  }
  window.addEventListener('hashchange',()=>choose(location.hash.slice(1)))
  for (const panel of document.querySelectorAll('.join-route')) {
    panel.addEventListener('toggle',()=>{if(panel.open)choose(panel.id)})
  }
  let busy=false, ready=false, formId=null, lastSent=0
  const request=async()=>{
    const ac=new AbortController()
    const timer=setTimeout(()=>ac.abort(),18000)
    try{
      const response=await fetch(api,{redirect:'error',credentials:'omit',cache:'no-store',signal:ac.signal})
      if(!response.headers.get('content-type')?.includes('application/json'))throw Error()
      return {code:response.status,ok:response.ok,body:await response.json()}
    } finally {clearTimeout(timer)}
  }
  // A phone number must never be sent as an email Reply-To.
  function replyAddress(value){
    const raw=value.trim()
    if(raw.includes('@')){
      const probe=document.createElement('input')
      probe.type='email'
      probe.value=raw
      if(probe.validity.valid && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(raw))return {email:raw}
      return null
    }
    const phone=raw.normalize('NFKC').replace(/[\s()\-]/g,'')
    if(/^(?:\+?86)?1[3-9]\d{9}$/.test(phone))return {phone}
    if(/^\+(?!86)[1-9]\d{7,14}$/.test(phone))return {phone}
    return null
  }
  async function submitPublicForm(data){
    if(data.website||!data.consent||!data.message||!data.reply||!formId)return {code:400}
    if(Date.now()-lastSent<60000)return {code:429}
    const abort=new AbortController()
    const timer=setTimeout(()=>abort.abort(),18000)
    try{
      const label=topic.selectedOptions[0].dataset.label
      const payload={
        _subject:'【老市村网站留言】'+label,
        _url:'https://www.laoshivillage.org/cn/contact/',_template:'table',
        name:data.name||'未填写',...data.reply,message:data.message,_honey:''
      }
      const res=await fetch('https://formsubmit.co/ajax/'+formId,{
        method:'POST',headers:{Accept:'application/json','Content-Type':'application/json'},
        body:JSON.stringify(payload),credentials:'omit',cache:'no-store',referrerPolicy:'strict-origin-when-cross-origin',
        signal:abort.signal,redirect:'error'
      })
      if(!res.ok)return {code:res.status}
      const report=await res.json()
      const sent=[true,'true'].includes(report.success)&&!/activat|confirm your (email|form)|captcha/i.test(report.message||'')
      if(sent)lastSent=Date.now()
      return {code:res.status,ok:sent,body:{sent}}
    }finally{clearTimeout(timer)}
  }
  async function activate(){
    if(ready)return
    ready=true
    wait.hidden=true
    feedback(t('正在连接留言服务…','Connecting…'))
    try{
      const res=await request()
      if(!res.ok || res.body.available!==true)throw Error()
      if(typeof res.body.formId!=='string'||!/^[a-f0-9]{32}$/i.test(res.body.formId))throw Error()
      formId=res.body.formId
      form.hidden=false
      feedback('')
    }catch{
      feedback(unavailable,true)
      again.textContent=t('重新连接','Reconnect')
      again.hidden=false
    }
  }
  if(['www.laoshivillage.org','laoshivillage.org','localhost','127.0.0.1'].includes(location.hostname)){
    if('IntersectionObserver' in window && location.hash!=='#contact'){
      const observer=new IntersectionObserver(entries=>{
        if(entries.some(e=>e.isIntersecting)){observer.disconnect();activate()}
      },{rootMargin:'400px'})
      observer.observe(section)
    }else activate()
  }
  again.addEventListener('click',()=>{
    again.hidden=true
    if(status.hasAttribute('data-error')){ready=false;activate();return}
    feedback('')
    form.hidden=false
    topic.focus()
  })
  field('reply').addEventListener('input',()=>field('reply').setCustomValidity(''))
  field('message').addEventListener('input',()=>field('message').setCustomValidity(''))
  form.addEventListener('submit',async e=>{
    e.preventDefault()
    if(busy||form.hidden)return
    const data={topic:topic.value,name:field('name').value.trim(),reply:replyAddress(field('reply').value),
      message:field('message').value.trim(),website:field('website').value,consent:field('consent').checked}
    if(!data.reply){field('reply').setCustomValidity(t('请填写有效的邮箱或手机号。境外手机号请加国家或地区区号，如 +1。','Enter an email or mobile number. Include the country code (e.g. +1) for numbers outside mainland China.'));form.reportValidity();return}
    if(!data.message){field('message').setCustomValidity(t('请填写留言内容。','Please enter a message.'));form.reportValidity();return}
    if(!form.reportValidity())return
    busy=true
    submit.disabled=true
    const inputs=[...form.querySelectorAll('input,textarea,select')]
    inputs.forEach(el=>el.disabled=true)
    form.setAttribute('aria-busy','true')
    feedback(t('正在发送，请稍等…','Sending…'))
    try{
      const res=await submitPublicForm(data)
      if(res.ok && res.body.sent===true){
        form.reset()
        form.hidden=true
        form.querySelector('details').open=false
        feedback(t('留言已交给邮件服务发送。谢谢你！请留意我们通过邮箱或手机给你的回复。','Thank you! Your message has been accepted for sending. We’ll use the contact details you provided to reply.'))
        again.textContent=t('再写一条','Write another message')
        again.hidden=false
      }else if(res.code===429){
        feedback(t('邮件服务正忙，文字已保留在本页。请稍后再试或通过公众号联系。','Your text is still here. Please try later or use WeChat.'),true)
      }else if([400,413].includes(res.code)){
        feedback(t('请检查联系方式、留言内容和同意选项，再试一次。','Check your contact details, message and consent before trying again.'),true)
      }else feedback(unavailable,true)
    }catch{
      feedback(t('暂时无法确认是否发送成功。文字还在，请稍后再试或通过公众号联系。','We could not confirm delivery. Your text is still here. Try later or use WeChat.'),true)
    }finally{
      busy=false
      submit.disabled=false
      inputs.forEach(el=>el.disabled=false)
      form.removeAttribute('aria-busy')
      status.focus()
    }
  })
})()
