import {updates} from './engage.mjs'
import {winterCamp} from './activity-list.mjs'
// Run after build.mjs. No network or external dependencies required.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { notices } from './archive.mjs'
const dist = fileURLToPath(new URL('./dist/',import.meta.url))
const root = 'https://laoshivillage.org/'
const read = file=>fs.readFileSync(dist+file,'utf8')
assert.equal(fs.readFileSync(dist+'laoshi-ink.woff').toString('ascii',0,4),'wOFF')
assert(read('site.css').includes('url("./laoshi-ink.woff")'))
assert(read('mark.svg').includes('aria-label="珠碧江"'))
assert(read('index.html').includes('<h1>海头老市</h1>'))
assert(read('en/index.html').includes('<h1>Laoshi Village</h1>'))
const pages = new Set([...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]))
const seen = new Set()
const todo = [root]
let refs=0
function check(url,from=root) {
  const target = new URL(url,from)
  if (!target.href.startsWith(root)) return
  if(target.pathname==='/yishi/') {
    assert(['','#public','#private','#mine','#archive'].includes(target.hash))
    assert(!target.search)
    assert(fs.existsSync(new URL('./residents/index.html',import.meta.url)))
    refs++
    return
  }
  assert(!target.pathname.includes('//'),url)
  const path = target.pathname.slice(1)+(target.pathname.endsWith('/')?'index.html':'')
  assert(fs.existsSync(dist+path),from+' -> '+path)
  assert(fs.statSync(dist+path).isFile(),path)
  if(target.hash) assert(read(path).includes('id="'+target.hash.slice(1)+'"'))
  target.hash=''
  if(pages.has(target.href)&&!seen.has(target.href)) todo.push(target.href)
  refs++
}
while (todo.length) {
  const from=todo.pop()
  if(seen.has(from)) continue
  seen.add(from)
  const html=read(from.slice(root.length)+'index.html')
  assert.equal((html.match(/<h1\b[^>]*>/g)||[]).length,1,from)
  assert.equal((html.match(/class="river">珠碧江<\/span>/g)||[]).length,1,from)
  assert(html.includes('laoshi-ink.woff" as="font"'),from)
  assert(html.includes('rel="canonical" href="'+from+'"'))
  assert(html.includes('hreflang="zh-Hans"') && html.includes('hreflang="en"'))
  assert(!/alan-webpage|123-456-7890|hogehoge|Volunteer Form Page|SFO to Stanford|undefined|报名扫码|demo222/.test(html),from)
  for(const m of html.matchAll(/(?:src|href|poster)="([^"]*)"/g)) {
    assert(m[1],from)
    check(m[1],from)
  }
  for (const m of html.matchAll(/srcset="([^"]+)"/g)) for(const img of m[1].split(', ')) check(img.split(' ')[0],from)
  for (const m of html.matchAll(/<img ([^>]+)>/g)) assert(m[1].includes('alt=') && m[1].includes('width=') && m[1].includes('height='))
  for (const m of html.matchAll(/<(?:video|audio) ([^>]+)>/g)) assert(m[1].includes('preload="none"')&&!m[1].includes('autoplay'))
  if(from.endsWith('/announcements/')) {
    const links = [...html.matchAll(/href="(https:\/\/mp\.weixin\.qq\.com\/s\/[\w-]+)"/g)].map(m=>m[1])
    const ordered=[...notices.filter(n=>n.title),...notices.filter(n=>!n.title)]
    assert.deepEqual(links,ordered.map(n=>n.url),from+' must list each original once, newest first in each section')
    assert(!html.includes('老市村公众号图文') && !html.includes('Laoshi on WeChat'))
  }
}
assert.deepEqual(seen,pages)
assert.equal(notices.length,new Set(notices.map(x=>x.url)).size)
for (const [i,notice] of notices.entries()) {
  const previous = notices[i-1]
  assert.equal(notice.order,previous?.date===notice.date ? previous.order+1 : 1,notice.date)
}
const redirects = new Set()
for (const line of read('_redirects').trim().split('\n').slice(1)) {
  const [from,to,status]=line.split(' ')
  assert(status==='301' && !redirects.has(from) && from!==to,line)
  assert(pages.has(root+to.slice(1)),line)
  redirects.add(from)
  if (!from.endsWith('.html')) {
    const dir=from.slice(1).replace(/\/?$/,'/')
    const redirect=read(dir+'index.html').match(/url=([^"]+)"/)[1]
    assert.equal(new URL(redirect,root+dir).href,root+to.slice(1))
  }
}
console.log('Verified',pages.size,'pages,',refs,'local references and',redirects.size,'legacy URL rules.')

// These lines and collections were chosen by Laoshi for preservation.
// Compare rendered pages, not just the data modules.
const phrases = (file,...parts) => {
  const html=read(file?file+'/index.html':'index.html')
  for (const part of parts) assert(html.includes(part),file+' missing '+part)
}
const message='为正义, 爱邻居, 明智生活, 做最好的自己'
const wish='让“村”, 成为一所学校。让更多的孩子在“村”里健康快乐成长, 让更多人看见地方社区与自然的生命力, 看见自己与每一个人与生俱来的美好'
const clinic='它类似一家“医馆”, 可以“医”人, “医”社会, “医”自然环境。'
const slides=read('index.html').split('<div class="slide ')
assert(slides[1].includes(message)&&slides[2].includes(wish))
phrases('cn/about','终身学习的生态社区','社区培力','增强社区韧性','社区组织架构','社区大事记','财务公示')
phrases('cn/organization','老市居民小组','副组长（财务）','村民代表','2024 年 4 月','当时试行的议事原则')
phrases('cn/finance','2023年海头镇新市居委会老市居民小组财务公示','2024-01-11','2024-01-23','老市防洪楼公告栏','images/bulletin.webp')
phrases('cn/history','十月十庙会, 妇女的调声跳舞','88户','近400人','“军话”, 又称“官话”','113棵酸豆树','走进平民书馆',clinic)
phrases('cn/library','冲破壁垒, 建立连接',clinic)
phrases('cn/volunteer','什么是故乡永远的依靠，我们不知道，我们只知道，因为人，故乡永不凋谢。','小义工','高校义工','地方谊','成人大义工','艺文教育组','阅读写作推广组','美工编辑组','环保生态组')
phrases('cn/tamarind-festival','我们相信，相比于过度依赖外部的资源，看见我们自己的价值，并且去挖掘、唤醒它，会给我们自身的发展带来许多可能性！')
phrases('cn/nature-school',wish,'老市自然学校 团队','谭喜云','梁宝璜','薛冬风','阿贵','卢刚','刘艳','周丽','阿肖','吉家钦','丘慧巧','敬朴','Cody')
const {schoolArchive}=await import('./school-content.mjs')
assert.deepEqual([schoolArchive.team.items.length,schoolArchive.faculty.groups.flatMap(g=>g.items).length,schoolArchive.activities.items.length],[4,8,13])
for(const [i,lang] of ['cn','en'].entries()){
  const file=lang+'/nature-school'
  const school=read(file+'/index.html')
  assert.equal(school.split('<ul class="school-grid">')[1].split('</ul>')[0].split('<li>').length-1,13)
  assert.equal((school.match(/href="https:\/\/mp\.weixin\.qq\.com\//g)||[]).length,3)
  assert(school.includes('class="school-banner"')&&school.includes('images/crab.webp'))
  for (const group of [schoolArchive.team,...schoolArchive.faculty.groups,schoolArchive.activities]) {
    for(const item of group.items) phrases(file,item.title[i],item.text?.[i]||'')
  }
  for(const [slug,ids] of Object.entries({about:['community','organization','timeline','finance'],history:['people','customs','library-origin'],library:['library-origin'],volunteer:['volunteer-story','groups'],'nature-school':['team','faculty','programmes','vision'],'tamarind-festival':['origins']})) {
    phrases(lang+'/'+slug,...ids.map(id=>'id="'+id+'"'))
  }
}
console.log('Verified the village greeting, school vision, community records and all 11 restoration selections.')

// The public site contains a reader and finding aids, never the deposited files.
const {sources}=await import('./service/salt.mjs')
const {chapters}=await import('./service/term-2017.mjs')
assert.equal(sources.length,7)
const {voiceSlug,deposit}=await import('./service/voices.mjs')
assert.equal(deposit.length,2)
const {createHash}=await import('node:crypto')
for(const [media,hash] of [
  ['audio/yt-08.m4a','b97fd386b57dd22e0293a77e53cbbf965adb9566e2be68d7c29d3430c239c3bc'],
  ['audio/yt-08.mp3','0d0ce82bf8a7d36799cec21a6e885cb64b116fced6d1e1d1de2315b5fc9f0b1d'],
  ['images/yt-09.webp','926f7be5b6f79b33614b6df6cf031e220fd868a1faca32b1f922826d48e6ded9']
]) assert.equal(createHash('sha256').update(fs.readFileSync(dist+media)).digest('hex'),hash,media)

assert.equal(chapters.length,10)
for(const [i,lang] of ['cn','en'].entries()){
  const salt=lang+'/salt-154',term=lang+'/gongpuzhi/2017-2026'
  phrases(lang==='cn'?'':'en',lang+'/salt-154/',lang+'/gongpuzhi/')
  const oral=lang+'/'+voiceSlug
  for(const page of [salt,oral]){
    phrases(page,'id="oral-history"','<audio controls preload="none"', 'yt-08.m4a','yt-08.mp3','yt-09.webp','25:36',i?'Wu Donglian':'吴冬莲')
    assert.equal((read(page+'/index.html').match(/<audio /g)||[]).length,1)
  }
  phrases(salt,'id="YT-08"','id="YT-09"','href="#oral-history"',...deposit.map(s=>s[0][i]))
  phrases(salt,'pdf/salt-154.pdf',...sources.map((s,n)=>'id="YT-0'+(n+1)+'"'),...sources.map(s=>s[0][i]))
  phrases(term,...chapters.map(c=>'id="'+c.id+'"'),lang+'/salt-154/')
  for(const file of [term,salt,oral,lang+'/gongpuzhi']){
    const text=read(file+'/index.html')
    assert(!/1[3-9]\d{9}|\d{17}[0-9X]|\.zip|投诉——|拘留证/.test(text))
    const ids=Array.from(text.matchAll(/ id="([^"]+)"/g),m=>m[1])
    assert.equal(new Set(ids).size,ids.length)
  }
}
assert.deepEqual(fs.readdirSync(dist+'pdf').sort(),['benthons.pdf','council-guide.pdf','farm1.pdf','livelihoods-en.pdf','livelihoods.pdf','salt-154.pdf'])
phrases('cn/salt-154','2025.12.15','2026.05.13','儋府复决〔2025〕99号','当事人的陈述与诉求','发文日')
console.log('Verified both term records, all seven written sources, public PDF list and date labels.')

for (const lang of ['cn','en']){
  const forum = read(lang+'/forum/index.html')
  assert(forum.includes('class="agora-hero"') && forum.includes('id="agora-values"'),'Agora introduction missing in '+lang)
  assert(forum.includes(lang==='cn'?'让每个人都有声音':'A voice for everyone'),'Agora mission missing in '+lang)
  assert(!forum.includes('chatgpt.site') && forum.includes('class="agora-primary" href="/yishi/"'))
  assert(!forum.match(/<a [^>]*href="\/yishi\/[^"]*"[^>]*target=/))
  const welcome=forum.split('<details class="agora-guide"')[0]
  const home=read(lang==='cn'?'index.html':'en/index.html').split('id="home-forum"')[1].split('</section>')[0]
  const forumCopy=[home,forum,read('hall.js')].join('\n')
  assert(!/谭(?:喜云|熙云|村长|组长|先生)|\b(?:Tan\s+Xi\s*yun|Xi\s*yun\s+Tan|Mr\.?\s+Tan)\b/i.test(forumCopy),'Keep personal names out of the forum introduction, guide and homepage in '+lang)
  for (const term of (lang==='cn'?['居民小组','指定经办人','涉及经办人本人']:['residents’ group','designated reviewer','involves the reviewer'])) {
    assert(forum.includes(term),'Explain verification, private handling and recusal in '+lang+' ('+term+')')
  }
  const opening=welcome.split('<section class="agora-hero"')[1].split('</section>')[0]
  const mission=lang==='cn'?'让每个人都有声音，<span>让村庄因参与而更有力量。</span>':'A voice for everyone. <span>A stronger village through participation.</span>'
  assert(opening.includes(mission),'Keep the two-line opening')
  assert.equal(home.match(/<p>(.*?)<\/p>/)?.[1],mission.replace(/<\/?span>/g,''),'Match the homepage text to the forum opening in '+lang)
  assert.equal(opening.split('<img ').length-1,1,'One meeting photograph in the opening')
  assert(opening.includes('class="agora-photo"') && opening.includes('images/meeting.webp') && opening.includes('images/meeting-sm.webp'),'Use the original village meeting photo at both sizes')
  assert(opening.replace(/<[^>]+>/g,'').includes(lang==='cn'?'从老市开始，让自治成为生活，让参与成为习惯。':'Let participation become a habit'))
  assert(opening.includes('href="#agora-values"') && opening.includes(lang==='cn'?'了解我们的约定':'Our shared commitments'))
  assert(!/宅基地|居住困难|homestead|housing need|选议题|Choose a topic/i.test(home+welcome),'No preset issues in the introduction or homepage')
  assert(forum.includes('<div class="he-main" hidden>'),'Keep the retired draft interface out of the page even without CSS')
  assert(!forum.includes('议事厅的一句约定'),'Removed green quote returned in '+lang)
  assert(forum.includes('id="agora-enter-title"') && forum.includes('class="agora-paths"'),'Missing approved participation paths in '+lang)
  assert(forum.includes('id="participation-guide"') && forum.includes('class="agora-guide"'),'Earlier detailed guidance should be optional in '+lang)
  assert(forum.indexOf('class="agora-enter"') < forum.indexOf('class="agora-guide"'),'Place entry before detailed guide in '+lang)
  assert(forum.includes(lang==='cn'?'参与公共生活，从三件事开始。':'Public life begins with three commitments.'),'Missing approved principles heading in '+lang)
  assert.equal(forum.split('class="hall-card"').length-1,6)
  for(const el of ['draft','appeal','covenant','response','privacy','topics']) assert(forum.includes('id="'+el+'"'))
  assert(forum.includes('pdf/council-guide.pdf') && forum.includes('hall.js'))
  for(const route of ['mine','archive']){
    const anchor=forum.match(/<a [^>]+>/g).find(tag=>tag.includes('href="/yishi/#'+route+'"'))
    assert(anchor&&!/data-pilot| hidden/.test(anchor),'Keep '+route+' visible while switching drafts')
  }
  assert(!/<form[ >]|<input[ >]|member\.js|\/api\//.test(forum))
}
assert(!/fetch\(|sendBeacon|localStorage|sessionStorage|XMLHttpRequest/.test(read('hall.js')))
assert(!fs.existsSync(dist+'member.js')&&!fs.existsSync(dist+'council/server'))
assert(read('cn/forum/index.html').includes('实名公开讨论')&&read('cn/forum/index.html').includes('私下反映给居民小组'))

for (const [lang,path] of [['cn','index.html'],['en','en/index.html']]) {
  const html=read(path)
  assert.equal((html.match(/<details class="navgroup/g)||[]).length,10,'Five menu groups on desktop and mobile')
  const invite=html.match(/<a class="camp-invite"[^>]*>.*?<\/a>/s)?.[0]
  assert.equal(!!invite,winterCamp.open)
  if(invite){
    assert(html.indexOf(invite)<html.indexOf('<header id="top">'))
    assert(invite.includes('href="https://www.footballbeyond.org/'+(lang==='cn'?'':'en/')+'winter-camp"'))
    assert(invite.includes(lang==='cn'?'冬令营报名':'Sign up'))
  }
  const nav=html.split('<nav aria-label="')[1].split('</nav>')[0]
  const home=html.split('<div class="wrap directory">')[1].split('</main>')[0]
  const headings=[...home.matchAll(/<h2 id="home-[^"]+">([^<]+)<\/h2>/g)].map(m=>m[1])
  assert.deepEqual(headings,lang==='cn'?['走进老市','自然学校','酸豆节','老市公仆志','村民议事厅','支持我们']:['Our village','Nature school','Tamarind festival','Village service','Village forum','Support us'])
  // Every destination available in the top menu must also appear on the homepage.
  for (const [,url] of [...nav.matchAll(/href="([^"]+)"/g)].slice(1))
    assert(home.includes('href="'+url+'"'),url+' missing from home')
  assert(!html.includes('footgrid'))
  const section=home.split('<section class="ways"')[1].split('</section>')[0]
  assert.equal(section.split('<a href=').length-1,6)
  assert.equal(section.split('<h3>').length-1,3)
  const giving=read(lang+'/donate/index.html')
  assert(home.split('id="home-school"')[0].includes('images/crab.webp'))
  assert(html.includes('class="slide crab"'))
  for (const slug of ['garden','ecology','reading']) {
    const path=lang+'/donate/#'+slug
    assert(nav.includes(path)&&section.includes(path))
    assert(giving.includes('name="giving-project" id="'+slug+'"'))
  }
  assert.equal((giving.match(/class="giving-project"/g)||[]).length,3)
  assert(!/<form[ >]|<input[ >]/.test(giving))
  for (const key of ['volunteer','donate','appointment']) {
    assert(section.includes(lang+'/'+key+'/'))
    phrases(lang+'/'+key,'data-copy=')
  }
  for(const key of ['organization','finance']){
    const path=lang+'/'+key+'/'
    assert(nav.includes(path+'"') && home.includes(path+'"'))
    phrases(lang+'/about','id="'+key+'" data-moved','href="../../'+path+'"')
    assert(pages.has(root+path))
  }
  const org=read(lang+'/organization/index.html')
  const names=part=>Array.from(part.matchAll(/<span lang="zh-Hans">([^<]+)<\/span>/g),m=>m[1])
  const leaders=org.split('<dl class="officers">')[1].split('</dl>')[0]
  assert.deepEqual(names(leaders),['黄茂琼','梁耀驹','程海华'])
  assert(leaders.includes((lang==='cn'?'副组长（财务）':'Deputy leader (finance)')+'</dt><dd><span lang="zh-Hans">梁耀驹'))
  assert.deepEqual(names(org.split('<ul class="representatives"')[1].split('</ul>')[0]),
    ['梁宝璜','吴玉成','梁宝翰','张耀龙','谢国恒','陈爱花','谭喜云','李旭','邱春华'])
  assert(!read(lang+'/about/index.html').includes('images/bulletin.webp'))
  assert(read(lang+'/donate/index.html').split('<main id="main">')[1].split('</main>')[0].includes(lang+'/finance/'))
  for(const anchor of ['#festival-archive','#recruiting','#past'])assert(nav.includes(anchor+'"')&&home.includes(anchor+'"'))
  phrases(lang+'/activities-at-nature-school','id="recruiting"','id="past"','2024-04-27','2024-05-18')
  const current=read(lang+'/activities-at-nature-school/index.html').split('<section id="recruiting">')[1].split('</section>')[0]
  const schoolIntro=read(lang+'/nature-school/index.html').split('id="vision">')[1].split('</section>')[0]
  assert.equal(schoolIntro.includes('activities-at-nature-school/#recruiting'),winterCamp.open)
  assert.equal(current.includes('id="winter-camp"'),winterCamp.open)
  if(winterCamp.open){
    const url='https://www.footballbeyond.org/'+(lang==='cn'?'':'en/')+'winter-camp'
    assert(current.includes('href="'+url+'"')&&current.includes('images/football.webp'))
    assert(current.includes('1,980')&&current.includes('580')&&current.includes('2027'))
    assert(!/data-dates=|<form[ >]|暂无公开招募|No activities are open/.test(current))
  }
}
console.log('Verified drop-down menus, activity archives and three homepage invitations in both languages.')

// The school menu and the homepage point at the same editions.
for (const lang of ['cn','en']){
  const page = path=>read(lang+'/'+path+'/index.html')
  const home = read((lang==='cn'?'':'en/')+'index.html')
  const schoolNav = home.split('class="navpanel">')[2].split('</div>')[0]
  for(const name of ['library','community-garden','salt-conservation-center']){
    assert(schoolNav.includes(lang+'/'+name+'/'))
    assert(page(name).includes('class="navgroup here"><summary>'+(lang==='cn'?'自然学校':'Nature school')))
    assert(page('nature-school').split('<main')[1].includes(lang+'/'+name+'/'))
  }
  assert(page('history').includes('id="gazetteer"'))
  for (const suffix of ['95','254','cover']) assert(page('history').includes('field/gazette-'+suffix+'.webp'))
  assert(page('community-garden').includes('datetime="2025-07-22"'))
  assert(page('community-garden').includes('field/meeting.png'))
  for(const key of ['birds','bee-eaters','plants','shore','tamarind']){
    const guide=page('ecology-diversity')
    assert(guide.includes('id="'+key+'-guide"'))
    for(const end of ['.pdf','.jpg','-inside.jpg']) assert(guide.includes('field/'+key+end))
  }
  for(const route of ['public','private','mine','archive'])
    assert(page('forum').includes('/yishi/#'+route+'"'))
}
assert.deepEqual(fs.readdirSync(dist+'field').filter(f=>f.endsWith('.pdf')).sort(),['bee-eaters.pdf','birds.pdf','plants.pdf','shore.pdf','tamarind.pdf'])
for(const key of ['cn/','en/'])for(const slug of ['ecology-diversity','community-garden','history']){
  assert(!/feishu\.cn|larksuite\.com|访谈记录\.pdf/.test(read(key+slug+'/index.html')))
}
console.log('Verified school pages, gazetteer, five field guides and the pilot routes.')

for (const lang of ['cn','en']){
  const archive=lang+'/tamarind-festival'
  const term=lang+'/gongpuzhi/2017-2026'
  phrases(term,'id="overview"','id="letter"','2026.01','field/plants.pdf',lang+'/tamarind-festival/2025/')
  assert(!/留待谭喜云本人撰写|To be written by Tan Xiyun|xxx\(|勾结霸占/.test(read(term+'/index.html')))
  for(const year of [2023,2024,2025]){
    const slug=archive+'/'+year+'/'
    phrases(archive,slug)
    phrases(lang+'/events',slug)
    phrases(archive+'/schedule/'+year,slug)
    const html=read(slug+'index.html')
    assert(!/1[3-9]\d{9}|<form[ >]|扫码报名|报名二维码|元\/人/.test(html))
    assert(html.includes('class="fest-source"') && html.includes('#festival-archive'))
    assert(html.includes('images/festival-'+String(year).slice(-2)+'-'))
    if(year===2025)assert.equal((html.match(/<img /g)||[]).length,9)
  }
}
phrases('cn/gongpuzhi/2017-2026','谭喜云的任内反思','2026 年 1 月 24 日','87,891 元','8 万多元','174 种','176 种','7 万元','当事人')
phrases('cn/donate','社区花园','社区生态调查','社区阅读推广计划')
phrases('cn/tamarind-festival/2023','海头小学','招潮市集','2023 年 3 月 21 日')
phrases('cn/tamarind-festival/2024','晒盐','阿肖','2024 年 4 月 2 日')
phrases('cn/tamarind-festival/2025','19 场活动','谭庆云','罗馥妮','顾秋、松子、EGO行','2025 年 6 月 24 日')
console.log('Verified dated first-person account, festival credits, historic links and three donation enquiries.')

for(const lang of ['cn','en']){
  const saltPage=lang+'/salt-conservation-center'
  const body=read(saltPage+'/index.html').split('<main')[1].split('</main>')[0]
  phrases(saltPage,'id="making"','id="testing"','id="memory"','id="water"','id="salt-test"',
    '2020-06-23','2023-08-03','EB2307F40301','HY062301-1','0.16–4.76','0.008–0.465',
    'GB 3097','pdf/farm1.pdf',lang+'/tamarind-festival/2025/',lang+'/gongpuzhi/2017-2026/#livelihoods')
  assert(body.includes(lang+'/salt-154/'))
  for(const image of ['guide','tide','rake','filter','brine']){
    assert(body.includes('images/pans-'+image+'.webp'))
    assert(fs.readFileSync(dist+'images/pans-'+image+'.webp').equals(fs.readFileSync(new URL('./images/pans-'+image+'.webp',import.meta.url))))
  }
  assert(!/零污染|无污染|增强免疫力|pollution.free|\.docx|\.doc["?]/i.test(body))
}
phrases('cn/salt-conservation-center','引水入田','暴晒盐泥','收沙过滤','试卤结晶','没有标明老市盐田的引水口','化学需氧量有 2 组、无机氮有 4 组','只适用于这份盐样','梁宝娥、梁宝凤、梁焕祥','32 户','20 亩')
console.log('Verified salt field photographs, educational links and separate scopes of the two studies.')

const {marks}=await import('./partners.mjs')
for (const [lang,home] of [['cn','index.html'],['en','en/index.html']]){
  const html=read(home)
  const block=html.split('<section id="partners"')[1].split('<section class="ways"')[0]
  assert(html.indexOf('id="partners"')>html.indexOf('id="home-forum"') && html.indexOf('id="partners"')<html.indexOf('id="home-support"'))
  assert.equal((block.match(/<img /g)||[]).length,marks.length)
  assert.equal((block.match(/<strong>/g)||[]).length,3)
  for(const [id,ext,w,h,cn,en] of marks){
    assert(block.includes(lang==='cn'?cn:en))
    const path='images/partner-'+id+'.'+ext
    assert(block.includes(path+'" width="'+w+'" height="'+h+'"'))
    assert(fs.readFileSync(dist+path).equals(fs.readFileSync(new URL('./'+path,import.meta.url))))
  }
  for(const name of lang==='cn'?['致谢老市外部伙伴','镜湖芬芳书院','吉家钦老师','厦门大学环境科学博士','刘毅博士','海南外经律师事务所','贾迪律师','松鼠学堂','小行星万事屋']:['Jinghu Fenfang Academy','Ji Jiaqin','Jia Di','Dr Liu Yi','Asteroid Club','Squirrel School'])assert(block.includes(name))
  assert(!/src="https?:/.test(block))
  assert.equal((block.match(/class="partner-stories"/g)||[]).length,1)
}
console.log('Verified the bilingual acknowledgements, the people and the original local marks above Support us.')

for(const [lang,home] of [['cn','index.html'],['en','en/index.html']]) {
  const contact=read(lang+'/contact/index.html'),news=read(lang+'/announcements/index.html')
  const garden=read(lang+'/community-garden/index.html')
  const dates=[...news.matchAll(/<time(?: datetime="([^"]+)">|>([0-9-]+)<)/g)].map(m=>m[1]||m[2])
  const reading=[...notices.filter(n=>n.title),...updates.filter(u=>!u.original)]
  const other=notices.filter(n=>!n.title)
  const expected=[...reading,...other]
  assert.deepEqual(dates,[...reading.map(i=>i.date).sort().reverse(),...other.map(n=>n.date)])
  assert.equal((news.match(/data-year="/g)||[]).length,expected.length)
  for(const year of new Set(expected.map(n=>n.date.slice(0,4)))) {
    assert.equal(news.split('data-year="'+year+'"').length-1,expected.filter(n=>n.date.startsWith(year)).length)
  }
  assert.equal(news.includes('id="wechat-dates"'),other.length>0)
  for(const n of other) {
    const link=news.match(new RegExp('<a href="'+n.url+'"[^>]*>[\\s\\S]*?</a>'))?.[0]
    assert(link?.includes('datetime="'+n.date+'"'),n.id)
    if(notices.filter(m=>m.date===n.date).length>1) assert(link.includes(' · '+n.order),n.id)
  }
  const pairs=news.match(/<div class="news-pair"[^>]*>[\s\S]*?<\/div>/g)||[]
  const digests=updates.filter(u=>u.original)
  assert.equal(pairs.length,digests.length)
  for(const item of digests) {
    const row=pairs.find(r=>r.includes('href="'+item.original+'"'))
    const target='/'+item.page+'/'+(item.anchor?'#'+item.anchor:'')
    assert(row?.includes(target) && row.includes('datetime="'+item.date+'"'),item.id)
    const i=Number(lang==='en')
    assert(row.includes('<strong>'+item.title[i]+'</strong>') && row.includes('<span>'+item.lead[i]+'</span>'),item.id)
    if(['261020','260513','260124'].includes(item.id)) {
      assert(read(lang+'/'+item.page+'/index.html').includes('href="'+item.original+'"'),item.page)
    }
  }
  for(const id of ['240123','240402','241202','241203','241204','250624','260124','260513','261020']) {
    assert(digests.some(d=>d.id===id),id)
  }
  assert(read(home).includes(lang+'/'+updates[0].page+'/#'+updates[0].anchor))
  for(const html of [news,contact,garden]) {
    assert(html.includes('data-copy="海头镇老市居民小组"'))
    assert(html.includes('profile_ext?action=home&amp;__biz=Mzg3MDg5ODQ1Mw=='))
  }
  for(const id of ['garden-help','study','books','cooperate']){
    assert(read(home).includes(lang+'/contact/#'+id))
    assert(contact.includes('name="choose-route" id="'+id+'"'))
  }
  for(const id of ['team','garden-news','join-garden','first-walk','tree-class','garden-record']) assert(garden.includes('id="'+id+'"'))
}
phrases('cn/community-garden','谭雅云','王玲','梁宝霞','2026-12-12','2025-07-22','还在筹备','本站不收款')
phrases('cn/announcements','公众号摘编','项目简报','2026-10-20','2026-05-13','2026-01-24')
assert(read('_redirects').includes('/garden /cn/community-garden/ 301'))
console.log('Verified garden sources, dated community updates, WeChat profile and four contact options.')

for (const name of ['index.html','en/index.html','cn/contact/index.html','en/contact/index.html']) {
  const html=read(name)
  assert(html.includes('id="contact"')&&html.includes('class="v-form" method="post" hidden'))
  assert(html.includes('name="reply" type="text"')&&html.includes('type="checkbox" required name="consent"'))
  assert(html.includes('name="message" rows="4" required maxlength="2000"'))
  assert(html.includes('contact.js?rev=visitor11'))
  assert(html.includes('name="visitorPublic"') && !/name="visitorPublic"[^>]*(?:checked|required)/.test(html))
  assert(html.includes('class="visitor-book" hidden'))
  assert(html.includes('id="v-terms"') && html.includes('aria-labelledby="v-accept v-terms"'))
  assert(!/给谭喜云留言|转交谭喜云|写给谭喜云|发到他的邮箱|Write to Tan Xiyun/i.test(html))
  assert(!/formsubmit[.]co|@outlook[.]com/i.test(html))
}
assert(!/localStorage|sessionStorage|@outlook[.]com/.test(read('contact.js')))
assert(!fs.existsSync(dist+'_worker.js'))
console.log('Verified both contact forms and separation of mail configuration from the public site.')

assert(read('_headers').includes("connect-src 'self' https://formsubmit.co/ajax/"))
assert(read('contact.js').includes("fetch('https://formsubmit.co/ajax/'+formId"))
assert(!read('contact.js').includes('LAOSHI_INBOX'))

import {indexNowKey} from './seo.mjs'
const titles=new Set(),descriptions=new Set()
for (const url of pages){
  const html=read(url.slice(root.length)+'index.html')
  const json=html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)
  assert(json,url)
  const graph=JSON.parse(json[1])['@graph']
  const page=graph.find(x=>x['@id']===url+'#webpage')
  const en=url.startsWith(root+'en/')
  assert.equal(page.inLanguage,en?'en':'zh-Hans')
  assert.equal(page.url,url)
  assert(page.name?.trim() && !titles.has(page.name),page.name)
  assert(page.description?.trim() && !descriptions.has(page.description),page.description)
  titles.add(page.name)
  descriptions.add(page.description)
  assert.equal(page.isPartOf['@id'],root+'#website')
  assert(!/name="robots" content="noindex/.test(html))
  assert.equal(page.primaryImageOfPage.url,html.match(/property="og:image" content="([^"]+)"/)[1])
  check(page.primaryImageOfPage.url,url)
  if(url===root||url===root+'en/'){
    assert.equal(graph.find(x=>x['@type']==='WebSite').name,'老市村')
    assert.equal(page.about.address.addressLocality,'儋州市')
  }else{
    const crumb=graph.find(x=>x['@id']===page.breadcrumb['@id']).itemListElement
    assert.equal(crumb[0].item,en?root+'en/':root)
    assert.equal(crumb.at(-1).item,url)
    crumb.forEach((e,i)=>assert(e.position===i+1 && e.name && pages.has(e.item)))
  }
}
assert.equal((read('sitemap.xml').match(/<image:loc>/g)||[]).length,pages.size)
assert.deepEqual(read('chinese-pages.txt').trim().split('\n'),[...pages].filter(u=>!u.startsWith(root+'en/')).sort())
assert.equal(read(indexNowKey+'.txt').trim(),indexNowKey)
assert(read('robots.txt').includes('Disallow: /api/'))
console.log('Verified unique search titles, descriptions, image references and bilingual structured data for '+pages.size+' pages.')
