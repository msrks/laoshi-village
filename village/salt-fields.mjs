// Keep the original address and the original Chinese field sheets. The CSS frames a
// photograph from each full sheet. Both the photo and its caption open the source.
const stages=[
  ['tide','引水入田','Let the tide in',
   '夜里涨潮，盐工打开水渠。珠碧江口的海水顺着沟流进田里，浸透滩上的泥沙。',
   'At night, salt makers open channels as the tide rises. Seawater flows in from the Zhubi estuary and soaks the sand.',
   '盐工在渠口开关水道','A salt maker at the mouth of the channel'],
  ['rake','暴晒盐泥','Rake the sand',
   '潮水退了，盐工用木耙一遍遍翻沙。晒上两三天，水分蒸发，盐留在泥沙里。',
   'Once the tide ebbs, salt makers turn the damp sand with wooden rakes. After two or three days in the sun, the water has evaporated and the salt remains.',
   '盐工用长柄木耙翻晒盐泥','Turning the sand with a long wooden rake'],
  ['filter','收沙过滤','Draw out the brine',
   '把盐沙推到过滤池，铺在稻草上踩实，再淋上海水。盐溶进水里，穿过草层，顺着暗道流进蓄卤池。',
   'Salt makers wheel the sand to a pit, pack it over straw and pour seawater on top. The water dissolves the salt and trickles through the straw into a brine tank.',
   '盐工用手推车运送晒过的盐沙','Moving dry sand to the filtering pit by handcart'],
  ['brine','试卤结晶','Test the brine',
   '卤水够浓了吗？盐工放入一只当地叫“长dou”的蟹守螺。见螺浮起，就用木桶把卤水送进结晶池，等太阳晒出盐花。',
   'Will a little sea snail float? Salt makers use a local snail called changdou to judge the strength of the brine. When it floats, they carry the brine to shallow pans where salt crystals form in the sun.',
   '盐工用来试卤水浓度的“长dou”螺','Local snails used to gauge the strength of brine']
]
const standard='https://www.mee.gov.cn/ywgz/fgbz/bz/bzwb/shjbh/shjzlbz/199807/W020061027511546974673.pdf'

