// Run with: node test/ui-e2e.mjs   (needs puppeteer-core in test/node_modules and a local Chrome/Chromium/Edge)
// Real-browser end-to-end check: login + forced password change, class creation with a title, roster admission,
// chat, whiteboard, microphone permission request/approval, admission queue, removal, light theme and a phone viewport.
// Set CHROME_PATH to choose the browser binary, SHOT_DIR to keep screenshots.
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
const dataDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'hamneshin-ui-e2e-'))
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
const teacherPw = pw(), otherPw = pw(), studentPw = pw(), outsiderPw = pw()
const teacher = await api('/api/admin/teachers', { method: 'POST', cookie: admin, body: JSON.stringify({ username: 'ui_teacher', name: 'خانم رضایی', password: teacherPw }) })
const other = await api('/api/admin/teachers', { method: 'POST', cookie: admin, body: JSON.stringify({ username: 'ui_other', name: 'آقای کریمی', password: otherPw }) })
if (teacher.status !== 201 || other.status !== 201) throw new Error('could not create teachers: ' + JSON.stringify([teacher, other]))
await api('/api/admin/students', { method: 'POST', cookie: admin, body: JSON.stringify({ username: 'ui_sara', name: 'سارا محمدی', password: studentPw, teacherIds: [teacher.data.teacher.id] }) })
await api('/api/admin/students', { method: 'POST', cookie: admin, body: JSON.stringify({ username: 'ui_outsider', name: 'علی رضایی', password: outsiderPw, teacherIds: [other.data.teacher.id] }) })

