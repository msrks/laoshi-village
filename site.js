if (location.hostname === 'laoshi.msrks.dev' || location.hostname === 'alan-webpage.vercel.app') {
  const next = new URL(location.href)
  next.protocol = 'https:'
  next.host = 'laoshivillage.org'
  location.replace(next.href)
}
// Navigation and essential content remain usable without JavaScript.
const menu = document.querySelector('.menu')
if (menu) {
  document.addEventListener('click', e => {
    if (!menu.contains(e.target)) menu.open = false
  })
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.open) {
      menu.open = false
      menu.querySelector('summary').focus()
    }
  })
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
