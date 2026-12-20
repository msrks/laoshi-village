if (location.hostname === 'laoshi.msrks.dev' || location.hostname === 'alan-webpage.vercel.app') {
  const next = new URL(location.href)
  next.protocol = 'https:'
  next.host = 'laoshivillage.org'
  location.replace(next.href)
}
// Older bookmarks opened these two sections on the village overview.
function followMovedSection() {
  const section=document.getElementById(location.hash.slice(1))
  const target=section?.matches('[data-moved]') && section.querySelector('a')
  if(target) location.replace(target.href)
}
if (document.querySelector('[data-moved]')) {
  followMovedSection()
  window.addEventListener('hashchange',followMovedSection)
}
// Native disclosures stay usable when JavaScript is unavailable.
const menu = document.querySelector('details.menu')
const groups = [...document.querySelectorAll('header .navgroup')]
const pointer = window.matchMedia('(hover: hover) and (pointer: fine)')
let opening, leaving, hovered
function closeGroups(except) {
  clearTimeout(opening)
  clearTimeout(leaving)
  for(const item of groups) if(item!==except) item.open=false
  if(hovered!==except) hovered=null
}
for(const group of groups) {
  const summary=group.querySelector('summary')
  summary.addEventListener('click',event=>{
    closeGroups(group)
    // A first click on a menu just opened by a mouse keeps it open.
    if(event.detail && hovered===group && group.open) event.preventDefault()
    hovered=null
  })
  summary.addEventListener('keydown',event=>{
    if(event.key!=='ArrowDown')return
    event.preventDefault()
    closeGroups(group)
    group.open=true
    group.querySelector('a').focus()
  })
  if(!menu.contains(group)){
    group.addEventListener('pointerenter',event=>{
      if(!pointer.matches||event.pointerType!=='mouse')return
      clearTimeout(leaving)
      clearTimeout(opening)
      if(!group.open)opening=setTimeout(()=>{
        closeGroups(group)
        group.open=true
        hovered=group
      },120)
    })
    group.addEventListener('pointerleave',()=>{
      clearTimeout(opening)
      if(hovered===group && !group.contains(document.activeElement))
        leaving=setTimeout(()=>closeGroups(),230)
    })
  }
}
if(menu){
  document.addEventListener('click',e=>{
    if(!e.target.closest('.navgroup') || e.target.closest('a'))closeGroups()
    if(!menu.contains(e.target) || e.target.closest('a'))menu.open=false
  })
  document.addEventListener('focusin',e=>{
    if(!menu.contains(e.target))menu.open=false
    if(groups.some(g=>g.open&&!g.contains(e.target)))closeGroups()
  })
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return
    const submenu=e.target.closest('.giving-menu[open]')
    if (submenu) {
      submenu.open=false
      submenu.querySelector('summary').focus()
      return
    }
    const shown=groups.find(g=>g.open)
    if(shown){closeGroups();shown.querySelector('summary').focus()}
    else if(menu.open){menu.open=false;menu.querySelector('summary').focus()}
  })
  menu.addEventListener('toggle',()=>{if(!menu.open)for(const g of menu.querySelectorAll('.navgroup'))g.open=false})
  for(const query of ['(min-width:1060px)','(min-width:1261px)']){
    window.matchMedia(query).addEventListener?.('change',()=>{closeGroups();menu.open=false})
  }
}
const hero = document.querySelector('.hero')
if (hero) {
  const slides = [...hero.querySelectorAll('.slide')]
  const count = hero.querySelector('output')
  let active = 0, start
  function show(step) {
    slides[active].hidden = true
    active = (active + step + slides.length) % slides.length
    const slide = slides[active]
    slide.hidden = false
    const img = slide.querySelector('img')
    img.loading = 'eager'
    count.textContent = String(active+1).padStart(2,'0')
    hero.querySelector('.progress i').style.transform = 'translateX(' + (100 * active) + '%)'
    hero.querySelector('.caption span').textContent = slide.dataset.caption
  }
  hero.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => show(Number(b.dataset.step))))
  hero.querySelector('.controls').hidden = false
  hero.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') show(1)
    if (e.key === 'ArrowLeft') show(-1)
  })
  hero.addEventListener('touchstart', e => {start = e.touches.length === 1 ? e.touches[0] : null}, {passive:true})
  hero.addEventListener('touchend', e => {
    if (!start) return
    const dx = e.changedTouches[0].clientX-start.clientX
    const dy = e.changedTouches[0].clientY-start.clientY
    if (Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*1.7) show(dx>0 ? -1 : 1)
    start = null
  },{passive:true})
}
const filters = document.querySelector('.filters')
if (filters) {
  filters.hidden = false
  const cards = [...document.querySelectorAll('[data-year]')]
  const clock = filters.querySelector('output')
  for (const button of filters.querySelectorAll('button')) {
    button.addEventListener('click', () => {
      for (const b of filters.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b === button))
      for (const card of cards) card.hidden = !!button.value && card.dataset.year !== button.value
      clock.textContent = cards.filter(a=>!a.hidden).length + ' ' + clock.dataset.unit
    })
  }
}
document.querySelectorAll('[data-copy]').forEach(b=>{
  if (!navigator.clipboard) return
  b.hidden = false
  b.addEventListener('click',async () => {
    const label = b.textContent
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = b.dataset.success }
    catch { b.textContent = b.dataset.error }
    setTimeout(()=>b.textContent=label,2200)
  })
})
document.querySelectorAll('video, audio').forEach(el => el.addEventListener('play', () => {
  document.querySelectorAll('video, audio').forEach(other => { if (el!==other) other.pause() })
}))

// Open the requested guide, support project or enquiry, even when reusing an existing fragment.
const deepLinks = 'details.field-book,details.giving-project,details.join-route'
if (document.querySelector(deepLinks)) {
  const reveal = () => {
    const panel = document.getElementById(location.hash.slice(1))
    if (!panel?.matches(deepLinks)) return
    panel.open = true
    panel.scrollIntoView({block:'start'})
  }
  reveal()
  window.addEventListener('hashchange',reveal)
  document.addEventListener('click',event=>{
    const dest=event.target.closest('a')
    if(dest?.hash && dest.href===location.href) requestAnimationFrame(reveal)
  })
}
