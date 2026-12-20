import {wechat,routeLinks} from './engage.mjs'
import {directory} from './directory.mjs'
import {projectChoices,projectMenu} from './support.mjs'
// Navigation follows the village's hand-drawn directory. The same links work
// on touch screens, from the keyboard, and without client-side JavaScript.
const ways = [
  ['volunteer','志愿者招募','Volunteers Wanted',
    '说说你愿意帮忙做什么，哪天有空。','Tell us how you could help and when you are free.'],
  ['donate','捐款支持咨询','Project support enquiries',
    '先了解项目需要。图书物资请先联系，本站不收款。','Check project needs before sending supplies. We do not take payments.'],
  ['appointment','参访预约','Visiting Appointment',
    '先商量日期、人数和想看的地方，确认后再出发。','Discuss the date, group size and interests before travelling.']
]

const groups=[
  {id:'village',title:['走进老市','Our village'],links:[
    ['about','老市村介绍','About Laoshi'],
    ['organization','社区组织架构','Community organisation'],
    ['finance','财务公示','Financial disclosures'],
    ['announcements','社区公告','Community notices'],
    ['articles','村庄故事','Village stories'],
    ['ecology-diversity','自然生态','Natural environment']
  ],matching:['history']},
  {id:'school',title:['自然学校','Nature school'],links:[
    ['nature-school','自然学校介绍','About the school'],
    ['library','平民书馆','Pingmin Library'],
    ['community-garden','社区花园计划','Community garden'],
    ['salt-conservation-center','老市盐田','Laoshi salt fields'],
    ['activities-at-nature-school','全部活动','All activities'],
    ['activities-at-nature-school','正在招募的活动','Open for registration','#recruiting',true],
    ['activities-at-nature-school','往期活动','Past activities','#past',true]
  ]},
  {id:'festival',title:['酸豆节','Tamarind festival'],links:[
    ['tamarind-festival','酸豆节介绍','About the festival'],
    ['tamarind-festival','往届回顾','Past festivals','#festival-archive']
  ],matching:['events']},
  {id:'service',title:['老市公仆志','Village service'],links:[
    ['gongpuzhi','历届履职纪实','Terms in office'],
    ['salt-154','154亩盐田，近三十年的抗争','The 154 mu of salt fields']
  ]},
  {id:'forum',title:['村民议事厅','Village forum'],direct:'forum'},
  {id:'support',title:['支持我们','Support us'],links:ways.map(row=>row.slice(0,3))}
]

export const homepage=ctx=>directory(groups,ways,ctx)

export function navigation({slug,t,href,icon}) {
  const current=(dest)=>slug===dest?' aria-current="page"':''
  const item=([dest,cn,en,hash='',sub=false])=>dest==='donate'
    ?projectMenu({t,href,icon})
    :`<a href="${href(dest)}${hash}"${hash?'':current(dest)}${sub?' class="subitem"':''}>${t(cn,en)}</a>`
  const group=(cn,en,links,matching=[])=>{
    const isActive=[...links.map(row=>row[0]),...matching].some(path=>slug===path||slug.startsWith(path+'/'))
    return `<details class="navgroup${isActive?' here':''}"><summary>${t(cn,en)}${icon('expand')}</summary><div class="navpanel">${links.map(item).join('')}</div></details>`
  }
  return item(['','首页','Home'])+groups.map(({title,links,direct,matching})=>
    direct ? item([direct,...title]) : group(...title,links,matching)
  ).join('')
}

// Keep transactions and personal data off this public, static website.
export function participate({slug,t,link,copy,icon,img,href}) {
  const content={
    volunteer:[
      '志愿者招募','Volunteers Wanted','reading',
      '愿意来帮忙？请通过老市居民小组公众号联系村里，告诉我们你想做的事和可以参与的时间。','Contact the residents’ group on WeChat with your interests and availability.',
      '你好，我想在老市村做志愿者。我愿意帮忙做____，可以参加的时间是____。请问村里近期有什么需要？','Hello, I would like to volunteer in Laoshi. I can help with ____ and am available ____. What does the village need?',
      '先看看村里的义工分组','Explore the volunteer groups','#groups'
    ],
    donate:[
      '捐款支持咨询','Project support enquiries','shelves',
      '这里可以咨询项目需要。图书物资请先确认清单和交接方式。机构合作涉及经费，须先书面确认接收主体、用途、预算和公示安排。本站不发起公开募捐，不收款，请勿向个人账户转账。','Ask what is needed before sending any materials. Funding partnerships require written agreement on the recipient, purpose, budget and reporting. This site does not solicit or accept payments. Do not transfer funds to individuals.',
      '你好，我想了解老市村的____项目。请问目前有什么需要？我可以提供____。','Hello, I am interested in ____ in Laoshi. What is currently needed? I could offer ____.',
      '查看村里以往的财务公示','Read the village’s financial reports',''
    ],
    appointment:[
      '参访预约','Visiting Appointment','bridge',
      '想来村里走走、参观平民书馆或参加自然学校的活动？请先通过公众号和村里商量日期、人数与接待安排，收到回复确认后再出发。','To visit the village, the library or the school, contact your hosts on WeChat with a date and group size. Please wait for confirmation before travelling.',
      '你好，我们想在____月____日来老市村，一共____人。想参访____，请问当天方便接待吗？在哪里集合？','Hello, our group of ____ would like to visit Laoshi on ____ to see ____. Can you host us, and where should we meet?',
      '查看地址与交通指南','Directions to Laoshi',''
    ]
  }[slug]
  const [cn,en,photo,lead,intro,sample,example,label,enLabel,anchor]=content
  const volunteer=slug==='volunteer'
  const destination=volunteer?'volunteer':slug==='donate'?'finance':'travel-information'
  return `<section class="participate${slug==='donate'?' giving':''}" id="join">
    ${volunteer?'':`<div class="visitphoto">${img(photo,'cover')}</div>`}
    <div>${volunteer?`<h2>${t(cn,en)}</h2>`:`<h1>${t(cn,en)}</h1>`}
      <p>${t(lead,intro)}</p>
      ${routeLinks({t,href,icon},volunteer?['garden-help']:slug==='donate'?['books','cooperate']:['study'])}
      ${slug==='donate'?projectChoices({t,href,icon,copy}):''}
      <div class="sample"><p>${t(sample,example)}</p>${copy(t(sample,example),t('复制咨询文字','Copy this message'))}</div>
      <a class="action" href="${href('contact')}?inquiry=${volunteer?'volunteer':slug==='donate'?'cooperate':'visit'}#contact">${t('给老市留言','Write to Laoshi')}${icon('arrow')}</a>
      ${wechat({t,icon,copy})}
      ${link('announcements',t('查看社区公告','Community notices'),'action',icon('arrow'))}
      <a class="more" href="${volunteer?'':href(destination)}${anchor}">${t(label,enLabel)}${icon('arrow')}</a>
    </div>
  </section>`
}
