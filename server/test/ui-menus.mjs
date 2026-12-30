// Run with: node test/ui-menus.mjs   (needs puppeteer-core in test/node_modules and a local Chrome/Chromium/Edge)
// Real-browser check for the smart floating UI: command palette (Ctrl+K), single-key shortcuts, shortcuts help,
// draggable/resizable/persistent floating room panels, participant context menu, anchored status popover,
// chat linkification + unread badge, and the keyboard-friendly whiteboard shape menu.
import crypto from 'node:crypto'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import puppeteer from 'puppeteer-core'

const serverDirectory = fileURLToPath(new URL('..', import.meta.url))
const SHOTS = process.env.SHOT_DIR || path.join(os.tmpdir(), 'hamneshin-ui-shots')
fs.mkdirSync(SHOTS, { recursive: true })
const chromePath = process.env.CHROME_PATH || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].find(candidate => fs.existsSync(candidate))
if (!chromePath) throw new Error('No Chrome/Chromium found; set CHROME_PATH.')

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
let failures = 0
const ok = (label, condition, extra = '') => { console.log(`${condition ? 'PASS' : 'FAIL'} ${label}${extra ? `  ${extra}` : ''}`); if (!condition) failures++ }
const waitFor = async (predicate, timeout = 8000) => { const end = Date.now() + timeout; while (Date.now() < end) { try { if (await predicate()) return true } catch { /* retry */ } await sleep(100) } try { return !!(await predicate()) } catch { return false } }

// ---------- server
const probe = net.createServer()
await new Promise((resolve, reject) => probe.once('error', reject).listen(0, '127.0.0.1', resolve))
const port = probe.address().port
await new Promise(resolve => probe.close(resolve))
const BASE = `http://127.0.0.1:${port}`
const dataDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'hamneshin-ui-menus-'))
const adminPassword = `Admin-${crypto.randomBytes(8).toString('hex')}`
fs.writeFileSync(path.join(dataDirectory, 'secure'), JSON.stringify({ username: 'admin', name: 'مدیر', password: adminPassword }))
const env = { ...process.env, NODE_ENV: 'development', PORT: String(port), BIND_HOST: '127.0.0.1', DATA_DIR: dataDirectory, MAX_PEERS: '10', GRACE_MS: '1500', MESH_MEMBER_MEDIA: '1' }
for (const key of ['SECURE_FILE', 'DEV_ADMIN_BYPASS', 'TLS_CERT', 'TLS_KEY', 'LIVEKIT_URL', 'LIVEKIT_API_URL', 'LIVEKIT_API_KEY', 'LIVEKIT_API_SECRET', 'ACCESS_CODE']) delete env[key]
const server = spawn(process.execPath, ['server.js'], { cwd: serverDirectory, env, stdio: ['ignore', 'pipe', 'pipe'] })
let serverOutput = ''
server.stdout.setEncoding('utf8').on('data', chunk => { serverOutput += chunk })
server.stderr.setEncoding('utf8').on('data', chunk => { serverOutput += chunk })
for (let i = 0; i < 150; i++) { try { if ((await fetch(`${BASE}/healthz`)).ok) break } catch { /* starting */ } await sleep(100) }

const api = async (p, { cookie, ...init } = {}) => {
  const response = await fetch(`${BASE}${p}`, { ...init, headers: { Origin: BASE, ...(init.body ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}) } })
  return { status: response.status, data: await response.json().catch(() => ({})), cookie: response.headers.get('set-cookie')?.split(';', 1)[0] }
}
const loginApi = async (username, password) => (await api('/api/login', { method: 'POST', body: JSON.stringify({ username, password }) })).cookie

// ---------- accounts
const admin = await loginApi('admin', adminPassword)
const pw = () => `Init-${crypto.randomBytes(10).toString('hex')}`
const teacherPw = pw(), studentPw = pw()
const teacher = await api('/api/admin/teachers', { method: 'POST', cookie: admin, body: JSON.stringify({ username: 'ui_teacher', name: 'خانم رضایی', password: teacherPw }) })
if (teacher.status !== 201) throw new Error('could not create teacher: ' + JSON.stringify(teacher))
const student = await api('/api/admin/students', { method: 'POST', cookie: admin, body: JSON.stringify({ username: 'ui_sara', name: 'سارا محمدی', password: studentPw, teacherIds: [teacher.data.teacher.id] }) })
if (student.status !== 201) throw new Error('could not create student: ' + JSON.stringify(student))

