// Original app/[cc]/nature-school/page.tsx layout. The introduction and feedback
// titles follow config/nature-school.ts. Use the village's preferred wording
// of the vision in both languages. Team and programme copy stays in one place.
import {schoolArchive as school} from './school-content.mjs'
import {photos} from './photos.mjs'
import {winterCamp} from './activity-list.mjs'
import {vision} from './village-voices.mjs'

const opening = [
  '老市村自然学校位置位于海南儋州海头镇珠碧江河畔, 淡咸水湿地入海口（北部湾）交汇地区。源头于白沙山区的珠碧江的干净溪流, 邻近的也是天然无污染的海岸线。一直以“文化”“生态”“教育”做为社区营造理念的老市村于2024年成立了自然学校, 利用整个村庄当作自然体验基地, 创造「交流」与「学习」的场所。自然学校以儿童至成人为对象, 企划各种自然体验, 乡村旅游, 户外教学等与环境, 社区结合相关的活动, 追求人与自然, 人与人, 人与社会的交流。',
  'Laoshi Nature School sits beside the Zhubi River in Haitou, Danzhou, Hainan. Here the river, which rises in the mountains of Baisha, meets the Beibu Gulf. Clear streams flow into wetlands where fresh water mingles with salt water, near an unspoiled stretch of coast. Culture, ecology and education have long shaped community life in Laoshi. In 2024, villagers founded the school and opened the whole village as a place to explore nature, meet and learn together. Through nature walks, visits to the village and outdoor classes, children and adults get to know one another, the community and the natural world. '
]
const feedback = [
  ['古树林里的即兴音乐与宫崎骏彩蛋丨走进儋州老市村','Improvised music and hidden tributes to Miyazaki in the ancient grove of Laoshi'],
  ['海童会 : 我们如何在村庄学习, 在不同的文化与大自然中吸取能量。','Haitong Club on learning in the village and drawing strength from different cultures and nature'],
  ['工程师谭喜云：一个海南返乡青年的老村新梦','Engineer Tan Xiyun returns to Hainan with a new dream for his old village']
]
const sprout = '<svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 20h10M10 20c5.5-2.5.8-6.4 3-10M9.5 9.4C8 8.3 5 8 2 8c0 3 1 5 3 6 1.6.8 4 .8 6 0 0-2-.5-3.5-1.5-4.6ZM14.1 6.1C16 4.5 19 4 22 4c0 3-1 5-3 6-2.2 1.1-4 1-6 0-.3-1.5.1-2.8 1.1-3.9Z"/></svg>'

export function schoolPage({t,tr,esc,link,href,img,activities,schoolLinks}) {
  const local = pair => esc(tr(pair))
  const titles = feedback.map((title,i) => {
    const url = schoolLinks[i][2]
    return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${local(title)}</a>`
  }).join('')
  const roster = items => `<ul>${items.map(({title,text}) =>
    `<li>${local(title)}${text?` <span>${local(text)}</span>`:''}</li>`).join('')}</ul>`
  const group = ({title,items}) => `<section><h3>${local(title)}</h3>${roster(items)}</section>`
  const programmes = school.activities.items.map(({title,text,image}) => {
    const id=Object.keys(photos).find(key=>photos[key][0]===image)
    if(!id) throw Error('Missing school image: '+image)
    return `<li><div>${img(id,'small')}<h3>${local(title)}</h3></div><p>${local(text)}</p></li>`
  }).join('')
  const recent = activities.map(({title,date,slug}) =>
    `<li>${link(slug,local(title))} <span>${local(date)}</span></li>`).join('')
  return `<div class="original-school">
    <div class="school-banner">${img('crab','cover')}</div>
    <div class="school-content">
      <section class="school-intro" id="vision">
        <h1>${t('老市自然学校','Laoshi Nature School')}</h1>
        <p>${local(opening)}${local(vision)}${t(',因为您的到来, 让这个社区变得更美好。',' Your presence makes this community a better place.')}</p>
        ${winterCamp.open?`<div><a href="${href('activities-at-nature-school')}#recruiting"><strong>${t('正在招募','Open for registration')}</strong> · ${local(winterCamp.name)}${t('｜足球与阅读冬令营',' · Football and Reading Winter Camp')} →</a></div>`:''}
      </section>
      <nav class="school-places" aria-label="${t('在村里学习','Learn in the village')}">
        ${link('library',t('平民书馆','Pingmin Library'))}
        ${link('community-garden',t('社区花园计划','Community garden'))}
        ${link('salt-conservation-center',t('老市盐田','Laoshi salt fields'))}
        <a href="${href('ecology-diversity')}#field-guides">${t('自然观察折页','Field guides')}</a>
      </nav>
      <section class="school-intro" id="feedback">
        <h2>${t('参与者的活动心得','Participants’ reflections')}</h2>
        <div class="school-reading">${titles}</div>
      </section>
      <p class="school-date">${local(school.note)}</p>
      <div class="school-columns">
        <section id="team"><h2>${local(school.team.title)}</h2>${roster(school.team.items)}${school.setting.map(group).join('')}</section>
        <section id="faculty"><h2>${local(school.faculty.title)}</h2>${school.faculty.groups.map(group).join('')}</section>
      </div>
      ${link('activities-at-nature-school',t('全部活動','All activities'),'school-all',sprout)}
      <section id="programmes"><h2>${local(school.activities.title)}</h2>
        <ul class="school-grid">${programmes}</ul>
      </section>
      <section id="workshops" class="school-intro">
        <h2>${t('往期课程','Past courses')}</h2><div><ul>${recent}</ul>
        ${link('contact',t('联系自然学校','Contact the school'))}</div>
      </section>
    </div>
  </div>`
}
