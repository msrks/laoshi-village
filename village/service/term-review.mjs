import {originalLink} from '../engage.mjs'

// Notes from the January 2026 essay are distinct from exhibition entries.
export function termReview({t,href,link,base}){
  const jump=(url,zh,en)=>`<a href="${url}">${t(zh,en)}</a>`
  const overview=t('这一任，谁做了什么？','Who did what during this term?')
  const opening=`<section id="overview">
    <h2>${overview}</h2>
    <p>${t('2017 年 1 月，谭喜云在家人支持下创办平民书馆。那时他还没有当村长。后来，书馆成了乡亲们和外来老师见面的地方。谭喜云在手记里把“为正义，爱邻居，明智生活，做最好的自己”解释为一种愿望，希望村里每个人都有归属感，自己的需要和想法能被认真对待。','In January 2017, with support from his family, Tan Xiyun founded Pingmin Library. He had yet to take office. The library became a meeting place for neighbours and visiting teachers. In his essay Tan explained what he meant by “Stand for justice, love your neighbours, live wisely, be your best self.” He wanted everyone to feel they belonged and could trust that others would take their needs and ideas seriously.')}</p>
    <p>${t('说起村里的规矩，居民小组负责组织表决，决定权在各家各户。2017 年底，79 户交回村规民约表决单，77 户同意、1 户不同意、1 户弃权。乡亲们还给日后修改村规留下了办法。','The residents’ group organised a vote on village rules and households decided. Of 79 households that returned ballots in late 2017, 77 voted in favour, one voted against and one abstained. Residents also agreed on a procedure to amend the rules.')}</p>
    <p>${t('村里的 154 亩盐田，早在谭喜云接任前就有几代人奔走。钟灵等老一辈筹过诉讼费、上过法庭。到这一任，谭喜云带年轻人去现场，居民小组重新申请办证、参加听证、申请行政复议。2026 年 5 月 13 日，小组向乡亲们公布了已领到不动产权证的消息。','Several generations had worked on the 154 mu salt field case before Tan took office. Zhong Ling and his contemporaries raised legal fees and went to court. Tan took younger residents to the site. The residents’ group renewed the application for registration, participated in a hearing and sought administrative review. On 13 May 2026 it announced that it had received the certificate.')}</p>
    <p>${t('村里恢复晒盐，靠的是梁宝娥、梁宝凤、梁焕祥等老盐工的手艺。2025 年，梁宝娥又招呼乡亲们一起收集了 1,000 斤酸豆，卖到珠海。现有记录写下了这笔买卖的数量，各户的实际收益还有待核对。','Veteran salt makers Liang Bao’e, Liang Baofeng, Liang Huanxiang and others brought salt making back. In 2025 Liang Bao’e also organised neighbours to gather 500 kilograms of tamarinds for sale in Zhuhai. The exhibition records the quantity. Household earnings still have to be checked against expenses and the families’ own accounts.')}</p>
    <div class="r-links">${jump('#rules','村规怎么改','Amending the rules')}${jump('#livelihoods','村民收益','Livelihoods')}${jump(href('salt-154')+'#archive','盐田档案','Salt field records')}${jump('#letter','读任内反思','Read Tan’s reflections')}</div>
  </section>`
  const notes={
    education:`<small>${t('第三届的活动数量与分工据老市居民小组 2025 年 6 月 24 日活动回顾。','Third festival figures and roles follow the group’s retrospective of 24 June 2025.')}</small>`,
    land:`<aside class="term-note"><h3>${t('欠租收回了多少？','How much rent came in?')}</h3>
      <p>${t('谭喜云在 2026 年 1 月的手记里说，村里追回欠租 8 万多元。展板上的 87,891 元是法院判付的本金。实际收款日期、金额和利息，仍需对照收款凭证。2024 年 7 月起每年 7 万元，指的是新合同的租金。','In January 2026 Tan reported that the village had recovered over 80,000 yuan in rent. The exhibition records 87,891 yuan in principal awarded by the court. Receipts are needed to establish the dates and the exact amounts of principal and interest collected. The 70,000 yuan annual figure is the rent under a new lease from July 2024.')}</p></aside>`,
    ecology:`<aside class="term-note"><h3>${t('修复工程的经费','Restoration funding')}</h3>
      <p>${t('谭喜云在手记中提到，鱼塘和湿地修复获得了 700 多万元政府专项资金。这个数指工程投入。村集体的收支另见财务公示。','Tan reported more than 7 million yuan in government funding for pond and wetland restoration. This figure refers to funding for the works. The village publishes its own accounts separately.')}</p>
      <div class="r-links">${link('finance',t('查看村集体财务公示','Village financial disclosures'))}</div></aside>
    <aside class="term-note"><h3>${t('两次普查留下了什么？','What did two surveys leave behind?')}</h3>
      <p>${t('手记提到，海口畓榃湿地研究所卢刚团队和中国红树林保育联盟刘毅博士参与了两次生物多样性普查。孩子们今天翻看的老市自然观察折页，就来自这些调查。','Tan credits Lu Gang’s team at 海口畓榃湿地研究所 and Liu Yi of the China Mangrove Conservation Network with helping carry out two biodiversity surveys. The work informed the illustrated guides children use today.')}</p>
      <p>${t('植物种数有两种记载。展板和手记写 174 种，《来老市村访花草》折页写 176 种。差异原因有待对照调查名录。','The exhibition and essay list 174 plant species. The plant guide lists 176. The survey lists would help resolve the difference.')}</p>
      <div class="r-links">${jump(href('ecology-diversity')+'#field-guides','五本观察折页','Five field guides')}${jump(base+'field/plants.pdf','植物折页原版','Plant guide PDF')}${jump(base+'pdf/benthons.pdf','底栖动物调查报告','Benthic survey PDF')}</div></aside>`,
    partners:`<div class="term-note"><h3>${t('一起商量社区花园','Planning the community garden')}</h3>
      <p>${t('2025 年 7 月 22 日，老市村民代表和华森的两位设计师在防洪楼见面。谭喜云谈到，让村民在打理花园时学园艺，也多些相互来往的机会。梁运隆建议在村里设置展牌，符燕妮老师提议把一棵酸豆树上的生境讲给孩子们听。','On 22 July 2025, village representatives met two Huasen designers. Tan suggested that tending a garden together could help neighbours learn gardening and spend time together. Liang Yunlong proposed signs about the village, and Fu Yanni suggested teaching children about the habitats within a single tamarind tree.')}</p>
      <div class="r-links">${link('community-garden',t('社区花园计划第一期记录','First garden project account'))}</div></div>`,
    letter:`<blockquote>${t('“在我的理念里，‘真实’就是价值。”','“For me, being truthful is valuable in itself.”')}<cite>${t('谭喜云，2026 年 1 月《谭村长手记》','Tan Xiyun, New Year essay, January 2026')}</cite></blockquote>
      <small>${t('本文所引手记为《谭村长手记：关于老市村8年治理的答卷与反思 —— 写给2026老市村的新年献词》。海头镇老市居民小组公众号于 2026 年 1 月 24 日刊发，页首署“海头平民书馆”，文末署“老市村村长 谭公”。上文按原文第二、三节整理。','Adapted from sections two and three of the village head’s New Year essay on eight years of governance. The Laoshi Residents’ Group published it on WeChat on 24 January 2026, credited to Haitou Pingmin Library and signed by “Village Head Tan Gong”.')}</small>
      <div class="r-links">${originalLink('letter',t)}${jump(href('salt-154')+'#YT-07','2026 年 5 月的领证消息','May 2026 certificate announcement')}${jump(href('community-garden'),'社区花园计划','Community garden')}</div>`
  }
  return {overview,opening,notes}
}