function evidence({t,icon,link}){
  // Site calculations from 13 high-tide and 13 low-tide observations, including
  // inlet/outlet samples. No station identified as the restored salt-field intake.
  const readings=[
    ['铜','Copper','0.4–1.5','µg/L','10'],
    ['锌','Zinc','4.5–9.2','µg/L','50'],
    ['五日生化需氧量','BOD₅','0.66–1.10','mg/L','3'],
    ['化学需氧量','COD','0.16–4.76','mg/L','3'],
    ['无机氮','Inorganic nitrogen','0.008–0.465','mg/L','0.30']
  ]
  return `<section id="testing" class="pans-testing">
    <h2>${t('引来的海水和晒出的盐，分别测了什么？','What did the water and salt tests show?')}</h2>
    <div class="pans-columns">
      <section id="water">
        <time datetime="2020-06-23">${t('2020 年 6 月 23 日 · 海头港附近海域','23 June 2020 · Near Haitou Harbour')}</time>
        <h3>${t('珠碧江入海口水质调查','Water in the Zhubi estuary')}</h3>
        <p>${t('调查人员在 8 个站位采样，高潮、低潮各记录了 13 组海水数据。这次调查早于 2022 年的盐田修复，报告没有标明老市盐田的引水口。','Surveyors collected water at eight stations and recorded 13 sets of results at high tide and 13 at low tide. The survey predates the restoration and does not identify the Laoshi salt fields’ intake.')}</p>
        <p>${t('以《海水水质标准》第二类限值作参考，26 组的铜、锌和五日生化需氧量均低于对应数值。化学需氧量有 2 组、无机氮有 4 组高于对应数值。','Using China’s Class II seawater limits for comparison, all 26 results for copper, zinc and five-day biochemical oxygen demand fell below the respective values. Two results for chemical oxygen demand and four for inorganic nitrogen were higher.')}</p>
        <strong>${t('要了解今天引进盐田的水质，还需要趁盐工开渠引水时，在实际进水口采样检测。','To check the water used today, samples would need to be taken at the actual intake while the channels are open.')}</strong>
        <details>
          <summary>${t('查看水质数据和调查出处','Water data and survey source')}${icon('expand')}</summary>
          <table>
            <caption>${t('26 组海水结果汇总 · 选列五项','Five measures across 26 sets of seawater results')}</caption>
            <thead><tr><th scope="col">${t('项目','Measure')}</th><th scope="col">${t('实测范围','Range')}</th><th scope="col">${t('第二类上限','Class II limit')}</th></tr></thead>
            <tbody>${readings.map(([cn,en,range,unit,limit])=>`<tr><th scope="row">${t(cn,en)} <small>${unit}</small></th><td>${range}</td><td>${limit}</td></tr>`).join('')}</tbody>
          </table>
          <p>${t('调查还记录了活性磷酸盐（0.0037–0.142 mg/L）等项目。部分记录来自进、出水口，含喂养前后的样本。不同站位用途有别，以上对照由本站整理，不能据此给整个河口评定水质等级。','The survey also measured reactive phosphate (0.0037–0.142 mg/L). The results include inlet and outlet samples and readings before and after feeding. This comparison is provided by the village website. The stations serve different purposes and these figures do not establish a water quality class for the estuary.')}</p>
          <p>${t('海南智渔可持续科技发展研究中心委托海南安纳检测技术有限公司开展《珠碧江入海口水质本底调查项目》。报告编号为安纳检字（2020）第 HY062301-1 号。','Hainan Zhiyu Sustainable Technology Development Research Center commissioned Hainan Anna Testing Technology Co., Ltd. to conduct the Zhubi estuary baseline survey. Report HY062301-1 (2020).')}</p>
          <a class="source" href="${standard}" target="_blank" rel="noopener noreferrer">${t('查阅《海水水质标准》GB 3097—1997 表 1','See GB 3097–1997, Table 1 (Chinese PDF)')} ${icon('out')}</a>
        </details>
      </section>
      <section id="salt-test">
        <time datetime="2023-08-03">${t('2023 年 8 月 3 日 · 报告签发','3 August 2023 · Report issued')}</time>
        <h3>${t('合作社送检的食用海盐','Salt submitted by the cooperative')}</h3>
        <p>${t('老市组股份经济合作社送检了 500 克食用海盐。检测机构测了 8 项，其中 7 项有标准限量，这 7 项都符合报告所列标准。','The Laoshi cooperative submitted 500 g of edible sea salt. The laboratory tested eight items. Seven had specified limits, and the sample met all seven.')}</p>
        <p>${t('铅、镉、总砷、总汞、钡、碘和亚铁氰化钾都在限量内。第 8 项氯化钾只报告了实测值。','The seven items were lead, cadmium, total arsenic, total mercury, barium, iodine and potassium ferrocyanide. The laboratory reported a value for potassium chloride without a pass or fail judgement.')}</p>
        <strong>${t('结论只适用于这份盐样。其他批次的盐和取水口的海水，需要分别检测。','These findings apply only to this sample. Other batches and the water at the intake need their own tests.')}</strong>
        <details>
          <summary>${t('查看送检记录和报告编号','Sample details and report number')}${icon('expand')}</summary>
          <p>${t('儋州市海头镇新市社区老市组股份经济合作社委托深圳信测标准技术服务有限公司检测。实验室于 2023 年 7 月 25 日收样，8 月 3 日签发报告，编号 EB2307F40301。','The Laoshi Village Shareholding Economic Cooperative in Xinshi, Haitou, Danzhou commissioned Shenzhen EMTEK. The laboratory received the sample on 25 July 2023 and issued report EB2307F40301 on 3 August.')}</p>
          <p>${t('报告采用当时列明的 GB 2721—2015、GB 2762—2022 和 GB 2760—2014。表中部分项目检出了低于限量的数值。“符合限量”不等于“没有检出”。','The assessment used GB 2721–2015, GB 2762–2022 and GB 2760–2014. Some substances were present at concentrations below the limits. Meeting a limit does not imply that a substance was undetectable.')}</p>
        </details>
      </section>
    </div>
    <p class="pans-source">${t('两份报告对复制有要求，本页只作摘要。想核对原件，可通过','The reports have restrictions on copying. To ask about viewing the originals, contact the residents’ group via ')}${link('announcements',t('老市居民小组公众号','its WeChat account'),'source')}${t('留言，注明报告编号。',' and include the report number.')}</p>
  </section>`
}

