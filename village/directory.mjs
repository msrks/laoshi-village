import {latest,routeLinks} from './engage.mjs'
import {partnerThanks} from './partners.mjs'
import {projectMenu} from './support.mjs'
// The first section is a short visual index. Each pictogram has a text link.
const motifs={
  about:'M4 20 18 8l14 12M8 17v14h20V17M15 31V21h6v10M3 31h30M24 12V8h3v7',
  organization:'M13 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M9 31v-3a9 9 0 0 1 18 0v3M8 10a4 4 0 0 0 0 8M3 29v-3a6 6 0 0 1 5-6m20-10a4 4 0 0 1 0 8m5 11v-3a6 6 0 0 0-5-6',
  finance:'M10 5h18v26H10a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3ZM7 28q0-3 3-3h18M15 10l4 5 4-5m-8 5h8m-8 3h8m-4-3v6',
  announcements:'M5 15h7l14-7v19l-14-6H5zM12 15v6l3 9h-5l-3-9M30 14q3 3 0 7',
  articles:'M18 30Q12 25 4 27V7q8-2 14 3 6-5 14-3v20q-8-2-14 3V10M8 13q3 0 6 1.5m-6 4q3 0 6 1.5m8-5.5q3-1.5 6-1.5m-6 7q3-1.5 6-1.5',
  'ecology-diversity':'M6 30q7-11 18-17M10 25C2 7 22 11 30 5q2 27-20 20ZM17 18l1-5m-5 9 10-1'
}
const art=key=>`<svg aria-hidden="true" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${motifs[key]}"/></svg>`

export function directory(groups,ways,{t,href,icon,img,link}){
  const open=([dest,cn,en,hash=''])=>`<a href="${href(dest)}${hash}">${t(cn,en)}${icon('arrow')}</a>`
  const feature={
    school:['crab','让“村”, 成为一所学校。','Let the village become a school.'],
    festival:['festival','古酸豆树下，乡亲和来客同吃一桌村席。','Neighbours and visitors share a meal under the old tamarinds.'],
    service:['salt','每届居民小组和乡亲们做了什么，还有哪些事要接着做？','What did each group do with its neighbours, and what work remained?'],
    forum:['meeting','新一批宅基地怎么分？可以实名公开讨论，也可以私下反映。','How should homesteads be allocated? Speak to the village or share a concern privately.']
  }
  const panel=({id,title,links=[],direct})=>{
    const [photo,cn,en]=feature[id]
    const dest=direct||links[0][0]
    const extra=id==='service'?link('salt-154/wu-donglian',t('听吴冬莲口述“8·20”','Hear Wu Donglian’s story'),'',icon('arrow')):''
    const items=direct?[[direct,'选议题、查回复','Choose a topic or check replies']]:links
    return `<section class="home-story" aria-labelledby="home-${id}">
      <a class="home-picture" href="${href(dest)}"><div>${img(photo,'text',false)}</div>
      <h2 id="home-${id}">${t(...title)}</h2></a>
      ${direct?`<span class="preparing">${t('试用版 · 登记暂未开放','Pilot · Registration closed')}</span>`:''}
      <p>${t(cn,en)}</p>
      <div class="home-links">${items.map(open).join('')}${extra}</div>
    </section>`
  }
  const [village,...rest]=groups
  const support=rest.pop()
  return `<div class="wrap directory">
    <section class="quick" aria-labelledby="home-village">
      <div class="home-heading"><h2 id="home-village">${t(...village.title)}</h2><p>${t('终身学习的生态社区','An ecological community of lifelong learners')}</p></div>
      <div class="quick-list">${village.links.map(([key,cn,en])=>`<a href="${href(key)}">${art(key)}<span>${t(cn,en)}</span></a>`).join('')}</div>
    </section>
    ${latest({t,href,icon})}
    <div class="home-stories">${rest.map(panel).join('')}</div>
    ${partnerThanks({t,href,icon})}
    <section class="ways" aria-labelledby="home-support">
      <h2 id="home-support">${t(...support.title)}</h2>
      ${routeLinks({t,href,icon})}
      <div class="ways-list">${ways.map(([dest,cn,en,desc,eng])=>{
        const card=`<a href="${href(dest)}"><h3>${t(cn,en)}${icon('arrow')}</h3><p>${t(desc,eng)}</p></a>`
        return dest==='donate'?`<div class="giving-home">${card}${projectMenu({t,href,icon},true)}</div>`:card
      }).join('')}</div>
    </section>
  </div>`
}
