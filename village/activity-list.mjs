import {readFileSync} from 'node:fs'

// Only the public card fields are used, never old fees, application forms or QR codes.
function archivedCard(activity) {
  const source=readFileSync(new URL('../content/'+activity.slug+'.mdx',import.meta.url),'utf8')
  const lines=source.split(/^---\s*$/m)[1].split(/\r?\n/)
  const data={}
  for (const line of lines) {
    const field=line.match(/^(title|dateList|time|location|age|capacity|keywords):\s*"(.*)"\s*$/)
    if(field) data[field[1]]=field[2]
  }
  const dates=data.dateList.split(',').map(s=>s.trim())
  if (!dates.every(s=>/^\d{4}-\d{2}-\d{2}$/.test(s))) throw Error('Check dates for '+activity.slug)
  return {...activity, data, dates}
}

const paths={
  calendar:'M5 5h14a2 2 0 0 1 2 2v13H3V7a2 2 0 0 1 2-2Zm2-3v6m10-6v6M3 11h18',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
  age:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM8 14q4 5 8 0M9 9h.1M15 9h.1',
  people:'M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM2 21v-2q0-5 7-5t7 5v2M17 3q6 4 0 8m1 3q4 1 4 5v2'
}
const symbol=name=>`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true"><path d="${paths[name]}"/></svg>`

// Keep current recruitment separate from the date filter for past activities.
export const winterCamp = {
  open:true,
  name:['酸豆树下的足球队','The Tamarind Tree Team'],
  url:['https://www.footballbeyond.org/winter-camp','https://www.footballbeyond.org/en/winter-camp']
}

function campCard({t,tr,esc,img,icon}) {
  return `<article class="al-camp" id="winter-camp" aria-labelledby="camp-title">
    <figure>${img('football','text')}<figcaption>${t('海头足球队往期合影','A team photo from Haitou')}</figcaption></figure>
    <div class="al-camp-info">
      <p class="al-camp-place">${t('海南儋州 · 海头镇老市村','Laoshi Village · Haitou, Danzhou, Hainan')}</p>
      <h3 id="camp-title">${esc(tr(winterCamp.name))}<span>${t('足球与阅读冬令营','Football and Reading Winter Camp')}</span></h3>
      <div class="al-camp-facts">
        <span>${symbol('calendar')} ${t('暂拟 2027 年 1 月 24–29 日','Proposed dates · Jan 24–29, 2027')}</span>
        <span>${symbol('age')} ${t('9–14 岁，零基础也欢迎','Ages 9–14 · Beginners welcome')}</span>
      </div>
      <p>${t('上午，本地和外地的孩子组队练球，踢一场「酸豆杯」友谊赛。下午，跟老市姐妹在平民书馆读地图，带着图鉴巡村观鸟、认植物，到珠碧江湿地岸边认贝类。听听村里晒盐的故事，再为社区花园画草图，动手布置书馆或酸豆树下的一角。','Local and visiting children practise together in the mornings and play in the Tamarind Cup. In the afternoons, women from Laoshi guide them as they read maps at Pingmin Library, spot birds and plants in the village and identify shells from the banks of the Zhubi River. They hear stories of the salt fields and help improve a corner of the library or tamarind grove.')}</p>
      <div class="al-camp-rates">
        <span>${t('首届体验价','Inaugural rates')}</span>
        <strong>${t('住宿 1,980 元/人','Overnight ¥1,980 per child')}</strong>
        <strong>${t('走读 580 元/人','Day camp ¥580 per child')}</strong>
      </div>
      <div class="al-camp-join">
        <a class="action" href="${esc(tr(winterCamp.url))}" rel="noopener noreferrer" target="_blank">${t('查看行程并登记意向','See itinerary and register interest')}${icon('out')}</a>
        <small>${t('前往「带球前行」免费登记，不锁定名额。','Opens Football Beyond. Registering interest is free and does not reserve a place.')}</small>
      </div>
    </div>
  </article>`
}

