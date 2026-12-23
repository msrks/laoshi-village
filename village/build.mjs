import {searchMeta,searchFiles,indexNowKey} from './seo.mjs'
import {messagePanel} from './contact.mjs'
import {updates,recentRow,wechat,contactChoices} from './engage.mjs'
import {festivalNames,festivalArchive,festivalYear} from './festival.mjs'
import {communityPage,communityNames} from './community.mjs'
import {navigation,homepage,participate} from './navigation.mjs'
import {saltFields} from './salt-fields.mjs'
import {schoolPage} from './school-page.mjs'
import {activityList,lesson} from './activity-list.mjs'
import {publicHall as hall,hallName} from './council/entry.mjs'
import {gardenPage,fieldGuides,gazetteer,localNotes} from './field-notes.mjs'
import {recordNames,renderRecord} from './service/render.mjs'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {photos} from './photos.mjs'
import {motto,vision} from './village-voices.mjs'
import {restored} from './restored.mjs'
import {topics} from './topics.mjs'
import {activities,stories,notices,festivalLinks,schoolLinks} from './archive.mjs'

const dir = fileURLToPath(new URL('./', import.meta.url))
const out = path.join(dir, 'dist')
fs.rmSync(out,{recursive:true,force:true})
const root = 'https://laoshivillage.org'
const sizes = JSON.parse(fs.readFileSync(path.join(dir,'sizes.json')))
const esc = str=>String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const write = (name,body)=>{
  const file = path.join(out,name)
  fs.mkdirSync(path.dirname(file),{recursive:true})
  fs.writeFileSync(file,body+'\n')
}
for(const file of ['school-page.css','activity-list.css','activity-list.js','site.js','site.css','contact.js','mark.svg','laoshi-ink.woff','images','field']) fs.cpSync(path.join(dir,file),path.join(out,file),{recursive:true})
for(const css of ['support.css','festival.css','salt-fields.css','partners.css','engage.css','contact.css']) fs.appendFileSync(path.join(out,'site.css'),'\n'+fs.readFileSync(path.join(dir,css),'utf8'))
fs.copyFileSync(path.join(dir,'../public/activities-at-nature-school/xiju.jpg'),path.join(out,'images/xiju.jpg'))
for(const file of ['1.mp4','2.mp4','3.mp4','alan.mp3','pdf/livelihoods.pdf','pdf/livelihoods-en.pdf','pdf/benthons.pdf','pdf/farm1.pdf']) {
  fs.cpSync(path.join(dir,'../public',file),path.join(out,file))
}
for(const ext of ['css','js']) fs.copyFileSync(path.join(dir,'council','entry.'+ext),path.join(out,'hall.'+ext))
fs.copyFileSync(path.join(dir,'council/handbook.pdf'),path.join(out,'pdf/council-guide.pdf'))
fs.copyFileSync(path.join(dir,'service/salt-154.pdf'),path.join(out,'pdf/salt-154.pdf'))
for(const file of ['yt-08.m4a','yt-08.mp3','yt-09.webp']){
  const dest=path.join(out,file.endsWith('.webp')?'images':'audio')
  fs.mkdirSync(dest,{recursive:true})
  fs.copyFileSync(path.join(dir,'service/oral',file),path.join(dest,file))
}
fs.copyFileSync(path.join(dir,'service/voices.css'),path.join(out,'voices.css'))
const glyphs = {
  expand:'m6 9 6 6 6-6',
  arrow:'M4 12h16m-6-6 6 6-6 6',
  next:'m9 5 7 7-7 7', prev:'m15 5-7 7 7 7',
  out:'M5 19 19 5M6 5h13v13',
  up:'M12 21V3M5 10l7-7 7 7',
  pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c-6 6-6 14 0 20 6-6 6-14 0-20',
  camera:'M3 7h4l2-3h6l2 3h5v13H2V7zM16 13a4 4 0 1 0-8 0 4 4 0 1 0 8 0',
  menu:'M2 6h20M2 12h20M2 18h20',close:'m4 4 16 16M4 20 20 4',
  file:'M5 2h9l5 5v15H5zM14 3v5h5M9 12h6M9 16h6',
  down:'M12 3v13m-5-5 5 5 5-5M4 19v2h16v-2'
}
const icon = name=>`<svg class="icon ${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${glyphs[name]}"/></svg>`
const names = {
  donate:['捐款支持咨询','Project support enquiries'],appointment:['参访预约','Visiting Appointment'],
  ...recordNames, ...communityNames, ...festivalNames, forum:hallName, 'community-garden':['社区花园计划','Community garden'],
  '':['首页','Home'], about:['走进老市','Our village'], 'nature-school':['自然学校','Nature school'],
  'tamarind-festival':['酸豆节','Tamarind festival'], articles:['村庄故事','Stories'], announcements:['社区公告','Notices'],
  'travel-information':['参访指南','Plan a visit'], volunteer:['志愿参与','Volunteer'], contact:['联系我们','Contact'],
  'ecology-diversity':['湿地与生计','Wetlands'], history:['老市往事','Village history'],library:['平民书馆','Pingmin Library'],
  'salt-conservation-center':['老市盐田','Laoshi salt fields'], 'activities-at-nature-school':['全部活动','All activities'],events:['活动回顾','Events']
}
const trail = ['about','history','ecology-diversity','salt-conservation-center','library']
const docs = [
 ['livelihoods.pdf','老市村社区营造 · 生态与生计的危与机','Ecology and livelihoods in Laoshi · Chinese','4.3 MB'],
 ['livelihoods-en.pdf','老市村生态与生计 · 英文版','Ecology and livelihoods in Laoshi · English','9.1 MB'],
 ['benthons.pdf','珠碧江大型底栖动物调查报告','Survey of the Zhubi River’s bottom-dwelling fauna · Chinese','2 MB'],
 ['farm1.pdf','海南传统制盐的历史与工艺','Traditional salt making in Hainan · Chinese','267 KB']
]
const slides = [
 ['aerial','海头老市','Laoshi Village',...motto,'about','珠碧江畔的老市村','Laoshi by the Zhubi River'],
 ['crab','老市自然学校','Laoshi Nature School',...vision,'nature-school','老市滩涂上的螃蟹','A crab on the Laoshi mudflats'],
 ['women','晒盐的人','The salt makers','从一把晒过的沙，到一筐晶亮的盐。','From sun-dried sand to a basket of salt.','salt-conservation-center','老市盐田','Laoshi salt fields'],
 ['festival','老市酸豆节','Tamarind Festival','全村一起张罗，围桌吃一顿村席。','Take a seat at the village feast.','tamarind-festival','酸豆节村席','Tamarind Festival banquet']
]
const paths = (slug,en)=>slug?(en?'en/':'cn/')+slug+'/':(en?'en/':'')
const urls = []
const images = new Map()
const redirects = ['https://www.laoshivillage.org/* https://laoshivillage.org/:splat 301']
const langName = en=>en?'en':'zh-Hans'
const pageSlugs = [...Object.keys(names),...stories.map(x=>x.slug),...activities.map(x=>x.slug)]
function build(slug,en) {
  const home = !slug, missing = slug==='404'
  const t = (zh,eng)=>en?eng:zh
  const tr = pair=>pair[Number(en)]
  const here = missing?'':paths(slug,en)
  const base = missing ? root+'/' : '../'.repeat(here.split('/').filter(Boolean).length)
  const href = target=> (base + paths(target,en)) || './'
  const link = (s,label=tr(names[s]),cls='',after='')=>`<a class="${cls}" href="${href(s)}">${label}${after}</a>`
  const tag = (s,label)=>link(s,label||tr(names[s]),'action',icon('arrow'))
  const brand = `<a class="brand" href="${href('')}" aria-label="${t('老市村首页 · 珠碧江','Laoshi Village home · Zhubi River')}"><span lang="zh-Hans" class="river">珠碧江</span><span lang="zh-Hans">老市村<small lang="en">LAOSHI VILLAGE</small></span></a>`
  const img = (id,usage='small',alt=true)=>{
    const [w,h] = sizes[id]
    const priority = usage==='hero' || usage==='cover'
    const srcset = w>740?` srcset="${base}images/${id}-sm.webp 640w, ${base}images/${id}.webp ${w}w" sizes="${usage==='small'?'(max-width: 700px) 49vw, 31vw':usage==='text'?'(max-width: 800px) 94vw, 740px':'100vw'}"`:''
    return `<img src="${base}images/${id}.webp"${srcset} alt="${alt?esc(photos[id][en?2:1]):''}" width="${w}" height="${h}" loading="${priority?'eager':'lazy'}" decoding="async"${priority?' fetchpriority="high"':''}>`
  }
  const nav = navigation({slug,t,href,icon})
  const lang = `<a class="lang" lang="${langName(!en)}" href="${missing?root+'/en/':(base+paths(slug,!en)||'./')}">${icon('globe')}${t('English','中文')}</a>`
  const header = `<a class="skip" href="#main">${t('跳到正文','Skip to content')}</a>
  <header id="top"><div class="wrap top">${brand}<nav aria-label="${t('主导航','Main navigation')}">${nav}</nav>
    <div class="utilities">${lang}
      <details class="menu"><summary aria-label="${t('导航菜单','Menu')}">${icon('menu')}${icon('close')}</summary>
      <nav aria-label="${t('移动导航','Mobile navigation')}">${nav}</nav></details>
    </div></div></header>`
  const footer = `<footer><div class="wrap village-foot">
    <span>© ${t('海南省儋州市海头镇老市村','Laoshi Village, Haitou, Danzhou, Hainan')}</span>
    <nav aria-label="${t('页尾','Footer')}">${link('contact')}${link('travel-information')}<a href="#top">${t('回到顶部','Back to top')} ${icon('up')}</a></nav>
  </div></footer>`
  const related = (list, title=t('继续探索','Explore further'))=>`<aside class="related"><h2>${title}</h2><div>${list.filter(s=>s!==slug).map(s=>tag(s)).join('')}</div></aside>`
  const ext = (url,label,klass='row')=>`<a class="${klass}" href="${esc(url)}" rel="noopener noreferrer" target="_blank">${label}${icon('out')}</a>`
  const collection = (links)=>links.map(([date,name,url])=>ext(url,`${date?'<time>'+date+'</time>':''}<span lang="zh-Hans">${esc(name)}</span>`)).join('')
  const papers = list=>`<aside class="related"><h2>${t('资料下载','Further reading')}</h2>${list.map(i=>docs[i]).map(([file,cn,eng,size])=>`<a class="row" href="${base}pdf/${file}">${icon('file')}<span>${t(cn,eng)} <small>PDF · ${size}</small></span>${icon('down')}</a>`).join('')}</aside>`
  const cards = list=>`<div class="cards ${list.length===2?'pair':''}">${list.map(x=>`<a href="${href(x.slug)}"><div>${img(x.image,'small',false)}</div><small>${tr(x.label||x.date)}${x.language && x.language!==langName(en)?t(' · 英文原文',' · In Chinese'):''}</small><h3>${tr(x.title)} ${icon('out')}</h3><p>${tr(x.lead)}</p></a>`).join('')}</div>`
  const archivedRow = ({date,url,title},i)=>{
    const count = notices.filter(n=>n.date===date).length
    const number = count>1?' · '+(i-notices.findIndex(n=>n.date===date)+1):''
    return `<a class="row" data-year="${date.slice(0,4)}" href="${esc(url)}" rel="noopener noreferrer" target="_blank"><time>${date}</time><span>${title?'<span lang="zh-Hans">'+esc(title)+'</span>':t('老市村公众号图文','Laoshi on WeChat')+number}</span><small>${t('微信原文','WeChat · Chinese')}</small>${icon('out')}</a>`
  }
  const section = x=>`<section><h2>${tr(x.title)}</h2><p>${tr(x.text)}</p>${x.image?figure(x.image):''}</section>`
  const figure = id=>`<figure>${img(id,'text')}<figcaption>${photos[id][en?2:1]}</figcaption></figure>`
  const intro = (title,lead,eyebrow='')=>`<div class="intro"><div class="crumb">${link('')} ${icon('next')} ${eyebrow||title}</div><h1>${title}</h1><p>${lead}</p></div>`
  const copy = (value,label)=>`<button class="copy" hidden data-copy="${esc(value)}" data-success="${t('已复制','Copied')}" data-error="${t('请长按文字复制','Select and copy the text')}" aria-live="polite">${label}</button>`
  let title=names[slug]?tr(names[slug]):'', lead='', picture='aerial', body=''
  const story=stories.find(x=>x.slug===slug)
  const activity=activities.find(x=>x.slug===slug)
  const topic=topics[slug] || activity
  const records=()=>renderRecord({slug,t,tr,esc,base,link,href,icon,tag})
  if(home) {
    title = t('海南儋州老市村 · 海头镇','Laoshi Village · Danzhou, Hainan')
    lead = t('在海南儋州海头镇，珠碧江流过老市村。走近古酸豆树与传统盐田，认识平民书馆、老市自然学校和一起办酸豆节的乡亲。','Discover the salt fields, wetlands, library, nature school and Tamarind Festival of Laoshi Village on the Zhubi River in Hainan, China.')
    body=`<section class="hero" aria-label="${t('老市村影像','Village photographs')}"><div aria-live="polite">
      ${slides.map(([id,cn,eng,sub,engsub,target,caption,engcaption],i)=>`<div class="slide ${id}" data-caption="${t(caption,engcaption)}"${i?' hidden':''}>
        ${img(id,i?'slide':'hero')}<div class="wrap stage">
        <div class="place">${icon('pin')} ${t('海南 · 儋州 · 海头镇','HAITOU · DANZHOU · HAINAN')}</div>
        <${i?'h2':'h1'}>${t(cn,eng)}</${i?'h2':'h1'}>
        <p>${t(sub,engsub)}</p>${tag(target,i===0?t('认识老市','Discover Laoshi'):tr(names[target]))}
        </div></div>`).join('')}</div>
        <div class="wrap herofoot"><div class="controls" hidden>
        <button aria-label="${t('上一张','Previous photo')}" data-step="-1">${icon('prev')}</button>
        <button aria-label="${t('下一张','Next photo')}" data-step="1">${icon('next')}</button>
        <output>01</output><span class="progress"><i></i></span><span>04</span></div>
        <div class="caption">${icon('camera')}<span>${t(slides[0][6],slides[0][7])}</span></div></div>
      </section>
      ${homepage({t,href,icon,img,link})}
      ${messagePanel({t,href,icon},true)}`
  } else if(communityNames[slug]){
    ({title,lead,picture,body}=communityPage({slug,t,tr,esc,link,icon,base,img,notices,ext}))
  } else if(slug==='salt-conservation-center'){
    ({lead,picture,body}=saltFields({title,t,base,href,link,icon,img,tag,papers,related}))
  } else if(slug==='community-garden'){
    ({lead,picture,body}=gardenPage({title,intro,t,link,href,icon,base,related,copy}))
  } else if(slug==='nature-school'){
    title=t('老市自然学校','Laoshi Nature School')
    lead=tr(vision)
    picture='crab'
    body=schoolPage({t,tr,esc,link,href,tag,icon,img,base,cards,activities,collection,schoolLinks})
  } else if(slug==='activities-at-nature-school'){
    picture='flower'
    lead=t('老市自然学校的活动日历、招募消息和往期活动。','Activity calendar, open programmes and past events at Laoshi Nature School.')
    body=activityList({t,tr,esc,href,img,link,icon,activities})
  } else if(activity&&!en){
    ({title,lead,picture,body}=lesson({activity,esc,link,icon,img,base}))
  } else if(slug==='donate'||slug==='appointment'){
    picture=slug==='donate'?'shelves':'bridge'
    lead=slug==='donate'?t('了解如何联系老市居民小组支持社区项目，查阅财务公示。','Contact the residents’ group about supporting village projects and consult financial reports.'):t('联系村里商量来访日期、人数和参访安排。','Arrange a visit to Laoshi Village with your hosts.')
    body=participate({slug,t,link,copy,icon,img,href})
  } else if(slug==='forum') {
    ({title,lead,picture,body}=hall({t,tr,esc,img,link,icon,base}))
  } else if(festivalNames[slug]){
    ({title,lead,picture,body}=festivalYear({slug,t,tr,link,href,base,icon,festivalLinks,collection}))
  } else if(recordNames[slug]) {
    ({title,lead,picture,body}=records())
  } else if(topic) {
    title=tr(topic.title); lead=tr(topic.lead); picture=topic.image
    body=intro(title,lead,activity?link('activities-at-nature-school')+' · '+tr(activity.date):'')
    const insert=restored(slug,{t,tr,esc,link,figure,img,icon})
    const notes={t,href,link,base,icon}
    body+=insert.nav||''
    if(slug==='tamarind-festival')body+=`<nav class="chapters" aria-label="${t('本页内容','On this page')}"><a href="#origins">${t('酸豆节缘起','Origins')}</a><a href="#festival-archive">${t('往届回顾','Past festivals')}</a><a href="#festival-films">${t('节日影像','Festival films')}</a></nav>`
    if(slug==='ecology-diversity') body+=`<nav class="chapters" aria-label="${t('本页内容','On this page')}"><a href="#field-guides">${t('五本自然观察折页','Five field guides')}</a><a href="#village-notes">${t('村民眼里的老市','Local knowledge')}</a></nav>`
    body+=`<div class="cover ${picture}">${img(picture,'cover')}</div><div class="prose">${slug==='volunteer'?participate({slug,t,link,copy,icon,img,href}):''}${insert.start||''}${slug==='ecology-diversity'?fieldGuides(notes):''}${topic.sections.map(section).join('')}${slug==='history'?gazetteer(notes):''}${insert.end||''}`
    if(slug==='about') body+=`<section><h2>${t('听见老市','Music from Laoshi')}</h2><audio aria-label="${t('老市村网站配乐','Village website music')}" controls preload="none" src="${base}alan.mp3"></audio></section>`
    if(slug==='ecology-diversity') body+=localNotes(notes)+papers([2,0,1])

    if(slug==='tamarind-festival') {
      body+=`<a class="more" href="${href('ecology-diversity')}#tamarind-guide">${t('翻看《来老市村呷酸豆》与往届节庆地图','Tamarind field guide and past festival map')}${icon('arrow')}</a></div>
      ${festivalArchive({t,tr,href,icon,base})}
      <div class="prose"><aside class="related"><h2>${t('历届节庆图文','Festival archive in Chinese')}</h2>${collection(festivalLinks)}</aside></div>
      <h2 id="festival-films">${t('节日影像','Festival films')}</h2><div class="films">${[[1,'salt','盐田劳作','Salt harvest'],[3,'dusk','夜幕下的老市','Laoshi at night'],[2,'festival','酸豆树下过节','Festival day']].map(([n,id,c,e])=>`<figure><video aria-label="${t(c,e)}" controls playsinline preload="none" poster="${base}images/${id}.webp" src="${base}${n}.mp4"></video><figcaption>${t(c,e)}</figcaption></figure>`).join('')}</div><div class="prose">`
    }

    const also={about:trail.concat('travel-information'),history:['about','articles','library'],library:['nature-school','community-garden','articles','volunteer'],'nature-school':['travel-information','volunteer','contact'],'ecology-diversity':['salt-conservation-center','nature-school','contact'],'tamarind-festival':['events','travel-information','volunteer'],volunteer:['contact','travel-information','library']}
    body+=related(also[slug]||['nature-school','activities-at-nature-school','contact'])+'</div>'
  } else if(story) {
    title=tr(story.title);lead=tr(story.lead);picture=story.image
    const paras=story.body.split(/\n\s*\n/).filter(p=>!p.startsWith('点击链接阅读')).map(s=>{
      const file=s.match(/^!\[.*?\]\(\/(.+?)\)$/)?.[1]
      if(file) return figure(Object.keys(photos).find(id=>photos[id][0]===file))
      return s.startsWith('>')?'<blockquote>'+esc(s.replace(/^> ?/gm,''))+'</blockquote>':'<p>'+esc(s)+'</p>'
    })
    body=intro(title,lead,link('articles')+' · '+tr(story.label))
    body+=`<div class="prose">${story.language!==langName(en)?'<p class="note">'+t('以下为英文原文。','This story is presented in its original Chinese.')+'</p>':''}
      <article lang="${story.language}">${paras.join('\n')}</article>
      ${story.language==='en'?ext('https://ccisstanfordu.org/thismonth-issues/2023-01-ccis-this-month.pdf','CCIS This Month · January 2023 (PDF)'):''}
      ${related(['articles','library','about'])}</div>`
  } else if(slug==='articles') {
    lead=t('村民和来访者写下的老市。文章保留原文，文中所述为写作时的经历与看法。','Stories in their original language, reflecting the experiences and views of their authors at the time of writing.')
    body=intro(title,lead)+cards(stories)+related(['history','library','volunteer'])
  } else if(slug==='announcements') {
    lead=t('项目简报标注事情发生的日期，公众号文章标注原刊日期。往期活动的报名和缴费信息仅供回顾。','Project news uses event dates. WeChat articles use publication dates. Old registration and payment details are historical.')
    // Keep a digest and its original together, in the original's place in the archive.
    const digests=new Map(updates.filter(u=>u.original).map(u=>[u.original,u]))
    const entries=[...updates.filter(u=>!u.original),...notices.map(n=>digests.get(n.url) || n)]
      .sort((a,b)=>b.date.localeCompare(a.date))
    const rows=entries.map(item=>item.url?archivedRow(item,notices.indexOf(item)):recentRow(item,{t,href,icon,esc})).join('')
    const years=[...new Set(entries.map(n=>n.date.slice(0,4)))].sort().reverse()
    body=intro(title,lead)+wechat({t,copy,icon},true)+`<div class="filters" hidden>${['',...years].map(y=>`<button value="${y}" aria-pressed="${!y}">${y||t('全部','All')}</button>`).join('')}<output aria-live="polite" data-unit="${t('条','items')}">${entries.length} ${t('条','items')}</output></div>${rows}${related(['organization','finance'])}`
  } else if(slug==='events') {
    lead=t('这里收录已经结束的活动。想了解下一次安排，可以先与村里联系。','These events have ended. Contact the village about future dates.')
    body=intro(title,lead)+cards(activities)+festivalArchive({t,tr,href,icon,base})+collection(festivalLinks)+related(['nature-school','tamarind-festival','contact'])
  } else if(slug==='travel-information'||slug==='contact') {
    const visit=slug==='travel-information'
    picture=visit?'bridge':'welcome'
    const address='海南省儋州市海头镇老市村'
    lead=visit?t('老市村在海南岛西岸，珠碧江入海的地方。来村里走走、参加自然学校活动或组织团队参访，都可以从这里开始。','Laoshi is on the west coast of Hainan, near the mouth of the Zhubi River. Plan your visit, school outing or group field trip here.'):t('欢迎在线留言，或通过老市居民小组微信公众号联系我们。寄送物资前请先确认需求，本站不收款。','Leave a message here or reach the residents’ group on WeChat. Please confirm what is needed before sending items. The site takes no payments.')
    body=intro(title,lead)+(visit?'':contactChoices({t,href,icon,copy})+messagePanel({t,href,icon}))+`<div class="visit"><div class="visitphoto">${img(picture,'cover')}</div><div>
      <h2>${visit?t('村庄地址','Address'):t('参访地址 · 不接收快递','Visitor location only · No deliveries')}</h2><p lang="zh-Hans">${address}</p>${en?'<p>Laoshi Village, Haitou, Danzhou, Hainan, China</p>':''}
      ${copy(address,t('复制地址','Copy Chinese address'))} ${ext('https://uri.amap.com/search?keyword='+encodeURIComponent(address)+'&city='+encodeURIComponent('儋州')+'&view=map',t('高德地图搜索','Find on Amap'),'more')}
      ${visit?`<h2>${t('怎样到达','Getting here')}</h2><p>${t('乘坐高铁可选海头站，出站后需另行安排到村的交通。自驾可搜索“儋州市海头镇老市村”，请提前向活动组织者确认集合地点和停车位置。','For high-speed rail, choose Haitou Station (海头站). Arrange onward travel to the village and confirm your meeting point and parking with your host.')}</p>`:''}
      <h2>${t('出发前先联系','Before you set out')}</h2><p>${t('请说明来访日期、人数、想了解的内容，以及是否需要餐宿或无障碍安排。课程、接待与住宿请在得到回复后再确定行程。','Share your preferred date, group size, interests and any accessibility, meal or lodging needs. Wait for confirmation before making plans.')}</p>
      ${visit?tag('contact'):tag('announcements')}</div></div>
      ${related(visit?['nature-school','library','volunteer']:['travel-information','volunteer','announcements'])}`
  } else if(missing) {
    title='找不到这个页面 · Page not found'
    lead='请从首页重新进入。 Please return to the homepage.'
    body=`<div class="intro"><p>404</p><h1>${title}</h1><p>${lead}</p>${tag('','返回首页')} <a class="action" href="${root}/en/">English</a></div>`
  } else throw Error(slug)
  if(!home&&slug!=='nature-school'&&slug!=='activities-at-nature-school') body=`<div class="wrap inside">${body}</div>`
  const url=root+'/'+here
  if(!missing) urls.push(url)
  const share=root+'/images/'+(picture==='aerial'?'share.jpg':picture+'.webp')
  const {full,description,schema}=searchMeta({slug,en,title,lead,root,url,share,names,paths,lang:langName(en)})
  if(!missing)images.set(url,share)
  write(missing?'404.html':here+'index.html',`<!doctype html>
<html lang="${langName(en)}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(full)}</title><meta name="description" content="${esc(description)}">
${missing?'<meta name="robots" content="noindex">':`<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="zh-Hans" href="${root}/${paths(slug,false)}"><link rel="alternate" hreflang="en" href="${root}/${paths(slug,true)}">
<link rel="alternate" hreflang="x-default" href="${root}/${paths(slug,false)}">
<meta name="robots" content="max-image-preview:large">
<meta property="og:site_name" content="${t('老市村','Laoshi Village')}">
<script type="application/ld+json">${schema}</script>
<meta property="og:type" content="${story?'article':'website'}"><meta property="og:locale" content="${t('zh_CN','en_US')}">
<meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${share}"><meta name="twitter:card" content="summary_large_image"><meta property="og:url" content="${url}">`}
<link rel="icon" href="${base}mark.svg?rev=zhubi" type="image/svg+xml">
<link rel="preload" href="${base}laoshi-ink.woff" as="font" type="font/woff" crossorigin>
<meta name="theme-color" content="#164e42"><link rel="stylesheet" href="${base}site.css?rev=visitor11">${slug==='nature-school'?`<link rel="stylesheet" href="${base}school-page.css">`:(slug==='activities-at-nature-school'||activity&&!en)?`<link rel="stylesheet" href="${base}activity-list.css"><script defer src="${base}activity-list.js"></script>`:''}${slug==='forum'?`<link rel="stylesheet" href="${base}hall.css?rev=agora6"><script defer src="${base}hall.js?rev=square4"></script>`:''}${slug.startsWith('salt-154')?`<link rel="stylesheet" href="${base}voices.css?rev=1">`:''}<script defer src="${base}site.js?rev=garden7"></script>${home||slug==='contact'?`<script defer src="${base}contact.js?rev=visitor11"></script>`:''}
</head><body class="${home?'home':'inner'}">${header}<main id="main">${body}</main>${footer}</body></html>`)
}
for (const slug of pageSlugs) for(const en of [false,true]) build(slug,en)
build('404',false)
function alias(from,to) {
  const relative='../'.repeat(from.split('/').length)+to
  write(from+'/index.html',`<!doctype html><html lang="zh-Hans"><head><meta charset="utf-8"><title>老市村 · Laoshi Village</title><meta name="robots" content="noindex"><link rel="canonical" href="${root}/${to}"><meta http-equiv="refresh" content="0;url=${relative}"></head><body><a href="${relative}">继续访问老市村 · Continue to Laoshi Village</a></body></html>`)
  redirects.push('/'+from+' /'+to+' 301','/'+from+'/ /'+to+' 301')
}
alias('cn','')
alias('garden',paths('community-garden',false))
const old = {
  'blog':'articles','education-hub':'library','volunteer/form':'volunteer','jobs':'contact',
  'about-old':'about','mayor-class':'nature-school','cafe':'travel-information','camping':'travel-information',
  'farm':'salt-conservation-center','three-bridge-farm':'ecology-diversity','ecological-investigation-and-academic-comperation':'ecology-diversity',
  'events/230401-mayor-class':'tamarind-festival','events/240402-tamarin-festival':'tamarind-festival',
  'announcements/231127-fishing-pond':'announcements','announcements/240123-financial-report':'finance','announcements/240413-represents-vote':'organization'
}
for(const page of ['salt-history','seasalt-making-process','health-benefit','salt-conservation-center']) for(const end of ['','-cn']) {
  if(page+end!=='salt-conservation-center') old[page+end]='salt-conservation-center'
}
for (const year of [2023,2024,2025]) old['tamarind-festival/schedule/'+year]='tamarind-festival/'+year
for(const en of [false,true]) for(const [from,to] of Object.entries(old)) alias((en?'en/':'cn/')+from, paths(to,en))
for(const slug of [...Object.keys(names).filter(Boolean),'blog',...Object.keys(old).filter(k=>k.startsWith('tamarind-festival/'))]) alias(slug,paths(old[slug]||slug,false))
for(const en of [false,true]) {
  const prefix=en?'en':'cn'
  for (const slug of pageSlugs) {
    const from=prefix+(slug?'/'+slug:'')
    redirects.push('/'+from+'.html /'+paths(slug,en)+' 301')
  }
}
write('_redirects',redirects.join('\n'))
write('_headers',`/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: default-src 'self'; script-src 'self' https://static.cloudflareinsights.com/beacon.min.js; connect-src 'self' https://formsubmit.co/ajax/; img-src 'self'; media-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'none'
/chinese-pages.txt
  X-Robots-Tag: noindex
/${indexNowKey}.txt
  X-Robots-Tag: noindex
/images/*
  Cache-Control: public, max-age=604800`)
searchFiles({root,urls,images,write})
write('.nojekyll','')
// This branch already holds the complete static site. Do not invoke the legacy Next.js builder.
write('vercel.json',JSON.stringify({framework:null,installCommand:'',buildCommand:'',outputDirectory:'.',trailingSlash:true},null,2))
console.log(urls.length+' pages, '+updates.length+' updates and '+notices.length+' WeChat originals.')
