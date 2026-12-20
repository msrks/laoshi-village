// One public project list supplies the menu, home page and enquiry text.
// The residents’ group confirms current needs and any payment arrangements.
const projects = [
  {
    id:'garden', title:['社区花园','Community garden'],
    page:'community-garden', more:['看社区花园第一期记录','Read the first garden account'],
    body:['村民想把常走的路、常歇脚的树荫变成邻里能一起照料的花园。想出一份力，可以先问问，第一期哪些地方需要添种植物？往后由谁照看？',
      'Neighbours want to tend a garden together along the paths and under the trees where they rest. Ask where planting would help and who will look after it.'],
    ask:['请问现在有哪些种植或日常养护的需要？','What planting or upkeep is needed now?']
  },
  {
    id:'ecology', title:['社区生态调查','Community ecology survey'],
    page:'ecology-diversity', hash:'#field-guides', more:['翻看老市自然观察折页','Explore the village field guides'],
    body:['珠碧江口来了哪些水鸟？退潮后，泥滩上能找到哪些螺和蟹？乡亲和研究伙伴一起观察、记录，也把这些发现做成了孩子们看得懂的折页。',
      'Which birds visit the Zhubi estuary? Which snails and crabs appear at low tide? Villagers and researchers have recorded what they see and shared their findings in illustrated guides for children.'],
    ask:['请问下一次调查或整理观察记录需要哪些支持？','What would help with the next survey or with organising the field notes?']
  },
  {
    id:'reading', title:['社区阅读推广计划','Community reading programme'],
    page:'library', more:['走进平民书馆','Visit Pingmin Library'],
    body:['在珠碧江边的平民书馆，孩子们可以自己挑一本书。有人陪着读，听他们讲起自己的生活，一本书也能带出许多老市的故事。',
      'At Pingmin Library beside the Zhubi River, children can pick a book for themselves. Reading with someone who listens can bring out their own stories of village life.'],
    ask:['请问孩子们想读哪些书？共读活动目前有什么需要？','What would children like to read? What would help with shared reading?']
  }
]

export function projectMenu({t,href,icon},home=false) {
  const label=home?t('选择支持项目','Choose a project'):t('捐款支持','Donation')
  return `<details class="giving-menu">
    <summary>${label}${icon('expand')}</summary>
    <div class="giving-links">${projects.map(({id,title})=>`<a href="${href('donate')}#${id}">${t(...title)}</a>`).join('')}</div>
    ${home?'':`<a class="giving-intro" href="${href('donate')}">${t('捐款说明与咨询','Donation enquiries')}${icon('arrow')}</a>`}
  </details>`
}

export function projectChoices({t,href,icon,copy}) {
  return `<div class="giving-choices">
    <h2>${t('想支持哪个项目？','Which project would you like to support?')}</h2>
    ${projects.map(({id,title,page,hash='',more,body,ask})=>{
      const message=t(
        `你好，我想支持老市村的${title[0]}。${ask[0]}捐款由谁接收，在哪里能查到这个项目的收支？`,
        `Hello, I’m interested in supporting the ${title[1].toLowerCase()} in Laoshi. ${ask[1]} Who receives donations and where can I see this project’s accounts?`
      )
      return `<details class="giving-project" name="giving-project" id="${id}">
        <summary>${t(...title)}${icon('expand')}</summary>
        <div class="giving-body">
          <p>${t(...body)}</p>
          <a class="source" href="${href(page)}${hash}">${t(...more)} ${icon('arrow')}</a>
          <div class="sample"><p>${message}</p>${copy(message,t('复制这段话','Copy this message'))}</div>
        </div>
      </details>`
    }).join('')}
  </div>`
}
