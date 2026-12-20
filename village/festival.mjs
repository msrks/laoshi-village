// Programme entries come from the two invitations. Only the 2025 community
// account reports participation. Keep historic offers and contact details out.
const root='tamarind-festival'
const years=[2025,2024,2023]
const festival = {
  2023:{
    name:['首届老市酸豆节','First Tamarind Festival'],
    theme:['和村长一起吃席','An invitation to the village table'],
    kind:['首届 · 邀请函','First festival · Invitation'],
    when:['2023 年 4 月 30 日至 5 月 1 日','30 April – 1 May 2023'],
    lead:['第一张邀请函从一顿饭说起。村里的妇女商量菜单，海头小学的足球少年准备早市，老盐工和乡亲们相约回到古盐田。','The first invitation began with a meal. Women in Laoshi would plan the menu, school football players would serve breakfast and salt makers would welcome neighbours back to the old salt fields.'],
    cover:'23-poster',
    source:'《老市首届酸豆节 | 和村长一起吃席的邀请函！》',
    published:['2023 年 3 月 21 日','21 March 2023'],
    credit:['文案／丘丘、恙whyoung　排版／枫棠　审阅／谭村长','Text by 丘丘 and 恙whyoung. Layout by 枫棠. Reviewed by Tan Xiyun.'],
    sections:[
      ['为什么从一桌饭开始？','Why begin with a meal?',
       '老市人常在古酸豆树下乘凉，也把树上的果子带回家做菜。第一次办节，村里想从这件家家都熟悉的事做起。谭村长在邀请函里请新老朋友到防洪楼前的广场坐坐。谁来定菜？最懂当季食材的村里妇女。用什么做？树上的酸豆、身边的鱼虾，还有各家拿手的味道。',
       'Tamarind trees give neighbours shade and fruit to cook with. For the first festival, village head Tan invited old friends and new ones to the square outside the flood control building. The women of Laoshi would plan a meal around tamarind, local seafood and the dishes their families knew best.'],
      ['4 月 30 日傍晚，村宴接着村晚','30 April · Supper and a concert',
       '邀请函把开席时间定在傍晚六点半。到了八点半，同一片广场要换成舞台。海头孩子的合唱、谭村长和朋友们的民谣摇滚，与长辈们熟悉的儋州调声、山歌，排在同一张节目单上。',
       'The invitation set supper for 6.30 pm. Two hours later the square would become a stage. A children’s choir and folk rock from Tan and friends shared the programme with Danzhou tunes and mountain songs familiar to older neighbours.'],
      ['5 月 1 日，从足球队的早点到盐田揭牌','1 May · Breakfast and the salt fields',
       '第二天的早饭交给海头小学男女足球队。队员们计划在广场上卖本地早点，用收入支持球队。上午十点，乡亲们和老盐工受邀到盐田，为古盐田复育揭牌。',
       'Haitou Primary School’s girls’ and boys’ football teams were to serve local breakfast dishes in the square, with proceeds supporting the teams. At ten, elders and salt makers were invited to unveil a plaque marking the revival of the old salt fields.'],
      ['古树下的招潮市集','A market under the trees',
       '招潮市集的摊单上有虾米饭、马鲛鱼饼和酸豆咖啡。想动手的人可以学做酸豆酱、捏鱼丸，也可以跟贵哥去挖螺。邀请函还留了一幅长画给孩子们接力画老市。村里的先生写毛笔字，乡亲们教调声舞步，各人都有一样可以教给别人的本事。',
       'The proposed market included shrimp rice, mackerel cakes and tamarind coffee. Visitors could learn to make tamarind jam or fish balls, or join Gui to search for shellfish. The programme also made room for children to paint a village panorama together, neighbours to teach dance steps and local calligraphers to write with brushes.']
    ]
  },
  2024:{
    name:['第二届老市酸豆节','Second Tamarind Festival'],
    theme:['画下老市的家','Drawing a place called home'],
    kind:['第二届 · 活动预告','Second festival · Programme'],
    when:['2024 年 5 月 1 日至 2 日','1–2 May 2024'],
    lead:['这一年的主题是“家”。阿肖带来海南街屋的画，老盐工把课排在盐田里。两天的安排，从画一面院墙，到讨论怎样盖好一间房。','Home was the theme. The two-day programme went from drawing a courtyard wall with artist A Xiao to asking how to build a sound house. Salt makers planned a lesson out on the pans.'],
    cover:'24-poster',
    source:'《第二届老市酸豆节来啦｜速写、遛村、吃席、古法制盐，还有海头美食大集合！》',
    published:['2024 年 4 月 2 日','2 April 2024'],
    credit:['文案、审阅／谭村长　排版／丘丘','Written and reviewed by Tan Xiyun. Layout by 丘丘.'],
    sections:[
      ['5 月 1 日，跟着阿肖去画老市','1 May · Sketching with A Xiao',
       '怎样让人一看就知道画的是老市？“让地方被看见”画展的预告里，阿肖邀请大家留意街屋、围墙、树木、鸡群，还有门口停的摩托车。下午三点在防洪楼广场看画，三点半跟村长巡村，再请阿肖带着大家把看见的日常画进本子。',
       'What would make someone recognise Laoshi in a sketch? A Xiao’s exhibition invited visitors to look at shophouses, walls, trees, chickens and parked motorbikes. The programme paired a 3 pm exhibition in the square with a village walk led by Tan at 3.30 and a drawing lesson with A Xiao.'],
      ['一堂晒盐课，为什么要上两天？','Why did the salt lesson take two days?',
       '老盐工的体验课分两次。第一天下午五点先去收沙、制卤水。等太阳把水分晒走，第二天下午五点再回来收盐。预告里还特意留了一句提醒，碰上日头不够，客人回家时盐也许还没有结出来。',
       'At five on the first afternoon, participants would gather sand and prepare brine with salt makers. They were to return at five the next day to gather salt after the water evaporated. The announcement warned that without enough sun, the crystals might take longer than the visit.'],
      ['从酸豆宴到足球少年早市','From supper to the football teams’ breakfast',
       '五月一日晚上的菜单交给了老市的妇女。开席后，广场上接着安排儿童合唱、民谣摇滚、调声和山歌。次日清早，海头小学男女足球队又受邀为大家做早餐，盈利留给球队。',
       'Local women were to plan the supper. A children’s choir, folk rock, Danzhou tunes and mountain songs followed on the programme. The primary school football teams were invited back to serve breakfast the next morning and keep the proceeds.'],
      ['5 月 2 日，树下谈“家”','2 May · A conversation about home',
       '招潮市集设在珠碧江边的酸豆古树下。预告里有金黄的马鲛鱼饼、虾米饭，也有书法先生的毛笔字。平民书馆对面，王丹老师计划教大家装订一本小书。华森设计院则准备回答村民盖房时遇到的设计和施工问题。',
       'The programme placed the market in the tamarind grove beside the Zhubi River. Stalls offered mackerel cakes, shrimp rice and calligraphy. Opposite Pingmin Library, Wang Dan planned to teach bookbinding. Huasen designers would answer residents’ questions about designing and building their homes.'],
      ['“何以为家”的下午茶','What makes a home?',
       '下午茶请来了从乐东镜湖村来的吉家钦老师。他回乡创办了镜湖书院。预告把他和谭村长安排在同一棵树下，聊聊两个村子怎样办教育、商量村务，又怎样请更多乡亲一起动手。',
       'Ji Jiaqin, who returned to Jinghu in Ledong to start an academy, was invited to sit with Tan under the trees. Their conversation would explore how two villages organised education, discussed local affairs and encouraged more neighbours to take part.']
    ]
  },
  2025:{
    name:['第三届老市酸豆节','Third Tamarind Festival'],
    theme:['庆祝海盐回家','Welcoming sea salt home'],
    kind:['第三届 · 现场回顾','Third festival · In pictures'],
    when:['2025 年 · 两天一夜','2025 · Two days and one night'],
    lead:['耙沙、铲沙、洒卤水。梁宝娥把晒盐的动作教给大家，罗馥妮带大家把它们编成调声舞步。那天晚上，乡亲们在古酸豆林里围成了一个圈。','Raking sand, lifting it, sprinkling brine. Salt maker Liang Bao’e showed the movements and Luo Funi turned them into dance steps. That night, neighbours formed a circle in the old tamarind grove.'],
    cover:'25-feast',
    source:'《老市酸豆节第三年｜一个村、一群人、一场社区庆典的美好瞬间》',
    published:['2025 年 6 月 24 日','24 June 2025'],
    credit:['文字／顾秋、丘丘　图片、视频／顾秋、松子、EGO行　排版／顾秋　审阅／谭村长','Text by 顾秋 and 丘丘. Photos and video by 顾秋, 松子 and EGO行. Layout by 顾秋. Reviewed by Tan Xiyun.'],
    sections:[
      ['从防洪楼走到农田','From the village lanes to the fields',
       '社区经理丘丘带大家穿过村巷和古树林，经过盐田、池塘，一直走到农田。跟着生态农人阿灿，大家把可可树苗栽进土里。回到古酸豆林，这趟游村才算走完。',
       'Community manager Qiuqiu led a walk through the lanes and old trees, past the salt pans and ponds and on to the fields. Farmer A Can showed the group how to plant young cacao trees. The walk ended back in the tamarind grove.', ['25-walk']],
      ['酸豆树下，谁带来了什么？','Who brought what to the market?',
       '一早，海头小学足球队的孩子们忙着招呼大家吃早餐。到了招潮市集，冬冬做海鲜饭，金芳带来酸豆鸭爪、斑斓凉虾和海鲜菠萝饭。邱姨试出了酸豆果冻，爱花姐给自家的酱瓜皮换了包装。程晓玲把酸豆种子串成一串串手串，取名“祖先祝福”。',
       'Children from the school football teams served breakfast. At the market, Dongdong made seafood rice. Jinfang brought duck feet with tamarind, pandan rice jelly and pineapple seafood rice. Auntie Qiu made tamarind jelly, Aihua repackaged her family’s pickles and Cheng Xiaoling strung tamarind seeds into bracelets she called Ancestors’ Blessings.'],
      ['跟着“酸学报告”找菜','A field guide to the feast',
       '海头三姐端出了酸豆海螺汤、酸豆焖海鳗、酸豆焖鱿鱼。桌上多了一份叫作“酸学报告”的特别菜谱，写下主厨的做法和食材的来历。逛市集时，人手还有五份介绍老市花草虫鱼的小册子。',
       'Haitou’s Sanjie served conch soup, braised eel and squid, each flavoured with tamarind. A playful menu called the “Report on Sourness” described the ingredients and how the cook used them. Market visitors also received five guides to local wildlife and plants.', ['25-dishes','25-soup']],
      ['白天画的布，晚上成了幕布','From a painting to a stage curtain',
       '艺术家成惟在“树美术馆”带大家用酸豆籽颜料作画。到了晚上，大家一起画的布挂在林间，成了村晚的幕布。孩子们唱起歌，乐队接着演，台下的人摇起装着海盐的雨声筒，给歌声伴奏。',
       'At the Tree Gallery, artist Cheng Wei invited people to paint with tamarind seed pigment. By evening, their work hung between the trees as the stage curtain. Children sang, a band played and listeners accompanied them with rainsticks filled with sea salt.', ['25-paint','25-canvas']],
      ['把盐田的手艺跳给大家看','Dancing the work of the salt fields',
       '焕祥叔讲起盐田怎样养活了一代又一代老市人。梁宝娥示范劳作的身姿，戏剧教育工作者罗馥妮带大家编舞，谭庆云清唱儋州调声。人们勾着手，围着篝火跳。盐田边也多了一个木头人，弯着身子，像老盐工那样耙沙。',
       'Uncle Huanxiang told how the salt pans had fed generations of families. Liang Bao’e demonstrated the work, drama educator Luo Funi helped the group make a dance and Tan Qingyun sang Danzhou tunes unaccompanied. People linked arms around the fire. Beside the salt pans stood a new wooden figure, bent over a rake like a salt worker.', ['25-stage','25-dance']],
      ['孩子们把村庄写进诗里','What children brought back from the walk',
       '黄晓健老师带大家到珠碧江滩涂挖螺，林树浩领队摸黑进山。EGO行的大学生志愿者陪孩子们把收集到的自然片段写成诗、画成画。老娘茶团队用食物和舞蹈讲发酵，林全和幼秋带大小朋友做手工。盐田边，游乐能把游乐装置接上了卤水，孩子们玩起来，卤水也跟着动。',
       'Huang Xiaojian led a shellfish walk on the Zhubi flats and Lin Shuhao took a group into the hills after dark. Student volunteers from EGO helped children turn objects they gathered into poems and drawings. The Laoniangcha team explored fermentation through food and dance. Lin Quan and Youqiu led craft sessions. At the pans, a HappyPower play installation set brine in motion when children played.', ['25-draw']]
    ]
  }
}


