#!/usr/bin/env node
/**
 * Runs after ffc-wrap-policy-pages.mjs, for what is specific to this site.
 *
 * - Policy pages are wrapped in the home page, which has no title banner and
 *   whose menu marks Home as the current page: show the page's own title.
 * - The not-found page is Next's, with a header that links to sections this
 *   site doesn't have: give it the site's own header, menu and footer. GitHub
 *   Pages serves it at any depth, so its addresses start at the base path.
 *
 *   node scripts/finish-theme-pages.mjs [outDir]       (default: out)
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { POLICY_ROUTES, WRAP_MARKER, wrapPolicyPage } from './ffc-wrap-policy-pages.mjs'

const HOME_MAIN = /<main id="main" class="iof-home"[^>]*>/
const HOME_MAIN_END = '</main><!-- #main -->'

/** The inner pages' banner and content box, in place of the home page's sections. */
export function setPageTitle(html, title) {
  if (!HOME_MAIN.test(html) || !html.includes(HOME_MAIN_END)) {
    throw new Error('home page content region not found')
  }
  const banner =
    '<div id="custom-header"><div class="container"><div class="custom-header-wrapper">' +
    `<h1 class="page-title">${title}</h1></div></div></div>`
  return html
    .replace(
      HOME_MAIN,
      () =>
        `<main id="main">${banner}<div id="content" class="site-content"><div class="container">`
    )
    .replace(HOME_MAIN_END, () => `</div></div>${HOME_MAIN_END}`)
    .replace(/ aria-current="page"/g, '')
}

/** The emoji script's address sits in a script, where the wrapper doesn't look. */
function fixEmojiPath(html) {
  return html.replace(/"concatemoji":"wp-includes\//, '"concatemoji":"../wp-includes/')
}

/** The content's own <h1> repeats the banner title, as on no other page here. */
function dropContentHeading(html) {
  const at = html.indexOf(`id="${WRAP_MARKER}"`)
  return html.slice(0, at) + html.slice(at).replace(/<h1[^>]*>[\s\S]*?<\/h1>/i, '')
}

export function buildNotFound(shell, page, basePath) {
  const wrapped = wrapPolicyPage(shell, page, '404')
  if (!wrapped) throw new Error('404 page could not be wrapped')
  return fixEmojiPath(setPageTitle(wrapped, 'Page not found'))
    .replace(/<link rel="canonical"[^>]*>/, '<meta name="robots" content="noindex" />')
    .replace(/(["'(\s,;])\.\.\//g, (m, before) => `${before}${basePath}/`)
}

function main(outDir) {
  const shell = readFileSync(join(outDir, 'index.html'), 'utf8')
  const done = []
  for (const route of POLICY_ROUTES) {
    const file = join(outDir, route, 'index.html')
    if (!existsSync(file)) continue
    const html = readFileSync(file, 'utf8')
    if (!html.includes(`id="${WRAP_MARKER}"`) || !HOME_MAIN.test(html)) continue
    const heading = /<h1[^>]*>([^<]+)<\/h1>/i.exec(html.slice(html.indexOf(WRAP_MARKER)))
    if (!heading) continue
    const titled = setPageTitle(html, heading[1].trim())
    writeFileSync(file, fixEmojiPath(dropContentHeading(titled)))
    done.push(route)
  }
  const file = join(outDir, '404.html')
  const page = readFileSync(file, 'utf8')
  if (!page.includes(`id="${WRAP_MARKER}"`)) {
    writeFileSync(file, buildNotFound(shell, page, process.env.NEXT_PUBLIC_BASE_PATH || ''))
    done.push('404')
  }
  console.log(`[finish-theme-pages] ${done.join(', ') || 'nothing to do'}`)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(resolve(process.argv[2] || 'out'))
}
