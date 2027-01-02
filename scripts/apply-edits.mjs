#!/usr/bin/env node
/**
 * Puts the words from content/ into the built pages.
 *
 *   node scripts/apply-edits.mjs [folder]      (default: out)
 *
 * The parts of the site its owner changes live in content/ as plain text, and
 * the pages mark where each one goes:
 *
 *   <!-- edit:hours --> ... <!-- /edit:hours -->
 *
 * Runs on every build, before the policy and not-found pages are made from the
 * home page, and needs nothing installed.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }
const escape = (s) => s.replace(/[&<>"]/g, (c) => ENTITIES[c])

/** Plain words, with [words](address) as a link and **words** in bold. */
export function words(text, linkStyle = '') {
  let out = ''
  let last = 0
  for (const m of text.matchAll(/\[([^\]]+)\]\(([^()\s]+)\)|\*\*([^\s*](?:[^*]*[^\s*])?)\*\*/g)) {
    out += escape(text.slice(last, m.index))
    last = m.index + m[0].length
    if (m[3]) {
      out += `<strong>${escape(m[3])}</strong>`
      continue
    }
    const safe = /^(https?:|mailto:|tel:|\/|#)/i.test(m[2]) ? m[2] : '#'
    out += `<a${linkStyle} href="${escape(safe)}">${escape(m[1])}</a>`
  }
  return out + escape(text.slice(last))
}

/** One paragraph, however the lines were broken while typing. */
const oneLine = (text) => words(text.replace(/\s*\n\s*/g, ' '))

const bullets = (text) =>
  text
    .split('\n')
    .filter((l) => l.trim())
    .map((l) => {
      if (!/^\s*-\s+\S/.test(l))
        throw new Error(
          `content/home.md: under "## Beliefs", start each line with "- ". This one differs:\n  ${l}`
        )
      return `<li>${words(l.replace(/^\s*-\s+/, '').trim())}</li>`
    })
    .join('\n      ')

const paragraphs = (text) =>
  text
    .split(/\n\s*\n/)
    .map((p) => `<p>${oneLine(p)}</p>`)
    .join('\n      ')

/** The headings of content/home.md: where each one goes, and how. */
const HOME = {
  Message: ['home-message', oneLine],
  'Who we are': ['home-who-we-are', oneLine],
  Beliefs: ['home-beliefs', bullets],
  Founder: ['home-founder', paragraphs],
}

/** What each file in content/ fills in: { mark: html }. */
const FILES = {
  'home.md': (text) => {
    const parts = {}
    for (const part of text.split(/^## /m).slice(1)) {
      const at = `${part}\n`.indexOf('\n')
      parts[part.slice(0, at).trim()] = part.slice(at).trim()
    }
    const edits = {}
    for (const [heading, [mark, make]] of Object.entries(HOME)) {
      if (!parts[heading])
        throw new Error(
          `content/home.md: the heading "## ${heading}" or the words under it are missing`
        )
      edits[mark] = make(parts[heading])
      delete parts[heading]
    }
    const [extra] = Object.keys(parts)
    if (extra !== undefined)
      throw new Error(`content/home.md: there is no place on the page for "## ${extra}"`)
    return edits
  },
  'hours.md': (text) => {
    if (!text) throw new Error('content/hours.md: write the office hours on a line of their own')
    return { hours: oneLine(text), 'hours-home': oneLine(text).replace(', ', '<br />') }
  },
}

/** The file without its "# " help lines. */
const read = (name) =>
  readFileSync(join(ROOT, 'content', name), 'utf8')
    .replace(/^\uFEFF/, '')
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .filter((l) => !/^#\s/.test(l))
    .join('\n')
    .trim()

const banner = (text) =>
  '<div role="region" aria-label="Announcement" style="background:#1d2a44;color:#fff;text-align:center;padding:10px 16px;font-size:16px;line-height:1.5">' +
  `${words(text, ' style="color:#fff;text-decoration:underline"')}</div>`

function main(out) {
  const edits = {}
  for (const [name, make] of Object.entries(FILES)) Object.assign(edits, make(read(name)))
  const announcement = read('announcement.md')
  const used = new Set()
  let pages = 0
  for (const entry of readdirSync(out, { recursive: true })) {
    const name = String(entry)
    if (!name.endsWith('.html') || name.startsWith('_next')) continue
    const file = join(out, name)
    const before = readFileSync(file, 'utf8')
    let after = before.replace(
      /<!-- edit:([\w-]+) -->[\s\S]*?<!-- \/edit:\1 -->/g,
      (whole, mark) => {
        if (!(mark in edits)) throw new Error(`nothing in content/ fills the place "${mark}"`)
        used.add(mark)
        return edits[mark]
      }
    )
    if (announcement) after = after.replace(/<body[^>]*>/, (m) => m + banner(announcement))
    if (after === before) continue
    writeFileSync(file, after)
    pages++
  }
  for (const mark of Object.keys(edits))
    if (!used.has(mark)) throw new Error(`no page has the place "${mark}" any more`)
  console.log(`[apply-edits] ${pages} pages updated from content/`)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const out = resolve(process.argv[2] ?? 'out')
  try {
    if (!existsSync(out)) throw new Error(`there is no folder ${relative(process.cwd(), out)}`)
    main(out)
  } catch (error) {
    console.error(`\nThe website was not built.\n${error.message}\n`)
    process.exit(1)
  }
}