// ---------- browser
const browser = await puppeteer.launch({
  executablePath: chromePath, headless: 'new', protocolTimeout: 60000,
  args: ['--no-sandbox', '--disable-gpu', '--force-device-scale-factor=1', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--lang=fa-IR', '--autoplay-policy=no-user-gesture-required'],
})
const errors = []
const newPage = async ({ width = 1440, height = 900, theme = 'dark', label = 'page' } = {}) => {
  const context = await browser.createBrowserContext()
  const page = await context.newPage()
  await page.setViewport({ width, height })
  await page.evaluateOnNewDocument(themeValue => { try { localStorage.setItem('meet-theme-v2', themeValue) } catch { /* first load */ } }, theme)
  page.on('dialog', dialog => { dialog.accept().catch(() => {}) })
  page.on('pageerror', error => errors.push(`${label} pageerror: ${error.message}`))
  page.on('console', message => { if (message.type() === 'error') errors.push(`${label} console: ${message.text()}`) })
  page.on('response', response => { if (response.status() >= 400) errors.push(`${label} http ${response.status()} ${response.url()}`) })
  return page
}
const shot = (page, name) => page.screenshot({ path: path.join(SHOTS, `${name}.png`) })
const bodyText = page => page.evaluate(() => document.body.innerText)
const hasText = async (page, text, timeout = 8000) => waitFor(async () => (await bodyText(page)).includes(text), timeout)
const clickText = async (page, text, tag = 'button') => page.evaluate((needle, selector) => {
  const el = [...document.querySelectorAll(selector)].find(node => node.offsetParent !== null && (node.textContent || '').replace(/\s+/g, ' ').includes(needle))
  if (!el) return false
  el.click()
  return true
}, text, tag)
const setInput = async (page, selector, value) => {
  const found = await page.evaluate((sel, v) => {
    const el = document.querySelector(sel)
    if (!el) return false
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
    setter.call(el, v)
    el.dispatchEvent(new Event('input', { bubbles: true }))
    return true
  }, selector, value)
  if (!found) throw new Error(`input not found: ${selector}`)
}
const loginForm = async (page, username, password) => {
  await clickText(page, 'ورود کاربران')
  await waitFor(() => page.evaluate(() => !!document.querySelector('input[autocomplete="username"]')))
  await setInput(page, 'input[autocomplete="username"]', username)
  await setInput(page, 'input[autocomplete="current-password"]', password)
  await page.evaluate(() => document.querySelector('form button[type="submit"]')?.click())
}
const pressKey = async (page, key) => { await page.keyboard.press(key); await sleep(120) }
const openPalette = async page => { await page.keyboard.down('Control'); await page.keyboard.press('KeyK'); await page.keyboard.up('Control'); await sleep(180) }
const panelInfo = page => page.evaluate(() => {
  const el = document.querySelector('.meeting-panel.hn-float')
  if (!el) return null
  const r = el.getBoundingClientRect()
  const cs = getComputedStyle(el)
  return { x: r.left, y: r.top, w: r.width, h: r.height, right: r.right, bottom: r.bottom, position: cs.position, label: el.getAttribute('aria-label'), vw: window.innerWidth, vh: window.innerHeight }
})
const menuInfo = page => page.evaluate(() => {
  const el = document.querySelector('.hn-menu[role="menu"]')
  if (!el) return null
  const r = el.getBoundingClientRect()
  return {
    x: r.left, y: r.top, w: r.width, h: r.height, right: r.right, bottom: r.bottom, vw: window.innerWidth, vh: window.innerHeight,
    label: el.getAttribute('aria-label'),
    items: [...el.querySelectorAll('.hn-menu-item')].map(b => ({ text: (b.textContent || '').trim(), danger: b.classList.contains('is-danger'), active: b.classList.contains('is-active'), focused: document.activeElement === b })),
  }
})
const dispatchTileMenu = (page, name, x, y) => page.evaluate((needle, cx, cy) => {
  const tile = [...document.querySelectorAll('.meet-tile')].find(t => (t.textContent || '').includes(needle))
  if (!tile) return false
  tile.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: cx, clientY: cy }))
  return true
}, name, x, y)