const pictures={
  '23-poster':[1080,1528,'首届酸豆节邀请海报，酸豆果实与一桌村席','First festival poster with tamarind pods and a banquet table'],
  '24-poster':[936,1201,'第二届“让地方被看见 · 家”海报，古树与劳作的村民','Second festival poster showing villagers at work beneath a tree'],
  '25-feast':[1080,720,'从高处望下去，一桌桌村席在广场上摆开','Tables set out for the feast in the square'],
  '25-note':[1080,720,'居民小组回顾原图，盐田边的木头人与本届活动数字','The group’s original summary with the wooden salt worker'],
  '25-walk':[1080,720,'游村的队伍经过防洪楼','The village walk passes the flood control building'],
  '25-dishes':[1080,720,'第三届酸豆村宴的一桌菜','A table at the third festival'],
  '25-soup':[1080,720,'村宴汤勺里的贝类','Shellfish in a ladle at the village feast'],
  '25-paint':[1080,1620,'用酸豆籽颜料在布上作画','Painting with tamarind seed pigment'],
  '25-canvas':[1080,1620,'酸豆树下的布面作品','Fabric art in the grove'],
  '25-stage':[1080,720,'村晚的林间舞台','The concert stage in the grove'],
  '25-dance':[1080,720,'乡亲们一起跳舞','Neighbours dancing together'],
  '25-draw':[541,405,'孩子在叶子和画笔间动手创作','A child drawing with leaves and brushes']
}
const pathFor=year=>root+'/'+year
export const festivalNames=Object.fromEntries(years.map(year=>[pathFor(year),festival[year].name]))
function photo(id,{t,base},eager=false){
  const [w,h,zh,en]=pictures[id]
  return `<img src="${base}images/festival-${id}.webp" width="${w}" height="${h}" alt="${t(zh,en)}" decoding="async" ${eager?'loading="eager" fetchpriority="high"':'loading="lazy"'}>`
}

