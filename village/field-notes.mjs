import {gardenNow,originalLink} from './engage.mjs'
// Preserve the two sides of each printed guide in the linked PDFs.
// The text here is bilingual, the facsimiles retain the original Chinese credits.
const guides=[
  ['birds','观鸟去','Birds','1.5',
    '冬天，在珠碧江入海口远远看一会儿。哪几种水鸟在泥滩上找吃的？',
    'Watch the Zhubi estuary from a distance in winter. Which waterbirds are feeding on the mudflats?'],
  ['bee-eaters','看蜂虎','Bee-eaters','1.4',
    '春天，雄蜂虎会把捕来的蜻蜓、蝴蝶送给雌鸟。远远看，别靠近它们筑巢的沙壁。',
    'In spring, male bee-eaters offer dragonflies and butterflies to their mates. Watch from a distance and give the nesting banks plenty of space.'],
  ['plants','访花草','Plants','1.7',
    '从古酸豆林走向八宝山，看看能不能在海边的灌丛里认出鹊肾树。',
    'Walk from the tamarind grove towards Babao Hill. Can you spot the que shen shu in the coastal scrub?'],
  ['shore','赶海去','Life on the shore','1.4',
    '泥滩上找找招潮蟹，红树林里认一认红树蚬。翻开的石头，记得轻轻放回原处。',
    'Look for fiddler crabs on the mudflats and clams in the mangroves. Gently put back any stones you turn over.'],
  ['tamarind','呷酸豆','Tamarind','1.7',
    '渔民带着酸豆酱出海，往鱼汤里舀上一勺。折页背面的手绘地图，画的是往届酸豆节的村庄。',
    'Fishers take tamarind paste out to sea to season their soup. The map shows the village during a past festival.']
]

export function fieldGuides({t,base,icon}){
  return `<section id="field-guides" class="field-shelf">
    <h2>${t('带一本折页去村里走走','Take a field guide on your walk')}</h2>
    <p class="note">${t('点封面看图，左右滑动翻看。想带在身边，可以保存双面折页。','Tap a cover and swipe across the illustration. Save the two-sided Chinese PDF for your walk.')}</p>
    ${guides.map(([key,zh,en,mb,prompt,note])=>{
      const name=t('来老市村'+zh,en)
      const url=base+'field/'+key
      return `<details class="field-book" id="${key}-guide" name="field-book">
        <summary><img loading="lazy" decoding="async" width="360" height="796" src="${url}.jpg" alt="">
          <span><strong>${name}</strong><span>${t(prompt,note)}</span></span>${icon('expand')}</summary>
        <div class="field-reader">
          <div class="field-swipe" tabindex="0" role="region" aria-label="${name} · ${t('左右滑动看图','Scroll across the illustration')}">
            <a href="${url}-inside.jpg"><img src="${url}-inside.jpg" alt="${name} · ${t('折页内图，点开看大图','Illustration, open full size')}" width="2500" height="1382" loading="lazy" decoding="async"></a>
          </div>
          <div class="field-actions"><a class="source" href="${url}-inside.jpg">${t('放大看图','Full image')}</a>
            <a class="source" href="${url}.pdf">${t('双面原版','Both sides')} · PDF ${mb} MB ${icon('file')}</a>
            <a class="source" href="${url}.pdf" download>${t('保存折页','Download')} ${icon('down')}</a>
          </div>
        </div>
      </details>`
    }).join('')}
    <p class="note">${t('折页来自海头镇老市居民小组、海口畓榃湿地研究所。《来老市村赶海去》另有中国红树林保育联盟参与。绘画、摄影和文字署名见各册原版。','From the Haitou Laoshi Residents’ Group and 海口畓榃湿地研究所, with contributions from the China Mangrove Conservation Network for the shore guide. See each PDF for full credits.')}</p>
  </section>`
}

