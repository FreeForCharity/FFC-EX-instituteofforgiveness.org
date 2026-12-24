import fs from 'fs'
import path from 'path'
import { discoverExportedPages, PUBLIC_DIR } from '../../src/app/sitemap'

const SITE = 'https://instituteofforgiveness.org'
const read = (route: string) => fs.readFileSync(path.join(PUBLIC_DIR, route, 'index.html'), 'utf8')
const tag = (html: string, name: string) =>
  new RegExp(`<meta (?:property|name)="${name}" content="([^"]*)"`).exec(html)?.[1]

const pages = discoverExportedPages().filter(
  (route) => !/http-equiv=["']refresh["']/i.test(read(route))
)

describe('share preview tags', () => {
  it('covers the captured pages', () => {
    expect(pages.length).toBeGreaterThan(60)
  })

  it.each(pages)('%s has its own title, address and a picture that is published', (route) => {
    const html = read(route)
    expect(tag(html, 'og:title')).toBeTruthy()
    expect(tag(html, 'og:url')).toBe(route === '/' ? `${SITE}/` : `${SITE}${route}/`)
    const image = tag(html, 'og:image') ?? ''
    expect(image.startsWith(`${SITE}/`)).toBe(true)
    expect(fs.existsSync(path.join(PUBLIC_DIR, image.slice(SITE.length)))).toBe(true)
  })
})

it('keeps the search engine ownership tags on the home page', () => {
  const home = read('/')
  for (const name of ['google-site-verification', 'msvalidate.01', 'p:domain_verify']) {
    expect(tag(home, name)).toBeTruthy()
  }
})