export function festivalArchive(ctx){
  const {t,tr,href,icon}=ctx
  return `<section class="past-years" id="festival-archive" aria-labelledby="past-title">
    <h2 id="past-title">${t('酸豆节往届回顾','Past Tamarind Festivals')}</h2>
    <div class="past-shelf">${years.map(y=>{
      const f=festival[y]
      return `<a class="past-card year-${y}" href="${href(pathFor(y))}">
        <div class="past-cover">${photo(f.cover,ctx)}${y===2025?photo('25-dance',ctx):''}</div>
        <div><span>${y}　${tr(f.kind)}</span><h3>${tr(f.theme)} ${icon('arrow')}</h3></div>
      </a>`}).join('')}</div>
  </section>`
}

export function festivalYear(ctx){
  const {slug,t,tr,href,link,base,icon,festivalLinks,collection}=ctx
  const year=Number(slug.split('/').at(-1))
  const f=festival[year]
  const title=tr(f.name), lead=tr(f.lead)
  const back=`<a href="${href(root)}#festival-archive">${t('往届回顾','Past festivals')}</a>`
  const full=(id,eager=false)=>`<a href="${base}images/festival-${id}.webp">${photo(id,ctx,eager)}</a>`
  const invitation=year!==2025
  const other=years.filter(y=>y!==year)
  const related=festivalLinks.filter(([date])=>date.startsWith(String(year)))
  const body=`<article class="fest-edition">
    <div class="crumb">${link('')} ${icon('next')} ${link(root,t('酸豆节','Festival'))} ${icon('next')} ${back}</div>
    <div class="fest-lead ${invitation?'fest-letter':'fest-album'}">
      <div><time class="kicker" datetime="${year}">${tr(f.when)}</time>
        <h1>${title}</h1><p class="fest-theme">${tr(f.theme)}</p>
        <p>${lead}</p>
        ${invitation?`<small>${t('根据当年的邀请函整理，以下为原定活动安排。','From the invitation issued that year. The programme below describes what was planned.')}</small>`:
        `<div class="fest-facts"><span>${t('19 场活动','19 activities')}</span><span>${t('20+ 共创伙伴','20+ partners')}</span><span>${t('100+ 人来村参与','100+ people came to Laoshi')}</span></div>`}
      </div>
      <figure>${full(f.cover,true)}<figcaption>${invitation?t('当年活动海报 · 点开看原图','Open the original poster'):t('第三届酸豆村宴 · 图片来自居民小组回顾','The third festival feast · Residents’ Group archive')}</figcaption></figure>
    </div>
    <div class="prose">
      ${f.sections.map(([zh,en,cn,eng,images])=>`<section><h2>${t(zh,en)}</h2>
        <p>${t(cn,eng)}</p>
        ${images?`<figure class="fest-photos"><div>${images.map(id=>full(id)).join('')}</div><figcaption>${images.map(id=>t(...pictures[id].slice(2))).join(' · ')}</figcaption></figure>`:''}</section>`).join('')}
      <section class="fest-source">
        <h2>${t('这份记录从哪里来','About this record')}</h2>
        <p lang="zh-Hans">${f.source}</p>
        <p>${t('海头镇老市居民小组公众号 · 刊于 ','Laoshi Residents’ Group on WeChat · Published ')}${tr(f.published)}</p>
        <p>${tr(f.credit)}</p>
        ${invitation?'':`<a class="source" href="${base}images/festival-25-note.webp">${t('查看第三届活动统计原图','See the original summary and attendance figures')} ${icon('arrow')}</a>`}
      </section>
      <aside class="related"><h2>${t('延伸阅读','Further reading in Chinese')}</h2>${collection(related)}</aside>
      <nav class="fest-other" aria-label="${t('其他届次','Other years')}">
        ${back} ${other.map(y=>link(pathFor(y),y+' · '+tr(festival[y].theme),'',icon('arrow'))).join('')}
      </nav>
    </div>
  </article>`
  return {title,lead,body,picture:'festival-'+f.cover}
}

