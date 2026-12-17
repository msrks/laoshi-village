import {voiceSlug,voiceTitle,deposit,oralHistory} from './voices.mjs'
import {photographs} from './photographs.mjs'
import {chapters} from './term-2017.mjs'
import {sources,events} from './salt.mjs'

const index='gongpuzhi', term='gongpuzhi/2017-2026', salt='salt-154'
export const recordNames={
  [voiceSlug]:voiceTitle,
  [index]:['老市公仆志','Village service'],
  [term]:['谭喜云与老市居民小组','Tan Xiyun and the Laoshi Residents’ Group'],
  [salt]:['老市村154亩盐田','Laoshi’s 154 mu of salt fields']
}
const years=['2017 年 7 月至 2026 年 5 月','July 2017 – May 2026']
const tagline=['共阅来时路，同绘新篇章','Looking back together, writing the next chapter']
const saltTitle=['154亩盐田，近三十年的抗争','Nearly thirty years defending 154 mu of salt fields']
const termline=[
  ['2017','rules','村规民约交全村表决，79户交回表决单。','79 households returned ballots on Laoshi’s first village rules.'],
  ['2018','land','老市井地块交还村里，小组起诉追讨欠租。村里开始发大学奖学金。','Laoshijing was returned and the group sued over rent. Village scholarships began.'],
  ['2019','ecology','乡亲们与合作伙伴启动湿地修复和垃圾管理项目。','Residents and partners began a wetland restoration and waste project.'],
  ['2020','livelihoods','老市井重新出租，村里开始尝试生态养蟹。','Laoshijing was leased again. Residents tried ecological crab farming.'],
  ['2021','ecology','湿地项目入选“生物多样性100+全球典型案例”。','The wetland project was selected for the Biodiversity 100+ collection.'],
  ['2022','land','妇女倡议修庙。10月，居民小组为154亩盐田重新申请办证。','Women proposed rebuilding the temples. In October the group reapplied for a salt field certificate.'],
  ['2023','education','第一届酸豆节开席。盐田恢复后，老盐工第一次制出1,000斤海盐。','Laoshi held its first Tamarind Festival. Salt makers harvested 500 kg after restoration.'],
  ['2024','livelihoods','村里试种凤梨。居民小组重刊盐田往事，留下老人们的讲述。','Pineapple trials began. The group republished elders’ accounts of the salt fields.'],
  ['2025','people','第三届酸豆节上，盐工唱起儋州调声。12月，市政府作出行政复议决定。','Salt makers sang Danzhou tunes at the third festival. In December the city issued its review decision.'],
  ['2026.05','salt','5月13日，老市居民小组发文宣布已领到盐田不动产权证。','On 13 May the group announced that it had received the salt field certificate.']
]
export function renderRecord({slug,t,tr,esc,base,link,href,icon,tag}) {
  const audioPage={t,tr,base,href,link,icon}
  if(slug===voiceSlug) return oralHistory(audioPage,true)
  const title=slug?tr(recordNames[slug]):''
  function image(id,eager=false){
    const {width,height,alt}=photographs[id]
    return `<img src="${base}images/record-${id}.webp" alt="${esc(tr(alt))}" width="${width}" height="${height}" decoding="async" loading="${eager?'eager':'lazy'}"${eager?' fetchpriority="high"':''}>`
  }
  const photo=(ids,cap)=>`<figure><div class="album">${ids.map(k=>image(k)).join('')}</div><figcaption>${cap} · ${t('展板第','Exhibition, p. ')}${[...new Set(ids.map(k=>photographs[k].page))].join('、')}${t('页','')}</figcaption></figure>`
  const more=(s,label)=>link(s,label,'more',icon('arrow'))
  const featured=`<a class="r-feature" href="${href(salt)}">${image('raking')}<div><span class="kicker">${t('村史专题','VILLAGE HISTORY')}　 /　1997 — 2026</span><${slug===index?'h2':'h3'}>${tr(saltTitle)}</${slug===index?'h2':'h3'}><p>${t('从1999年的一封居民来信，到2026年酸豆树下的领证消息。听吴冬莲讲述“8·20”，读四任村长和几代乡亲走过的路。','A letter from 1999, a certificate announced in 2026. Hear Wu Donglian remember 20 August and follow the work of four village heads and generations of neighbours.')}</p><span class="more">${t('读盐田往事与档案','Read the history and the records')} ${icon('arrow')}</span></div></a>`
  if(!slug) return `<section class="wrap r-home">${featured}${more(voiceSlug,t('听吴冬莲口述“8·20”','Hear Wu Donglian’s story'))}${more(index,t('老市公仆志 · 查看历届小组记录','Village service · Browse the terms'))}</section>`
  const crumb=`<div class="crumb">${link('')}${icon('next')}${slug===index?title:link(index)+icon('next')+t(slug===salt?'盐田专题':'任期记录',slug===salt?'Salt field archive':'Term record')}</div>`
  function spread(pic,over,lead,caption,actions){
    return `${crumb}<div class="r-spread"><div><span class="kicker">${over}</span><h1>${title.replace('老市居民小组','<span class="r-place">老市居民小组</span>')}</h1><p>${lead}</p>${actions}</div><figure>${image(pic,true)}<figcaption>${caption} · ${t('展板第','Exhibition, p. ')}${photographs[pic].page}${t('页','')}</figcaption></figure></div>`
  }
  function layout(items,content){
    return `<div class="r-columns"><nav class="r-nav" id="contents" aria-label="${t('本页目录','On this page')}"><strong>${t('阅读目录','On this page')}</strong>${items.map(([id,name])=>`<a href="#${id}">${name}</a>`).join('')}</nav><article class="r-article">${content}<a href="#contents" class="more">${icon('up')} ${t('回到目录','Back to contents')}</a></article></div>`
  }
  const contact=more('contact',t('联系老市居民小组','Contact Laoshi'))
  const dirLabel=t('历届小组','Terms in office')
  if(slug===index){
    const lead=t('一件村里的事，常常要好几届人才能做完。有人挨家挨户收表决单，有人筹钱打官司，有人把荒废的盐田重新晒出盐来。老市公仆志记下每一届小组接过了什么、和谁一起做、给乡亲带来了什么，也记下留给下一届的难题。','Village work can span several terms. Some neighbours collected ballots or raised funds for court. Others brought salt making back to disused fields. We record what each group inherited, who helped, how families benefited and what remained for the next group.')
    const body=`<div class="records">${spread('tamarinds',tr(tagline),lead,t('酸豆节上，乡亲和来客在树下合影','Villagers and visitors at the Tamarind Festival'),`<a class="action" href="#terms">${dirLabel} ${icon('down')}</a>`)}
    ${featured}
    <section id="terms" class="r-terms"><h2>${dirLabel}</h2>
    <a href="${href(term)}"><span>${tr(years)}</span><div><h3>${tr(recordNames[term])}</h3><p>${t('社区大事记、村规民约、集体权益、生态修复、村民收益与合作伙伴','Chronology, village rules, collective rights, restoration, livelihoods and partnerships')}</p></div>${icon('arrow')}</a>
    <p>${t('早年各届也有自己的故事。若你记得哪一年谁牵头、哪几户一起出了力，或留有账本、照片、会议记录，欢迎讲给我们听。','Earlier groups have stories of their own. If you remember who organised a project or still have photographs, accounts or meeting notes, we welcome your recollections.')}</p>${contact}</section></div>`
    return {title,lead,body,picture:'record-tamarinds'}
  }
  const refs=items=>`<span class="r-refs">${t('出处','Sources')} ${items.map(([n,p])=>`<a href="#YT-0${n}">YT-0${n}${p?t(' 第'+p+'页',' p. '+p):''}</a>`).join(' ')}</span>`
  if(slug===salt){
    const lead=t('海马公路还没修时，盐田连成一片，中间只有一条泥泞小路。后来，为了这片世代晒盐的土地，老市人走了近三十年。四任村长接力，乡亲们把这段路写在信里、带进法庭，也讲给了下一代。','Before Haima Road there was a muddy footpath across the salt fields. For nearly thirty years Laoshi defended 154 mu, about 10.27 hectares, where generations had made salt. Four village heads and their neighbours carried the story into letters, courtrooms and family conversations.')
    const contents=[['overview',t('这片地的来历','The land')],['oral-history',t('吴冬莲口述','Wu Donglian’s voice')],['timeline',t('近三十年大事记','Chronology')],['people',t('村里的人','The people')],['archive',t('九份档案与选读','Nine records')],['contribute',t('补记与征集','Contribute')]]
    const download=`<a class="action" href="${base}pdf/salt-154.pdf">${icon('down')} ${t('史料选读 · 四页 PDF','Reader · 4-page PDF in Chinese')}</a>`
    const markers={0:t('盐民与土地','Salt makers and the land'),3:t('权属决定与旧证','Ownership and the first certificate'),7:t('重新申请办证','Applying again')}
    const timeline=events.map(([date,name,description,ref],i)=>`${markers[i]?`<h3 class="r-phase">${markers[i]}</h3>`:''}<div class="r-event" id="event-${i+1}"><span>${tr(date)}</span><h4>${tr(name)}</h4><p>${tr(description)}</p>${refs(ref)}${i===1?`<a class="more" href="#oral-history">${t('听亲历者吴冬莲讲述','Hear Wu Donglian’s account')} ${icon('arrow')}</a>`:''}</div>`).join('')
    const catalog=[...sources,...deposit].map(([name,date,desc],i)=>`<section class="r-source" id="YT-0${i+1}"><span>YT-0${i+1}</span><div><h3>${tr(name)}</h3><small>${tr(date)}</small><p>${tr(desc)}</p><div class="r-links">${i===7?`<a href="#oral-history">${t('收听口述','Listen')}</a>${link(voiceSlug,t('口述专页','Oral history page'))}`:i===8?`<a href="${base}images/yt-09.webp">${t('查看原图','View full photo')}</a>`:''}${events.map(([when,,,ref],k)=>ref.some(([n])=>n===i+1)?`<a href="#event-${k+1}">${tr(when)}</a>`:'').join('')}</div></div></section>`).join('')
    const article=`<section id="overview"><h2>${t('为什么是154亩？','Why 154 mu?')}</h2>
    <p>${t('老人记忆里的盐田有晒沙地、水塘、结晶池。钟灵的发言稿说，1997年谈到征用的是约372亩盐田。此后两个村争议的范围约177亩。2005年，市政府把其中靠海马公路的23亩划给红坎，余下154亩确定给老市集体。乡亲们常说的“154亩”，就出自这份决定。','Zhong Ling described beds for drying sand, ponds and crystallisation pools. His account refers to about 372 mu in 1997. The later dispute between two villages covered roughly 177 mu. In 2005 the city assigned 23 mu near Haima Road to Hongkan and the remaining 154 mu to Laoshi.')}${refs([[2],[6,'7']])}</p>
    <aside class="r-aside"><h3>${t('2005年有了决定，为什么还要等二十多年？','Why did it take two decades after the decision?')}</h3><p>${t('“这片地归谁”和“那张证办得合不合程序”，分别打过官司。确定154亩归老市的处理决定后来得到维持，2006年发的旧证却被法院撤销。重新申请时，还有一个难题要解决。决定附图上没有具体坐标，界线在地上到底怎么走？','There were separate cases over ownership and the procedure for issuing a certificate. The decision assigning 154 mu to Laoshi stood, but a court revoked the 2006 certificate. A new application faced a practical question. Without coordinates on the original map, where did the boundary run?')}${refs([[3],[6,'7–11']])}</p></aside></section>
    ${oralHistory(audioPage)}
    <section id="timeline"><h2>${contents[2][1]}</h2>${timeline}</section>
    <section id="people"><h2>${t('把乡亲们的名字留下来','Remembering those who carried the work')}</h2><blockquote>${t('“在老市村的妈祖庙前，在繁茂的酸豆树下，终于我们的许愿实现了。”','“In front of Laoshi’s Mazu Temple, beneath the leafy tamarinds, our wish finally came true.”')}<cite>${t('海头镇老市居民小组，2026年5月13日','Laoshi Residents’ Group, 13 May 2026')} · <a href="#YT-07">YT-07</a></cite></blockquote>
    <p>${t('这一天来临以前，老村长钟灵那一代人曾挨家挨户筹集诉讼费。钟灵在庭上讲起盐田原来的模样。到谭喜云这一任，他带着一批年轻人去现场，居民小组接着递交申请、追问进度、参加听证。','Zhong Ling’s generation went house to house to raise legal fees. He described the old salt fields in court. Years later Tan Xiyun took younger villagers to the site. The residents’ group filed applications, sought replies and attended the hearing.')}${refs([[2],[4],[5],[7]])}</p>
    <p>${t('还有人一直惦记着1999年8月20日。2024年《天怒》的前言写道，吴其文老人在几年前亲自走访当事人，把口述收集起来。他盼着听到一句道歉，也盼着受损的乡亲得到赔偿。领证的消息传来以后，这些愿望仍值得单独记下。','Others kept the memory of 20 August 1999 alive. In 2024 the editors of Tian Nu wrote that Wu Qiwen had gone to interview those who were there. He wanted an apology and compensation for those harmed. Those hopes deserve their own place in the record.')}${refs([[1]])}</p>
    ${more(term,t('读谭喜云与本届小组的记录','Read the record of Tan Xiyun’s term'))}</section>
    <section id="archive"><h2>${contents[4][1]}</h2><p>${t('下列编号与村史档案目录一一对应。点年份可回看相关事件。选读本保留原文短摘与页码，方便在家里、书馆和课堂上一起读。新增的口述录音和照片可在本页收听、查看。含有私人联系方式、签名及家庭情况的文书原件仍只作内部保管。','The identifiers match the archive inventory. Select a date to revisit an event. The printable Chinese reader includes short extracts and page references. The recording and portrait are available here. Documents with private contact details, signatures and family information remain in the private archive.')}</p>${download}${catalog}</section>
    <section id="contribute"><h2>${t('还想请乡亲们一起找','Help complete the record')}</h2>
    <p>${t('谁还保留着1999年的来信、2001年4月6日的《儋州报》，或钟灵发言稿后面的几页？谁记得当年哪几户一起筹钱，谁陪着老人们出门？历任小组名单、当年的照片、更多亲历者的口述录音、历次裁判文书，以及新证内页和宗地图，都是下一步要找的史料。','We are looking for the 1999 letter, the 6 April 2001 newspaper, later pages of Zhong Ling’s statement, recollections of fundraising and travel, rosters, photos, interviews, court records and the pages and map of the new certificate.')}</p>
    <p>${t('提供线索或更正时，请注明档案编号、时间、地点和你亲历的部分。请先联系小组，商量署名、匿名或只留存，再交材料。请勿在公开留言里张贴证件和私人信息。','For additions or corrections, give a reference number, date, place and what you witnessed. Agree on attribution, anonymity or private deposit with the group before sending anything. Please keep identity papers and personal information out of public comments.')}</p>${contact}</section>`
    return {title,lead,picture:'record-raking',body:`<div class="records">${spread('raking',t('村史专题','VILLAGE HISTORY')+'　 /　1997 — 2026',lead,t('老市盐工收盐。图示制盐劳动，未标示争议地块','Salt making in Laoshi. The photograph does not locate the disputed plot.'),`<a class="action" href="#timeline">${t('读大事记','Chronology')} ${icon('down')}</a><a class="action" href="#oral-history">${t('听吴冬莲口述','Hear Wu Donglian')} ${icon('down')}</a>${download}`)}${layout(contents,article)}</div>`}
  }
  const lead=t('谭喜云担任老市居民小组组长（村长）的第一年，79户乡亲交回了村规民约表决单。到任期最后一个月，居民小组发文告诉大家，几代人为之奔走的154亩盐田拿到了不动产权证。','Tan Xiyun served as head of the Laoshi Residents’ Group. In his first year, 79 households returned ballots on village rules. In his final month the group announced receipt of the salt field certificate that generations had worked for.')
  const albums={
    rules:[['temple-old','temple-new'],t('旧天后庙与新天后庙','Tianhou Temple before and after rebuilding')],
    ecology:[['wetland','fieldbook'],t('湿地植树与老市生态手册','Wetland planting and the village field guides')],
    livelihoods:[['planting','jam'],t('种下凤梨，把酸豆制成酱','Planting pineapples and making tamarind jam')],
    education:[['reading'],t('平民书馆露台上的小读者','Young readers at Pingmin Library')],
    people:[['night'],t('酸豆树下，听乡亲们讲故事','Sharing stories beneath the tamarinds')]
  }
  const extra={education:['nature-school','library'],livelihoods:['salt-conservation-center'],ecology:['ecology-diversity'],partners:['tamarind-festival'],rules:['about']}
  const chapterContent=chapters.map(({id,title:name,pages,paragraphs})=>`<section id="${id}"><h2>${tr(name)}</h2>${paragraphs.map(pair=>`<p>${esc(tr(pair))}</p>`).join('')}
    ${pages?`<small>${t('据《老市社区发展 8年进程》展板第','Exhibition, pp. ')}${pages}${t('页','')}</small>`:''}
    ${albums[id]?photo(...albums[id]):''}
    ${id==='land'?`<aside class="r-aside"><h3>${t('另一块地，几代人的事','A different piece of land')}</h3><p>${t('154亩盐田和老市井是两件不同的事。早年盐民、钟灵等前辈为这片盐田奔走。谭喜云任内，居民小组经历旧证被撤、重新申请、听证和行政复议，2026年5月13日发文宣布已经领到新证。','The salt fields are separate from Laoshijing. Salt makers and earlier leaders including Zhong Ling pursued this case. During Tan’s term the old certificate was revoked. The group applied again, attended a hearing and sought review. On 13 May 2026 it announced receipt of the new certificate.')}</p>${more(salt,tr(saltTitle))}</aside>`:''}
    ${(extra[id]||[]).map(s=>more(s)).join('')}</section>`).join('')
  const timeline=`<section id="timeline"><h2>${t('社区大事记','Village chronology')}</h2><p>${t('本篇主要依据2017至2025年社区发展展板，盐田一事据七份文献档案补记至2026年5月。以下按年份选录，点开一行可读相关记载。','The village exhibition covers 2017–2025. Seven salt field records extend that story through May 2026. Select an entry to read more.')}</p>
    <div class="r-years">${termline.map(([when,id,zh,en])=>`<a href="${id==='salt'?href(salt)+'#event-12':'#'+id}"><b>${when}</b><span>${t(zh,en)}</span>${icon('arrow')}</a>`).join('')}</div></section>`
  return {title,lead,picture:'record-festival',body:`<div class="records">${spread('festival',tr(years),lead,t('酸豆树下的节日夜晚','Festival evening under the tamarinds'),`<a class="action" href="#timeline">${t('社区大事记','Chronology')} ${icon('down')}</a>${tag(salt,t('154亩盐田专题','Salt field archive'))}`)}${layout([['timeline',t('社区大事记','Chronology')],...chapters.map(c=>[c.id,tr(c.title)])],timeline+chapterContent+contact)}</div>`}
}