export function activityList({t,tr,esc,href,img,link,icon,activities}) {
  const items=activities.map(archivedCard).sort((a,b)=>b.dates[0].localeCompare(a.dates[0]))
  const card=({slug,image,data,dates,title})=>{
    const field=(type,label,text)=>`<p>${type==='pin'?icon(type):symbol(type)}<span><span class="al-sr">${label} </span>${text}</span></p>`
    const age=data.age.match(/\d+/g).join('–')
    const size=data.capacity.match(/\d+/g).join('–')
    const tags=t(data.keywords,data.keywords?'Drama,Nature and art,Creative expression,Theatre games,Social experience':'')
    const location=t(data.location, image==='sketch'?'Laoshi Nature School, Danzhou, Hainan':'Laoshi Village, Haitou, Danzhou, Hainan')
    return `<a class="al-card" href="${href(slug)}" data-dates="${dates.join(' ')}">
      <div class="al-photo">${img(image,'small',false)}</div>
      <div class="al-info">
        <h3>${esc(t(data.title,tr(title)))}</h3>
        ${field('calendar',t('活动日期','Dates'),dates.map(d=>`<time datetime="${d}">${d}</time>`).join(', '))}
        ${field('clock',t('活动时间','Time'),esc(data.time))}
        ${field('pin',t('地点','Location'),esc(location))}
        ${field('age',t('年龄','Age'),esc(t(data.age,'Ages '+age)))}
        ${field('people',t('计划人数','Capacity'),esc(t(data.capacity.replace(/(\d)$/,'$1 人'),size+' participants')))}
        ${tags?`<div class="al-tags">${tags.split(',').map(tag=>`<span>${esc(tag)}</span>`).join('')}</div>`:''}
      </div>
    </a>`
  }
  return `<div class="activity-list">
    <div class="al-flower">${img('flower','cover')}</div>
    <div class="al-inner">
      <h1>${t('全部活动','All Activities')}</h1>
      <section id="recruiting">
        <div class="al-recruit-heading">
          <h2>${t('正在招募的活动','Open for registration')}</h2>
          ${link('announcements',t('查看社区公告','View village notices'),'al-link',icon('arrow'))}
        </div>
        ${winterCamp.open?campCard({t,tr,esc,img,icon}):`<p>${t('暂无公开招募的活动。','No activities are open for registration at present.')}</p>`}
      </section>
      <section id="past">
        <h2>${t('往期活动','Past activities')}</h2>
        <div class="al-layout">
          <aside class="al-calendar" hidden aria-label="${t('按活动日期筛选','Filter by event dates')}">
            <div class="al-toolbar">
              <button type="button" data-previous aria-label="${t('上一个有活动的月份','Previous month with activities')}">${icon('prev')}</button>
              <strong aria-live="polite" id="al-month"></strong>
              <button type="button" data-next aria-label="${t('下一个有活动的月份','Next month with activities')}">${icon('next')}</button>
            </div>
            <div class="al-days" role="group" aria-labelledby="al-month"></div>
            <small>${t('点选有活动的日期，可多选。','Select one or more highlighted dates.')}</small>
            <div class="al-status"><output aria-live="polite"></output>
              <button type="button" data-all>${t('显示全部','Show all')}</button>
            </div>
          </aside>
          <div class="al-cards">${items.map(card).join('')}</div>
        </div>
      </section>
    </div>
  </div>`
}

// The two original lessons retain their stories, images and timetables.
// Only the archived editorial section is rendered. Registration instructions,
// payment forms, private contact details and QR codes are outside this section.
export function lesson({activity,esc,link,icon,img,base}) {
  const source=readFileSync(new URL('../content/'+activity.slug+'.mdx',import.meta.url),'utf8')
  const [,front,text]=source.split(/^---\s*$/m)
  const meta=Object.fromEntries([...front.matchAll(/^(\w+):\s*"(.*)"\s*$/gm)].map(m=>[m[1],m[2]]))
  const end=activity.image==='sketch'?'\n> 有任何課程':'\n#### 截止报名'
  if(!text.includes(end))throw Error('Review archive boundaries in '+activity.slug)
  const paragraphs=text.split(end)[0].trim().split(/\n\s*\n/)
  const rich=line=>esc(line).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
  const article=paragraphs.map(block=>{
    if(block.startsWith('#### '))return '<h2>'+esc(block.slice(5))+'</h2>'
    if(block.startsWith('![]')){
      if(block.endsWith('/xiju.jpg)'))return `<img src="${base}images/xiju.jpg" alt="孩子们在老市的古树下玩耍" width="1727" height="1080" loading="lazy">`
      if(block.endsWith('/240427sketching1.webp)'))return img('drawing','text')
      if(block.endsWith('/240413theatre1.png)'))return img('workshop','text')
      throw Error('Review illustration in '+activity.slug)
    }
    if(/^(- |\d+\. )/.test(block)){
      const tag=block.startsWith('- ')?'ul':'ol'
      return '<'+tag+'>'+block.split('\n').map(line=>'<li>'+rich(line.replace(/^(- |\d+\. )/,''))+'</li>').join('')+'</'+tag+'>'
    }
    return '<p>'+rich(block).replaceAll('\n','<br>')+'</p>'
  }).join('\n')
  const info=[activity.date[0],meta.time,meta.location,meta.age,meta.capacity.replace(/(\d)$/,'$1 人')].map(value=>'<span>'+esc(value)+'</span>').join('')
  const details=[['活动举办方',meta.organizer],['导师',meta.instructor],['当年费用',meta.fee.split('因名额')[0]]].filter(([,value])=>value).map(([label,value])=>`<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')
  return {picture:activity.image,title:meta.title,lead:meta.description,body:`<article class="old-lesson"><a class="al-link" href="../#past">${icon('prev')} 往期活动</a>
    <h1>${esc(meta.title)}</h1><p>${esc(meta.description)}</p>
    <div class="lesson-info">${info}</div><small>活动已结束，以下为当年课程资料。</small>
    ${img(activity.image,'cover')}
    ${meta.theme?'<p>'+esc(meta.theme)+'</p>':''}
    <dl>${details}</dl>
    ${article}
    ${link('activities-at-nature-school','查看全部活动','al-link',icon('arrow'))}</article>`}
}
