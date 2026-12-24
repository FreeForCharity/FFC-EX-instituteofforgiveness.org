#!/usr/bin/env node
/**
 * Puts the shared header and footer on every captured page in public/.
 *
 * Edit scripts/site-frame/*.html, then run:  node scripts/apply-site-frame.mjs
 * It is safe to run again: it replaces what it wrote last time. With --check it
 * writes nothing and fails if a page is out of date.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const PUBLIC = join(ROOT, 'public')
const part = (name) => readFileSync(join(ROOT, 'scripts/site-frame', name), 'utf8').trim()

// The first run finds the old theme's markup, later runs the markers.
const HEADER = [
  /<!-- iof-header -->[\s\S]*?<!-- \/iof-header -->/,
  /<a class="skip-link screen-reader-text"[\s\S]*?<\/div><!-- #main-nav -->/,
]
const FOOTER = [
  /<!-- iof-footer -->[\s\S]*?<!-- \/iof-footer -->/,
  /<footer id="colophon"[\s\S]*?<\/footer><!-- #colophon -->/,
]
const STYLE = '<link rel="stylesheet" id="iof-css" href="{{root}}_ffc-assets/iof/iof.css" />'
const SCRIPT = '<script id="iof-js" src="{{root}}_ffc-assets/iof/iof.js"></script>'
// The old menu's scripts: without the old menu they print "undefined" on the page.
const OLD_SCRIPTS =
  /<script id="(?:jquery-cycle2|jquery-sidr|education-mind-custom)-js"[^>]*><\/script>\n?/g

/** Marks the link to the page itself, as "here" for the eye and for screen readers. */
function markCurrent(header, page) {
  return header.replace(`href="{{root}}${page}">`, `href="{{root}}${page}" aria-current="page">`)
}

export function applyFrame(html, page) {
  const header = HEADER.find((re) => re.test(html))
  const footer = FOOTER.find((re) => re.test(html))
  if (!header || !footer) return null
  const root = '../'.repeat(page.split('/').length - 1)
  const fill = (s) => s.replaceAll('{{social}}', part('social.html')).replaceAll('{{root}}', root)
  const top = fill(markCurrent(part('header.html'), page))
  let out = html
    .replace(header, () => `<!-- iof-header -->\n${top}\n<!-- /iof-header -->`)
    .replace(
      footer,
      () => `<!-- iof-footer -->\n${fill(part('footer.html'))}\n<!-- /iof-footer -->`
    )
    .replace(OLD_SCRIPTS, '')
  if (!out.includes('id="iof-css"')) out = out.replace('</head>', () => `${fill(STYLE)}\n</head>`)
  if (!out.includes('id="iof-js"')) {
    out = out.replace('<footer id="ffc-standard-footer"', (m) => `${fill(SCRIPT)}\n${m}`)
  }
  return out
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check')
  let done = 0
  const stale = []
  for (const file of readdirSync(PUBLIC, { recursive: true })) {
    if (!file.endsWith('.html')) continue
    const page = file.split(sep).join('/')
    const html = readFileSync(join(PUBLIC, file), 'utf8')
    const out = applyFrame(html, page)
    if (out === null) continue
    done++
    if (out === html) continue
    stale.push(page)
    if (!check) writeFileSync(join(PUBLIC, file), out)
  }
  console.log(
    `[apply-site-frame] ${done} pages, ${stale.length} ${check ? 'out of date' : 'updated'}`
  )
  if (check && stale.length) {
    console.error(stale.join('\n'))
    process.exit(1)
  }
}
