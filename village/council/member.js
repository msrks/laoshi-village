// Loaded only by the same-origin forum server. Keep identity and drafts out of browser storage.
(() => {
  'use strict'
  const root = document.getElementById('member')
  if (!root) return
  const roles = {resident:'村民', verifier:'网站管理员', moderator:'初审员', reviewer:'复核员', organizer:'居民小组'}
  const labels = {
    pending:'待审核', published:'已实名发布', revise:'退回修改', hidden:'已隐藏', private:'私下反馈',
    mute1:'暂停公开发言 24 小时', mute7:'暂停公开发言 7 天', hide:'隐藏留言', publish:'通过',
    restore:'恢复原文', uphold:'维持处理'
  }
  const other = {id:'other', title:'其他意见与反馈', body:'村里还有哪些事值得一起商量？没有列入议题的建议、批评和疑问也欢迎提出。', open:true}
  const rules = ['第1条 反对意见也要留下', '第2条 就事论事', '第3条 保护每一户的隐私', '第4条 分清事实和推测',
    '第5条 不威胁，不报复', '第6条 给别人留出说话的位置', '第7条 处理只针对具体行为', '第8条 谁处理，谁回避']
  const formatTime = new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',dateStyle:'short',timeStyle:'short',hour12:false})
  const date = ms => ms ? formatTime.format(ms) : ''
  let state = null, busy = false, page = 'topics', selected = '', timer
  let cooldown = 0, generation = 0
  const topic = id => id === 'other' ? other : state.forum.topics.find(t=>t.id===id)
  // Text and form properties only, including all resident-provided content.
  function el(tag, attrs, ...children) {
    const node = document.createElement(tag)
    for (const [key,value] of Object.entries(attrs || {})) {
      if (key.startsWith('on')) node.addEventListener(key.slice(2),value)
      else if (key.startsWith('aria-')) node.setAttribute(key, value)
      else node[key] = value
    }
    node.append(...children.flat(Infinity).filter(item=>item!==null && item!==undefined && item!==false))
    return node
  }
  const box = (cls,...items) => el('div',{className:'vm-'+cls},...items)
  const h = title => el('h3',{},title)
  const p = (...v) => el('p',{},...v)
  const small = (...v) => el('p',{className:'vm-note'},...v)
  const warn = (...v) => el('p',{className:'vm-warning'},...v)
  const link = (url,text) => el('a',{href:'#'+url},text)
  const input = (name, opts) => el('input',{name,required:true,autocomplete:'off',...opts})
  const field = (title,control,help='') => el('label',{className:'vm-field'},el('span',{},title),control,
    help ? el('small',{},help) : null)
  const check = (name,title,required=true) => el('label',{className:'vm-check'},
    input(name,{type:'checkbox',required}),el('span',{},title))
  const choice = (name,choices) => el('select',{name,required:true},choices.map(([value,label])=>el('option',{value},label)))
  const text = (name, label, max=1200, value='', required=true) => {
    const area = el('textarea',{name,rows:max===1200?4:3,maxLength:max,required,value,autocomplete:'off'})
    const count = el('small',{className:'vm-count'})
    const update = () => { count.textContent = area.value.length+' / '+max }
    area.addEventListener('input',update)
    update()
    return el('label',{className:'vm-field'},el('span',{},label),area,count)
  }
  const btn = (label,onclick,cls='') => el('button',{type:'button',className:cls,onclick},label)
  const toggle = (label,...items) => el('details',{},el('summary',{},label),...items)
  const empty = label => box('empty',label)
  const note = el('div',{role:'status',className:'vm-message',tabIndex:-1,'aria-live':'polite'})
  const main = box('main')
  const errorText = (area,msg) => {
    area.textContent = msg
    area.focus({preventScroll:true})
    area.scrollIntoView({block:'nearest'})
  }
  const unsaved = except => Array.from(root.querySelectorAll('form')).some(f=>f!==except && f.dataset.changed)
  const maySwitch = except => !busy && (!unsaved(except) || confirm('还有未送出的内容。放弃这些内容并继续吗？'))
  function moveTo(newPage, id='') {
    if (!maySwitch()) return
    page = newPage
    selected = id
    render()
    const focus = (id && main.querySelector('.vm-thread h3')) || main
    focus.tabIndex=-1
    focus.focus({preventScroll:true})
    focus.scrollIntoView({block:'nearest'})
  }
  function form(caption, nodes, send) {
    const error = el('div',{role:'alert',tabIndex:-1,className:'vm-error'})
    const f = el('form',{method:'post',autocomplete:'off'},nodes,error,
      el('button',{type:'submit',className:'vm-primary'},caption))
    if (page!=='login') f.addEventListener('input', ev => {
      if (ev.target.tagName==='TEXTAREA' || ev.target.type==='text') f.dataset.changed='yes'
    })
    f.addEventListener('submit',e=>{
      e.preventDefault()
      if (!maySwitch(f)) return
      const data = Object.fromEntries(new FormData(f))
      for (const k in data) data[k]=data[k].trim()
      run(async()=>{
        const result = await send(data)
        if (!result) return
        f.reset()
        delete f.dataset.changed
        f.querySelectorAll('button').forEach(b=>{b.disabled=true})
        const [message,target] = result
        if (target) page = target
        await load(message)
      },error)
    })
    return f
  }
  async function request(path, data) {
    const headers={'X-Village-Request':'1','Content-Type':'application/json'}
    if (['act','logout','verify'].includes(path)) headers['X-Village-Account']=String(state.user.id)
    const response = await fetch('/api/'+path,{
      mode:'same-origin', credentials:'same-origin', cache:'no-store', redirect:'error', referrerPolicy:'same-origin',
      signal:AbortSignal.timeout?.(20000), headers,
      ...(data ? {method:'POST',body:JSON.stringify(data)} : {})
    })
    const result = await response.json()
    if (!response.ok) {
      const err = new Error(result.error || '请求未完成')
      err.status = response.status
      throw err
    }
    return result
  }
  async function run(fn, target=note) {
    if (busy) return
    busy=true
    target.textContent=''
    root.setAttribute('aria-busy','true')
    try { await fn() }
    catch (ex) {
      if (ex.status===401 && state?.user) {
        state=null
        main.replaceChildren(btn('重新登录',()=>run(()=>load()),'vm-primary'))
        errorText(note,'登录已过期或账号已切换。本次操作未完成，请重新载入并核对账号。')
      } else errorText(target, ex.status ? ex.message : '未能确认请求结果。请检查网络，刷新核实后再尝试。')
    } finally {
      busy=false
      root.removeAttribute('aria-busy')
    }
  }
  async function load(message='') {
    const id = ++generation
    try {
      const fresh = await request('state')
      if (id !== generation) return
      if (state?.user && state.user.id !== fresh.user?.id) {
        selected=''
        page='topics'
      }
      state=fresh
      render()
      if (message) errorText(note,message)
    } catch {
      state=null
      main.replaceChildren(btn('重新载入',()=>run(()=>load()),'vm-primary'))
      errorText(note,(message ? message+'　' : '')+'暂时无法读取议事厅，请重新载入。')
    }
  }
  const act = async(action,input,success,target) => {
    const result = await request('act',{action,input})
    return [success+(result.id && action==='post'?'　留言号 '+result.id:''),target]
  }

  function login() {
    page='login'
    const demo=state.mode==='test'
    const phone = input('phone',{type:'tel',maxLength:14,placeholder:demo?'例如 13800000005':'11 位大陆手机号',
      pattern:demo?'1380000000[1-9]':'(\\+86)?1[3-9][0-9]{9}'})
    const code = input('code',{inputMode:'numeric',pattern:'[0-9]{6}',maxLength:6,autocomplete:'one-time-code',placeholder:'6 位数字'})
    const privacy=check('privacy',['我已阅读并同意',link('privacy','《个人信息处理说明》'),'，同意按说明进行手机验证和身份核验。'])
    const agree = privacy.querySelector('input')
    const smsStatus=el('div',{role:'status',tabIndex:-1,className:'vm-message'})
    const countdown = () => {
      const seconds = Math.ceil((cooldown-Date.now())/1000)
      send.disabled = seconds>0
      send.textContent = seconds>0 ? seconds+' 秒后重发' : '获取验证码'
      if (seconds<=0) clearInterval(timer)
    }
    const send = btn('获取验证码',async()=>{
      if (!phone.reportValidity() || !agree.reportValidity() || busy || Date.now()<cooldown) return
      send.disabled=true
      const number=phone.value
      await run(async()=>{
        const result=await request('code',{phone:number})
        cooldown=Date.now()+1000*(result.retryAfter||60)
        smsStatus.textContent=state.mode==='test'?'测试验证码已生成，请查看本地测试终端。':'验证码已发送，5 分钟内有效。请勿转发。'
        timer=setInterval(countdown,1000)
        code.focus()
      },smsStatus)
      countdown()
    },'vm-alt')
    countdown()
    return box('login',
      box('info',h('手机注册与登录'),p(demo?'请选择上方的测试账号。新用户请填写对应的测试姓名，已有账号可不填。验证码仅在本地测试终端显示。':
        '首次使用请填写真实姓名。手机验证后，网站管理员会核对村民身份。再次登录只需手机号和验证码。'),
        p('实名发言经审核后，已核验村民能看到姓名和留言。私下反馈由管理员去掉身份线索，再转给居民小组。'),
        small('每一条都由您单独选择。请勿填写身份证号或上传住房材料。'),
        link('appeal','无法登录或需要申诉？')),
      form('注册或登录',[
        field(demo?'测试手机号':'手机号（+86）',phone),
        field(demo?'测试姓名（首次注册或重新申请时填写）':'真实姓名（首次注册或重新申请时填写）',
          input('name',{required:false,maxLength:60,...(demo?{pattern:'测试[甲乙丙丁戊己庚辛壬]'}:{})})),
        privacy,box('code',field('短信验证码',code),send),smsStatus,
        check('terms',['我已阅读并同意遵守',link('covenant','《发言公约》'),'（版本 ',state.version,'）。'])
      ], async d=>{
        await request('login',{phone:d.phone,code:d.code,name:d.name,terms:d.terms ? state.version : '',privacy:!!d.privacy})
        return ['已登录。','topics']
      }))
  }


  const isMuted=()=> state.forum.mutedUntil>Date.now()
  const statement = post=>el('p',{className:'vm-body'},post.body)
  const subtitle = post=>small([topic(post.topicId)?.title,'留言 '+post.id,date(post.createdAt)].filter(Boolean).join(' · '))
  const serverDecision = post=>[
    post.rule && p('处理依据　',post.rule),
    post.reason && p('处理说明　',post.reason),
    post.until ? small('原定暂停发言至 '+date(post.until)+'（北京时间）') : null
  ]
  // A single consent is bound to one text in one channel. Editing that text clears it.
  function consentForm(caption, nodes, consent, send) {
    const checkbox=consent.querySelector('input')
    const f=form(caption,[...nodes,consent],d=>checkbox.checked && send(d))
    f.querySelector('textarea').addEventListener('input',()=>{checkbox.checked=false})
    return f
  }
  function composer(t,initial='',privateOnly=false) {
    const signer=state.user.name
    if (!privateOnly && !signer) return warn('未能读取您的核验姓名，请先刷新或联系管理员核对。')
    const consent=privateOnly ?
      check('privateConsent','我同意网站管理员查看本条原文和我的姓名，去掉身份线索后再转给居民小组。') :
      check('publicConsent',['我同意本条审核通过后，将我的真实姓名“',el('strong',{},signer),'”和原文一起展示给所有已核验村民。'])
    return consentForm(privateOnly?'私下交给管理员':'实名提交审核',[
      privateOnly ? p('除您本人外，只有网站管理员能看到您的姓名和这条原文。小组只收到管理员整理后的内容，用转办号回复。其他村民看不到。') :
        p('本条将以 ',el('strong',{},signer),' 的名字发言。姓名有误请先联系管理员。'),
      small(privateOnly?'请尽量省去可识别个人的细节。即使隐去了姓名，熟人也可能从事情经过猜出身份。':
        '不同意见和监督都欢迎。请就事论事，不作人身攻击。实名发言可能被他人截图或转述。'),
      text('body',privateOnly?'私下反馈的内容':'我的发言',1200,initial),
      small('勿填写联系方式、证件号或可辨认家庭的细节。两次发言或反馈请间隔 10 秒。')
    ],consent,d=>{
      if (!confirm(privateOnly?'确认将本条私下交给网站管理员，去掉身份线索后再转给小组？':
        '确认署名“'+signer+'”提交？审核通过后，所有已核验村民都能看到您的姓名和这条留言。')) return
      const permission=privateOnly ? {privateConsent:!!d.privateConsent} : {publicConsent:!!d.publicConsent}
      return act('post',{topicId:t.id,body:d.body,private:privateOnly,...permission},
        privateOnly?'已交网站管理员，请在“我的记录”查看转办进度和回复。':'已送交审核，可在“我的记录”查看进展。','mine')
    })
  }
  function report(post) {
    if (state.forum.mine.some(item=>item.id===post.id)) return small('我的留言')
    if (state.forum.myReports?.some(r=>r.id===post.id && r.status==='pending')) return small('已举报，可在“我的记录”查看进展。')
    return toggle('举报这条留言',form('提交举报',[
      small('请说明哪句话可能违反公约。举报不会显示给其他村民。'),
      text('reason','举报理由',500)
    ],d=>act('report',{id:post.id,reason:d.reason},'已提交举报，可在“我的记录”查看处理结果。','mine')))
  }
  function discussion(t) {
    const posts=state.forum.posts.filter(x=>x.topicId===t.id)
    return box('thread',
      box('info',h(t.title),statement(t),
        t.id!=='other' && small(t.open?'正在征求意见':'暂未开放实名留言。仍可选择“私下反馈”补充意见。'),
        t.summary && box('answer',el('strong',{},'小组回应与后续安排'),p(t.summary))),
      box('options',
        t.open && !isMuted() && toggle(['实名发言',el('small',{},'审核后向已核验村民显示姓名和原文')],composer(t)),
        toggle(['私下反馈',el('small',{},'管理员隐去身份后转交小组')],composer(t,'',true))),
      h('实名留言 · '+posts.length),
      posts.length ? posts.map(post=>box('item',box('line',el('strong',{},post.name),
        small('留言 '+post.id+' · '+date(post.createdAt))),statement(post),report(post))) : empty('暂时没有已发布的留言。'))
  }
  function topicView() {
    const topics=state.forum.topics
    if (!topics.length) return box('topic',empty('还没有议题，可以先提出其他建议。'),btn('其他意见',()=>moveTo('other'),'vm-alt'))
    const t=topics.find(x=>x.id===selected) || topics.find(x=>x.open) || topics[0]
    selected=t.id
    return box('topics',el('nav',{'aria-label':'选择议题'},topics.map(x=>{
      const button=btn('',()=>{ if (x.id!==selected) moveTo('topics',x.id) })
      button.append(el('span',{},x.title),el('small',{},x.open?'征集意见':'未开放'))
      button.setAttribute('aria-pressed',String(x.id===selected))
      return button
    })),discussion(t))
  }
  function personal() {
    const {mine,myReports}=state.forum
    return box('stack',
      h('我的留言与反馈'),
      small('时间均为北京时间。公开发言受限时仍可申诉、举报或私下反馈。',link('appeal','查看处理与申诉规则')),
      mine.length ? mine.map(item=>{
        const t=topic(item.topicId)
        const canAppeal=['revise','hidden'].includes(item.status) && !item.appealStatus
        return box('item',subtitle(item),el('strong',{},labels[item.status]||item.status),statement(item),
          serverDecision(item),
          item.private && box('answer',item.forwardedAt ?
            small('管理员已隐去身份并转交小组 · '+date(item.forwardedAt)) : small('等待管理员去掉身份线索后转交小组。'),
            item.reply ? [el('strong',{},'小组回复'),p(item.reply),small(date(item.repliedAt))] : null),
          item.appealStatus && box('answer',el('strong',{},item.appealStatus==='pending'?'申诉待复核':'已完成复核'),
            p('我的申诉　',item.appealReason),
            item.reviewDecision && p('复核决定　',labels[item.reviewDecision]),
            item.appealResult && p('复核说明　',item.appealResult)),
          item.status==='revise' && t?.open && !isMuted() && toggle('修改后另行实名提交',composer(t,item.body)),
          canAppeal && toggle('提出申诉',form('交由其他人员复核',[
            small('请说明原处理哪里有误，也可以提出回避请求。'),text('reason','申诉理由',500)
          ],d=>act('appeal',{id:item.id,reason:d.reason},'申诉已提交，请在本页查看复核结果。'))))
      }) : empty('还没有留言或反馈。'),
      h('我的举报'),myReports?.length ? myReports.map(r=>box('item',subtitle(r),p('举报理由　',r.reason),
        r.status==='resolved' ? box('answer',small('已处理 · '+date(r.resolvedAt)),p(r.feedback)) : small('等待处理'))) : empty('还没有举报记录。'))
  }
  function verification() {
    const records=state.pending||[]
    return box('stack',h('村民核验'),
      small('对照有效名册或当面核实。只填写小组分配的唯一成员编号，禁止使用身份证号、手机号或住宅地址作为编号。名单不得转发。'),
      !records.length ? empty('没有待核验的申请。') : records.map(u=>{
        const decision=choice('decision',[['','选择处理方式'],['approve','核验通过'],['reject','退回补充']])
        const memberKey=input('memberKey',{maxLength:80,required:false})
        const reason=text('reason','退回原因（退回时必填，请勿写入联系方式或证件号）',240,'',false)
        decision.addEventListener('change',()=>{
          memberKey.required=decision.value==='approve'
          reason.querySelector('textarea').required=decision.value==='reject'
        })
        return box('item',el('strong',{},u.name),p(u.phone+' · '+u.alias),form('确认核验结果',[
          field('核验结果',decision),field('成员编号（通过时必填）',memberKey),reason
        ],async d=>{
          const approve = d.decision==='approve'
          if (!confirm(approve?'确认已核对本人和成员编号，通过核验？':'确认退回并向申请人说明原因？')) return
          await request('verify',{id:u.id,approve,reason:d.reason,memberKey:approve?d.memberKey:''})
          return ['核验结果已记录。']
        }))
      }))
  }
  function privateQueue() {
    const records=state.forum.privateQueue||[]
    return box('stack',h('私下反馈转办'),
      small('姓名和原文仅供网站管理员处理。不得转发、截图或向小组透露反馈人。本人涉及此事或有利害关系时，请交由其他管理员办理。'),
      !records.length ? empty('暂时没有待转办的私下反馈。') : records.map(post=>box('item',
        subtitle(post),toggle('查看身份和原文，办理转交',
          box('confidential',el('strong',{},post.name),statement(post)),
          consentForm('转交居民小组',[
            p('请另写一份忠实于原意的摘要，保留批评、理由和诉求。小组只收到议题、摘要、转办时间和独立转办号。'),
            small('去掉姓名、称呼、编号、联系方式、具体地址、亲属关系和能认出个人的经历。无法安全转述时请先线下核实。'),
            text('redacted','给居民小组的摘要')
          ],check('confirmed','我已逐句核对，隐去能识别个人的细节，保留反馈原意，且无须回避。'),d=>{
            if (!confirm('只转交以下摘要，请再次核对身份线索和原意。\n\n'+d.redacted)) return
            return act('forward',{id:post.id,redacted:d.redacted,confirmed:!!d.confirmed},'摘要已转交。小组可通过转办号回复。')
          })))))
  }
  function moderation() {
    const records=state.forum.queue||[]
    return box('stack',h('发言初审与举报'),
      small('保护不同意见和监督。只处理具体违规行为。本人、近亲属或存在利益关系的事项请交其他人员处理。'),
      !records.length ? empty('没有待审留言。') : records.map(post=>{
        const reports=post.reports||[]
        const decision=choice('decision',[['','选择处置方式'],['publish',reports.length?'保留原文':'通过发布'],['revise','退回修改'],
          ['hide','隐藏留言'],['mute1','隐藏并暂停公开发言 24 小时'],['mute7','隐藏并暂停公开发言 7 天']])
        const rule=choice('rule',[['','选择具体条款'],...rules.map(v=>[v,v])])
        const reason=text('reason','具体依据及理由',500)
        decision.addEventListener('change',()=>{
          const required=decision.value!=='publish'||reports.length>0
          rule.required=required
          reason.querySelector('textarea').required=required
        })
        return box('item',subtitle(post),el('strong',{},post.alias+' · '+labels[post.status]),statement(post),
          reports.map(r=>box('answer',small('举报 · '+date(r.createdAt)),p(r.reason))),
          toggle('初审处理',form('确认处置',[
            small('有举报或未予直接发布时，请说明条款、违反的具体内容和处理理由。理由可能反馈给当事人，请勿写入举报人信息。'),
            field('处理决定',decision),field('公约依据',rule),reason,
            check('recuse','我与此事没有利害关系，无须回避。')
          ],d=>{
            if (!confirm('确认处理留言 '+post.id+'，'+decision.selectedOptions[0].textContent+'？')) return
            return act('moderate',{id:post.id,decision:d.decision,rule:d.rule,reason:d.reason},'已完成处理。')
          })))
      }))
  }
  function appeals() {
    const records=state.forum.appeals||[]
    return box('stack',h('独立复核'),small('请核对原文、公约与申诉。参与原处理或存在利害关系时，请交其他复核员办理。'),
      !records.length ? empty('没有待复核的申诉。') : records.map(post=>box('item',
        subtitle(post),el('strong',{},post.alias),statement(post),p('原处理　',labels[post.decision]||labels[post.status]),
        serverDecision(post),box('answer',small('申诉 · '+date(post.appealedAt)),p(post.appealReason)),
        toggle('办理复核',form('确认复核结果',[
          field('复核决定',choice('decision',[['','选择复核决定'],['uphold','维持原处理'],['restore','撤销原处理并恢复原文'],['revise','退回修改']])),
          text('reason','复核理由',500),check('recuse','我未参与原决定，也无须回避。恢复原文前会确认内容适合发布。')
        ],d=>{
          if (!confirm('确认提交复核决定，'+labels[d.decision]+'？')) return
          return act('review',{id:post.id,decision:d.decision,reason:d.reason},'复核结果已记录。')
        })))))
  }


  function agenda() {
    return box('stack',h('管理议题'),
      toggle('设置新议题',form('创建议题',[
        field('议题名称',input('title',{maxLength:80})),
        text('body','背景、待讨论的问题与意见用途')
      ],d=>act('topic',{title:d.title,body:d.body},'新议题已创建。准备好后请勾选“开放村民留言”并更新议题。'))),
      small('本区发布的议题和回应对所有已核验村民可见。请去除个人信息。讨论不能代替正式决策。'),
      state.forum.topics.map(t=>toggle(t.title+' · '+(t.open?'开放中':'未开放'),
        statement(t),form('更新议题',[
          el('label',{className:'vm-check'},input('open',{type:'checkbox',required:false,checked:t.open}),'开放村民留言'),
          text('summary','意见汇总、小组回应与后续安排',1200,t.summary||'',false),
          small('请保留不同意见，说明采纳与未采纳的理由、尚待核实的事项及下一步时间。')
        ],d=>{
          if (!confirm(d.open?'确认更新回应，并接受留言？':'确认更新回应，并停止接收本议题的新公开留言？仍可私下反馈。')) return
          return act('setTopic',{id:t.id,open:!!d.open,summary:d.summary},'议题状态和回应已更新。')
        }))))
  }
  function inbox() {
    const records=state.forum.inbox||[]
    return box('stack',h('小组收件'),small('这里是管理员隐去身份后的摘要。不追问或推测反馈人身份。请勿转发，涉及本人利益时请回避。'),
      !records.length ? empty('暂时没有转办的反馈。') : records.map(post=>box('item',
        el('strong',{},topic(post.topicId)?.title),small('转办号 '+post.id+' · 转入时间 '+date(post.createdAt)),
        statement(post),post.reply ? box('answer',small('已回复 · '+date(post.repliedAt)),p(post.reply)) :
        toggle('通过转办号回复',form('发送回复',[text('body','回应该条反馈（可回复一次）')],d=>{
          if (!confirm('确认通过转办号回复？系统会把回复送到反馈人的“我的记录”。')) return
          return act('reply',{id:post.id,body:d.body},'回复已发送。')
        })))))
  }
  function account(user) {
    return box('account',box('line',el('strong',{},user.name||user.alias),small(roles[user.role]||'村民')),
      box('line',btn('刷新',()=>{ if (maySwitch()) run(()=>load('已刷新。')) }),
        btn('退出登录',()=>{
          if (!maySwitch()) return
          run(async()=>{
            await request('logout',{})
            main.replaceChildren()
            state=null
            selected=''
            cooldown=0
            await load('已退出。')
          })
        })))
  }
  function member(user) {
    if (user.terms !== state.version) {
      return box('stack',account(user),h('请重新确认发言公约'),
        p('公约已更新。请先退出，阅读新版公约后重新登录。'),link('covenant','查看当前版本'))
    }
    if (user.status!=='verified' || !state.forum) {
      const rejected=user.status==='rejected'
      return box('stack',account(user),h(rejected?'需要补充核验信息':'等待村民身份核验'),
        user.reason && warn(user.reason),
        p(rejected?'请按核验意见补充。若需更正姓名，请先退出，再填入正确姓名登录，重新申请核验。':
          '通过核验后可查看村民留言和发言。请稍后刷新。村民身份核验不认定宅基地申请资格。'),
        link('appeal','如何反映核验问题'))
    }
    const tabs=[
      ['topics','讨论议题',topicView],['other','其他意见',()=>discussion(other)],['mine','我的记录',personal]
    ]
    if (user.role==='verifier') tabs.push(['verify','村民核验',verification],['private','私下反馈转办',privateQueue])
    if (user.role==='moderator') tabs.push(['moderate','发言初审',moderation])
    if (user.role==='reviewer') tabs.push(['review','申诉复核',appeals])
    if (user.role==='organizer') tabs.push(['agenda','管理议题',agenda],['inbox','小组收件',inbox])
    const active=tabs.find(([key])=>page===key)||tabs[0]
    page=active[0]
    return box('open',account(user),isMuted() && warn('公开发言暂停至 '+date(state.forum.mutedUntil)+'（北京时间）。仍可举报、申诉和私下反馈。'),
      el('nav',{className:'vm-tabs','aria-label':'议事功能'},tabs.map(([key,label])=>{
        const button=btn(label,()=>{if (page!==key) moveTo(key)})
        button.setAttribute('aria-pressed',String(key===page))
        return button
      })),active[2](),
      box('line',link('covenant','发言公约'),link('appeal','举报与申诉办法'),link('privacy','个人信息处理说明')))
  }
  function render(){
    clearInterval(timer)
    note.textContent=''
    main.replaceChildren()
    if (state.mode==='test') {
      main.append(warn('测试环境　仅使用虚构资料，请勿填写真实姓名、电话或家庭情况。'))
      if (!state.user) main.append(toggle('查看测试账号和对应姓名',small('以下号码仅用于本地演示。请勿拨打或发送短信。'),
        el('ul',{},[...'甲乙丙丁戊己庚辛壬'].map((suffix,i)=>
          el('li',{},'1380000000'+(i+1)+'　测试'+suffix+'　'+(['网站管理员','初审员','复核员','居民小组','已核验村民'][i]||'新用户'))))))
    }
    main.append(state.user ? member(state.user) : login())
  }
  main.tabIndex=-1
  document.querySelectorAll('a[data-pick][href="#member"]').forEach(anchor=>{
    anchor.addEventListener('click',event=>{
      const id=anchor.dataset.pick
      if (!state?.forum) {
        selected=id
        return
      }
      event.preventDefault()
      moveTo(id==='other'?'other':'topics',id)
    })
  })
  root.replaceChildren(note,main)
  note.textContent='正在读取议事厅…'
  window.addEventListener('pagehide',()=>{
    generation++
    state=null
    clearInterval(timer)
    main.replaceChildren()
    note.textContent=''
  })
  window.addEventListener('pageshow',e=>{ if (e.persisted) location.reload() })
  run(()=>load())
})()