export function saltFields(ctx){
  const {title,t,base,href,link,icon,img,tag,papers,related}=ctx
  const picture='women'
  const lead=t('在老市，晒盐先要晒沙。珠碧江口的潮水把盐带进了田，盐工又怎样把盐从沙里取出来？','In Laoshi, making salt starts with drying sand. Follow the tide from the Zhubi estuary to the first crystals in a salt pan.')
  const open=t('看原图','Full sheet')
  const step=([file,cn,en,body,text,photo,alt],i)=>`<li>
    <a href="${base}images/pans-${file}.webp" class="pans-card ${file}">
      <span class="pans-frame"><img src="${base}images/pans-${file}.webp" width="819" height="2048" alt="${t(photo,alt)}" loading="lazy" decoding="async"></span>
      <h3><span>0${i+1}</span>${t(cn,en)}</h3>
      <span class="pans-open">${open} ${icon('arrow')}</span>
    </a>
    <p>${t(body,text)}</p>
  </li>`
  const body=`<article class="pans">
    <div class="pans-head">
      <div class="intro">
        <div class="crumb">${link('')} ${icon('next')} ${link('nature-school')} ${icon('next')} ${title}</div>
        <h1>${title}</h1>
        <p>${lead}</p>
        <nav aria-label="${t('盐田导览','On this page')}">
          <a href="#making">${t('跟着盐工学晒盐','Learn from salt makers')} ${icon('down')}</a>
          <a href="#testing">${t('看水质与海盐检测','Water and salt tests')} ${icon('down')}</a>
          <a href="#memory">${t('读盐田往事','Salt field memories')} ${icon('down')}</a>
        </nav>
      </div>
      <div class="pans-hero">${img(picture,'cover')}</div>
    </div>
    <section id="making">
      <div class="pans-line">
        <h2>${t('从一把沙，到一筐盐','From a handful of sand to a basket of salt')}</h2>
        <a class="more" href="${base}images/pans-guide.webp">${t('看完整工艺海报','Process poster in Chinese')}${icon('arrow')}</a>
      </div>
      <ol>${stages.map(step).join('')}</ol>
      <p class="pans-tip">${t('一只螺能帮盐工判断卤水有多浓。要知道水里还有什么，得看检测记录。','A floating snail tells a salt maker how strong the brine is. Laboratory tests tell us what else is in the water.')}</p>
    </section>
    ${evidence(ctx)}
    <section id="memory">
      <div class="pans-past">
        <div>
          <h2>${t('“一箩筐盐一箩筐谷子。”','“A basket of salt, a basket of grain.”')}</h2>
          <p>${t('村里的老人这样说起盐田的分量。过去，村民煮玉米、熬粥，撒一撮自家晒的盐。老市的盐也运到白沙、昌江和当时的儋县。','That is how older villagers recall the value of salt. Families added a pinch of their own salt to corn or rice porridge. They also sent salt to Baisha, Changjiang and what was then Dan County.')}</p>
          <p>${t('据村里的历史展板，老市制盐可追溯到清代。盐田一度有三百多亩，到 1997 年还有 32 户做盐。后来，盐田改成了养殖塘。','Village exhibits trace local salt making to the Qing dynasty. At one point the salt fields covered over 300 mu (20 hectares). In 1997, 32 households still made salt. The fields later became fish ponds.')}</p>
          <p>${t('2022 年，儋州市生态修复专项资金支持老市恢复了 20 亩盐田。村里的履职记录写到，2023 年，梁宝娥、梁宝凤、梁焕祥等老盐工复晒后，第一次制出了 1,000 斤海盐。','In 2022, an ecological restoration grant from Danzhou helped bring back 20 mu (about 1.3 hectares) of salt fields. The village record credits Liang Bao’e, Liang Baofeng, Liang Huanxiang and other veteran salt makers with a first harvest of 500 kg in 2023.')}</p>
          <a class="source" href="${href('gongpuzhi/2017-2026')}#livelihoods">${t('读复晒后的生计记录','Read about livelihoods after restoration')}</a>
        </div>
        <figure>${img('salt','text')}<figcaption>${t('结晶池里，盐工把晒出的盐花拢到一起。','Gathering freshly formed salt crystals in a shallow pan.')}</figcaption></figure>
      </div>
      <p class="pans-archive">${t('想了解 154 亩盐田地的来龙去脉？','Interested in the history of the 154 mu land claim?')} ${link('salt-154',t('看历史档案，听吴冬莲口述','Read the archive and hear Wu Donglian’s story'),'source',icon('arrow'))}</p>
    </section>
    <section id="visit-fields" class="pans-visit">
      <h2>${t('盐工也是自然学校的老师','The salt makers are teachers, too')}</h2>
      <p>${t('《老市古盐田》折页记下了村民发起老市盐保育中心的初衷。乡亲们想把这门手艺传下去，让来访的人跟着盐工走一趟，试着耙沙、淋卤。','The village leaflet describes why residents started the Laoshi Salt Conservation Center. They wanted to pass on the craft by inviting visitors to rake sand and filter brine alongside salt makers.')}</p>
      <p>${t('2025 年酸豆节，梁宝娥示范了耙沙、铲沙、洒卤水的动作。罗馥妮带大家把这些动作编成舞步，谭庆云唱起儋州调声。','At the 2025 Tamarind Festival, Liang Bao’e showed how to rake and shovel sand and sprinkle brine. Luo Funi turned the movements into dance steps with the group as Tan Qingyun sang a Danzhou tune.')} ${link('tamarind-festival/2025',t('读第三届酸豆节回顾','Read the festival account'),'source')}</p>
      <details>
        <summary>${t('来盐田体验，要带些什么？','What should I bring?')}${icon('expand')}</summary>
        <p>${t('带上遮阳帽、防晒衣、防晒霜和饮用水，穿便于行走的运动鞋，另备一双干净的拖鞋。想看引水或收盐，先向村里问清潮水、天气和当天的安排。','Bring a sun hat, protective clothing, sunscreen and drinking water. Wear comfortable shoes and pack clean sandals. Check with the village about the tides, weather and activities before travelling.')}</p>
      </details>
      ${tag('appointment',t('参访预约','Arrange a visit'))}
      ${papers([3])}
      <p class="pans-source">${t('旧版折页保留了村民的说法。水质调查和盐样检测都没有研究食盐对免疫力的影响。','This historical leaflet records local views. Neither study examined the effects of salt on immunity.')}</p>
      ${related(['nature-school','ecology-diversity','history','tamarind-festival'])}
    </section>
  </article>`
  return {lead,picture,body}
}
