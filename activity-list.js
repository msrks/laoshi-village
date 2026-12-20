;(() => {
  const root=document.querySelector('.activity-list')
  if(!root) return
  const cards=Array.from(root.querySelectorAll('[data-dates]'),node=>({
    node,dates:node.dataset.dates.split(' ')
  }))
  const available=new Set(cards.flatMap(item=>item.dates))
  const months=Array.from(new Set(Array.from(available,d=>d.slice(0,7)))).sort()
  if(!months.length) return

  const en=document.documentElement.lang.startsWith('en')
  const weekdays=en?['Su','Mo','Tu','We','Th','Fr','Sa']:Array.from('日一二三四五六')
  const calendar=root.querySelector('.al-calendar')
  const days=calendar.querySelector('.al-days')
  const previous=calendar.querySelector('[data-previous]')
  const next=calendar.querySelector('[data-next]')
  const clear=calendar.querySelector('[data-all]')
  const selection=new Set()
  let index=months.length-1

  function showMonth() {
    const prefix=months[index]
    const [year,month]=prefix.split('-').map(Number)
    const count=new Date(Date.UTC(year,month,0)).getUTCDate()
    const start=new Date(Date.UTC(year,month-1,1)).getUTCDay()
    calendar.querySelector('#al-month').textContent=en?
      new Date(Date.UTC(year,month-1,1)).toLocaleDateString('en',{month:'long',year:'numeric',timeZone:'UTC'}):
      year+'年'+month+'月'
    previous.setAttribute('aria-disabled',String(index===0))
    next.setAttribute('aria-disabled',String(index===months.length-1))
    days.textContent=''
    const label=value=>{
      const el=document.createElement('span')
      el.textContent=value
      el.setAttribute('aria-hidden','true')
      days.append(el)
    }
    weekdays.forEach(label)
    for(let i=0;i<start;i++) label('')
    for(let day=1;day<=count;day++) {
      const date=prefix+'-'+String(day).padStart(2,'0')
      if(!available.has(date)) {label(day);continue}
      const button=document.createElement('button')
      button.type='button'
      button.textContent=day
      button.dataset.date=date
      button.setAttribute('aria-label',date)
      days.append(button)
    }
    filterCards()
  }

  function filterCards() {
    for(const b of days.querySelectorAll('button')) b.setAttribute('aria-pressed',String(selection.has(b.dataset.date)))
    let shown=0
    for(const {node,dates} of cards) {
      node.hidden=selection.size>0&&!dates.some(d=>selection.has(d))
      if(!node.hidden) shown++
    }
    calendar.querySelector('output').textContent=en?
      shown+(shown===1?' activity':' activities')+(selection.size?' · '+selection.size+' dates selected':''):
      (selection.size?'已选 '+selection.size+' 天 · ':'')+'共 '+shown+' 项'
  }
  previous.addEventListener('click',()=>{if(index>0){index--;showMonth()}})
  next.addEventListener('click',()=>{if(index<months.length-1){index++;showMonth()}})
  days.addEventListener('click',e=>{
    const date=e.target.dataset.date
    if(!available.has(date)) return
    if(selection.has(date)) selection.delete(date)
    else selection.add(date)
    filterCards()
  })
  clear.addEventListener('click',()=>{selection.clear();filterCards()})
  showMonth()
  calendar.hidden=false
})()
