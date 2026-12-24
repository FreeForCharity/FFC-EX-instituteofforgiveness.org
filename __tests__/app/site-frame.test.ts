import { execFileSync } from 'child_process'
import fs from 'fs'
import path from 'path'
import { PUBLIC_DIR } from '../../src/app/sitemap'

const home = fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'), 'utf8')

it('every page carries the current header and footer', () => {
  const out = execFileSync('node', ['scripts/apply-site-frame.mjs', '--check'], {
    encoding: 'utf8',
  })
  expect(out).toMatch(/\b6\d pages, 0 out of date/)
})

it('no button or menu entry on the home page leads nowhere', () => {
  const dead = [...home.matchAll(/<a\b[^>]*href="#"[^>]*>/g)].map((m) => m[0])
  expect(dead.filter((a) => !a.includes('ffc-cookie-settings'))).toEqual([])
  const local = [...home.matchAll(/<a\b[^>]*href="(?![a-z]+:|#)([^"#]+)/g)].map((m) => m[1])
  expect(local.length).toBeGreaterThan(20)
  for (const href of local.filter((h) => !/^\.\/(privacy-policy|terms-of-service)\//.test(h))) {
    expect(fs.existsSync(path.join(PUBLIC_DIR, href))).toBe(true)
  }
})
