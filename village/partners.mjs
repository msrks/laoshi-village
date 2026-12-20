// The wordmarks are local originals. Their source pages are documented in README.md.
// People are credited in their own right. A degree does not imply a partnership
// with the university that awarded it.
export const marks = [
  ['duotan','png',74,119,'畓榃湿地研究所','Duotan Wetland Institute'],
  ['chinablue','png',448,90,'海南智渔','ChinaBlue'],
  ['blue-ribbon','png',2491,609,'海南蓝丝带','Blue Ribbon'],
  ['qmcs','png',585,286,'青岛海研会','Qingdao Marine Conservation Society'],
  ['pioneers','jpg',1080,641,'蓝色先锋','Blue Pioneers'],
  ['huasen','jpg',300,300,'深圳华森设计院','HS Architects'],
  ['waijing','png',500,86,'海南外经律所','Hainan Waijing Law Firm'],
  ['asteroid','png',610,478,'小行星万事屋','Asteroid Club'],
  ['squirrel','jpg',262,293,'松鼠学堂','Squirrel School']
]
const people=[
  ['刘毅博士','Dr Liu Yi','厦门大学环境科学博士','PhD in Environmental Science, Xiamen University'],
  ['贾迪律师','Jia Di','海南外经律师事务所','Lawyer, Hainan Waijing Law Firm'],
  ['吉家钦老师','Ji Jiaqin','镜湖芬芳书院','Educator, Jinghu Fenfang Academy']
]

export function partnerThanks({t,href,icon}){
  const local=t('','../')
  const mark=([id,ext,w,h,cn,en])=>`<li>
    <span class="partner-art"><span class="mark-${id}"><img src="${local}images/partner-${id}.${ext}" width="${w}" height="${h}" alt="" loading="lazy" decoding="async"></span></span>
    <span>${t(cn,en)}</span></li>`
  const memories=[
    ['在珠碧江边','By the Zhubi River',
     '经海南智渔可持续科技发展研究中心牵线，刘毅博士来到老市调查滩涂上的底栖动物。海口畓榃湿地研究所的卢刚老师带着团队，和乡亲们一起把身边的鸟、树和滩涂生物画进了自然观察折页。',
     'ChinaBlue helped bring Dr Liu Yi to Laoshi to survey life on the mudflats. Lu Gang and the Duotan team worked with villagers on illustrated guides to the birds, plants and shore life around us.',
     'ecology-diversity','#field-guides','翻看自然观察折页','Browse the field guides'],
    ['红树林和海边的朋友','Mangroves and friends along the coast',
     '海南蓝丝带海洋保护协会的伙伴和乡亲们一起种下红树。青岛市海洋生态研究会王松林团队、蓝色先锋社群的老师和同学们，把各地做海洋保护的经验带给了老市。',
     'Blue Ribbon worked alongside residents to plant mangroves. Wang Songlin’s team at the Qingdao Marine Conservation Society and mentors and peers from Blue Pioneers shared their experiences of marine conservation along the coast.',
     'gongpuzhi/2017-2026','#ecology','读湿地修复记录','Read about wetland restoration'],
    ['村里的课堂','Learning in the village',
     '松鼠学堂和村里一起开发自然教育课程、培训导赏员。从乐东镜湖村来的吉家钦老师，也把多年做乡村教育和社区工作的经验带到了老市。',
     'Squirrel School developed nature lessons with the village and trained local guides. Ji Jiaqin came from Jinghu Village in Ledong to share years of experience in rural education and community work.',
     'nature-school','','认识自然学校的老师','Meet the teachers'],
    ['从防洪楼到花园','Planning a garden together',
     '深圳华森设计院的设计师和村民代表在防洪楼围坐，聊大家想要一个什么样的花园。说完，大伙儿又一起去现场走了一遍。',
     'Designers from HS Architects sat down with village representatives at the flood shelter to talk about the garden people wanted. Then they walked the site together.',
     'community-garden','#garden-record','看第一次踏勘','Read about the first site visit'],
    ['一起过酸豆节','Making a festival together',
     '在第一届和第二届老市酸豆节的邀请函上，都能找到镜湖芬芳书院和小行星万事屋的名字。他们和乡亲们一起，办起了村里的节日。',
     'Jinghu Fenfang Academy and Asteroid Club are both credited in the invitations to our first two Tamarind Festivals. They helped residents make a festival of their own.',
     'tamarind-festival','#festival-archive','翻看往届记录','Explore the festival archive']
  ]
  return `<section id="partners" class="partner-thanks" aria-labelledby="thanks-title">
    <h2 id="thanks-title">${t('致谢老市外部伙伴','With thanks to our partners')}</h2>
    <p>${t('孩子们手里的自然观察折页，珠碧江边一棵棵长起来的红树，都有你们的一份心力。谢谢你们这些年常来老市，和乡亲们一起想办法、一起做事。愿往后的老市人也记得你们的名字。','You can see our partners’ work in the field guides our children carry and the mangroves growing along the Zhubi River. Thank you for coming back over the years to work things out alongside us. We want the next generation in Laoshi to know your names.')}</p>
    <ul class="partner-marks" aria-label="${t('合作机构与团队','Organisations and teams')}">${marks.map(mark).join('')}</ul>
    <ul class="partner-people" aria-label="${t('个人致谢','Personal acknowledgements')}">
      ${people.map(([cn,en,role,about])=>`<li><strong>${t(cn,en)}</strong><span>${t(role,about)}</span></li>`).join('')}
    </ul>
    <details class="partner-stories">
      <summary>${t('我们一起做过的事','What we have done together')}${icon('expand')}</summary>
      <div>${memories.map(([cn,en,body,text,slug,anchor,zhLabel,enLabel])=>`<section>
        <h3>${t(cn,en)}</h3><p>${t(body,text)}</p>
        <a href="${href(slug)}${anchor}">${t(zhLabel,enLabel)} ${icon('arrow')}</a>
      </section>`).join('')}
      <section><h3>${t('陪老市走过难关','Standing by Laoshi')}</h3>
        <p>${t('谢谢海南外经律师事务所贾迪律师多年来对老市村的帮助。遇到难题时，能有一位熟悉老市、愿意听乡亲们说话的朋友，十分珍贵。','We thank Jia Di of Hainan Waijing Law Firm for years of help. When the village faces difficult questions, it means a great deal to have someone we can turn to for advice.')}</p>
      </section></div>
    </details>
  </section>`
}
