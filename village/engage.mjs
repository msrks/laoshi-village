import {notices} from './archive.mjs'

// Dates on reports describe events. Published articles use the original MDX date and URL.
function fromNotice(id) {
  const item=notices.find(n=>n.id===id)
  if(!item) throw Error('Missing WeChat notice '+id)
  return {date:item.date, original:item.url}
}

// The account identifier comes from the village's original festival invitations.
const account='海头镇老市居民小组'
const profile='https://mp.weixin.qq.com/mp/profile_ext?action=home&amp;__biz=Mzg3MDg5ODQ1Mw==#wechat_redirect'

const firstMeeting={
  date:'2026-12-12',page:'community-garden',anchor:'garden-news',
  title:['老市姐妹花园第一次会议，商量给孩子们办个“童乐园”','A first meeting to plan a play and reading space in Laoshi'],
  lead:['谭雅云、王玲和梁宝霞想给孩子和老人找个常见面的地方。下一步先和村里商量防洪楼一楼怎么用。','Tan Yayun, Wang Ling and Liang Baoxia will first discuss the use of the flood control building with the village.']
}

export const updates=[
  firstMeeting,
  {
    ...fromNotice('261020'),page:'community-garden',anchor:'first-walk',by:'村民小谭',
    title:['老市社区花园项目第一期记录','The first community garden walk'],
    lead:['回看 2025 年 7 月 22 日的座谈和踏勘。村民和设计师沿着村路走，聊起老树、花草和大家歇脚的地方。','On 22 July 2025, neighbours and designers walked the village paths and talked about trees, gardens and places to rest.']
  },
  {
    ...fromNotice('260513'),page:'salt-154',anchor:'YT-07',by:'老市居民小组',
    title:['守得云开见月明：老市村154亩盐田土地维权的三十年长征','Thirty years of work on the 154 mu of salt fields'],
    lead:['居民小组在文中公布已领证的消息，回顾四任村长和乡亲们为盐田奔走的经过。','The residents’ group reported receiving the certificate and recalled the work of villagers and four successive village heads.']
  },
  {
    ...fromNotice('260124'),page:'gongpuzhi/2017-2026',anchor:'letter',by:'海头平民书馆',
    title:['谭村长手记：关于老市村8年治理的答卷与反思 —— 写给2026老市村的新年献词','Tan Xiyun’s New Year reflections on eight years of village governance'],
    lead:['湿地、民宿、酸豆节和自然教育怎样连起来？怎样让更多乡亲愿意开口说出自己的想法？','How could the wetlands, guesthouses, festival and nature school work together? What would help neighbours speak up?']
  }
].sort((a,b)=>b.date.localeCompare(a.date))

export function originalLink(anchor,t) {
  const item=updates.find(u=>u.anchor===anchor)
  if(!item?.original) throw Error('Missing WeChat source for '+anchor)
  return `<a href="${item.original}" target="_blank" rel="noopener noreferrer">${t('阅读微信原文','Read the original on WeChat')}</a>`
}

const dateLabel=(iso,t)=>{
  const [year,month,day]=iso.split('-')
  return `<time datetime="${iso}">${t(`${year}年${+month}月${+day}日`,iso)}</time>`
}
const destination=(item,href)=>href(item.page)+'#'+item.anchor
export function latest({t,href,icon}) {
  const item=updates[0]
  return `<aside class="village-news">
    <a class="latest-story" href="${destination(item,href)}"><span>${t('村里近况','Village news')}　${dateLabel(item.date,t)}</span><strong>${t(...item.title)}</strong></a>
    <a class="more" href="${href('announcements')}">${t('更多动态','More news')}${icon('arrow')}</a>
  </aside>`
}
export function recentRow(item,{t,href,icon,esc}){
  if(item.original && !/^https:\/\/mp\.weixin\.qq\.com\/s[/?]/.test(item.original)) throw Error('Check WeChat source '+item.date)
  const row=`<a class="news-entry" data-year="${item.date.slice(0,4)}" href="${destination(item,href)}">
    <span class="entry-mark">${dateLabel(item.date,t)}<span>${item.by?t('公众号摘编','WeChat digest'):t('项目简报','Project news')}</span></span>
    <span class="entry-story"><strong>${t(...item.title)}</strong><span>${t(...item.lead)}</span>
    ${item.by?`<small>${t('原文署名','By')} <span lang="zh-Hans">${item.by}</span></small>`:''}</span>
    <span class="entry-link">${t('站内阅读','Read here')}${icon('arrow')}</span>
  </a>`
  if(!item.original) return row
  return `<div class="news-pair" data-year="${item.date.slice(0,4)}">${row.replace(/ data-year="\d{4}"/,'')}<a class="more" href="${esc(item.original)}" target="_blank" rel="noopener noreferrer">${t('微信原文','WeChat original')}${icon('out')}</a></div>`
}

