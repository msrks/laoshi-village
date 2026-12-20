import {records} from './village-voices.mjs'

// Keep these appointments separate from historical notices and earlier terms.
const group=[
  ['黄茂琼','组长','Group leader'],
  ['梁耀驹','副组长（财务）','Deputy leader (finance)'],
  ['程海华','副组长','Deputy leader']
]
const representatives=['梁宝璜','吴玉成','梁宝翰','张耀龙','谢国恒','陈爱花','谭喜云','李旭','邱春华']

export const communityNames={
  organization:['社区组织架构','Community organisation'],
  finance:['财务公示','Financial disclosures']
}

export function communityPage({slug,t,tr,esc,link,icon,base,img,notices,ext}) {
  const title=tr(communityNames[slug])
  const heading=`<div class="crumb">${link('')}${icon('next')}${link('about')}${icon('next')}${title}</div><h1>${title}</h1>`
  const next=dest=>link(dest,tr(communityNames[dest]),'more',icon('arrow'))
  const cnName=name=>`<span lang="zh-Hans">${esc(name)}</span>`
  if(slug==='organization'){
    const lead=t('老市居民小组成员、分工和村民代表名单。','Members of the Laoshi Residents’ Group, their roles and the village representatives.')
    const body=`<div class="community org-page">${heading}
      <section><div class="org-heading"><h2>${t('老市居民小组','Laoshi Residents’ Group')}</h2>${next('finance')}</div>
        <dl class="officers">${group.map(([name,cn,en])=>`<div><dt>${t(cn,en)}</dt><dd>${cnName(name)}</dd></div>`).join('')}</dl>
      </section>
      <section><h2>${t('村民代表','Village representatives')}</h2>
        <ul class="representatives" role="list">${representatives.map(name=>`<li>${cnName(name)}</li>`).join('')}</ul>
      </section>
      <details class="vote-record"><summary>${t('议事记录','Decision archive')} · ${t('2024 年防洪楼屋顶出租表决','2024 rooftop lease vote')} ${icon('expand')}</summary>
        <div class="prose"><p>${esc(tr(records.decision))}</p>
          <h3>${t('当时试行的议事原则','The procedure at the time')}</h3>
          <blockquote>${esc(tr(records.procedure))}</blockquote>
          <p class="note">${t('摘自新市居委会老市居民小组 2024 年 4 月的表决公示。','From the Laoshi Residents’ Group notice of April 2024.')}</p>
        </div>
      </details>
      <div class="community-next">${link('gongpuzhi',t('历届小组记录','Residents’ groups by term'),'more',icon('arrow'))}${link('forum',t('村民议事厅','Village forum'),'more',icon('arrow'))}</div>
    </div>`
    return {title,lead,picture:'meeting',body}
  }
  const lead=t('按年度查阅老市居民小组的财务公示和公告栏照片。','Read the annual financial notices of the Laoshi Residents’ Group and view the original noticeboard photographs.')
  const notice=notices.find(n=>n.url==='https://mp.weixin.qq.com/s/7cB43DLS73QYSsX-d_oIoA')
  const body=`<div class="community finance-page">${heading}
    <article class="annual" id="year-2023">
      <div><h2>${esc(tr(records.financeTitle))}</h2>
        <dl class="notice-dates">
          <div><dt>${t('账目公布','Accounts posted')}</dt><dd><time datetime="2024-01-11">${t('2024 年 1 月 11 日','11 January 2024')}</time></dd></div>
          <div><dt>${t('公告发布日期','Notice published')}</dt><dd><time datetime="2024-01-23">${t('2024 年 1 月 23 日','23 January 2024')}</time></dd></div>
        </dl>
        <h3>${t('当年公示原文','From the original notice')}</h3>
        <blockquote>${esc(tr(records.finance))}</blockquote>
        ${notice?ext(notice.url,t('查看同日公众号公告','WeChat post from the same day (Chinese)'),'more'):''}
      </div>
      <figure><a href="${base}images/bulletin.webp">${img('bulletin','cover')}<span>${t('查看大图','View full image')} ${icon('out')}</span></a>
        <figcaption>${t('老市防洪楼公告栏 · 2023 年度财务公示','2023 accounts on the noticeboard at the flood control building')}</figcaption></figure>
    </article>
    <div class="community-next">${next('organization')}${link('announcements',t('社区公告','Community notices'),'more',icon('arrow'))}</div>
  </div>`
  return {title,lead,picture:'bulletin',body}
}