export function gazetteer({t,base}){
  const plates=[
    ['cover',1080,1440,'上册封面','Volume I'],
    ['95',810,1080,'第 95 页 · 老市','p. 95 · The market'],
    ['254',1080,1440,'第 254 页 · 庙宇','p. 254 · Temples']
  ]
  return `<section id="gazetteer">
    <h2>${t('县志里的老市','Laoshi in the county gazetteer')}</h2>
    <p>${t('从前的老市有多热闹？翻开《民国儋县志》第 95 页，能找到“海头老市”这一条。书上说，这里四面水绕，与那历村、新市毗连，有商店百余间，镇公所、小学校各一。','How busy was the old market? Page 95 of the Republican-era Danzhou county gazetteer describes Haitou Laoshi as surrounded by water and bordering Nali and Xinshi. It lists over a hundred shops, a township office and a primary school.')}</p>
    <p>${t('翻到第 254 页，两座庙的条目都写着“在海头老市”。康王庙一条记为“为清乾隆钦使建立”。天后宫庙一条写的是“重建于民国四年”，也就是 1915 年。这一条只记了重建时间。','On page 254, the entries for Kangwang Temple and Tianhou Temple both place them in Haitou Laoshi. The first credits an imperial envoy under the Qianlong emperor. The second gives 1915 as the year of rebuilding and leaves the foundation date unspecified.')}</p>
    <div class="gaz-plates">${plates.map(([id,w,h,z,e])=>`<a href="${base}field/gazette-${id}.webp"><img src="${base}field/gazette-${id}.webp" width="${w}" height="${h}" alt="${t('《民国儋县志》','County gazetteer, ')+t(z,e)}" loading="lazy"><span>${t(z,e)}</span></a>`).join('')}</div>
    <p class="note">${t('海南出版社《民国儋县志·儋县志初集》上册。点开照片可放大读原文。','《民国儋县志·儋县志初集》, volume I, Hainan Publishing House. Tap each photo to read the original page.')}</p>
  </section>`
}

export function localNotes({t,base,link,icon}){
  return `<section id="village-notes">
    <h2>${t('村民眼里的老市','What neighbours know about the shore')}</h2>
    <h3>${t('一轮潮水，三个名字','Three names for a tide')}</h3>
    <p>${t('赶海的人说，一轮大潮里，潮水一天比一天高，叫“新潮”。涨到最高，叫“顶潮”。往后逐日回落，就是“老潮”。','People who gather shellfish call the days when spring tides rise higher each day xin chao. At their highest the tides are ding chao, and as they recede day by day they become lao chao.')}</p>
    <h3>${t('挑香螺，为什么要找一根刺？','Why pick out snails with a thorn?')}</h3>
    <p>${t('老市人做螺饭，有人用香螺，也有人用黄螺。挑香螺肉，有人专门去找酒饼簕。用它的刺撬开螺盖，带着一股橘子的清香。','Some households cook rice with little xiangluo snails, others with huangluo clams. To lift the lid of a snail shell, some pick a thorn from a plant called jiubingle. It carries a scent of citrus.')}</p>
    <figure><img src="${base}field/snails.jpg" width="1280" height="853" alt="${t('篮子里的香螺，螺壳带着深浅不一的花纹','A basket of small snails with patterned shells')}" loading="lazy"><figcaption>${t('一篮香螺 · 《老市村观察及访谈记录》第 5 页','A basket of snails · Village field notes, p. 5')}</figcaption></figure>
    <h3>${t('盐工看螺，能看出什么？','What could salt workers tell from a snail?')}</h3>
    <p>${t('老盐工还有另一种用螺的办法。他们把蟹守螺放进卤水里，看螺的浮沉，估摸这缸卤水有多咸。','Salt workers remember putting a mud creeper snail in the brine. Watching whether it sank or floated helped them judge how salty the batch was.')}</p>
    <p class="note">${t('据《老市村观察及访谈记录》第 5、9、10、23 页整理，记述的是受访乡亲的经验。','Drawn from residents’ recollections in the Laoshi observation and interview notes, pp. 5, 9, 10 and 23.')}</p>
    ${link('community-garden',t('到社区花园计划里看看古酸豆树','Old tamarinds in the community garden project'),'more',icon('arrow'))}
  </section>`
}