export function wechat({t,copy,icon},full=false) {
  return `<div class="village-wechat">
    <div><strong>${t('微信公众号','WeChat account')} · <span lang="zh-Hans">${account}</span></strong>
    <p>${t('打不开时，在微信里搜上面的全名，选“公众号”。','If the link fails, search for the Chinese name in WeChat under Official Accounts.')}${full?t(' 这里选登部分文章，更多近况请看公众号。',' For the latest posts, check WeChat. We feature a selection here.'):t(' 想联系村里，请从公众号主页发消息。',' Message the village through the account profile.')}</p></div>
    <div><a class="action" href="${profile}" rel="noopener noreferrer" target="_blank">${t('微信打开公众号','Open in WeChat')}${icon('out')}</a>${copy(account,t('复制公众号名','Copy account name'))}</div>
  </div>`
}

const routes=[
  {
    id:'garden-help',label:['社区花园协作','Help with the garden'],
    text:['想种花、陪孩子读书，还是帮忙整理活动空间？说说你能做什么、哪天有空，方便长期参加还是只来一次。请先等村里确认时间和地点。','Tell us what you could do, from gardening to reading with children, and whether you could join once or regularly. Wait for a time and place before coming.'],
    template:['你好，我想参加社区花园。我能帮忙做____，有空的时间是____，可以参加____次。请问近期需要人手吗？','Hello, I can help the garden team with ____ on ____. I can join ____ times. Would that be useful?'],
    page:'community-garden',link:['看花园进展','Garden news']
  },
  {
    id:'study',label:['自然教育与研学','Plan a learning visit'],
    text:['请说清学校或团队、年龄段、人数、备选日期和想学的内容。潮滩观察、盐田走访等活动要先商量天气、潮汐、带队照护、费用和接待条件。双方确认后再安排行程。','Share your school or group, ages, numbers, possible dates and learning goals. Confirm the weather, tides, supervision, costs and hosting arrangements before booking travel.'],
    template:['你好，我们是____，想在____或____来老市村了解____。学生约____岁，共____人，带队老师____人。请问能否接待，有哪些准备和费用？','Hello, we are ____ and would like to explore ____ on ____ or ____. We have ____ students aged ____ and ____ adults. Could you host us? What should we prepare and what are the costs?'],
    page:'nature-school',link:['认识自然学校','Explore the nature school']
  },
  {
    id:'books',label:['共拟书单与物资清单','Suggest books or supplies'],
    text:['先推荐一本书或一件玩具，写清年龄、用途、数量和新旧情况。也可以只推荐书目。请先等小组核对需要、接收人和交接方式，确认前不寄送。村庄地址仅供参访。','Suggest a title or item, suitable age, purpose, quantity and condition. A book idea alone is welcome. Wait for confirmation of the need, recipient and handover. The village address is for visitors only.'],
    template:['你好，我推荐____，适合____岁的孩子，因为____。如有需要，我能提供____，新旧情况是____。村里需要吗？如需要，请先确认交接方式。','Hello, I suggest ____ for ages ____ because ____. I can offer ____ items in ____ condition. Are they needed? Please confirm how to hand them over first.'],
    page:'community-garden',link:['看童乐园的设想','Read about the proposed children’s space']
  },
  {
    id:'cooperate',label:['机构与项目合作','Discuss a partnership'],
    text:['请介绍机构、希望一起做的事、资源或预算、期限和附带条件。涉及经费，先确认合作和接收主体、用途、分工、预算、凭据与公示方式，并书面约定。未经双方确认，请勿以村里名义宣传或筹款。本站不发起公开募捐，不收款，请勿向个人账户转账。','Describe your organisation, proposal, resources or budget, timing and conditions. Before any funding, agree in writing on the parties, recipient, purpose, responsibilities, budget, records and reporting. Do not use the village name for publicity or fundraising without agreement. This site does not solicit or accept payments. Do not transfer funds to individuals.'],
    template:['你好，我们是____，希望与老市村一起做____，计划时间是____，能提供____，合作条件是____。请问村里是否需要，方便和谁沟通？','Hello, our organisation ____ proposes ____ in partnership with Laoshi during ____. We can contribute ____ on these terms ____. Is this needed, and whom should we contact?'],
    page:'finance',link:['查看历年财务公示','Past financial disclosures']
  }
]
export function routeLinks({t,href,icon},ids=routes.map(x=>x.id)){
  return `<nav class="join-links" aria-label="${t('按需要联系','Choose a topic')}">${routes.filter(x=>ids.includes(x.id)).map(r=>`<a class="join-link" href="${href('contact')}#${r.id}">${t(...r.label)}${icon('arrow')}</a>`).join('')}</nav>`
}
export function contactChoices({t,href,icon,copy}){
  return `<div class="v-top"><a class="action" href="#contact">${t('直接留言','Write a message')}${icon('arrow')}</a></div>
  <div class="join-list">${routes.map(r=>`<details class="join-route" name="choose-route" id="${r.id}">
    <summary>${t(...r.label)}${icon('expand')}</summary>
    <p>${t(...r.text)}</p>
    <div class="join-example"><p>${t(...r.template)}</p>${copy(t(...r.template),t('复制咨询文字','Copy this message'))}</div>
    <a class="action v-topic" href="#contact" data-inquiry="${r.id}">${t('就此留言','Write about this')}${icon('arrow')}</a>
    <a class="more" href="${href(r.page)}">${t(...r.link)}${icon('arrow')}</a>
  </details>`).join('')}</div>
  ${wechat({t,icon,copy})}`
}

