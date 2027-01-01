/** @jest-environment node */
import { spawnSync } from 'child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs'
import { tmpdir } from 'os'
import { join } from 'path'

const ROOT = join(__dirname, '..', '..')
const PAGES = ['.', 'contact']
let copy: string

beforeEach(() => {
  copy = mkdtempSync(join(tmpdir(), 'iof-'))
  for (const dir of ['content', 'scripts'])
    cpSync(join(ROOT, dir), join(copy, dir), { recursive: true })
  for (const page of PAGES) {
    mkdirSync(join(copy, 'out', page), { recursive: true })
    cpSync(join(ROOT, 'public', page, 'index.html'), join(copy, 'out', page, 'index.html'))
  }
})
afterEach(() => rmSync(copy, { recursive: true, force: true }))

const edit = (name: string, change: (text: string) => string) => {
  const file = join(copy, 'content', name)
  writeFileSync(file, change(readFileSync(file, 'utf8')))
}
const build = () =>
  spawnSync('node', ['scripts/apply-edits.mjs', 'out'], { cwd: copy, encoding: 'utf8' })
const page = (name: string) => readFileSync(join(copy, 'out', name, 'index.html'), 'utf8')
const text = (html: string) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&#8217;/g, '’')
    .replace(/\s+/g, ' ')

it('changes no words while content/ is untouched', () => {
  const before = PAGES.map((name) => text(page(name)))
  expect(build().status).toBe(0)
  expect(PAGES.map((name) => text(page(name)))).toEqual(before)
  for (const name of PAGES) expect(page(name)).not.toContain('<!-- edit:')
})

it('shows changed words, hours and an announcement', () => {
  edit('home.md', (t) =>
    t.replace('- We believe in the power', '- We **always** believe in the power')
  )
  edit('hours.md', () => 'Monday to Thursday, 9:00 AM to 4:00 PM')
  edit('announcement.md', (t) => `${t}\nClosed Monday. [Contact us](/contact/)`)
  expect(build().status).toBe(0)
  expect(page('.')).toContain('<li>We <strong>always</strong> believe')
  expect(page('.')).toContain('Monday to Thursday<br />9:00 AM to 4:00 PM')
  for (const name of PAGES) {
    expect(text(page(name))).toContain('Monday to Thursday, 9:00 AM to 4:00 PM')
    expect(text(page(name))).toContain('Closed Monday.')
  }
})

it('shows what someone types as words, never as code', () => {
  edit('announcement.md', () => 'Open <script>alert(1)</script> [x](javascript:alert)')
  expect(build().status).toBe(0)
  expect(page('.')).toContain('Open &lt;script&gt;')
  expect(page('.')).not.toContain('href="javascript:')
})

it.each([
  ['a renamed heading', '## Beliefs', '## Our beliefs', /the heading "## Beliefs"/],
  ['a belief without its hyphen', '- We believe in the power', 'We believe in the', /start each/],
])('%s stops the build and says what to fix', (_name, from, to, message) => {
  edit('home.md', (t) => t.replace(from, to))
  const run = build()
  expect(run.status).toBe(1)
  expect(run.stderr).toMatch(message)
})