export function gardenPage({title,intro,t,link,href,icon,base,related,copy}){
  const lead=t('让村成为一所学校，人人都是花朵，也是园丁。','Let the village be a school where everyone is both a flower and a gardener.')
  const body=`<article class="garden">
    ${intro(title,t('让村成为一所学校，<wbr><span>人人都是花朵，也是园丁。</span>',lead),link('nature-school',t('自然学校','Nature school')))}
    ${gardenNow({t,href,icon,copy,base})}
    <div class="garden-start" id="first-walk">
      <div>
        <div class="garden-date">${t('第一期 · 防洪楼','Phase one · Flood control building')}　<time datetime="2025-07-22">${t('2025 年 7 月 22 日','22 July 2025')}</time></div>
        <h2>${t('村里的花园，大家想怎么种？','What kind of garden do we want?')}</h2>
        <p>${t('社区花园计划启动那天，老市村的村民代表和华森的两位设计师在防洪楼碰面。大家先聊了聊心里想要的花园，又一起到现场走了一趟，商量第一期怎么做。','On the day the garden project began, residents’ representatives met two designers from Huasen at the village flood control building. They shared ideas for the garden, then walked the site together to discuss the first phase.')}</p>
        <p>${t('当时的村长谭喜云希望，乡亲们能在一起种花、养树的过程中学会园艺。平时各忙各的，大家有了一片要共同照看的地方，就多了见面、说话、互相学手艺的机会。','Tan Xiyun, then village head, wanted neighbours to learn gardening by growing flowers and caring for trees together. A shared place to look after would give people a reason to meet, talk and learn from each other.')}</p>
        <nav class="chapters"><a href="#tree-class">${t('听听大家怎么说','Ideas from the walk')}</a><a href="#garden-record">${t('第一期记录出处','Project record')}</a></nav>
      </div>
      <figure><a href="${base}field/meeting.png"><img src="${base}field/meeting.png" width="1080" height="1920" alt="${t('防洪楼里，村民与华森设计师围桌交流','Residents meet with the Huasen designers around a table')}" loading="lazy"></a>
        <figcaption>${t('华森设计师第一次到老市村，摄于防洪楼。','The designers’ first visit to Laoshi.')}</figcaption></figure>
    </div>
    <div class="prose">
      <section id="tree-class">
        <h2>${t('一棵酸豆树，能教我们什么？','What can one tamarind tree teach us?')}</h2>
        <blockquote>${t('“酸豆树是我们老市村的命，没有酸豆树就没有老市村。”','“Tamarinds are the life of our village. Without them, there would be no Laoshi.”')}</blockquote>
        <p>${t('参加座谈的村民代表梁运隆说，祖辈留下的树要好好珍惜。他提议在主要通道和公共空间放些展牌，讲一讲老市的来历，也让孩子们读到一些经典。','Liang Yunlong, a residents’ representative at the meeting, urged everyone to cherish the trees their elders had left them. He suggested signs along the main paths that tell village stories and offer children passages from the classics.')}</p>
        <p>${t('一起踏勘的农业顾问符燕妮老师把酸豆树比作一把“大伞”。她建议，顺着树身一层层看，弄清楚哪些生灵在这里安家，再把这些发现讲给乡亲和来访的孩子。','Agricultural adviser Fu Yanni called the tree a great umbrella. She suggested exploring it layer by layer to discover which creatures live there and sharing those findings with neighbours and visiting children.')}</p>
        <aside class="garden-note">
          <h3>${t('下次走到树下，抬头看看','Next time you pass a tree, look up')}</h3>
          <p>${t('老市的乡亲记得，猫头鹰曾在酸豆树洞里栖息，松鼠也曾躲在树洞里。站在树下，先听听声音，再看看枝叶间有谁在动。','Neighbours remember owls roosting in tamarind hollows and squirrels hiding inside. Pause beneath a tree. What can you hear? What moves among the leaves?')}</p>
          <p class="note">${t('树洞见闻摘自《老市村观察及访谈记录》第 11、24 页。','Tree hollow observations from the Laoshi interview notes, pp. 11 and 24.')}</p>
          <a class="more" href="${href('ecology-diversity')}#field-guides">${t('带上自然观察折页','Browse the field guides')} ${icon('arrow')}</a>
        </aside>
        <h2>${t('和村民一起做设计','Designing with neighbours')}</h2>
        <p>${t('设计师黄工也来自乡村。回自己的家乡时，他见过不少难题，也知道让大家坐下来商量有多难。老市有人主动把乡亲们聚起来，一起想办法改善公共空间，这让他很愿意参与。','Designer Huang grew up in a village too. Visits home had taught him how hard it can be to bring neighbours together to work through a problem. He was glad to see residents in Laoshi take the initiative and invite his team to join them.')}</p>
      </section>
      <section id="garden-record">
        <h2>${t('第一期记录','Phase one record')}</h2>
        <p class="note">${t('据村民小谭《老市社区花园项目第一期记录》整理，座谈照片来自原文。海头镇老市居民小组公众号于 2026 年 10 月 20 日刊发，文中记载的项目启动日为 2025 年 7 月 22 日。这一期记录初次座谈、现场踏勘和当时的建议。','Adapted from 村民小谭’s first project account, published by the Haitou Laoshi Residents’ Group on 20 October 2026. The photograph comes from that account. It dates the project launch to 22 July 2025 and documents the first meeting, site walk and proposals.')} ${originalLink('first-walk',t)}</p>
        <p class="note">${t('感谢中国建科所属深圳华森建筑设计顾问有限公司，以及游健、黄工和参与踏勘的团队成员。','With thanks to Shenzhen Huasen Architectural & Engineering Design Consultants, You Jian, designer Huang and their colleagues.')}</p>
      </section>
      ${related(['library','nature-school','ecology-diversity'])}
    </div>
  </article>`
  return {body,lead:t('老市姐妹花园在筹备“童乐园”。认识谭雅云、王玲和梁宝霞，了解项目缘起、进展和参与方式。','Meet the three women planning a reading and play space in Laoshi. Read the garden story and find ways to help.'),picture:'brief-sisters'}
}