try {
  // ---------- 1. teacher: landing head tags, login, password change, lobby input hints, room
  const teacherPage = await newPage({ label: 'teacher' })
  await teacherPage.goto(BASE, { waitUntil: 'networkidle0' })
  await sleep(400)
  const head = await teacherPage.evaluate(() => ({
    preload: document.querySelector('link[rel="preload"][as="font"]')?.getAttribute('href') || '',
    scheme: document.querySelector('meta[name="color-scheme"]')?.getAttribute('content') || '',
    desc: document.querySelector('meta[name="description"]')?.getAttribute('content') || '',
  }))
  ok('the Persian UI font is preloaded before first paint', head.preload.includes('vazirmatn'), head.preload)
  ok('the page declares a dark/light color scheme and description', head.scheme === 'dark light' && head.desc.length > 10)
  await loginForm(teacherPage, 'ui_teacher', teacherPw)
  await waitFor(() => teacherPage.evaluate(() => !!document.querySelector('input[autocomplete="new-password"]')))
  await setInput(teacherPage, 'input[autocomplete="new-password"]', `Teacher-${crypto.randomBytes(8).toString('hex')}`)
  await clickText(teacherPage, 'ذخیرهٔ گذرواژه')
  ok('teacher panel opens after the forced password change', await hasText(teacherPage, 'پنل هم‌نشین'))
  await clickText(teacherPage, 'ساخت / ورود به کلاس')
  await waitFor(() => teacherPage.evaluate(() => !!document.querySelector('input[placeholder="لینک دعوت یا شناسه"]')))
  const hints = await teacherPage.evaluate(() => {
    const name = document.querySelector('input[placeholder="مثلاً نازنین"]')
    const title = document.querySelector('input[placeholder="مثلاً ریاضی پایهٔ نهم"]')
    const passwords = [...document.querySelectorAll('input[type="password"]')]
    return {
      name: name ? [name.autocomplete, name.getAttribute('enterkeyhint'), name.getAttribute('spellcheck')] : null,
      title: title ? title.autocomplete : null,
      pw: passwords.map(p => p.autocomplete),
    }
  })
  ok('lobby inputs carry autofill and keyboard hints', hints.name?.[0] === 'name' && hints.name?.[1] === 'next' && hints.title === 'off', JSON.stringify(hints))
  ok('lobby password fields do not trigger new-account password managers', hints.pw.length === 2 && hints.pw.every(v => v === 'off'), JSON.stringify(hints.pw))
  await setInput(teacherPage, 'input[placeholder="مثلاً نازنین"]', 'خانم رضایی')
  await setInput(teacherPage, 'input[placeholder="مثلاً ریاضی پایهٔ نهم"]', 'ریاضی پایهٔ نهم')
  await clickText(teacherPage, 'ساخت اتاق و ورود')
  ok('teacher enters the room', await waitFor(async () => await teacherPage.evaluate(() => !!document.querySelector('.hn-header')) && await hasText(teacherPage, 'ریاضی پایهٔ نهم')))
  const roomUrl = teacherPage.url()
  await sleep(500)

  // ---------- 2. student joins through the invite link
  const studentPage = await newPage({ label: 'student' })
  await studentPage.goto(BASE, { waitUntil: 'networkidle0' })
  await sleep(300)
  await loginForm(studentPage, 'ui_sara', studentPw)
  await waitFor(() => studentPage.evaluate(() => !!document.querySelector('input[autocomplete="new-password"]')))
  await setInput(studentPage, 'input[autocomplete="new-password"]', `Student-${crypto.randomBytes(8).toString('hex')}`)
  await clickText(studentPage, 'ذخیرهٔ گذرواژه')
  await waitFor(() => studentPage.evaluate(() => !!document.querySelector('input[placeholder="لینک دعوت یا شناسه"]')))
  const roomHints = await studentPage.evaluate(() => { const room = document.querySelector('input[placeholder="لینک دعوت یا شناسه"]'); return room ? [room.getAttribute('inputmode'), room.autocomplete, room.getAttribute('spellcheck')] : null })
  ok('the room link field uses URL keyboard and no autofill', roomHints?.[0] === 'url' && roomHints?.[1] === 'off' && roomHints?.[2] === 'false', JSON.stringify(roomHints))
  await setInput(studentPage, 'input[placeholder="لینک دعوت یا شناسه"]', roomUrl)
  await clickText(studentPage, 'ادامه')
  ok('student enters the room', await waitFor(async () => await studentPage.evaluate(() => document.querySelectorAll('.meet-tile').length >= 2), 10000))
  await sleep(800)

  // ---------- 3. command palette
  await openPalette(teacherPage)
  const pal1 = await teacherPage.evaluate(() => {
    const p = document.querySelector('.hn-palette[role="dialog"]')
    return p ? { label: p.getAttribute('aria-label'), items: p.querySelectorAll('.hn-palette-item').length, listH: p.querySelector('.hn-palette-list').getBoundingClientRect().height, focused: document.activeElement === p.querySelector('.hn-palette-search input'), foot: (p.querySelector('.hn-palette-foot')?.textContent || '') } : null
  })
  ok('Ctrl+K opens the command palette', !!pal1 && pal1.label === 'فرمان‌های جلسه')
  ok('the palette lists all 12 room commands', pal1?.items === 12, String(pal1?.items))
  ok('the palette list has room to show the commands', !!pal1 && pal1.listH >= 150, String(Math.round(pal1?.listH || 0)))
  ok('the palette focuses its search field', !!pal1?.focused)
  ok('the palette footer explains its keys', !!pal1?.foot && pal1.foot.includes('Enter') && pal1.foot.includes('Esc'))
  await shot(teacherPage, 'm01-palette-dark')
  await setInput(teacherPage, '.hn-palette-search input', 'تخته')
  await sleep(150)
  const filtered = await teacherPage.evaluate(() => [...document.querySelectorAll('.hn-palette-item')].map(b => (b.textContent || '').trim()))
  ok('typing in the palette filters the commands', filtered.length === 1 && filtered[0].includes('تخته'), JSON.stringify(filtered))
  await setInput(teacherPage, '.hn-palette-search input', 'ميكروفون')
  await sleep(150)
  const normalized = await teacherPage.evaluate(() => [...document.querySelectorAll('.hn-palette-item')].map(b => (b.textContent || '').trim()))
  ok('palette search normalizes Arabic/Persian letters', normalized.length >= 1 && normalized.every(t => t.includes('میکروفون')), JSON.stringify(normalized))
  await setInput(teacherPage, '.hn-palette-search input', 'qqqq')
  await sleep(150)
  ok('palette shows an empty state for unknown commands', await teacherPage.evaluate(() => !!document.querySelector('.hn-palette-empty')))
  await setInput(teacherPage, '.hn-palette-search input', 'گفتگو')
  await sleep(150)
  await pressKey(teacherPage, 'Enter')
  ok('Enter runs the highlighted command and closes the palette', await waitFor(async () => await teacherPage.evaluate(() => !document.querySelector('.hn-palette') && !!document.querySelector('.meeting-panel.hn-float[aria-label="گفتگوی جلسه"]'))))
  await pressKey(teacherPage, 'Escape')
  ok('Escape closes the floating chat panel', await waitFor(async () => await teacherPage.evaluate(() => !document.querySelector('.meeting-panel.hn-float'))))
  await openPalette(teacherPage)
  ok('Ctrl+K reopens the palette', await teacherPage.evaluate(() => !!document.querySelector('.hn-palette')))
  await pressKey(teacherPage, 'Escape')
  ok('Escape closes the palette', await waitFor(async () => await teacherPage.evaluate(() => !document.querySelector('.hn-palette'))))

  // ---------- 4. header palette button, shortcut badges, shortcuts help
  const triggerInfo = await teacherPage.evaluate(() => {
    const btn = document.querySelector('.hn-palette-btn')
    if (!btn) return null
    const r = btn.getBoundingClientRect()
    return { label: btn.getAttribute('aria-label') || '', shortcuts: btn.getAttribute('aria-keyshortcuts') || '', visible: r.width > 0 && r.height > 0 && r.right <= window.innerWidth && r.left >= 0 }
  })
  ok('the header exposes a palette button that advertises Ctrl+K', !!triggerInfo && triggerInfo.label.includes('Ctrl+K') && triggerInfo.shortcuts === 'Control+K' && triggerInfo.visible)
  await teacherPage.evaluate(() => document.querySelector('.hn-palette-btn')?.click())
  ok('clicking the header palette button opens the palette', await waitFor(async () => await teacherPage.evaluate(() => !!document.querySelector('.hn-palette'))))
  await pressKey(teacherPage, 'Escape')
  await waitFor(async () => await teacherPage.evaluate(() => !document.querySelector('.hn-palette')))
  const shortcuts = await teacherPage.evaluate(() => [...document.querySelectorAll('[aria-keyshortcuts]')].map(b => b.getAttribute('aria-keyshortcuts')))
  ok('dock buttons expose their keyboard shortcuts to assistive tech', ['M', 'V', 'S', 'B', 'H', 'C', 'P', 'G', 'Q'].every(k => shortcuts.includes(k)), JSON.stringify(shortcuts))
  await pressKey(teacherPage, '?')
  const helpInfo = await teacherPage.evaluate(() => {
    const h = document.querySelector('.hn-shortcuts[role="dialog"]')
    return h ? { text: h.textContent || '', rows: h.querySelectorAll('.hn-shortcuts-row').length } : null
  })
  ok('? opens the keyboard shortcuts help', !!helpInfo && helpInfo.text.includes('کلیدهای میان‌بر') && helpInfo.text.includes('Ctrl+K') && helpInfo.rows >= 10, String(helpInfo?.rows))
  await shot(teacherPage, 'm02-shortcuts-help-dark')
  await pressKey(teacherPage, 'Escape')
  ok('Escape closes the shortcuts help', await waitFor(async () => await teacherPage.evaluate(() => !document.querySelector('.hn-shortcuts'))))

  // ---------- 5. single-key shortcuts and typing guard
  await pressKey(teacherPage, 'KeyC')
  ok('pressing C opens the chat panel', await waitFor(async () => await teacherPage.evaluate(() => !!document.querySelector('.meeting-panel.hn-float[aria-label="گفتگوی جلسه"]'))))
  await pressKey(teacherPage, 'KeyC')
  ok('pressing C again closes the chat panel', await waitFor(async () => await teacherPage.evaluate(() => !document.querySelector('.meeting-panel.hn-float'))))
  await pressKey(teacherPage, 'KeyC')
  await waitFor(() => teacherPage.evaluate(() => !!document.querySelector('.meeting-panel input')))
  const themeBefore = await teacherPage.evaluate(() => document.documentElement.classList.contains('dark'))
  await teacherPage.focus('.meeting-panel input')
  await teacherPage.keyboard.type('t?')
  await sleep(200)
  const guard = await teacherPage.evaluate(() => ({ dark: document.documentElement.classList.contains('dark'), palette: !!document.querySelector('.hn-palette'), help: !!document.querySelector('.hn-shortcuts'), value: document.querySelector('.meeting-panel input')?.value || '' }))
  ok('shortcuts are ignored while typing in a text field', guard.dark === themeBefore && !guard.palette && !guard.help && guard.value.includes('t?'), JSON.stringify(guard))
  await teacherPage.evaluate(() => { const el = document.querySelector('.meeting-panel input'); if (el) { const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; setter.call(el, ''); el.dispatchEvent(new Event('input', { bubbles: true })); el.blur() } })
  await sleep(150)

  // ---------- 6. floating panel: drag, clamp, resize, keyboard, persistence, reset
  let p0 = await panelInfo(teacherPage)
  ok('room panels float above the stage', !!p0 && p0.position === 'fixed' && p0.label === 'گفتگوی جلسه' && p0.x >= 0 && p0.y >= 0 && p0.right <= p0.vw && p0.bottom <= p0.vh, JSON.stringify(p0))
  await shot(teacherPage, 'm03-floating-chat-dark')
  const dragPoint = await teacherPage.evaluate(() => {
    const head = document.querySelector('.meeting-panel.hn-float .hn-panel-head')
    if (!head) return null
    const r = head.getBoundingClientRect()
    for (let fx = 0.15; fx <= 0.9; fx += 0.05) {
      const x = r.left + r.width * fx, y = r.top + r.height / 2
      const el = document.elementFromPoint(x, y)
      if (el && el.closest('.hn-panel-head') && !el.closest('button, input, textarea, select, a, [role=switch]')) return { x, y }
    }
    return null
  })
  ok('the panel header offers a drag handle', !!dragPoint)
  await teacherPage.mouse.move(dragPoint.x, dragPoint.y)
  await teacherPage.mouse.down()
  await teacherPage.mouse.move(dragPoint.x + 180, dragPoint.y + 70, { steps: 8 })
  await sleep(120)
  const dragging = await teacherPage.evaluate(() => document.body.classList.contains('hn-dragging'))
  await teacherPage.mouse.up()
  await sleep(150)
  const p1 = await panelInfo(teacherPage)
  const stored1 = await teacherPage.evaluate(() => JSON.parse(localStorage.getItem('hn-panel-chat') || 'null'))
  ok('dragging the header moves the panel', !!p1 && Math.abs((p1.x - p0.x) - 180) <= 6 && Math.abs((p1.y - p0.y) - 70) <= 6, `dx=${p1 ? Math.round(p1.x - p0.x) : '?'} dy=${p1 ? Math.round(p1.y - p0.y) : '?'}`)
  ok('dragging marks the body and saves the new position', dragging && !!stored1 && Math.abs(stored1.x - p1.x) <= 2 && Math.abs(stored1.y - p1.y) <= 2, JSON.stringify(stored1))
  const header2 = await teacherPage.evaluate(() => { const h = document.querySelector('.meeting-panel.hn-float .hn-panel-head'); const r = h.getBoundingClientRect(); return { x: r.left + r.width * 0.5, y: r.top + r.height / 2 } })
  await teacherPage.mouse.move(header2.x, header2.y)
  await teacherPage.mouse.down()
  await teacherPage.mouse.move(-400, -400, { steps: 4 })
  await teacherPage.mouse.up()
  await sleep(120)
  const pTopLeft = await panelInfo(teacherPage)
  ok('dragging past the top-left corner keeps the panel on screen', !!pTopLeft && pTopLeft.x >= 7.5 && pTopLeft.y >= 7.5, JSON.stringify(pTopLeft))
  const header3 = await teacherPage.evaluate(() => { const h = document.querySelector('.meeting-panel.hn-float .hn-panel-head'); const r = h.getBoundingClientRect(); return { x: r.left + r.width * 0.5, y: r.top + r.height / 2 } })
  await teacherPage.mouse.move(header3.x, header3.y)
  await teacherPage.mouse.down()
  await teacherPage.mouse.move(4000, 4000, { steps: 4 })
  await teacherPage.mouse.up()
  await sleep(120)
  const pBottomRight = await panelInfo(teacherPage)
  ok('dragging past the bottom-right corner keeps the panel on screen', !!pBottomRight && pBottomRight.right <= pBottomRight.vw - 7.5 && pBottomRight.bottom <= pBottomRight.vh - 7.5, JSON.stringify(pBottomRight))
  await teacherPage.evaluate(() => { const h = document.querySelector('.meeting-panel.hn-float .hn-panel-head'); const r = h.getBoundingClientRect(); h.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true, clientX: r.left + r.width * 0.5, clientY: r.top + r.height / 2 })) })
  await sleep(200)
  const pReset = await panelInfo(teacherPage)
  const storedReset = await teacherPage.evaluate(() => localStorage.getItem('hn-panel-chat'))
  ok('double-clicking the header resets the panel to its docked spot', !!pReset && storedReset === null && Math.abs(pReset.x - 12) <= 3 && Math.abs(pReset.y - 83.2) <= 3, JSON.stringify(pReset))
  const grip = await teacherPage.evaluate(() => { const g = document.querySelector('.meeting-panel.hn-float .hn-resize'); if (!g) return null; const r = g.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, label: g.getAttribute('aria-label') || '' } })
  ok('the panel exposes a corner resize grip', !!grip && grip.label.includes('تغییر اندازه'))
  await teacherPage.mouse.move(grip.x, grip.y)
  await teacherPage.mouse.down()
  await teacherPage.mouse.move(grip.x + 70, grip.y + 50, { steps: 6 })
  await teacherPage.mouse.up()
  await sleep(150)
  const pResized = await panelInfo(teacherPage)
  const storedResize = await teacherPage.evaluate(() => JSON.parse(localStorage.getItem('hn-panel-chat') || 'null'))
  ok('dragging the grip resizes the panel', !!pResized && Math.abs((pResized.w - pReset.w) - 70) <= 6 && Math.abs((pResized.h - pReset.h) - 50) <= 6, `dw=${pResized ? Math.round(pResized.w - pReset.w) : '?'} dh=${pResized ? Math.round(pResized.h - pReset.h) : '?'}`)
  ok('resizing is persisted', !!storedResize && Math.abs(storedResize.w - pResized.w) <= 2 && Math.abs(storedResize.h - pResized.h) <= 2, JSON.stringify(storedResize))
  await teacherPage.focus('.meeting-panel.hn-float .hn-resize')
  await pressKey(teacherPage, 'ArrowRight')
  const pKeyW = await panelInfo(teacherPage)
  await teacherPage.keyboard.down('Shift'); await teacherPage.keyboard.press('ArrowDown'); await teacherPage.keyboard.up('Shift'); await sleep(150)
  const pKeyH = await panelInfo(teacherPage)
  ok('the resize grip works with the keyboard', !!pKeyW && !!pKeyH && Math.abs((pKeyW.w - pResized.w) - 16) <= 1 && Math.abs((pKeyH.h - pKeyW.h) - 48) <= 1, `dw=${pKeyW ? Math.round(pKeyW.w - pResized.w) : '?'} dh=${pKeyH ? Math.round(pKeyH.h - pKeyW.h) : '?'}`)
  await pressKey(teacherPage, 'Escape')
  await waitFor(async () => await teacherPage.evaluate(() => !document.querySelector('.meeting-panel.hn-float')))
  await pressKey(teacherPage, 'KeyC')
  await waitFor(() => teacherPage.evaluate(() => !!document.querySelector('.meeting-panel.hn-float')))
  await sleep(200)
  const pReopen = await panelInfo(teacherPage)
  ok('the panel remembers its place after reopening', !!pReopen && Math.abs(pReopen.w - pKeyH.w) <= 3 && Math.abs(pReopen.h - pKeyH.h) <= 3 && Math.abs(pReopen.x - pKeyH.x) <= 3 && Math.abs(pReopen.y - pKeyH.y) <= 3, JSON.stringify({ open: [Math.round(pReopen?.x || 0), Math.round(pReopen?.y || 0), Math.round(pReopen?.w || 0), Math.round(pReopen?.h || 0)], saved: [Math.round(pKeyH.x), Math.round(pKeyH.y), Math.round(pKeyH.w), Math.round(pKeyH.h)] }))
  await pressKey(teacherPage, 'Escape')
  ok('Escape closes the panel after reopening', await waitFor(async () => await teacherPage.evaluate(() => !document.querySelector('.meeting-panel.hn-float'))))

  // ---------- 7. participant context menu
  await dispatchTileMenu(teacherPage, 'سارا محمدی', 420, 320)
  await waitFor(() => teacherPage.evaluate(() => !!document.querySelector('.hn-menu[role="menu"]')))
  await sleep(150)
  const menu1 = await menuInfo(teacherPage)
  ok('right-clicking a participant tile opens a floating menu at the pointer', !!menu1 && menu1.label === 'گزینه‌های سارا محمدی' && Math.abs(menu1.x - 420) <= 2 && Math.abs(menu1.y - 320) <= 2, JSON.stringify(menu1 && { x: menu1.x, y: menu1.y, label: menu1.label }))
  ok('the host menu offers copy, media block and remove actions', !!menu1 && menu1.items.length === 4 && ['کپی نام', 'مسدود کردن میکروفون', 'مسدود کردن دوربین', 'خارج کردن از جلسه'].every((t, i) => menu1.items[i].text.includes(t)) && menu1.items[3].danger, JSON.stringify(menu1?.items.map(i => i.text)))
  ok('the context menu focuses its first item', !!menu1 && menu1.items[0].focused && menu1.items[0].active)
  await shot(teacherPage, 'm04-tile-context-menu-dark')
  await pressKey(teacherPage, 'ArrowDown')
  const mDown = await menuInfo(teacherPage)
  await pressKey(teacherPage, 'End')
  const mEnd = await menuInfo(teacherPage)
  await pressKey(teacherPage, 'Home')
  const mHome = await menuInfo(teacherPage)
  ok('context menu navigates with ArrowDown, End and Home', mDown?.items[1].active === true && mEnd?.items[3].active === true && mHome?.items[0].active === true, JSON.stringify([mDown?.items.findIndex(i => i.active), mEnd?.items.findIndex(i => i.active), mHome?.items.findIndex(i => i.active)]))
  await pressKey(teacherPage, 'Escape')
  ok('Escape closes the context menu', await waitFor(async () => await teacherPage.evaluate(() => !document.querySelector('.hn-menu'))))
  await dispatchTileMenu(teacherPage, 'سارا محمدی', 1436, 896)
  await waitFor(() => teacherPage.evaluate(() => !!document.querySelector('.hn-menu[role="menu"]')))
  await sleep(150)
  const menuEdge = await menuInfo(teacherPage)
  ok('a menu opened at the screen corner flips inside the viewport', !!menuEdge && menuEdge.right <= menuEdge.vw - 7.5 && menuEdge.bottom <= menuEdge.vh - 7.5 && menuEdge.x >= 8 && menuEdge.y >= 8, JSON.stringify(menuEdge && { x: menuEdge.x, y: menuEdge.y, right: menuEdge.right, bottom: menuEdge.bottom }))
  await pressKey(teacherPage, 'Escape')
  await waitFor(() => teacherPage.evaluate(() => !document.querySelector('.hn-menu')))
  await dispatchTileMenu(teacherPage, 'سارا محمدی', 420, 320)
  await waitFor(() => teacherPage.evaluate(() => !!document.querySelector('.hn-menu[role="menu"]')))
  await sleep(150)
  await pressKey(teacherPage, 'Enter')
  ok('running a menu item closes the menu and reports the action', await waitFor(async () => await teacherPage.evaluate(() => !document.querySelector('.hn-menu') && (document.querySelector('.room-status')?.textContent || '').includes('کپی شد'))))
  await dispatchTileMenu(teacherPage, 'خانم رضایی', 420, 320)
  await sleep(350)
  ok('right-clicking your own tile does not open a menu', await teacherPage.evaluate(() => !document.querySelector('.hn-menu')))
  await dispatchTileMenu(studentPage, 'خانم رضایی', 500, 400)
  await waitFor(() => studentPage.evaluate(() => !!document.querySelector('.hn-menu[role="menu"]')))
  await sleep(150)
  const menuStudent = await menuInfo(studentPage)
  ok('students get a limited context menu without moderation actions', !!menuStudent && menuStudent.items.length === 1 && menuStudent.items[0].text.includes('کپی نام') && !menuStudent.items.some(i => i.danger), JSON.stringify(menuStudent?.items.map(i => i.text)))
  await pressKey(studentPage, 'Escape')
  await waitFor(() => studentPage.evaluate(() => !document.querySelector('.hn-menu')))

  // ---------- 8. chat linkification, unread badge
  await pressKey(studentPage, 'KeyC')
  await waitFor(() => studentPage.evaluate(() => !!document.querySelector('.meeting-panel input')))
  const chatInput = await studentPage.$('.meeting-panel input')
  await chatInput.type('سلام https://example.com/a?b=1 و https://hamneshin.ir/x')
  await studentPage.keyboard.press('Enter')
  await sleep(400)
  const linkCheck = await studentPage.evaluate(() => {
    const bubble = [...document.querySelectorAll('.hn-msg')].find(m => (m.textContent || '').includes('example.com/a?b=1'))
    const a = bubble ? bubble.querySelector('a.hn-link-url') : null
    return a ? { href: a.getAttribute('href'), target: a.getAttribute('target'), rel: a.getAttribute('rel') || '', count: bubble.querySelectorAll('a.hn-link-url').length } : null
  })
  ok('chat linkifies http(s) URLs as safe external links', !!linkCheck && linkCheck.href === 'https://example.com/a?b=1' && linkCheck.target === '_blank' && linkCheck.rel.includes('noopener') && linkCheck.rel.includes('noreferrer') && linkCheck.rel.includes('nofollow') && linkCheck.count === 2, JSON.stringify(linkCheck))
  const badge1 = await waitFor(async () => await teacherPage.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find(b => b.getAttribute('aria-label') === 'گفتگو')
    const badge = btn ? btn.querySelector('.hn-badge') : null
    return !!badge && badge.textContent === '1' && (badge.getAttribute('aria-label') || '').includes('پیام تازه')
  }))
  ok('an unread chat message adds a badge to the dock button', badge1)
  await chatInput.type('کد javascript:alert(1) و https://example.com/dot.')
  await studentPage.keyboard.press('Enter')
  await sleep(500)
  const linkCheck2 = await studentPage.evaluate(() => {
    const bubble = [...document.querySelectorAll('.hn-msg')].find(m => (m.textContent || '').includes('javascript:alert(1)'))
    if (!bubble) return null
    const a = bubble.querySelector('a.hn-link-url')
    return { anchors: bubble.querySelectorAll('a').length, href: a ? a.getAttribute('href') : '', text: bubble.textContent || '' }
  })
  ok('unsafe schemes stay plain text and trailing punctuation stays outside links', !!linkCheck2 && linkCheck2.anchors === 1 && linkCheck2.href === 'https://example.com/dot' && linkCheck2.text.includes('https://example.com/dot.'), JSON.stringify(linkCheck2))
  const badge2 = await waitFor(async () => await teacherPage.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find(b => b.getAttribute('aria-label') === 'گفتگو')
    const badge = btn ? btn.querySelector('.hn-badge') : null
    return !!badge && badge.textContent === '2'
  }))
  ok('the unread badge counts every new message', badge2)
  await shot(teacherPage, 'm05-unread-badge-dark')
  await pressKey(teacherPage, 'KeyC')
  await waitFor(() => teacherPage.evaluate(() => !!document.querySelector('.meeting-panel.hn-float[aria-label="گفتگوی جلسه"]')))
  await sleep(300)
  const teacherChat = await teacherPage.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find(b => b.getAttribute('aria-label') === 'گفتگو')
    return { badge: !!btn?.querySelector('.hn-badge'), links: [...document.querySelectorAll('.meeting-panel a.hn-link-url')].map(a => a.getAttribute('href')) }
  })
  ok('opening the chat clears the unread badge', !teacherChat.badge)
  await pressKey(studentPage, 'Escape')
  await waitFor(async () => await studentPage.evaluate(() => !document.querySelector('.meeting-panel.hn-float')))
  ok('the teacher sees the same linkified messages', teacherChat.links.includes('https://example.com/a?b=1') && teacherChat.links.includes('https://hamneshin.ir/x'), JSON.stringify(teacherChat.links))
  await pressKey(teacherPage, 'Escape')
  await waitFor(() => teacherPage.evaluate(() => !document.querySelector('.meeting-panel.hn-float')))

  // ---------- 9. anchored status popover
  await teacherPage.evaluate(() => document.querySelector('.hn-status button[data-hn="net"]')?.click())
  await waitFor(() => teacherPage.evaluate(() => !!document.querySelector('.hn-status .hn-pop')))
  await sleep(150)
  const pop = await teacherPage.evaluate(() => {
    const btn = document.querySelector('.hn-status button[data-hn="net"]')
    const pop = document.querySelector('.hn-status .hn-pop')
    if (!btn || !pop) return null
    const b = btn.getBoundingClientRect(), p = pop.getBoundingClientRect()
    return { expanded: btn.getAttribute('aria-expanded'), gap: p.top - b.bottom, right: p.right, vw: window.innerWidth, bottom: p.bottom, vh: window.innerHeight, label: pop.getAttribute('aria-label'), title: (pop.querySelector('.hn-pop-title')?.textContent || '') }
  })
  ok('the network status popover hangs directly under its button', !!pop && pop.expanded === 'true' && pop.label === 'وضعیت اتصال شبکه' && pop.gap >= 0 && pop.gap <= 24 && pop.bottom <= pop.vh && pop.right <= pop.vw && pop.title.length > 3, JSON.stringify(pop))
  await shot(teacherPage, 'm06-status-popover-dark')
  await pressKey(teacherPage, 'Escape')
  ok('Escape closes the status popover', await waitFor(async () => await teacherPage.evaluate(() => !document.querySelector('.hn-status .hn-pop'))))

  // ---------- 10. whiteboard shape menu: placement + keyboard
  await pressKey(teacherPage, 'KeyB')
  ok('pressing B opens the whiteboard', await waitFor(async () => await teacherPage.evaluate(() => !!document.querySelector('.wb-canvas'))))
  await sleep(500)
  await teacherPage.evaluate(() => document.querySelector('button[aria-label="شکل‌ها"]')?.click())
  await waitFor(() => teacherPage.evaluate(() => !!document.querySelector('.wb-menu[role="menu"]')))
  await sleep(200)
  const wbMenu = await teacherPage.evaluate(() => {
    const btn = document.querySelector('button[aria-label="شکل‌ها"]')
    const menu = document.querySelector('.wb-menu[role="menu"]')
    if (!btn || !menu) return null
    const b = btn.getBoundingClientRect(), m = menu.getBoundingClientRect()
    return {
      up: menu.classList.contains('is-up'), flip: menu.classList.contains('is-flip'), expanded: btn.getAttribute('aria-expanded'), haspopup: btn.getAttribute('aria-haspopup'),
      mTop: m.top, mBottom: m.bottom, mLeft: m.left, mRight: m.right, vw: window.innerWidth, vh: window.innerHeight, bTop: b.top,
      items: [...menu.querySelectorAll('.wb-menu-item')].length, focused: document.activeElement === menu.querySelector('.wb-menu-item'),
    }
  })
  ok('the whiteboard shape menu opens fully inside the viewport', !!wbMenu && wbMenu.mTop >= 0 && wbMenu.mBottom <= wbMenu.vh && wbMenu.mLeft >= 0 && wbMenu.mRight <= wbMenu.vw && wbMenu.items >= 4 && wbMenu.expanded === 'true' && wbMenu.haspopup === 'menu', JSON.stringify(wbMenu))
  ok('the shape menu flips upward when there is no room below', !!wbMenu && (wbMenu.up ? wbMenu.mBottom <= wbMenu.bTop + 1 : wbMenu.mTop >= wbMenu.bTop), JSON.stringify({ up: wbMenu?.up, mBottom: Math.round(wbMenu?.mBottom || 0), bTop: Math.round(wbMenu?.bTop || 0) }))
  ok('the shape menu focuses its first shape', !!wbMenu?.focused)
  await shot(teacherPage, 'm07-whiteboard-shape-menu-dark')
  await pressKey(teacherPage, 'ArrowDown')
  const wbFocus2 = await teacherPage.evaluate(() => [...document.querySelectorAll('.wb-menu-item')].indexOf(document.activeElement))
  await pressKey(teacherPage, 'End')
  const wbFocusEnd = await teacherPage.evaluate(() => [...document.querySelectorAll('.wb-menu-item')].indexOf(document.activeElement))
  await pressKey(teacherPage, 'Home')
  const wbFocusHome = await teacherPage.evaluate(() => [...document.querySelectorAll('.wb-menu-item')].indexOf(document.activeElement))
  ok('shape menu navigates with arrow keys, Home and End', wbFocus2 === 1 && wbFocusEnd === wbMenu.items - 1 && wbFocusHome === 0, JSON.stringify([wbFocus2, wbFocusEnd, wbFocusHome]))
  await pressKey(teacherPage, 'Escape')
  const wbClosed = await waitFor(async () => await teacherPage.evaluate(() => !document.querySelector('.wb-menu')))
  const wbActive = await teacherPage.evaluate(() => ({ tag: document.activeElement && document.activeElement.tagName, label: document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('aria-label'), cls: document.activeElement && document.activeElement.className, btns: document.querySelectorAll('button[aria-label="شکل‌ها"]').length }))
  const wbBtnFocused = await teacherPage.evaluate(() => document.activeElement === document.querySelector('button[aria-label="شکل‌ها"]'))
  ok('Escape closes the shape menu and returns focus to its button', wbClosed && wbBtnFocused, `closed=${wbClosed} focused=${wbBtnFocused} ${JSON.stringify(wbActive)}`)
  await pressKey(teacherPage, 'KeyB')
  await sleep(300)

  // ---------- 11. phone: the floating panel becomes a sheet
  await studentPage.setViewport({ width: 390, height: 844 })
  await sleep(700)
  await studentPage.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur() })
  await pressKey(studentPage, 'KeyC')
  await waitFor(() => studentPage.evaluate(() => !!document.querySelector('.meeting-panel.hn-float')))
  await sleep(300)
  const sheet = await studentPage.evaluate(() => {
    const el = document.querySelector('.meeting-panel.hn-float')
    if (!el) return null
    const r = el.getBoundingClientRect()
    const grip = el.querySelector('.hn-resize')
    return { x: r.left, right: r.right, y: r.top, bottom: r.bottom, vw: window.innerWidth, vh: window.innerHeight, position: getComputedStyle(el).position, grip: grip ? getComputedStyle(grip).display : 'missing' }
  })
  ok('on phones the room panel becomes a full-width sheet', !!sheet && sheet.position === 'fixed' && Math.abs(sheet.x - 8) <= 2 && Math.abs(sheet.right - (sheet.vw - 8)) <= 2 && sheet.y >= 60 && sheet.bottom <= sheet.vh && sheet.grip === 'none', JSON.stringify(sheet))
  await shot(studentPage, 'm08-phone-chat-sheet')
} catch (error) {
  failures++
  console.log('FAIL uncaught error: ' + (error instanceof Error ? error.message : String(error)))
}

ok('no page errors in any browser session', errors.length === 0, errors.slice(0, 5).join(' | '))
if (failures) console.log('\n' + serverOutput.slice(-1200))
try { await browser.close() } catch { /* already closed */ }
try { server.kill() } catch { /* already gone */ }
console.log(failures ? `\n${failures} UI MENU CHECKS FAILED` : `\nALL UI MENU CHECKS PASSED (screenshots: ${SHOTS})`)
process.exit(failures ? 1 : 0)
