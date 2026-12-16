// Run after build.mjs. No network or external dependencies required.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { notices } from './archive.mjs'
const dist = fileURLToPath(new URL('./dist/',import.meta.url))
const root = 'https://laoshivillage.org/'
const read = file=>fs.readFileSync(dist+file,'utf8')
assert.equal(fs.readFileSync(dist+'laoshi-ink.woff').toString('ascii',0,4),'wOFF')
assert(read('site.css').includes('url("./laoshi-ink.woff")'))
assert(read('mark.svg').includes('aria-label="珠碧江"'))
assert(read('index.html').includes('<h1>海头老市</h1>'))
assert(read('en/index.html').includes('<h1>Laoshi Village</h1>'))
const pages = new Set([...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]))
const seen = new Set()
const todo = [root]
let refs=0
function check(url,from=root) {
  const target = new URL(url,from)
  if (!target.href.startsWith(root)) return
  assert(!target.pathname.includes('//'),url)
  const path = target.pathname.slice(1)+(target.pathname.endsWith('/')?'index.html':'')
  assert(fs.existsSync(dist+path),from+' -> '+path)
  assert(fs.statSync(dist+path).isFile(),path)
  if(target.hash) assert(read(path).includes('id="'+target.hash.slice(1)+'"'))
  target.hash=''
  if(pages.has(target.href)&&!seen.has(target.href)) todo.push(target.href)
  refs++
}
while (todo.length) {
  const from=todo.pop()
  if(seen.has(from)) continue
  seen.add(from)
  const html=read(from.slice(root.length)+'index.html')
  assert.equal((html.match(/<h1>/g)||[]).length,1,from)
  assert.equal((html.match(/class="river">珠碧江<\/span>/g)||[]).length,2,from)
  assert(html.includes('laoshi-ink.woff" as="font"'),from)
  assert(html.includes('rel="canonical" href="'+from+'"'))
  assert(html.includes('hreflang="zh-Hans"') && html.includes('hreflang="en"'))
  assert(!/alan-webpage|123-456-7890|hogehoge|Volunteer Form Page|SFO to Stanford|undefined|报名扫码|demo222/.test(html),from)
  for(const m of html.matchAll(/(?:src|href|poster)="([^"]*)"/g)) {
    assert(m[1],from)
    check(m[1],from)
  }
  for (const m of html.matchAll(/srcset="([^"]+)"/g)) for(const img of m[1].split(', ')) check(img.split(' ')[0],from)
  for (const m of html.matchAll(/<img ([^>]+)>/g)) assert(m[1].includes('alt=') && m[1].includes('width=') && m[1].includes('height='))
  for (const m of html.matchAll(/<(?:video|audio) ([^>]+)>/g)) assert(m[1].includes('preload="none"')&&!m[1].includes('autoplay'))
  if(from.endsWith('/announcements/')) for(const n of notices) assert(html.includes(n.url))
}
assert.deepEqual(seen,pages)
assert.equal(notices.length,new Set(notices.map(x=>x.url)).size)
const redirects = new Set()
for (const line of read('_redirects').trim().split('\n').slice(1)) {
  const [from,to,status]=line.split(' ')
  assert(status==='301' && !redirects.has(from) && from!==to,line)
  assert(pages.has(root+to.slice(1)),line)
  redirects.add(from)
  if (!from.endsWith('.html')) {
    const dir=from.slice(1).replace(/\/?$/,'/')
    const redirect=read(dir+'index.html').match(/url=([^"]+)"/)[1]
    assert.equal(new URL(redirect,root+dir).href,root+to.slice(1))
  }
}
console.log('Verified',pages.size,'pages,',refs,'local references and',redirects.size,'legacy URL rules.')
