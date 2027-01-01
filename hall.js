// Drafts exist only in page memory. Pilot links are fixed in the HTML.
(() => {
  const id = key => document.getElementById(key)
  const root = document.querySelector('.he')
  if (!root) return
  const all = selector => [...root.querySelectorAll(selector)]
  const t = (zh,en) => document.documentElement.lang === 'en' ? en : zh
  const topic = id('issue'), field = id('opinion'), writer = id('he-writer')
  const routes = all('[data-route]'), panels = all('[data-issue]')
  const drafts = new Map()
  let route = ''
  const key = () => topic.value + '/' + route
  const status = text => {id('draft-status').textContent = text}
  const count = () => {id('count').textContent = field.value.length + ' / 1200'}
  function choose(value) {
    route = value
    writer.hidden = !route
    for (const button of routes) {
      const selected = route === button.dataset.route
      button.setAttribute('aria-pressed',String(selected))
      if (selected) id('he-recipient').textContent = button.querySelector('strong').textContent + t(' · 草稿',' · Draft')
    }
    for (const a of all('[data-pilot]')) {
      a.hidden = a.dataset.pilot !== 'mine' && a.dataset.pilot !== route
    }
    // A different audience always has a separate, initially empty draft.
    field.value = route ? drafts.get(key()) || '' : ''
    count()
    status('')
  }
  function showTopic(value) {
    topic.value = value
    for (const panel of panels) {
      panel.hidden = panel.dataset.issue !== value
      if (panel.hidden) panel.querySelectorAll('details').forEach(d => { d.open = false })
    }
    id('he-theme').hidden = value === 'other' || value === 'priority'
    id('he-other').hidden = value === 'other'
    choose('')
  }
  topic.addEventListener('change', () => showTopic(topic.value))
  id('he-other').addEventListener('click', () => { showTopic('other'); topic.focus() })
  for (const button of routes) button.addEventListener('click', () => {
    choose(button.dataset.route)
    field.focus()
  })
  field.addEventListener('input', () => {
    if (route) drafts.set(key(),field.value)
    status('')
    count()
  })
  function renderDraft() {
    if (!route || !field.value.trim()) {
      field.focus()
      status(t('请先写下你的看法。','Write a comment first.'))
      return ''
    }
    const heading = id('he-recipient').textContent + ' · ' + topic.selectedOptions[0].textContent
    return heading + '\n' + id('topic-'+topic.value).querySelector('h2').textContent + '\n\n' + field.value.trim()
  }
  id('copy-opinion').addEventListener('click', async () => {
    const content = renderDraft()
    if (!content) return
    const previous = key()
    try {
      await navigator.clipboard.writeText(content)
      if (previous === key()) status(t('已复制到剪贴板，未提交。','Copied to clipboard. Nothing was submitted.'))
    } catch {
      if (previous !== key()) return
      field.focus()
      field.select()
      status(t('请长按复制选中的文字。','Select and copy manually.'))
    }
  })
  id('save-opinion').addEventListener('click', () => {
    const content = renderDraft()
    if (!content) return
    const file = URL.createObjectURL(new Blob(['\ufeff'+content+'\n'],{type:'text/plain;charset=utf-8'}))
    const a = document.createElement('a')
    a.href = file
    a.download = t('老市议事草稿','Laoshi draft')+'-'+topic.value+'-'+route+'.txt'
    a.click()
    setTimeout(() => URL.revokeObjectURL(file),30000)
    status(t('已请求下载到本机，未提交。','Download requested. Nothing was submitted.'))
  })
  id('clear-opinion').addEventListener('click', () => {
    if ([...drafts.values()].some(Boolean) && !confirm(t('清空本页所有草稿？已复制或下载的内容需自行清除。','Clear all drafts on this page? Copies and downloads must be removed separately.'))) return
    drafts.clear()
    field.value = ''
    count()
    status(t('已清空本页所有草稿。','All drafts on this page were cleared.'))
  })
  // Old links still lead to the relevant material after the entrance was simplified.
  function followBookmark() {
    const hash = location.hash.slice(1)
    let target = id(hash)
    if (hash === 'participation-guide') target = id('covenant')
    else if (hash === 'draft' || hash === 'topic-other') target = id('enter')
    else if (hash === 'topics' || target?.dataset.issue) target = id('background')
    if (!target || (target !== id('enter') && !root.contains(target))) return
    if (target.matches('details')) {
      id('participation-guide').open = true
      target.open = true
    }
    target.scrollIntoView({block:'start'})
  }
  const printButton = root.querySelector('[data-print]')
  printButton.hidden = false
  printButton.addEventListener('click', () => window.print())
  const printSections = [id('participation-guide'),...all('#covenant,#covenant details,#appeal')]
  let expanded = []
  window.addEventListener('beforeprint', () => {
    expanded = printSections.filter(el => !el.open)
    for (const section of expanded) section.open = true
  })
  window.addEventListener('afterprint', () => {
    for (const section of expanded) section.open = false
    expanded = []
  })
  window.addEventListener('pagehide', () => {drafts.clear();choose('')})
  window.addEventListener('hashchange',followBookmark)
  // Clicking the same fragment twice does not trigger another hashchange.
  document.querySelector('.agora-paths a[href="#participation-guide"]').addEventListener('click',event => {
    if (location.hash === '#participation-guide' && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      event.preventDefault()
      followBookmark()
    }
  })
  showTopic(topic.value)
  root.querySelector('.he-switch').hidden = false
  root.querySelector('.he-routes').hidden = false
  followBookmark()
})()