// ---------- browser
const browser = await puppeteer.launch({
  executablePath: chromePath, headless: 'new', protocolTimeout: 60000,
  args: ['--no-sandbox', '--disable-gpu', '--force-device-scale-factor=1', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--lang=fa-IR', '--autoplay-policy=no-user-gesture-required'],
})
const errors = []
const newPage = async ({ width = 1440, height = 900, theme = 'dark', mobile = false, label = 'page' } = {}) => {
  const context = await browser.createBrowserContext()
  const page = await context.newPage()
  await page.setViewport({ width, height, isMobile: mobile, hasTouch: mobile })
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
const buttonState = (page, label) => page.evaluate(needle => {
  const el = [...document.querySelectorAll('button')].find(node => (node.getAttribute('aria-label') || '') === needle)
  return el ? { pressed: el.getAttribute('aria-pressed'), disabled: el.disabled } : null
}, label)

try {
  // ---------- 1. teacher: landing, login, forced password change, panel
  const teacherPage = await newPage({ label: 'teacher' })
  await teacherPage.goto(BASE, { waitUntil: 'networkidle0' })
  await sleep(400)
  await shot(teacherPage, '01-landing-dark')
  ok('landing shows the Persian brand and create form', await hasText(teacherPage, 'هم‌نشین') && await hasText(teacherPage, 'ساخت کلاس'))
  await loginForm(teacherPage, 'ui_teacher', teacherPw)
  ok('login opens the forced password-change dialog', await hasText(teacherPage, 'تغییر گذرواژهٔ اولیه'))
  const teacherNewPw = `Teacher-${crypto.randomBytes(8).toString('hex')}`
  await waitFor(() => teacherPage.evaluate(() => !!document.querySelector('input[autocomplete="new-password"]')))
  await setInput(teacherPage, 'input[autocomplete="new-password"]', teacherNewPw)
  await clickText(teacherPage, 'ذخیرهٔ گذرواژه')
  ok('after changing the password the teacher panel opens', await hasText(teacherPage, 'پنل هم‌نشین') && await hasText(teacherPage, 'خانم رضایی'), '')
  await sleep(500)
  await shot(teacherPage, '02-teacher-panel')
  await clickText(teacherPage, 'دانش‌آموزان')
  ok('panel lists the roster student', await hasText(teacherPage, 'سارا محمدی'))
  await clickText(teacherPage, 'ساخت / ورود به کلاس')
  ok('lobby opens for the teacher', await hasText(teacherPage, 'ساخت کلاس'))
  await sleep(300)
  await setInput(teacherPage, 'input[placeholder="مثلاً نازنین"]', 'خانم رضایی')
  await setInput(teacherPage, 'input[placeholder="مثلاً ریاضی پایهٔ نهم"]', 'ریاضی پایهٔ نهم')
  await clickText(teacherPage, 'ساخت اتاق و ورود')
  ok('teacher enters the room and sees the class title in the header', await waitFor(async () => await hasText(teacherPage, 'ریاضی پایهٔ نهم') && await teacherPage.evaluate(() => !!document.querySelector('.hn-header'))))
  await sleep(700)
  await shot(teacherPage, '03-room-host-dark')
  const roomUrl = teacherPage.url()
  ok('the room URL carries the invite key', /[?&]room=[0-9a-f-]{36}/.test(roomUrl) && /#e2ee=/.test(roomUrl), '')

  // ---------- 2. student: login, forced password change, join through the link
  const studentPage = await newPage({ label: 'student' })
  await studentPage.goto(BASE, { waitUntil: 'networkidle0' })
  await sleep(300)
  await loginForm(studentPage, 'ui_sara', studentPw)
  ok('student login also requires a password change first', await hasText(studentPage, 'تغییر گذرواژهٔ اولیه'))
  await waitFor(() => studentPage.evaluate(() => !!document.querySelector('input[autocomplete="new-password"]')))
  const studentNewPw = `Student-${crypto.randomBytes(8).toString('hex')}`
  await setInput(studentPage, 'input[autocomplete="new-password"]', studentNewPw)
  await clickText(studentPage, 'ذخیرهٔ گذرواژه')
  ok('after choosing a password the student goes straight to the class lobby', await waitFor(async () => await hasText(studentPage, 'ورود به کلاس') && await studentPage.evaluate(() => !!document.querySelector('input[placeholder="لینک دعوت یا شناسه"]'))))
  ok('student lobby is in join mode', await hasText(studentPage, 'ورود به کلاس') && await studentPage.evaluate(() => !!document.querySelector('input[placeholder="لینک دعوت یا شناسه"]')))
  await setInput(studentPage, 'input[placeholder="لینک دعوت یا شناسه"]', roomUrl)
  await clickText(studentPage, 'ادامه')
  ok('a student on the teacher\'s roster enters directly', await waitFor(async () => await studentPage.evaluate(() => document.querySelectorAll('.meet-tile').length >= 2), 10000))
  await sleep(900)
  await shot(studentPage, '04-room-two-participants-dark')

  // ---------- 3. chat bubbles
  await studentPage.evaluate(() => [...document.querySelectorAll('button')].find(b => b.getAttribute('aria-label') === 'گفتگو')?.click())
  await waitFor(() => studentPage.evaluate(() => !!document.querySelector('.meeting-panel textarea, .meeting-panel input')))
  const chatInput = await studentPage.$('.meeting-panel input')
  await chatInput.type('سلام معلم! صدای من خوبه؟')
  await studentPage.keyboard.press('Enter')
  ok('student message is echoed as a bubble', await waitFor(async () => await studentPage.evaluate(() => [...document.querySelectorAll('.hn-msg')].some(m => (m.textContent || '').includes('سلام معلم')))))
  await teacherPage.evaluate(() => [...document.querySelectorAll('button')].find(b => b.getAttribute('aria-label') === 'گفتگو')?.click())
  ok('teacher receives the message in the chat panel', await waitFor(async () => await teacherPage.evaluate(() => [...document.querySelectorAll('.hn-msg')].some(m => (m.textContent || '').includes('سلام معلم')))))
  await sleep(300)
  await shot(teacherPage, '05-chat-panel-dark')

  // ---------- 4. microphone permission request → host approval → student can publish
  const micBefore = await buttonState(studentPage, 'روشن‌کردن میکروفون')
  ok('student microphone starts closed (off state)', micBefore !== null && micBefore.pressed === 'false')
  await studentPage.evaluate(() => [...document.querySelectorAll('button')].find(b => (b.getAttribute('aria-label') || '') === 'روشن‌کردن میکروفون')?.click())
  ok('pressing the closed microphone sends an access request', await hasText(studentPage, 'درخواست برای معلم ارسال شد'))
  await teacherPage.evaluate(() => [...document.querySelectorAll('button')].find(b => b.getAttribute('aria-label') === 'افراد')?.click())
  ok('host sees the access request in the people panel', await waitFor(async () => await hasText(teacherPage, 'درخواست دسترسی') && await hasText(teacherPage, 'می‌خواهد میکروفون را روشن کند')))
  await sleep(300)
  await shot(teacherPage, '06-people-access-request-dark')
  await teacherPage.evaluate(() => [...document.querySelectorAll('.hn-access .hn-queue-btn')].find(b => (b.textContent || '').includes('اجازه'))?.click())
  ok('approving the request tells the student', await hasText(studentPage, 'معلم اجازه داد'))
  await studentPage.evaluate(() => [...document.querySelectorAll('button')].find(b => (b.getAttribute('aria-label') || '') === 'روشن‌کردن میکروفون')?.click())
  ok('student microphone turns on after approval (fake device)', await waitFor(async () => { const state = await buttonState(studentPage, 'خاموش‌کردن میکروفون'); return state !== null && state.pressed === 'true' }, 8000))
  await sleep(500)
  await shot(studentPage, '07-student-mic-on-dark')

  // ---------- 5. host revokes the microphone from the people panel
  await teacherPage.evaluate(() => {
    const row = [...document.querySelectorAll('.meeting-panel li')].find(li => (li.textContent || '').includes('سارا محمدی'))
    const mic = row && [...row.querySelectorAll('button')].find(b => (b.textContent || '').includes('میکروفون'))
    mic?.click()
  })
  ok('host can switch the student microphone off again', await waitFor(async () => await buttonState(studentPage, 'روشن‌کردن میکروفون') !== null, 6000))

  // ---------- 6. whiteboard: open on both sides, draw, page controls
  await teacherPage.evaluate(() => [...document.querySelectorAll('button')].find(b => b.getAttribute('aria-label') === 'تخته سفید')?.click())
  ok('teacher whiteboard opens', await waitFor(() => teacherPage.evaluate(() => !!document.querySelector('.wb-canvas'))))
  await studentPage.evaluate(() => [...document.querySelectorAll('button')].find(b => b.getAttribute('aria-label') === 'تخته سفید')?.click())
  ok('student whiteboard opens too', await waitFor(() => studentPage.evaluate(() => !!document.querySelector('.wb-canvas'))))
  const box = await teacherPage.evaluate(() => { const rect = document.querySelector('.wb-canvas').getBoundingClientRect(); return { x: rect.x, y: rect.y, w: rect.width, h: rect.height } })
  await teacherPage.mouse.move(box.x + box.w * 0.3, box.y + box.h * 0.35)
  await teacherPage.mouse.down()
  for (let i = 1; i <= 12; i++) await teacherPage.mouse.move(box.x + box.w * (0.3 + i * 0.025), box.y + box.h * (0.35 + Math.sin(i / 2) * 0.06))
  await teacherPage.mouse.up()
  await sleep(700)
  await shot(teacherPage, '08-whiteboard-drawn-dark')
  const teacherBoardChanged = await teacherPage.evaluate(() => document.querySelector('.wb-canvas').toDataURL().length)
  ok('drawing changes the board canvas', teacherBoardChanged > 20000)
  await clickText(teacherPage, 'شرکت‌کنندگان')
  await sleep(400)

  // ---------- 7. admission queue: a student from another class waits for approval
  const outsiderPage = await newPage({ label: 'outsider' })
  await outsiderPage.goto(BASE, { waitUntil: 'networkidle0' })
  await sleep(300)
  await loginForm(outsiderPage, 'ui_outsider', outsiderPw)
  await waitFor(() => outsiderPage.evaluate(() => !!document.querySelector('input[autocomplete="new-password"]')))
  await setInput(outsiderPage, 'input[autocomplete="new-password"]', `Outsider-${crypto.randomBytes(8).toString('hex')}`)
  await clickText(outsiderPage, 'ذخیرهٔ گذرواژه')
  await hasText(outsiderPage, 'حضور و غیاب من')
  await clickText(outsiderPage, 'ورود به کلاس')
  await waitFor(() => outsiderPage.evaluate(() => !!document.querySelector('input[placeholder="لینک دعوت یا شناسه"]')))
  await setInput(outsiderPage, 'input[placeholder="لینک دعوت یا شناسه"]', roomUrl)
  await clickText(outsiderPage, 'ادامه')
  ok('a student outside the roster is asked to wait for the host', await hasText(outsiderPage, 'ورود به تأیید نیاز دارد'))
  await clickText(outsiderPage, 'درخواست ورود از میزبان')
  ok('the waiting dialog stays until the host decides', await hasText(outsiderPage, 'در انتظار میزبان…'))
  await sleep(300)
  await shot(outsiderPage, '09-waiting-dialog-dark')
  ok('host gets the admission request in the waiting banner', await waitFor(async () => await teacherPage.evaluate(() => { const banner = document.querySelector('[role="region"][aria-label="درخواست‌های ورود به جلسه"]'); return !!banner && (banner.textContent || '').includes('علی رضایی') })))
  await sleep(300)
  await shot(teacherPage, '10-people-queue-dark')
  await teacherPage.evaluate(() => {
    const banner = document.querySelector('[role="region"][aria-label="درخواست‌های ورود به جلسه"]')
    const approve = banner && [...banner.querySelectorAll('button')].find(b => (b.textContent || '').includes('پذیرفتن'))
    approve?.click()
  })
  ok('the approved outsider enters the room', await waitFor(async () => await outsiderPage.evaluate(() => document.querySelectorAll('.meet-tile').length >= 3), 10000))
  await sleep(600)
  await shot(outsiderPage, '11-room-three-participants-dark')

  // ---------- 8. host removes the outsider → ended overlay
  await teacherPage.evaluate(() => [...document.querySelectorAll('button')].find(b => b.getAttribute('aria-label') === 'افراد')?.click())
  await waitFor(async () => await teacherPage.evaluate(() => [...document.querySelectorAll('.meeting-panel li')].some(li => (li.textContent || '').includes('علی رضایی'))))
  await sleep(300)
  await shot(teacherPage, '11b-people-panel-dark')
  await teacherPage.evaluate(() => {
    const row = [...document.querySelectorAll('.meeting-panel li')].find(li => (li.textContent || '').includes('علی رضایی'))
    row?.querySelector('button[aria-label="حذف عضو"]')?.click()
  })
  ok('removing a member asks for confirmation in an in-app dialog', await waitFor(async () => await teacherPage.evaluate(() => !!document.querySelector('.hn-modal'))))
  await sleep(250)
  await shot(teacherPage, '11c-remove-confirm-dark')
  await teacherPage.evaluate(() => document.querySelector('.hn-modal .hn-modal-btn.is-danger')?.click())
  ok('a removed participant sees the ended-session overlay', await waitFor(async () => await outsiderPage.evaluate(() => !!document.querySelector('.hn-ended')), 8000))
  ok('ended overlay explains why', await hasText(outsiderPage, 'این نشست پایان یافت'))
  await sleep(300)
  await shot(outsiderPage, '12-removed-overlay-dark')

  // ---------- 8b. phone viewport (student still in the room)
  // width/height only: toggling isMobile/hasTouch makes Chrome reload the page
  await studentPage.setViewport({ width: 390, height: 844 })
  await sleep(800)
  await clickText(studentPage, 'شرکت‌کنندگان')
  await waitFor(async () => await studentPage.evaluate(() => document.querySelectorAll('.meet-tile').length >= 2), 5000)
  await sleep(500)
  await shot(studentPage, '16-room-mobile-dark')
  await studentPage.evaluate(() => [...document.querySelectorAll('button')].find(b => b.getAttribute('aria-label') === 'تخته سفید')?.click())
  await sleep(700)
  await shot(studentPage, '17-board-mobile-dark')

  // ---------- 9. light theme screenshots
  const lightPage = await newPage({ theme: 'light', label: 'lightLanding' })
  await lightPage.goto(BASE, { waitUntil: 'networkidle0' })
  await sleep(400)
  await shot(lightPage, '13-landing-light')
  const lightRoom = await newPage({ theme: 'light', label: 'lightStudent' })
  await lightRoom.goto(BASE, { waitUntil: 'networkidle0' })
  await sleep(300)
  await loginForm(lightRoom, 'ui_sara', studentNewPw)
  ok('student can log in again with the chosen password', await waitFor(async () => await hasText(lightRoom, 'پنل دانش‌آموز') && await hasText(lightRoom, 'ورود به کلاس')))
  await clickText(lightRoom, 'ورود به کلاس')
  await waitFor(() => lightRoom.evaluate(() => !!document.querySelector('input[placeholder="لینک دعوت یا شناسه"]')))
  await setInput(lightRoom, 'input[placeholder="لینک دعوت یا شناسه"]', roomUrl)
  await clickText(lightRoom, 'ادامه')
  await waitFor(async () => await lightRoom.evaluate(() => document.querySelectorAll('.meet-tile').length >= 2), 10000)
  await sleep(900)
  await shot(lightRoom, '14-room-light')
  await lightRoom.evaluate(() => [...document.querySelectorAll('button')].find(b => b.getAttribute('aria-label') === 'تخته سفید')?.click())
  await waitFor(() => lightRoom.evaluate(() => !!document.querySelector('.wb-canvas')))
  await sleep(500)
  await shot(lightRoom, '15-board-light')

  ok('no page errors in any browser session', errors.length === 0, errors.slice(0, 4).join(' | '))
} catch (error) {
  failures++
  console.log('FAIL harness:', error.stack || error)
} finally {
  await browser.close().catch(() => {})
  if (server.exitCode === null) await new Promise(resolve => { server.once('exit', resolve); server.kill() })
  fs.rmSync(dataDirectory, { recursive: true, force: true, maxRetries: 10, retryDelay: 150 })
}
if (failures) { console.log(`\n${failures} FAILED\n${serverOutput.slice(-700)}`); process.exit(1) }
console.log(`\nALL UI E2E CHECKS PASSED (screenshots: ${SHOTS})`)
