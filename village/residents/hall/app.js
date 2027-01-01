'use strict'
// Shared controls for the two authenticated views. No search or result enters a URL or local storage.
function qaExplorer({el,catalog,topics,request,desk=false,initial={},actions,remember=()=>{}}){
 const root=el('div','qaExplorer')
 const form=el('form','qaControls')
 form.autocomplete='off'
 const input=el('input','')
 input.type='search';input.placeholder='输入关键词、姓名或回执号';input.maxLength=80
 input.setAttribute('aria-label','查找问答和进展')
 input.spellcheck=false
 const button=(name,handler,cls='')=>{
  const b=el('button',cls,name);b.type='button';b.onclick=handler;return b
 }
 const go=el('button','qaGo','查询');go.type='submit'
 const dropdown=(name,options,value)=>{
  const n=el('select','')
  n.setAttribute('aria-label',name)
  for(const [id,text] of [['',name],...options]){
   const o=el('option','',text);o.value=id;n.append(o)
  }
  n.value=value||'';return n
 }
 input.value=initial.q||''
 const which=dropdown('全部议题',topics.map(t=>[t.id,t.title]),initial.topic)
 const when=dropdown('答复年份',catalog.years.map(y=>[y,y+' 年']),initial.year)
 const mine=el('input','')
 mine.type='checkbox';mine.checked=!!initial.mine
 const extras=el('div','qaExtras')
 if(!desk)extras.append(el('label','',mine,'只看我提的'))
 const clear=button('清空筛选',()=>{which.value=when.value=input.value='';mine.checked=false;search()})
 extras.append(clear)
 form.append(el('div','qaSearch',input,go),el('div','qaFilters',which,when),extras)
 const info=el('p','qaInfo');info.role='status'
 const list=el('div','qaList')
 const more=button('再看几条',()=>search(true),'qaMore')
 more.hidden=true
 root.append(form,info,list,more)
 const date=new Intl.DateTimeFormat('zh-CN',{year:'numeric',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Asia/Shanghai'})
 const line=(name,text,at,cls)=>el('div','qaLine '+cls,
    el('div','qaMeta',el('strong','',name),el('span','',date.format(at))),el('p','',text))
 function card(item){
  const title=el('div','qaMeta',el('strong','',item.title),el('span','qaTicket','回执 '+item.number))
  const head=el('summary','qaHead',title,el('span','qaExcerpt',item.body),
   el('span','qaStamp',date.format(item.answered).split(' ')[0]+' 答复'+(item.updates.length?' · '+item.updates.length+' 条进展':'')+'　查看全文'))
  const content=el('div','qaBody',line(item.name+' 提问',item.body,item.created,'qaQ'),
   line('居民小组答复',item.reply,item.answered,'qaA'))
  for(const entry of item.updates)content.append(line('办理进展',entry.body,entry.posted,'qaUpdate'))
  content.append(el('p','qaDates',(item.accepted?'接办 '+date.format(item.accepted)+'　':'')+'归档 '+date.format(item.archived)+(desk?'　本人同意 '+date.format(item.consented):'')))
  actions(content,item)
  const details=el('details','qaCard',head,content)
  if(initial.open===item.id)details.open=true
  return details
 }
 let cursor=null,query=null,sequence=0
 async function search(after=false){
  const ticket=++sequence
  if(!after){
   query={q:input.value.trim(),topic:which.value,year:when.value,mine:!desk&&mine.checked}
   remember(query)
   cursor=null;list.replaceChildren()
  }
  more.hidden=true
  info.textContent='正在查找…'
  try{
   let scans=0
   do{
    const result=await request('archive',{...query,before:cursor})
    if(!root.isConnected||ticket!==sequence)return
    for(const item of result.items)list.append(card(item))
    cursor=result.next
    if(result.items.length||!cursor)break
   }while(++scans<16)
   const count=list.childElementCount
   more.hidden=!cursor
   more.textContent=query.q?'继续查找':'再看几条'
   info.textContent=count?'显示 '+count+' 组问答 · 按答复时间从近到远':
    cursor?'本段未找到，可以继续查找。':catalog.count?'没有找到符合条件的问答。':'还没有归档的问答。'
  }catch(e){
   if(!root.isConnected||ticket!==sequence)return
   info.textContent=e.message||'暂时无法读取，请重试。'
   more.textContent='重新读取';more.hidden=false
  }
 }
 form.onsubmit=e=>{e.preventDefault();search()}
 which.onchange=when.onchange=mine.onchange=()=>search()
 queueMicrotask(()=>{if(root.isConnected)search()})
 return root
}


'use strict'

;(() => {
  const $ = id => document.getElementById(id)
  const view = $('view')
  const options = ['在微信群里看', '看村里的公告栏', '接个提醒电话', '我有别的办法']
  const question = '宅基地有新消息，你想怎么收到？'
  const statusLabel = {pending:'待审核', published:'已在村内署名发布', private:'已私下反映', returned:'已退回',hidden:'已隐藏'}
  const routes = {
    signed:['村内实名讨论', '审核通过后，只有核验过的村民能看到您的真实姓名和原话。小组答复后，问答会登上村内公开留言板。请留意，其他人可能截图转发。'],
    private:['只告诉小组', '只有您和指定经办人能看到姓名、原话和回复。若事情涉及经办人本人，请直接联系居民小组，由其他人员线下复核。']
  }
  // A link may suggest a destination, never consent. Only fixed fragments are recognised.
  let routeHint = location.hash === '#private' ? 'private' : location.hash === '#public' ? 'signed' : ''
  const nav = ['logo','board','mine','topics','posts','rules']
  const drafts = new Map()
  let hall = null, myRef=''
  let busy = false
  let gone = false
  let currentSpeech = null
  let speakText = ''
  const canSpeak = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window

  function el(tag, cls, ...content) {
    const node = document.createElement(tag)
    if (cls) node.className = cls
    node.append(...content)
    return node
  }
  function btn(cls, text, action) {
    const button = el('button',cls,text)
    button.type = 'button'
    button.addEventListener('click', () => { if (!busy && !gone) action() })
    return button
  }
  function pressed(button, state) {
    button.setAttribute('aria-pressed', String(state))
  }
  const hint = text => el('p','hint',text)
  const lead = text => el('p','lead',text)
  const summary = text => el('p','summary',text)
  const note = (title,text,cls='') => el('div','note '+cls,el('strong','',title),el('p','',text))
  const title = id => hall.topics.find(t => t.id === id)?.title || '其他意见'
  const canPost = t => t && t.open && !hall.closed
  const demo = () => hall.mode === 'demo'
  const contact = () => note('联系管理员',hall.contact || '请私下联系居民小组管理员。')

  function notice(message='') {
    $('notice').textContent = message
    $('notice').hidden = !message
    if (message) $('notice').focus()
  }
  function lock(state) {
    busy = state
    view.inert = state
    view.setAttribute('aria-busy',String(state))
    for (const id of nav) $(id).disabled = state || !hall
    $('exit').disabled = state
  }
  function stopSpeech() {
    const active = currentSpeech
    currentSpeech = null
    if (active) window.speechSynthesis.cancel()
    $('listen').textContent = '朗读'
  }
  function read() {
    if (currentSpeech) return stopSpeech()
    if (!speakText) return
    if (!canSpeak) return notice('本机暂时不能朗读，请试试手机的读屏功能。')
    // Only read prompts and instructions, never names, feedback, drafts or replies.
    try {
      const utterance = new SpeechSynthesisUtterance(speakText)
      utterance.lang = 'zh-CN'
      utterance.rate = .88
      utterance.onend = () => { if (currentSpeech === utterance) stopSpeech() }
      utterance.onerror = () => {
        if (currentSpeech !== utterance) return
        stopSpeech()
        notice('本机暂时不能朗读，请试试手机的读屏功能。')
      }
      currentSpeech = utterance
      $('listen').textContent = '停止'
      window.speechSynthesis.speak(utterance)
    } catch {
      stopSpeech()
      notice('本机暂时不能朗读，请试试手机的读屏功能。')
    }
  }
  function page(heading, section, speech, ...content) {
    stopSpeech()
    speakText = speech ? (demo() ? $('demo').textContent : '') + speech : ''
    $('listen').hidden = !speakText
    notice()
    document.body.classList.toggle('home',section === 'home' || section === 'board')
    for (const id of nav) {
      if (id === section) $(id).setAttribute('aria-current','page')
      else $(id).removeAttribute('aria-current')
    }
    const h1 = el('h1',section === 'home' ? '' : 'small',heading)
    h1.tabIndex = -1
    view.replaceChildren(h1,...content)
    h1.focus({preventScroll:true})
    window.scrollTo(0,0)
  }
  function clear() {
    stopSpeech()
    speakText = ''
    $('listen').hidden = true
    hall = null
    drafts.clear()
    for (const field of view.querySelectorAll('textarea')) field.value = ''
    view.replaceChildren()
    notice()
    for (const id of nav) $(id).disabled = true
  }
  async function request(path, data) {
    const response = await fetch('/yishi/api/'+path,{
      method:data ? 'POST' : 'GET',
      headers:{'X-Resident-Ref':myRef,'X-Village-Request':'1','Content-Type':'application/json'},
      body:data ? JSON.stringify(data) : undefined,
      credentials:'same-origin', mode:'same-origin', redirect:'error', cache:'no-store',
      signal:typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined
    })
    if (response.status === 401) {
      gone = true
      clear()
      location.replace('/yishi/')
      throw new Error('登录已失效')
    }
    const result = await response.json()
    if (!response.ok) {
      const error = new Error(result.error || '请求未完成，请稍后再试。')
      error.known = response.status < 500
      throw error
    }
    return result
  }
  async function load(display=home, message='') {
    if (busy || gone) return
    lock(true)
    stopSpeech()
    notice()
    view.replaceChildren(el('p','lead','正在读取…'))
    try {
      const fresh = await request('hall')
      if (gone) return
      if (!['live','demo'].includes(fresh.mode) || !Array.isArray(fresh.topics) ||
          !Array.isArray(fresh.mine) || !Array.isArray(fresh.posts)) throw new Error()
      if (hall && (fresh.ref !== hall.ref || fresh.name !== hall.name || fresh.mode !== hall.mode)){drafts.clear();routeHint='';display=home;message=''}
      myRef = fresh.ref; hall = fresh
      $('demo').hidden = !demo()
      lock(false)
      display()
      if (message) notice(message)
    } catch (e) {
      if (gone) return
      clear()
      lock(false)
      view.append(btn('primary','重新读取',() => load(display,message)))
      notice([message,e.known ? e.message : '暂时读不到记录，请检查网络后重试。'].filter(Boolean).join('\n'))
    }
  }
  async function leave() {
    if (busy || gone) return
    if (!confirm('退出后可用手机验证码重新登录。未提交的草稿会清空。确定退出吗？')) return
    lock(true)
    clear()
    try {
      const result = await request('logout',{})
      if (result.ok !== true) throw new Error()
      gone = true
      location.replace('/yishi/')
    } catch {
      if (gone) return
      lock(false)
      notice('尚未确认退出成功。请保持页面打开，网络恢复后再点“退出登录”。')
    }
  }

  const keepNotice='我同意将我的姓名、这条提问、小组答复和后续进展在境外永久保存，供已核验村民查阅。'
  const archiveGuide='只收录本人同意永久保存、已审核并收到小组答复的实名问答。仅已核验村民可查。'
  const undoGuide='撤回归档会删除档案副本和补充进展。本轮原留言与答复仍按原公开范围保留到登记到期。如需一并删除，请通过微信私信指定经办人。'
  const archiveHelp=()=>el('details','archiveHelp',el('summary','','怎样归档或撤回？'),
   hint('发言时自愿勾选。以前的公开留言，可在本轮登记到期前到“我的回音”逐条补选。不同意不影响发言。'),
   hint('归档后不随登记到期删除。档案不附手机号。可在“只看我提的”中撤回，也可在微信上私信指定经办人，附上回执号。若事情涉及经办人本人，请直接联系居民小组，由其他人员线下核实。'))
  function archive(initial={}){
    routeHint=''
    const list=qaExplorer({el,catalog:hall.archive,topics:hall.topics,request,initial,actions:(box,item)=>{
      if(!item.own)return
      box.append(btn('ghost','撤回这条归档',()=>{
        page('撤回这条归档？','',undoGuide,hint('回执 '+item.number),summary(item.body),lead(undoGuide),
           btn('alt','保留档案',()=>archive({mine:true,open:item.id})),
           btn('ghost','确认撤回归档',()=>save('archive-remove',{id:item.id,archived:item.archived,confirm:true})))
      }))
    }})
    page('公共问答档案','',archiveGuide+'可按关键词、回执号、议题或答复年份查询。',hint(archiveGuide),list,
     hall.mine.some(r=>r.audience==='signed'&&r.status==='published'&&!r.archiveAllowed)?btn('alt','去我的回音选择归档',()=>load(mine)):hint(''),
     archiveHelp(),btn('ghost','返回留言板',()=>load(home)))
  }
  const archiveLink=()=>btn('archiveLink',el('span','',el('strong','','公共问答档案'),el('small','',hall.archive.count?'已存 '+hall.archive.count+' 组 · 查往年答复和进展':'查往年答复和进展')),()=>load(archive))
  function choice(item){
   const keep=!item.archiveAllowed
   const payload={id:item.id,terms:hall.archive.terms,keep,revision:item.archiveRev,confirm:true}
   const body=[hint(title(item.topic)+' · '+hall.name),summary(item.body)]
   if(item.reply)body.push(note('居民小组回复',item.reply,'reply'))
   const explanation=keep?keepNotice+'登记到期后仍保留，可撤回。':undoGuide
   body.push(lead(explanation),btn('primary',keep?'同意永久归档':'确认撤回归档',()=>save('archive-choice',payload)),btn('alt','先不改',mine))
   page(keep?'永久保存这条问答？':'撤回归档同意？','mine',explanation,...body)
  }
  function answerCard(item){
    const card=el('article','answerCard')
    card.append(el('div','answerMeta',el('span','issue',title(item.topic)),
       el('span','',dateText.format(item.answered))))
    const question=el('div','exchange',el('span','marker','问'),el('div','lines',el('h2','',item.name),el('p','',item.body)))
    const answer=el('div','exchange answer',el('span','marker','答'),el('div','lines',el('h2','','居民小组回复'),el('p','',item.reply)))
    card.append(question,answer)
    if(item.archived)card.append(btn('qaLookup','已归档 · 查看办理进展',()=>load(()=>archive({q:item.id.slice(0,10),open:item.id}))))
    return card
  }
  const personal=t=>t.id==='application'||t.id==='report'
  const services=[
    ['suggestion','提意见','说说改进办法'],['request','说诉求','说说需要的帮助'],
    ['application','提申请','仅私下办理'],['report','我要举报','实名，私下办理']
  ]
  function home(topic=''){
    routeHint=''
    const pairs=hall.posts.filter(item=>item.onBoard===true&&item.reply&&item.answered).sort((a,b)=>b.answered-a.answered)
    const filtered=pairs.filter(item=>!topic||item.topic===topic)
    const boardList=el('div','boardList')
    const controls=el('div','boardTools',el('span','',topic?title(topic):'最近答复 · '+pairs.length+' 条'),
      btn('refreshBoard','刷新',()=>load(()=>home(topic))))
    const rows=filtered.slice()
    function more(){
      for(const item of rows.splice(0,4))boardList.append(answerCard(item))
      if(rows.length){
        const button=btn('alt','再看几条问答',()=>{button.remove();more()})
        boardList.append(button)
      }
    }
    more()
    const actions=el('div','boardActions')
    if(!hall.closed){
      for(const [id,label,caption] of services){
        const t=hall.topics.find(x=>x.id===id)
        if(!t)continue
        const action=btn(personal(t)?'private':'signed',el('strong','',label),()=>{routeHint=personal(t)?'private':'';compose(t)})
        action.append(el('span','',canPost(t)?caption:'已暂停受理'))
        actions.append(action)
      }
    }else actions.append(hint('暂时停止新发言，仍可查阅问答和我的回音。'))
    const intro='仅已核验村民能看村内讨论。提交后，到「我的回音」看答复。'
    const parts=[actions,hint(intro),archiveLink(),controls]
    if(topic||new Set(pairs.map(x=>x.topic)).size>1){
      const filter=el('details','boardFilter',el('summary','',topic?'换个议题':'按议题查看'),btn('ghost','全部问答',()=>home()))
      for(const t of hall.topics)if(pairs.some(i=>i.topic===t.id))filter.append(btn('alt',t.title,()=>home(t.id)))
      parts.push(filter)
    }
    if(rows.length||filtered.length)parts.push(boardList)
    else parts.push(el('p','note',topic?'该议题暂无公开问答。':'还没有公开问答。村民同意公开的留言，收到小组答复后就会出现在这里。'))
    parts.push(btn('ghost','查看全部村内讨论',()=>load(posts)))
    page('公开留言板','board','公开留言板。'+intro+'意见、诉求可在村内实名讨论，也可私下反映。申请和举报只私下办理。',...parts)
  }
  function topicList() {
    const info=hall.closed?'新发言已暂停。您仍可看记录、查回复或申诉。':'选一件您想说的事。申请、举报只私下办理。'
    const cards=[],additional=[]
    for(const t of hall.topics){
      if(routeHint==='signed'&&personal(t))continue
      const button=btn('route',el('strong','',t.id==='other'?'我想说别的事':t.title),()=>compose(t))
      if(!canPost(t))button.append(el('span','','已暂停收件，可查看议题'))
      if(['notice','benefit','fairness'].includes(t.id))additional.push(button)
      else cards.push(button)
    }
    if(additional.length)cards.push(el('details','',el('summary','','更多议题 · 通知、闲置房与名单纠错'),...additional))
    page(routeHint?routes[routeHint][0]:'议题','topics',info+hall.topics.map(t=>t.title).join('。'),lead(info),...cards,
      btn('alt',hall.closed?'看村内讨论':'切换发言范围',hall.closed?()=>load(posts):()=>home()))
  }
  function textBox(label, placeholder, initial, change, limit) {
    const input = el('textarea')
    input.rows = 3
    input.autocomplete = 'off'
    input.spellcheck = false
    input.maxLength = limit
    input.value = initial
    input.placeholder = demo() ? '演练只填虚构内容' : placeholder
    input.addEventListener('input',() => change(input.value))
    return el('label','',label,input)
  }
  function compose(t) {
    const first = t.id === 'notice'
    const heading = first ? question : t.title
    const intro = t.body && t.body !== heading ? t.body : ''
    if (!canPost(t)) {
      page(heading,'topics',heading+intro+'此议题暂停收件。',lead(intro),
        note('暂停收件','您仍可查看村内讨论或到“我的回音”查回复、提申诉。'),
        btn('alt','看这个议题的讨论',() => load(() => posts(t.id))),btn('ghost','返回议题',topicList))
      return
    }
    if(personal(t))routeHint='private'
    if(!routeHint)return choose(t)
    const k=routeHint+':'+t.id
    const d = drafts.get(k) || {selected:new Set(),text:''}
    drafts.set(k,d)
    const content = []
    let extra
    const hintText = first ? '可以多选，也可以只写一句。' : '写下您的看法或建议。'
    let speech = heading+'。'+intro+'。'+hintText
    if (routeHint) {
      speech = routes[routeHint].join('。') + speech
      content.push(hint(routes[routeHint][0] + ' · '+hall.name))
    }
    if(personal(t))content.push(hint('只有您和指定经办人能看到这条留言。'))
    if (intro) content.push(lead(intro))
    if (first) {
      speech += options.join('。')+'。'
      const grid = el('div','choices')
      options.forEach((name,i) => {
        const button = btn('option','',() => {
          if (d.selected.has(i)) d.selected.delete(i)
          else d.selected.add(i)
          pressed(button,d.selected.has(i))
          if (i === 3 && d.selected.has(i)) extra.open = true
          notice()
        })
        pressed(button,d.selected.has(i))
        button.append($('icons').content.children[i].cloneNode(true),name,el('span','box'))
        grid.append(button)
      })
      content.push(lead(hintText),grid)
    }
    const field = textBox(first ? '再说一句（选填）' : personal(t)?'事情经过与希望怎样处理':'我想说','请勿填写电话、证件号等私人资料。',d.text,
      value => {d.text = value;notice()},1200)
    if (first) {
      extra = el('details','',el('summary','','我想补充一句'),field)
      extra.open = Boolean(d.text) || d.selected.has(3)
      content.push(extra)
    } else content.push(field)
    content.push(btn('primary','下一步，核对原话和署名',() => {
      const selected = options.filter((_,i) => d.selected.has(i)).join('、')
      const body = [selected,d.text.trim()].filter(Boolean).join('\n')
      if (!body) return notice(first ? '请选一种办法，或写一句话。' : '请先写下您的意见。')
      if (body.length > 1200) return notice('选项和文字合计请控制在 1200 字以内。')
      confirmPost(t,body,routeHint)
    }))
    const other = hall.topics.find(other => other.id === 'other')
    const links = el('div','links')
    if (t.id !== 'other' && canPost(other)) links.append(btn('','我想说别的事',() => compose(other)))
    links.append(btn('','回到留言板',()=>home()))
    if(!personal(t))links.append(btn('','换个发言范围',()=>choose(t)))
    content.push(links)
    page(heading,first ? 'home' : 'topics',speech+'再点下一步，核对原话和署名。',...content)
  }

  function choose(t){
    if(personal(t))return compose(t)
    const choices=Object.entries(routes).map(([key,[name,description]])=>{
      const b=btn('route',el('strong','',name),()=>{routeHint=key;compose(t)})
      b.append(el('span','',description));return b
    })
    page('想跟谁说？','',Object.values(routes).flat().join('。'),hint(t.title),lead('两边的草稿分开保留，换个范围需要重新写。'),...choices,btn('ghost','回到首页',home))
  }
  function confirmPost(t,body,visibility){
    const [label,description]=routes[visibility]
    const key=visibility+':'+t.id, draft=drafts.get(key)
    if(!draft.requestId||draft.last!==body){draft.last=body;draft.requestId=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')}
    const consent=el('input')
    consent.type='checkbox';consent.autocomplete='off';consent.checked=false
    const agree=visibility==='signed'?'我同意在村内实名公开这条留言。审核通过后，已核验村民能看到我的姓名、原话和小组答复。':'我同意仅由指定经办人查看我的姓名和原话，并私下回复我。'
    const keep=el('input')
    keep.type='checkbox';keep.autocomplete='off';keep.checked=false
    const keepBox=visibility==='signed'?[
      el('label','agree retain',keep,el('span','',el('strong','','可选 · 永久归档'),el('span','',keepNotice+'可随时撤回。'))),
      hint('不勾选，本轮登记到期后删除。以后也可在“我的回音”中补选。')
    ]:[]
    const send=btn('primary','确认提交 · '+label,()=>{
      if(!consent.checked)return notice('请先确认这条意见的可见范围。')
      save('post',{topic:t.id,body,visibility,consent:true,rules:true,requestId:draft.requestId,...(visibility==='signed'&&keep.checked?{archive:true,archiveTerms:hall.archive.terms}:{})},key)
    })
    send.disabled=true
    consent.addEventListener('change',()=>{send.disabled=!consent.checked;notice()})
    page('确认'+label,'',description+agree+(keepBox.length?'可选择永久归档。'+keepNotice:''),hint(t.title),summary(body),note(label+' · '+hall.name,description),
      hint('可以批评工作，请勿辱骂、威胁或泄露他人隐私。'),el('label','agree',consent,'我遵守发言公约。'+agree),...keepBox,send,
      ...(personal(t)?[]:[btn('ghost','换个范围，另写一条',()=>choose(t))]),btn('ghost','返回修改',()=>compose(t)))
  }
  async function save(path,payload,key) {
    if (busy || gone) return
    lock(true)
    stopSpeech()
    notice('正在提交，请稍候…')
    try {
      const result = await request(path,payload)
      if (gone) return
      if (path === 'post' ? !result.id : result.ok !== true) throw new Error()
      drafts.delete(key);routeHint=""
      const message = path === 'post' ? '已收到，回执 '+result.id.slice(0,10).toUpperCase()+'。' : path==='appeal'?'申诉已提交。':payload.keep?'已同意永久保存。审核通过并获答复后自动归档。':'已撤回永久保存。'
      lock(false)
      await load(path==='archive-remove'?()=>archive({mine:true}):mine,demo() ? '演练已保存，未真实收件。' : message)
    } catch (error) {
      if (gone) return
      lock(false)
      if (error.known) notice(error.message)
      else await load(mine,'暂时无法确认是否提交成功。请核对记录，避免重复提交。')
    }
  }
  const dateText = new Intl.DateTimeFormat('zh-CN',{
    timeZone:'Asia/Shanghai',month:'long',year:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false
  })
  const canAppeal = item => ['returned','hidden'].includes(item.status) && !item.appeal && !item.review
  function record(item,owner) {
    const who = owner ? statusLabel[item.status] || '状态待确认' : item.name
    const card = el('article','',el('h2','',title(item.topic)),
      el('p','stage',who+' · '+dateText.format(item.created)),el('p','',item.body))
    if(owner){
      const progress=item.review?'已复核':item.reply?'已答复':item.status==='returned'?(item.appeal?'已提复核':'请查看理由'):item.accepted?'小组已接办':'已收件'
      card.append(hint('回执 '+item.id.slice(0,10).toUpperCase()+' · '+progress))
      if(item.accepted)card.append(hint('接办于 '+dateText.format(item.accepted)))
    }
    if (item.reply) card.append(note(owner && item.status === 'private' ? '经办人私下回复' : '居民小组回复',item.reply,'reply'))
    if(item.answered)card.append(hint('答复于 '+dateText.format(item.answered)))
    if (owner) {
      if(item.audience==='signed'&&item.archiveRev!==undefined&&(item.archiveAllowed||['published','pending'].includes(item.status))){
        const status=item.archiveAllowed?(item.status==='returned'?'已停止展示':item.archived?'已永久归档':'已同意，审核通过并获答复后归档'):'仅本轮保留'
        card.append(hint('档案 · '+status))
        if(item.archived&&item.status==='published')card.append(btn('qaLookup','看办理进展',()=>load(()=>archive({q:item.id.slice(0,10),open:item.id}))))
        card.append(btn('ghost',item.archiveAllowed?'撤回归档同意':'选择永久归档',()=>choice(item)))
      }
      if (item.reason) card.append(note('处理理由',item.reason,'important'))
      if (item.appeal) card.append(note('我的申诉',item.appeal))
      if (item.review) card.append(note('复核结果',item.review,'reply'))
      else if (item.appeal) card.append(hint('已提交申诉，等候复核。'))
      if(item.status==='returned'&&canPost(hall.topics.find(t=>t.id===item.topic)))card.append(btn('ghost','修改后另交一条',()=>{
        const key='signed:'+item.topic
        if(drafts.get(key)&&!confirm('已有一份该议题的实名草稿。用原话覆盖这份草稿吗？'))return
        drafts.set(key,{selected:new Set(),text:item.body});routeHint='signed'
        compose(hall.topics.find(t=>t.id===item.topic))
      }))
      if (canAppeal(item)) card.append(btn('alt','对这条处理提出申诉',() => appeal(item)))
    }
    return card
  }
  function records(items,owner) {
    const list = el('div')
    const sorted = [...items].sort((a,b) => b.created-a.created)
    function next() {
      for (const item of sorted.splice(0,6)) list.append(record(item,owner))
      if (sorted.length) {
        const more = btn('alt','再看几条',() => {more.remove();next()})
        list.append(more)
      }
    }
    next()
    return list
  }
  function mine() {
    routeHint=''
    const intro = '在这里查看处理进度、小组回复和申诉结果。'
    page('我的回音','mine',intro,lead(intro),hint('本轮登记到 '+dateText.format(hall.expires)+'（北京时间）。只永久保存您另行同意归档的公开问答。'),archiveLink(),btn('alt','刷新记录',() => load(mine)),
      hall.mine.length ? records(hall.mine,true) : el('p','note','还没有提交过意见。'),
      btn('ghost','返回议事厅',()=>load(home)))
  }
  function posts(topic='') {
    routeHint=''
    const intro = '这里仅向已核验村民展示审核通过的署名意见。请勿截图外传。'
    const items = hall.posts.filter(p => !topic || p.topic === topic)
    const filters = el('details','',el('summary','',topic ? '按议题查看 · '+title(topic) : '按议题查看'),
      btn('ghost','全部议题',() => posts()))
    for (const t of hall.topics) if(!personal(t))filters.append(btn('alt',t.title,() => posts(t.id)))
    page('村内讨论','posts',intro,lead(intro),filters,
      btn('alt','刷新讨论',() => load(() => posts(topic))),
      items.length ? records(items,false) : el('p','note','暂无已发布的署名意见。'),
      btn('ghost','去选议题',topicList))
  }
  const reviewInfo = '每条退回或隐藏的发言可申诉一次。原处理人回避，由另一人线下复核，管理员代录结论。请到“我的回音”查看结果。'
  function appeal(item) {
    const key = 'appeal:'+item.id
    const field = textBox('申诉理由（限 500 字）','哪一点需要重新核实？',drafts.get(key) || '',
      text => {drafts.set(key,text);notice()},500)
    page('提出申诉','mine',reviewInfo,lead(reviewInfo),hint(title(item.topic)),summary(item.body),
      note('处理理由',item.reason || '未注明，请联系管理员。','important'),field,
      btn('primary','核对申诉内容',() => {
        const body = (drafts.get(key) || '').trim()
        if (!body || body.length > 500) return notice('请用 1 到 500 字写下申诉理由。')
        page('确认提交申诉？','mine',reviewInfo,lead(reviewInfo),summary(body),
          btn('primary',demo() ? '确认演练申诉' : '确认提交申诉',() => save('appeal',{id:item.id,body},key)),
          btn('ghost','返回修改',() => appeal(item)),btn('ghost','取消',mine))
      }),btn('ghost','返回我的回音',mine),contact())
  }
  function rules() {
    const lines = [
      ['讲自己的经历，也尊重不同意见','可以质疑方案、追问依据、批评做法。说清事情和建议，分清亲见的事实、转述和猜测。'],
      ['守住底线','不辱骂、威胁或人身攻击，不捏造事实，不泄露他人住址、电话等隐私，不刷屏。'],
      ['谁能看到','申请、举报只私下办理。意见、诉求可自己选。选“村内实名讨论”，'+routes.signed[1]+'选“只告诉小组”，'+routes.private[1]],
      ['公共问答档案',archiveGuide+'姓名、原话、答复和后续进展由境外服务永久保存。可在“我的回音”或档案中撤回，也可在微信上私信指定经办人，附上回执号。私下反映不归档。'],
      ['怎样处理','署名发言先审核。违反公约的内容可退回或发布后隐藏，处理理由请看“我的回音”。有不同意见本身不违规。'],
      ['有异议怎么办',reviewInfo+'若事情涉及经办人本人，请直接联系居民小组，由其他人员线下复核。'],
      ['议事与决策','办事申请由小组收件和回复，正式手续按具体事项另行办理。讨论意见不计为表决。']
    ]
    page('发言公约与申诉','rules',lines.flat().join('。'),...lines.map(([key,value]) => note(key,value)),
      btn('primary','到我的回音申诉',() => load(mine)),contact(),btn('ghost','返回议事厅',()=>load(home)))
  }
  $('zoom').addEventListener('click',() => pressed($('zoom'),document.body.classList.toggle('large')))
  $('listen').addEventListener('click',read)
  $('exit').addEventListener('click',leave)
  $('mine').addEventListener('click',() => load(mine))
  $('topics').addEventListener('click',() => load(topicList))
  $('posts').addEventListener('click',() => load(posts))
  $('rules').addEventListener('click',rules)
  $('logo').addEventListener('click',()=>load(home))
  $('board').addEventListener('click',()=>load(home))
  window.addEventListener('pagehide',() => { gone = true; clear() })
  window.addEventListener('pageshow',event => { if (event.persisted) location.reload() })
  load(location.hash==='#archive'?archive:location.hash === '#mine' ? mine : routeHint ? topicList : home)
})()