export function gardenNow({t,href,icon,copy,base}){
  return `<section class="garden-start garden-current" id="garden-news">
    <div>
      <div class="garden-date">${dateLabel(firstMeeting.date,t)}　${t('老市姐妹花园第一次会议','First garden team meeting')}</div>
      <h2>${t('给孩子一处看书的地方，也让老人坐下来聊聊天','A place to read, play and catch up')}</h2>
      <p>${t('村里要有个地方，孩子放下手机就能翻书、玩玩具，老人路过也能坐下来聊聊天。云姐、玲姐和霞姐想先从防洪楼一楼试起，给这个地方取了个名字，叫“童乐园”。','The women who met in Haikou imagined children putting down their phones to pick up a book or a toy, and older neighbours dropping in for a chat. They suggested trying the ground floor of the flood control building and calling it Tongleyuan, a children’s play space.')}</p>
      <p class="garden-status"><b>${t('还在筹备','Planning stage')}</b>　${t('先和村里确认场地权属和使用安排。开放日期、书单和收件地点都还没定。','The team will first clarify ownership and use of the space. There is no opening date, confirmed book list or delivery point yet.')}</p>
      <nav class="chapters"><a href="#team">${t('认识三位带头人','Meet the team')}</a><a href="#join-garden">${t('我能做什么','How to help')}</a><a href="#first-walk">${t('花园的缘起','How it began')}</a></nav>
    </div>
    <figure><a href="${base}images/brief-sisters.webp"><img src="${base}images/brief-sisters.webp" width="1080" height="810" alt="${t('老市的三位姐妹围坐在海口的会议桌旁','The three garden organisers around a meeting table in Haikou')}" fetchpriority="high"></a>
      <figcaption>${t('海口，华森设计院会议室。照片来自《老市姐妹花园·第一次会议纪要》。','At Huasen’s office in Haikou. Photograph from the first meeting notes.')}</figcaption></figure>
  </section>
  <section id="team" class="garden-team">
    <h2>${t('三位老市姐妹，怎么想到了一起？','Meet the three women behind the idea')}</h2>
    <div>
    <div><h3>${t('谭雅云 · 云姐','Tan Yayun')}</h3><p>${t('她留意到，老人和孩子都爱看手机。要是村里多些大家都能参加的活动，日子会不会更有意思？','She noticed children and elders spending time on their phones and wished for more activities they could join together.')}</p></div>
    <div><h3>${t('王玲 · 玲姐','Wang Ling')}</h3><p>${t('她想为村里做点事，最关心从哪件事开始做。她还打算向文联或教育局了解能否得到支持。','She wanted a concrete first step and plans to ask local cultural or education offices what support might be available.')}</p></div>
    <div><h3>${t('梁宝霞 · 霞姐','Liang Baoxia')}</h3><p>${t('她觉得可以从小处做起，先试试看。等孩子们来了，听听大家的意见，再一点点改。','She suggested starting small, seeing how children use the space and making changes as neighbours share their views.')}</p></div>
    </div>
    <p>${t('谭喜云发起这次讨论，从美国线上参加。华森设计院的黄继高（黄工）和三位姐妹在海口碰面。姐妹们接下来会找村长商量场地，联系社工，也会和黄工一起问问幼儿园和小学能否提供图书和玩具。','Tan Xiyun convened the discussion and joined online from the US. Huasen designer Huang Jigao met the three women in Haikou. They plan to speak to the village head about the space, seek help from social workers and ask local schools about books and toys with Huang.')}</p>
  </section>
  <section id="join-garden" class="garden-join">
    <h2>${t('想搭把手，先从一条消息开始','How to lend a hand')}</h2>
    <p>${t('可以先说说你哪天有空，或推荐一本孩子喜欢的书。发消息给居民小组时，请写上“姐妹花园”，方便转给云姐、玲姐和霞姐。','Tell us when you are free or suggest a children’s book. Include “姐妹花园” in your message so the residents’ group can direct it to the garden team.')}</p>
    <p><b>${t('书单和物资','Books and supplies')}</b>　${t('请写明书名或物品、适用年龄、数量和新旧情况。等村里核对需求、接收人和交接方式后再送，请勿直接寄到防洪楼。','Share the title or item, age range, quantity and condition. Wait for an agreed recipient and handover. Do not ship to the flood control building.')}</p>
    <p><b>${t('机构和经费','Partnerships and funding')}</b>　${t('请先说明项目、资源和条件。经费往来需先书面明确接收主体、用途、预算和公示安排。本站不收款，请勿向个人账户转账。','Describe the project, resources and terms. Agree in writing on the recipient, use, budget and reporting before any funding. This site accepts no payments. Do not transfer money to individuals.')}</p>
    ${routeLinks({t,href,icon},['garden-help','books','cooperate'])}
    ${wechat({t,copy,icon})}
  </section>`
}
