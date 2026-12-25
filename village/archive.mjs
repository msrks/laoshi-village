import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const base = fileURLToPath(new URL('../content/', import.meta.url))
const read = name => fs.readFileSync(path.join(base, name),'utf8')
// Titles and short extracts are kept with their own WeChat URL, including on multi-post days.
function noticeField(raw, name) {
  const value = raw.match(new RegExp('^'+name+':[ \\t]*(.*)$','m'))?.[1].trim()
  if (!value) return
  if (value.startsWith('"')) return JSON.parse(value)
  return value.replace(/^'(.*)'$/, '$1').replaceAll("''","'")
}
export const notices = fs.readdirSync(path.join(base,'announcements')).filter(n=>n.endsWith('.mdx')).map(n=>{
  const raw = read('announcements/'+n).split(/^---\s*$/m)[1] || ''
  const date = raw.match(/^date: ["']?(\d{4}-\d\d-\d\d)/m)?.[1]
  const url = raw.match(/^url: ["']?(https:\/\/mp\.weixin\.qq\.com\/s\/[\w-]+)/m)?.[1]
  if (!date || !url) throw Error('Check notice '+n)
  // The unsuffixed file comes first, then -2, -3, ... even if readdir lists -2 first.
  const order = Number(n.match(/-(\d+)\.mdx$/)?.[1] || 1)
  const title = noticeField(raw,'title')
  const description = noticeField(raw,'description')
  if (description && !title) throw Error('Missing title for '+n)
  return {id:path.basename(n,'.mdx'),date,url,order,title,description,author:noticeField(raw,'author')}
}).sort((a,b)=>b.date.localeCompare(a.date) || a.order-b.order)

export const stories = [
  {
    slug:'articles/240229-laoshi', image:'welcome', language:'zh-Hans',
    title:['老市村的介绍','A village leader remembers Laoshi'],
    lead:['一位返乡的结构工程师，写下老市的老街、盐田，以及村里人如何一起商量公共事务。','A returning engineer writes about the market streets and salt fields of his childhood, and the challenge of making decisions together.'],
    label:['村庄自述','Village life'],
  },
  {
    slug:'articles/211119-story-of-laoshi', image:'pitch', language:'zh-Hans',
    title:['平民书馆与那足球少年','The library and the boy who played football'],
    lead:['从一场社区工作坊，到树下的球场。一位来访者在老市遇到了阿良。','A visitor arrives in Laoshi for a workshop on conservation and meets A Liang on the football pitch.'],
    label:['来访手记','Field notes'],
  },
  {
    slug:'articles/240205-my-stanford-story', image:'friends', language:'en',
    title:['谭喜云的斯坦福故事','My Stanford Story'],
    lead:['离开老市去往加州，谭喜云谈起那里的音乐会、南瓜节和他对家乡教育的想象。','Alan Tan reflects on concerts, a pumpkin festival and the ideas he hopes to bring back to his hometown.'],
    label:['他乡来信','Letter from California'],
  }
].map(item=>({...item, body:read(item.slug+'.mdx').split(/^---\s*$/m).slice(2).join('\n').trim()}))

export const activities = [
  {
    slug:'activities-at-nature-school/240518-theatre', image:'theatre', inset:'workshop',
    title:['酸豆树戏剧工作坊','Tamarind Theatre Workshop'],
    date:['2024 年 5 月 18 日至 19 日','18–19 May 2024'],
    lead:['老市村与戏之间 A.R.T. 共同策划了两天一夜的自然戏剧工作坊。','Laoshi Village and A.R.T. planned a two-day outdoor theatre workshop led by Xianxian.'],
    sections:[
      {title:['从巡村开始','A walk through Laoshi'],text:['课程从村里的一段步行开始。村长带着大家认识村庄，午后由戏剧导师鲜鲜带领戏剧游戏和角色扮演，试着用身体动作来回应同伴。','The programme opened with a walk led by the village head. In the afternoon, participants explored movement and role play, responding to one another with gestures.']},
      {title:['听见身边的声音','Improvising together'],text:['第二天的练习从声音与肢体出发。经过一上午的探索，大家把观察到的细节带进即兴创作，一起完成一场没有预设剧本的表演。','On the second day the group explored voice and movement. The afternoon brought their observations together in an improvised performance.'],image:'workshop'}
    ],
  },{
    slug:'activities-at-nature-school/240427-village-sketching-program', image:'sketch',
    title:['与阿肖一起驻村速写','Sketching Laoshi with A Xiao'],
    date:['2024 年 4 月 27 日','27 April 2024'],
    lead:['画家阿肖把老市的街屋、树木和来往的人带进了速写课。','Artist A Xiao drew on the houses, trees and people of Laoshi for a village sketching class.'],
    sections:[
      {title:['一条街的模样','What makes this street familiar?'],text:['围墙上留下的痕迹、门口停着的摩托车、街边的树，哪一处细节让人一眼认出海南？《阿肖画海南》的作者廖之肖从日常观察讲起，分享用钢笔和水彩记录乡土的办法。','A weathered wall, a parked motorcycle or a roadside tree can place a scene in Hainan. Illustrator Liao Zhixiao, known as A Xiao, shared how he records these everyday details in pen and watercolour.']},
      {title:['从轮廓到上色','From outlines to colour'],text:['课程安排从寻找视角开始，先勾勒街屋的轮廓，再把树影与行人放进画面，最后用水彩上色。画一幅街景，也就多了一种记住村子的方式。','The class moved from choosing a viewpoint to tracing the outlines of houses, adding figures and shadows and finishing with washes of colour.'], image:'drawing'}
    ]
  }
]
export const festivalLinks = [
  ['2025-05-10','“酸豆节”活动回顾｜原来土地有声音','https://mp.weixin.qq.com/s/t1q3160DkjyRagorCyyETQ'],
  ['2025-05-07','「海岛二三事」让儋州被看见——老市村酸豆节','https://mp.weixin.qq.com/s/hZo-7W7_WwzkSbjg0S4EiQ'],
  ['2025-05-05','变化就是日常：应用戏剧工作者的乡村节日现场笔记','https://mp.weixin.qq.com/s/GyonzuQcnmfZf-uVIJDu7Q'],
  ...['240402-tamarin-festival','230401-mayor-class'].map(slug=>{
    const md = read('events/'+slug+'.mdx')
    const field = key => md.match(new RegExp('^'+key+': (.+)$','m'))[1].replaceAll('"','')
    return [field('date'),field('title'),field('externalLink').split('&chksm=')[0]]
  })
]
export const schoolLinks = [
  ['', '古树林里的即兴音乐与宫崎骏彩蛋丨走进儋州老市村', 'https://mp.weixin.qq.com/s/XtL56KlFbLEpuZwOmCVzxQ'],
  ['', '海童会｜我们如何在村庄学习，在不同的文化与大自然中吸取能量', 'https://mp.weixin.qq.com/s/QOGtKsTm1BGtyj6_ITvOvA'],
  ['', '工程师谭喜云｜一个海南返乡青年的老村新梦', 'https://mp.weixin.qq.com/s/u62YbK0tdJMeO88ZiJMfaw']
]
