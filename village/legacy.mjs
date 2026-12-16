// Vercel only. Some reverse proxies pass their upstream hostname to Vercel.
// If a browser still lands on the old public host, retain its path, search and fragment.
import {readFileSync, writeFileSync} from 'node:fs'
const file = new URL('./dist/site.js', import.meta.url)
const redirect = `if (location.hostname === 'laoshi.msrks.dev' || location.hostname === 'alan-webpage.vercel.app') {
  const next = new URL(location.href)
  next.protocol = 'https:'
  next.host = 'laoshivillage.org'
  location.replace(next.href)
}
`
writeFileSync(file,redirect+readFileSync(file,'utf8'))
