// Sections from the village's earlier site. Text is kept apart from layout.
import {about, community, customs, language, library, people, records, trees, vision} from './village-voices.mjs'
import {schoolArchive as school} from './school-content.mjs'
import {festivalMotto, festivalStory, volunteerGroups, volunteerStory} from './people-content.mjs'
import {photos} from './photos.mjs'

export function restored(slug,{t,tr,esc,link,figure,img,icon}) {
  const local = pair=>esc(tr(pair))
  const p = pair=>`<p>${local(pair)}</p>`
  const quote = pair=>`<blockquote>${local(pair)}</blockquote>`
  const jump = entries=>`<nav class="chapters" aria-label="${t('本页内容','On this page')}">${entries.map(([id,cn,en])=>`<a href="#${id}">${t(cn,en)}</a>`).join('')}</nav>`
  const roster = entries=>`<dl class="roster">${entries.map(({title,text})=>`<div><dt>${local(title)}</dt><dd>${text?local(text):''}</dd></div>`).join('')}</dl>`
  const origin = `<section id="library-origin"><h2>${t(slug==='history'?'我们的公共空间 · 平民书馆':'冲破壁垒，建立连接',slug==='history'?'A shared space at Pingmin Library':'Breaking down barriers, building connections')}</h2>
    ${p(library[0])}${quote(library[1])}${slug==='history'?figure('commons')+link('library',t('走进平民书馆','Visit Pingmin Library'),'more',icon('arrow')):''}</section>`
  switch(slug) {
    case 'about':
      return {
        nav:jump([['community','社区定位','Our aims'],['organization','社区组织架构','Organisation'],['timeline','社区大事记','Milestones'],['finance','财务报告','Finances']]),
        start:`<section id="community"><h2>${local(community)}</h2>${p(about)}</section>`,
        end:`<section id="organization"><h2>${t('社区组织架构','How the village makes decisions')}</h2>
          ${p(records.decision)}<h3>${t('当时试行的议事原则','The procedure at the time')}</h3>${quote(records.procedure)}
          <p class="note">${t('摘自新市居委会老市居民小组 2024 年 4 月的表决公示。','From the Laoshi Residents’ Group notice of April 2024.')}</p></section>
          <section id="timeline"><h2>${t('社区大事记','Community milestones')}</h2>
          ${records.milestones.map(([date,page,cn,en])=>link(page,`<span class="year">${date}</span><span>${t(cn,en)}</span>`,'row milestone',icon('next'))).join('')}</section>
          <section id="finance"><h2>${t('财务报告','Financial reports')}</h2><h3>${local(records.financeTitle)}</h3>
          <time datetime="2024-01-23">${t('公示日期　2024 年 1 月 23 日','Notice dated 23 January 2024')}</time>
          ${p(records.finance)}${figure('bulletin')}</section>`
      }
    case 'history':
      return {
        nav:jump([['people','我们是谁','Our people'],['customs','乡土生活与习俗','Local customs'],['library-origin','平民书馆','Pingmin Library']]),
        start:`<section id="people"><h2>${t('我们是谁？','Who are we?')}</h2>
          <p class="note">${t('人口、户数和树木数量沿用村里的历史记录，详见','These historical figures also appear in ')}${link('articles/240229-laoshi',t('2024 年《老市村的介绍》','the village’s 2024 account'),'source')}${t('。','.')}</p>
          <p>${local(people)}${t('',' ')}${local(language)}${t('。','')}</p>${p(trees)}</section>`,
        end:`<section id="customs"><h2>${t('我们拥有什么？','What have we inherited?')}</h2>${p(customs[0])}${p(customs[1])}${figure('villagers')}${p(customs[2])}</section>${origin}`
      }
    case 'library': return {start:origin}
    case 'nature-school': {
      const plans = school.activities.items.map(({image,title,text})=>{
        const key=Object.keys(photos).find(id=>photos[id][0]===image)
        if(!key) throw Error('Missing school image: '+image)
        return `<li><details><summary>${img(key,'small',false)}<span>${local(title)}</span>${icon('next')}</summary>${p(text)}</details></li>`
      }).join('')
      return {
        nav:jump([['vision','学校愿景','Vision'],['team','团队','Team'],['faculty','合作师资','Guest teachers'],['programmes','13 项活动','13 activities'],['workshops','往期课程','Past courses']]),
        start:`<section id="vision"><h2>${t('让村庄成为一所学校','A village where everyone can learn')}</h2>${quote(vision)}</section>`,
        end:`<section id="team"><h2>${local(school.team.title)}</h2><p class="note">${local(school.note)}</p>${roster(school.team.items)}</section>
          <section id="faculty"><h2>${local(school.faculty.title)}</h2>
          ${school.faculty.groups.map(group=>`<h3>${local(group.title)}</h3>${roster(group.items)}`).join('')}</section>
          <section id="programmes"><h2>${local(school.activities.title)}</h2>
          <p class="note">${t('以下 13 项为往期活动方案。点开名称可阅读当时的介绍，近期安排请先与学校确认。','Open any of these 13 past programme descriptions to read more. Check with the school for current arrangements.')}</p>
          <ol class="plans">${plans}</ol>
          ${school.setting.map(group=>`<details class="learning"><summary>${local(group.title)}${icon('next')}</summary>${roster(group.items)}</details>`).join('')}</section>`
      }
    }
    case 'volunteer':
      return {start:`<section id="volunteer-story"><h2>${t('义工理念与传承','Passing on a tradition of service')}</h2>
        ${quote(volunteerStory[0])}<p class="note">${t('以下是老市村义工团最初的设想和分组。','The original vision and working groups of Laoshi’s volunteer corps.')}</p>
        ${volunteerStory.slice(1).map(p).join('')}</section><section id="groups"><h2>${t('义工分组介绍','Volunteer groups')}</h2>${roster(volunteerGroups)}</section>`}
    case 'tamarind-festival':
      return {start:`<section id="origins"><h2>${t('酸豆节缘起','How the festival began')}</h2><h3>${local(festivalMotto)}</h3>
        ${p(festivalStory[0])}${quote(festivalStory[1])}${p(festivalStory[2])}
        <p class="note">${t('当年五一的邀请函里写道','From the original May Day invitation')}</p>${quote(festivalStory[3])}</section>`}
    default:return {}
  }
}
