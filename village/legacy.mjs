// Prepare the legacy hosts after the main build. Run only for the Vercel and
// gh-pages releases. The Cloudflare Pages production package stays independent.
import {readFileSync, readdirSync, writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
const root = fileURLToPath(new URL('./dist/',import.meta.url))
const read = file => readFileSync(join(root,file),'utf8')
const write = (file,data) => writeFileSync(join(root,file),data)
const oldHosts = ['laoshi.msrks.dev','alan-webpage.vercel.app']
const staticConfig = JSON.parse(read('vercel.json'))
staticConfig.redirects = oldHosts.map(value=>({
  source:'/:path*',has:[{type:'host',value}],destination:'https://laoshivillage.org/:path*',permanent:true
}))
write('vercel.json',JSON.stringify(staticConfig,null,2)+'\n')
// Preserve the fragment and query even when a proxy changes the Host header.
const redirect = `if (location.hostname === 'laoshi.msrks.dev' || location.hostname === 'alan-webpage.vercel.app') {
  const next = new URL(location.href)
  next.protocol = 'https:'
  next.host = 'laoshivillage.org'
  location.replace(next.href)
}
`
if(!read('site.js').startsWith(redirect)) write('site.js',redirect+read('site.js'))
for (const file of readdirSync(root,{recursive:true})) {
  if (file.endsWith('.html')) write(file,read(file).replaceAll('href="/yishi/','href="https://laoshivillage.org/yishi/').replace('site.js"','site.js?rev=domain1"'))
}
