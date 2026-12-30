// Run with: node test/ui-deep.mjs   (needs puppeteer-core in test/node_modules and a local Chrome/Chromium)
// Deep real-browser checks for the whiteboard (draw, shapes, move, resize, rotate, layers, text, eraser, undo, pan, zoom,
// pages, clear, view-only, export), camera + microphone toggles with fake devices, per-member permission revocation,
// the room-wide "mute all" switches (microphone / camera / screen share / chat / whiteboard) and button spam.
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
const SHOTS = process.env.SHOT_DIR || path.join(os.tmpdir(), 'hamneshin-ui-deep-shots')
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
const waitFor = async (predicate, timeout = 8000) => { const end = Date.now() + timeout; while (Date.now() < end) { try { if (await predicate()) return true } catch { /* retry */ } await sleep(80) } try { return !!(await predicate()) } catch { return false } }
const near = (a, b, tolerance = 0.012) => Math.abs(a - b) <= tolerance

// ---------- server
const probe = net.createServer()
await new Promise((resolve, reject) => probe.once('error', reject).listen(0, '127.0.0.1', resolve))
const port = probe.address().port
await new Promise(resolve => probe.close(resolve))
const BASE = `http://127.0.0.1:${port}`
const dataDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'hamneshin-ui-deep-'))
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

// ---------- accounts: create, then rotate the temporary passwords through the API so the browser logs in directly
const admin = await loginApi('admin', adminPassword)
const pw = () => `Init-${crypto.randomBytes(10).toString('hex')}`
const teacherInit = pw(), studentInit = pw()
const teacherFinal = `Teacher-${crypto.randomBytes(8).toString('hex')}`, studentFinal = `Student-${crypto.randomBytes(8).toString('hex')}`
const teacher = await api('/api/admin/teachers', { method: 'POST', cookie: admin, body: JSON.stringify({ username: 'deep_teacher', name: 'خانم رضایی', password: teacherInit }) })
if (teacher.status !== 201) throw new Error('could not create teacher: ' + JSON.stringify(teacher))
const student = await api('/api/admin/students', { method: 'POST', cookie: admin, body: JSON.stringify({ username: 'deep_student', name: 'سارا محمدی', password: studentInit, teacherIds: [teacher.data.teacher.id] }) })
if (student.status !== 201) throw new Error('could not create student: ' + JSON.stringify(student))
const teacherCookie = await loginApi('deep_teacher', teacherInit)
const teacherChanged = await api('/api/auth/password', { method: 'POST', cookie: teacherCookie, body: JSON.stringify({ password: teacherFinal }) })
if (teacherChanged.status !== 200) throw new Error('teacher password change failed: ' + JSON.stringify(teacherChanged))
const studentCookie = await loginApi('deep_student', studentInit)
const studentChanged = await api('/api/auth/password', { method: 'POST', cookie: studentCookie, body: JSON.stringify({ password: studentFinal }) })
if (studentChanged.status !== 200) throw new Error('student password change failed: ' + JSON.stringify(studentChanged))

// ---------- browser
const browser = await puppeteer.launch({
  executablePath: chromePath, headless: 'new', protocolTimeout: 60000,
  args: ['--no-sandbox', '--disable-gpu', '--force-device-scale-factor=1', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--lang=fa-IR', '--autoplay-policy=no-user-gesture-required'],
})
const errors = []
const newPage = async ({ width = 1440, height = 900, label = 'page' } = {}) => {
  const context = await browser.createBrowserContext()
  const page = await context.newPage()
  await page.setViewport({ width, height })
  await page.evaluateOnNewDocument(() => {
    try { localStorage.setItem('meet-theme-v2', 'dark') } catch { /* first load */ }
    window.__wsLog = []
    window.__pcs = []
    const NativePC = window.RTCPeerConnection
    window.RTCPeerConnection = function (...args) { const pc = new NativePC(...args); window.__pcs.push(pc); return pc }
    window.RTCPeerConnection.prototype = NativePC.prototype
    window.__pcInfo = () => (window.__pcs || []).map(pc => ({ ice: pc.iceConnectionState, conn: pc.connectionState, sig: pc.signalingState, rx: pc.getReceivers().map(r => r.track ? r.track.kind + ':' + r.track.readyState : 'none'), tx: pc.getSenders().map(s => s.track ? s.track.kind + ':' + s.track.readyState : 'none') }))
    const send = WebSocket.prototype.send
    WebSocket.prototype.send = function (data) { try { window.__wsLog.push('OUT ' + String(data).slice(0, 160)) } catch { /* ignore */ } return send.call(this, data) }
    const desc = Object.getOwnPropertyDescriptor(WebSocket.prototype, 'onmessage')
    if (desc && desc.set) Object.defineProperty(WebSocket.prototype, 'onmessage', { configurable: true, get: desc.get, set(fn) { desc.set.call(this, typeof fn === 'function' ? function (event) { try { window.__wsLog.push('IN  ' + String(event.data).slice(0, 160)) } catch { /* ignore */ } return fn.call(this, event) } : fn) } })
  })
  page.on('dialog', dialog => { dialog.accept().catch(() => {}) })
  page.on('pageerror', error => errors.push(`${label} pageerror: ${error.message}`))
  page.on('console', message => { if (message.type() === 'error') errors.push(`${label} console: ${message.text()}`) })
  page.on('response', response => { if (response.status() >= 400) errors.push(`${label} http ${response.status()} ${response.url()}`) })
  const frames = []
  page.__frames = frames
  page.on('websocket', ws => {
    ws.on('framesent', event => frames.push('OUT ' + String(event.payload).slice(0, 240)))
    ws.on('framereceived', event => frames.push('IN  ' + String(event.payload).slice(0, 240)))
  })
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
const clickLabel = (page, label) => page.evaluate((needle) => {
  const el = [...document.querySelectorAll('button')].find(node => (node.getAttribute('aria-label') || '') === needle)
  if (!el) return false
  el.click()
  return true
}, label)
const clickLabelPrefix = (page, prefix) => page.evaluate((needle) => {
  const el = [...document.querySelectorAll('button')].find(node => (node.getAttribute('aria-label') || '').startsWith(needle))
  if (!el) return false
  el.click()
  return true
}, prefix)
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
const setTextarea = async (page, selector, value) => page.evaluate((sel, v) => {
  const el = document.querySelector(sel)
  if (!el) return false
  const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set
  setter.call(el, v)
  el.dispatchEvent(new Event('input', { bubbles: true }))
  return true
}, selector, value)
const loginForm = async (page, username, password) => {
  await clickText(page, 'ورود کاربران')
  await waitFor(() => page.evaluate(() => !!document.querySelector('input[autocomplete="username"]')))
  await setInput(page, 'input[autocomplete="username"]', username)
  await setInput(page, 'input[autocomplete="current-password"]', password)
  await page.evaluate(() => document.querySelector('form button[type="submit"]')?.click())
}
const buttonState = (page, label) => page.evaluate(needle => {
  const el = [...document.querySelectorAll('button')].find(node => (node.getAttribute('aria-label') || '') === needle)
  return el ? { pressed: el.getAttribute('aria-pressed'), disabled: el.disabled, title: el.title } : null
}, label)
const ensurePanel = async (page, buttonLabel, markerText) => {
  const isOpen = await page.evaluate((needle) => { const panel = document.querySelector('.meeting-panel'); return !!panel && (panel.textContent || '').includes(needle) }, markerText)
  if (isOpen) return true
  await clickLabel(page, buttonLabel)
  return waitFor(() => page.evaluate((needle) => { const panel = document.querySelector('.meeting-panel'); return !!panel && (panel.textContent || '').includes(needle) }, markerText), 5000)
}
const videoCount = page => page.evaluate(() => {
  const videos = [...document.querySelectorAll('.meet-tile video')]
  return { total: videos.length, playing: videos.filter(v => v.readyState >= 2 && v.videoWidth > 0).length }
})

// ---------- whiteboard helpers
const wb = page => page.evaluate(() => {
  const canvas = document.querySelector('.wb-canvas')
  if (!canvas) return null
  const rect = canvas.getBoundingClientRect(), st = window.__wbState || {}
  return {
    view: window.__wbView, rect: { left: rect.left, top: rect.top, width: rect.width, height: rect.height },
    tool: st.tool, selId: st.selId, page: st.page, active: st.active,
    strokes: (st.strokes || []).map(s => ({ id: s.id, shape: s.shape, pts: s.pts, rotation: s.rotation, ownerId: s.ownerId, c: s.c, w: s.w, text: s.text, fs: s.fs })),
  }
})
const toClient = (state, x, y) => ({ x: state.rect.left + state.view.ox + x * state.view.stageW, y: state.rect.top + state.view.oy + y * state.view.stageH })
const drag = async (page, from, to, { steps = 10, hold = 0 } = {}) => {
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(to.x, to.y, { steps })
  if (hold) await sleep(hold)
  await page.mouse.up()
  await sleep(140)
}
const pickShape = async (page, name) => {
  await page.evaluate(() => document.querySelector('button[aria-label="شکل‌ها"]')?.click())
  await waitFor(() => page.evaluate(() => !!document.querySelector('.wb-menu-item')))
  await page.evaluate((needle) => { [...document.querySelectorAll('.wb-menu-item')].find(b => (b.textContent || '').includes(needle))?.click() }, name)
  await sleep(120)
}
const drawShape = async (page, name, from, to) => {
  await pickShape(page, name)
  let state = await wb(page)
  await drag(page, toClient(state, from[0], from[1]), toClient(state, to[0], to[1]), { steps: 12 })
  await sleep(180)
  return wb(page)
}

try {
  // ---------- 1. teacher creates the class, student joins through the invite link
  const teacherPage = await newPage({ label: 'teacher' })
  await teacherPage.goto(BASE, { waitUntil: 'networkidle0' })
  await loginForm(teacherPage, 'deep_teacher', teacherFinal)
  ok('teacher logs in straight to the panel', await hasText(teacherPage, 'پنل هم‌نشین') && await hasText(teacherPage, 'خانم رضایی'))
  await clickText(teacherPage, 'ساخت / ورود به کلاس')
  ok('teacher lobby opens', await hasText(teacherPage, 'ساخت کلاس'))
  await setInput(teacherPage, 'input[placeholder="مثلاً نازنین"]', 'خانم رضایی')
  await setInput(teacherPage, 'input[placeholder="مثلاً ریاضی پایهٔ نهم"]', 'کلاس آزمایشی')
  await clickText(teacherPage, 'ساخت اتاق و ورود')
  ok('teacher enters the room', await waitFor(async () => await teacherPage.evaluate(() => !!document.querySelector('.hn-header'))))
  const roomUrl = teacherPage.url()

  const studentPage = await newPage({ label: 'student' })
  await studentPage.goto(BASE, { waitUntil: 'networkidle0' })
  await loginForm(studentPage, 'deep_student', studentFinal)
  ok('student logs in to the panel', await hasText(studentPage, 'پنل دانش‌آموز'))
  await clickText(studentPage, 'ورود به کلاس')
  await waitFor(() => studentPage.evaluate(() => !!document.querySelector('input[placeholder="لینک دعوت یا شناسه"]')))
  await setInput(studentPage, 'input[placeholder="لینک دعوت یا شناسه"]', roomUrl)
  await clickText(studentPage, 'ادامه')
  ok('student enters the room', await waitFor(async () => await studentPage.evaluate(() => document.querySelectorAll('.meet-tile').length >= 2), 10000))

  // ---------- 2. whiteboard: freehand draw, undo, sync
  await clickLabel(teacherPage, 'تخته سفید')
  ok('teacher opens the whiteboard', await waitFor(() => teacherPage.evaluate(() => !!document.querySelector('.wb-canvas'))))
  await clickLabel(studentPage, 'تخته سفید')
  ok('student opens the whiteboard too', await waitFor(() => studentPage.evaluate(() => !!document.querySelector('.wb-canvas'))))
  await sleep(400)
  ok('undo and redo start disabled on an empty page', (await buttonState(teacherPage, 'برگرداندن (Ctrl+Z)'))?.disabled === true && (await buttonState(teacherPage, 'ازنو (Ctrl+Shift+Z)'))?.disabled === true)

  let host = await wb(teacherPage)
  await drag(teacherPage, toClient(host, 0.22, 0.3), toClient(host, 0.42, 0.42), { steps: 14 })
  host = await wb(teacherPage)
  ok('freehand pen draws a stroke', host.strokes.length === 1 && !host.strokes[0].shape && host.strokes[0].pts.length >= 3)
  ok('the student receives the freehand stroke', await waitFor(async () => { const s = await wb(studentPage); return s && s.strokes.length === 1 && s.strokes[0].pts.length >= 3 }))
  const firstStrokeId = host.strokes[0].id
  await clickLabelPrefix(teacherPage, 'برگرداندن')
  await sleep(300)
  host = await wb(teacherPage)
  ok('undo removes the latest own stroke', host.strokes.length === 0)
  ok('undo is synced to the student', await waitFor(async () => { const s = await wb(studentPage); return s && s.strokes.length === 0 }))

  // ---------- 3. shape creation
  host = await drawShape(teacherPage, 'مستطیل', [0.3, 0.3], [0.5, 0.5])
  const rect1 = host.strokes.find(s => s.shape === 'rectangle')
  ok('dragging with the rectangle tool creates a rectangle', !!rect1 && near(rect1.pts[0][0], 0.3) && near(rect1.pts[0][1], 0.3) && near(rect1.pts[1][0], 0.5) && near(rect1.pts[1][1], 0.5), JSON.stringify(rect1?.pts))
  ok('a new shape is selected and the tool switches to select', host.tool === 'select' && host.selId === rect1.id)
  ok('the student receives the rectangle', await waitFor(async () => { const s = await wb(studentPage); return s && s.strokes.some(x => x.shape === 'rectangle' && x.id === rect1.id) }))
  await shot(teacherPage, 'd01-rectangle-selected')

  // ---------- 4. moving a shape with the select tool
  await drag(teacherPage, toClient(host, 0.4, 0.4), toClient(host, 0.6, 0.45), { steps: 12 })
  host = await wb(teacherPage)
  let moved = host.strokes.find(s => s.id === rect1.id)
  ok('dragging a shape moves it by the pointer delta', near(moved.pts[0][0], 0.5) && near(moved.pts[0][1], 0.35) && near(moved.pts[1][0], 0.7) && near(moved.pts[1][1], 0.55), JSON.stringify(moved.pts))
  ok('the move is synced to the student', await waitFor(async () => { const s = await wb(studentPage); const r = s && s.strokes.find(x => x.id === rect1.id); return r && near(r.pts[0][0], 0.5) && near(r.pts[0][1], 0.35) }))
  await shot(teacherPage, 'd02-rectangle-moved')
  await clickLabelPrefix(teacherPage, 'برگرداندن')
  await sleep(350)
  host = await wb(teacherPage)
  let undone = host.strokes.find(s => s.id === rect1.id)
  ok('undo reverts a move instead of deleting the shape', !!undone && near(undone.pts[0][0], 0.3) && near(undone.pts[0][1], 0.3) && near(undone.pts[1][0], 0.5) && near(undone.pts[1][1], 0.5), JSON.stringify(undone?.pts))
  ok('the undone move is synced to the student', await waitFor(async () => { const s = await wb(studentPage); const r = s && s.strokes.find(x => x.id === rect1.id); return r && near(r.pts[0][0], 0.3) && near(r.pts[0][1], 0.3) }))
  await clickLabelPrefix(teacherPage, 'ازنو')
  await sleep(350)
  host = await wb(teacherPage)
  moved = host.strokes.find(s => s.id === rect1.id)
  ok('redo re-applies the move', !!moved && near(moved.pts[0][0], 0.5) && near(moved.pts[0][1], 0.35), JSON.stringify(moved?.pts))

  // ---------- 5. resizing through the south-east handle
  let se = toClient(host, moved.pts[1][0], moved.pts[1][1]); se.x += 4; se.y += 4
  await drag(teacherPage, se, { x: se.x + 60, y: se.y + 45 }, { steps: 10 })
  host = await wb(teacherPage)
  moved = host.strokes.find(s => s.id === rect1.id)
  const expectW = 0.2 + 60 / host.view.stageW, expectH = 0.2 + 45 / host.view.stageH
  ok('dragging the corner handle resizes the shape', near(moved.pts[1][0] - moved.pts[0][0], expectW, 0.02) && near(moved.pts[1][1] - moved.pts[0][1], expectH, 0.02), JSON.stringify(moved.pts))
  ok('the opposite corner stays fixed while resizing', near(moved.pts[0][0], 0.5) && near(moved.pts[0][1], 0.35))

  // ---------- 6. rotating with the rotate handle, then moving the rotated shape
  const cx = (moved.pts[0][0] + moved.pts[1][0]) / 2, cy = (moved.pts[0][1] + moved.pts[1][1]) / 2
  const topY = moved.pts[0][1] * host.view.stageH - 32
  const rotHandle = { x: host.rect.left + host.view.ox + cx * host.view.stageW, y: host.rect.top + host.view.oy + topY }
  const rotTarget = toClient(host, cx, cy); rotTarget.x += 120
  await drag(teacherPage, rotHandle, rotTarget, { steps: 12 })
  host = await wb(teacherPage)
  moved = host.strokes.find(s => s.id === rect1.id)
  ok('dragging the rotate handle rotates the shape to about 90 degrees', Math.abs(moved.rotation) > 45 && Math.abs(moved.rotation - 90) <= 15, `rotation=${moved.rotation}`)
  await shot(teacherPage, 'd03-rectangle-rotated')
  const beforeMove = moved.pts.map(p => [...p])
  const centerAfterRot = toClient(host, cx, cy)
  await drag(teacherPage, centerAfterRot, { x: centerAfterRot.x - 40, y: centerAfterRot.y + 30 }, { steps: 10 })
  host = await wb(teacherPage)
  moved = host.strokes.find(s => s.id === rect1.id)
  ok('a rotated shape can still be dragged', near(moved.pts[0][0], beforeMove[0][0] - 40 / host.view.stageW, 0.02) && near(moved.pts[0][1], beforeMove[0][1] + 30 / host.view.stageH, 0.02), JSON.stringify(moved.pts))
  ok('the rotation survives the move', Math.abs(moved.rotation - 90) <= 15)
  ok('the rotated move is synced to the student', await waitFor(async () => { const s = await wb(studentPage); const r = s && s.strokes.find(x => x.id === rect1.id); return r && near(r.pts[0][0], moved.pts[0][0], 0.02) && near(r.rotation, moved.rotation, 1) }))

  // ---------- 7. second shape + layer order
  host = await wb(teacherPage)
  host = await drawShape(teacherPage, 'بیضی / دایره', [0.1, 0.6], [0.25, 0.75])
  const ellipse = host.strokes.find(s => s.shape === 'ellipse')
  ok('a second shape (ellipse) can be created', !!ellipse && host.strokes.filter(s => s.shape).length === 2)
  const shapeOrderBefore = host.strokes.filter(s => s.shape).map(s => s.id)
  await clickLabel(teacherPage, 'بردن به زیر')
  await sleep(350)
  host = await wb(teacherPage)
  const shapeOrderAfter = host.strokes.filter(s => s.shape).map(s => s.id)
  ok('layer-down moves the selected shape under the other one', shapeOrderAfter[0] === ellipse.id && shapeOrderBefore[0] === ellipse.id === false, JSON.stringify({ before: shapeOrderBefore, after: shapeOrderAfter }))
  ok('layer order is synced to the student', await waitFor(async () => { const s = await wb(studentPage); return s && s.strokes.filter(x => x.shape)[0]?.id === ellipse.id }))

  // ---------- 8. text object: create, edit, resize
  await clickLabelPrefix(teacherPage, 'نوشتن متن')
  host = await wb(teacherPage)
  const textPoint = toClient(host, 0.08, 0.12)
  await teacherPage.mouse.click(textPoint.x, textPoint.y)
  ok('the text tool opens the in-place editor', await waitFor(() => teacherPage.evaluate(() => !!document.querySelector('.wb-editor'))))
  await setTextarea(teacherPage, '.wb-editor', 'سلام')
  await sleep(80)
  await teacherPage.keyboard.press('Enter')
  await sleep(400)
  host = await wb(teacherPage)
  const text1 = host.strokes.find(s => s.shape === 'text')
  ok('committing the editor creates a text object', !!text1 && text1.text === 'سلام' && host.tool === 'select' && host.selId === text1.id)
  ok('the student receives the text object', await waitFor(async () => { const s = await wb(studentPage); return s && s.strokes.some(x => x.shape === 'text' && x.text === 'سلام') }))
  await shot(teacherPage, 'd04-text-created')
  // double click to edit the text
  const textCenter = toClient(host, (text1.pts[0][0] + text1.pts[1][0]) / 2, (text1.pts[0][1] + text1.pts[1][1]) / 2)
  await teacherPage.mouse.click(textCenter.x, textCenter.y, { clickCount: 2, delay: 40 })
  ok('double-clicking a text object reopens it for editing', await waitFor(() => teacherPage.evaluate(() => { const el = document.querySelector('.wb-editor'); return !!el && el.value === 'سلام' }), 4000))
  await setTextarea(teacherPage, '.wb-editor', 'سلام دنیا')
  await sleep(80)
  await teacherPage.keyboard.press('Enter')
  await sleep(400)
  host = await wb(teacherPage)
  ok('editing a text object updates it instead of duplicating it', host.strokes.filter(s => s.shape === 'text').length === 1 && host.strokes.find(s => s.shape === 'text').text === 'سلام دنیا')
  // resize the text with its south-east handle
  let textNow = host.strokes.find(s => s.shape === 'text')
  const textSe = toClient(host, textNow.pts[1][0], textNow.pts[1][1]); textSe.x += 4; textSe.y += 4
  await drag(teacherPage, textSe, { x: textSe.x + 50, y: textSe.y + 30 }, { steps: 8 })
  host = await wb(teacherPage)
  const textResized = host.strokes.find(s => s.shape === 'text')
  ok('dragging a corner handle scales the text font size', (textResized.fs || 0) > (textNow.fs || 0) * 1.05, `${textNow.fs} -> ${textResized.fs}`)

  // ---------- 9. eraser deletes shapes, delete key removes the selected one
  await pickShape(teacherPage, 'مستطیل')
  host = await wb(teacherPage)
  await drag(teacherPage, toClient(host, 0.04, 0.8), toClient(host, 0.2, 0.92), { steps: 10 })
  await sleep(200)
  host = await wb(teacherPage)
  const eraserTarget = host.strokes.find(s => s.shape === 'rectangle' && s.id !== rect1.id)
  ok('a fresh rectangle is created for the eraser check', !!eraserTarget)
  await clickLabelPrefix(teacherPage, 'پاک‌کن')
  host = await wb(teacherPage)
  const edgeFrom = toClient(host, eraserTarget.pts[0][0], eraserTarget.pts[0][1])
  const edgeTo = toClient(host, eraserTarget.pts[1][0], eraserTarget.pts[0][1])
  await drag(teacherPage, edgeFrom, edgeTo, { steps: 16 })
  await sleep(350)
  host = await wb(teacherPage)
  ok('scribbling the eraser over a shape outline deletes that shape', !host.strokes.some(s => s.id === eraserTarget.id))
  ok('the eraser deletion is synced to the student', await waitFor(async () => { const s = await wb(studentPage); return s && !s.strokes.some(x => x.id === eraserTarget.id) }))
  await clickLabelPrefix(teacherPage, 'برگرداندن')
  await sleep(450)
  host = await wb(teacherPage)
  ok('undo brings back a shape deleted by the eraser', host.strokes.some(s => s.id === eraserTarget.id && s.shape === 'rectangle'))
  ok('undo of the eraser also removes the erase stroke', !host.strokes.some(s => s.c === 'erase'))
  ok('the restored shape reaches the student', await waitFor(async () => { const s = await wb(studentPage); return s && s.strokes.some(x => x.id === eraserTarget.id) }))
  await clickLabelPrefix(teacherPage, 'ازنو')
  await sleep(450)
  host = await wb(teacherPage)
  ok('redo deletes the shape again', !host.strokes.some(s => s.id === eraserTarget.id))
  await clickLabelPrefix(teacherPage, 'انتخاب و ویرایش')
  host = await wb(teacherPage)
  const ellipseCenter = toClient(host, (ellipse.pts[0][0] + ellipse.pts[1][0]) / 2, (ellipse.pts[0][1] + ellipse.pts[1][1]) / 2)
  await teacherPage.mouse.click(ellipseCenter.x, ellipseCenter.y)
  await sleep(150)
  await teacherPage.keyboard.press('Delete')
  await sleep(350)
  host = await wb(teacherPage)
  ok('pressing Delete removes the selected shape', !host.strokes.some(s => s.id === ellipse.id))
  await clickLabelPrefix(teacherPage, 'برگرداندن')
  await sleep(450)
  host = await wb(teacherPage)
  ok('undo restores a shape removed with Delete', host.strokes.some(s => s.id === ellipse.id && s.shape === 'ellipse'))
  await clickLabelPrefix(teacherPage, 'ازنو')
  await sleep(450)
  host = await wb(teacherPage)
  ok('redo removes it again', !host.strokes.some(s => s.id === ellipse.id))

  // ---------- 10. panning the board, zooming and resetting the view
  const viewBefore = (await wb(teacherPage)).view
  await clickLabel(teacherPage, 'جابه‌جایی تخته (کشیدن)')
  host = await wb(teacherPage)
  const panFrom = toClient(host, 0.5, 0.5)
  await drag(teacherPage, panFrom, { x: panFrom.x - 110, y: panFrom.y - 70 }, { steps: 10 })
  host = await wb(teacherPage)
  ok('the pan tool moves the board by the drag delta', Math.abs((host.view.ox - viewBefore.ox) + 110) <= 2 && Math.abs((host.view.oy - viewBefore.oy) + 70) <= 2, JSON.stringify({ dx: host.view.ox - viewBefore.ox, dy: host.view.oy - viewBefore.oy }))
  await shot(teacherPage, 'd05-board-panned')
  await clickLabel(teacherPage, 'بزرگ‌نمایی')
  await sleep(200)
  host = await wb(teacherPage)
  ok('zoom-in raises the zoom level', host.view.zoom > 1.1, `zoom=${host.view.zoom}`)
  await teacherPage.evaluate(() => document.querySelector('.wb-zoom')?.click())
  await sleep(250)
  host = await wb(teacherPage)
  ok('the zoom badge resets zoom and pan to the centred 100% view', host.view.zoom === 1 && Math.abs(host.view.ox - (host.rect.width - host.view.stageW) / 2) <= 2)

  // ---------- 11. pages: add, draw on page 2, switch, per-page contents
  await clickLabel(teacherPage, 'افزودن صفحهٔ جدید')
  ok('adding a page switches everybody to the empty page 2', await waitFor(async () => { const h = await wb(teacherPage), s = await wb(studentPage); return h && s && h.page === 1 && s.page === 1 && h.strokes.length === 0 && s.strokes.length === 0 }))
  host = await drawShape(teacherPage, 'مثلث', [0.3, 0.3], [0.5, 0.5])
  const page2Shape = host.strokes[0]
  ok('the new page holds its own shape', host.page === 1 && host.strokes.length === 1 && page2Shape?.shape === 'triangle')
  await clickLabel(teacherPage, 'صفحهٔ قبلی')
  await sleep(350)
  host = await wb(teacherPage)
  const page1Ids = host.strokes.map(s => s.id)
  ok('going back to page 1 shows the page-1 objects', host.page === 0 && page1Ids.includes(rect1.id) && !page1Ids.includes(page2Shape.id), JSON.stringify({ page: host.page, count: page1Ids.length, hasRect1: page1Ids.includes(rect1.id), hasPage2: page1Ids.includes(page2Shape.id) }))
  ok('the student follows the page change', await waitFor(async () => { const s = await wb(studentPage); return s && s.page === 0 && s.strokes.some(x => x.id === rect1.id) }))
  await clickLabel(teacherPage, 'صفحهٔ بعدی')
  await sleep(350)
  host = await wb(teacherPage)
  ok('the next page shows only its own shape', host.page === 1 && host.strokes.length === 1 && host.strokes[0].id === page2Shape.id)

  // ---------- 12. clearing a page asks in an in-app dialog and clears only that page
  await clickText(teacherPage, 'پاک‌کردن صفحه')
  ok('clearing the page opens the in-app confirmation', await waitFor(() => teacherPage.evaluate(() => !!document.querySelector('.hn-modal'))))
  await sleep(150)
  await teacherPage.evaluate(() => document.querySelector('.hn-modal .hn-modal-btn.is-danger')?.click())
  await sleep(400)
  host = await wb(teacherPage)
  ok('confirming clears the current page', host.strokes.length === 0)
  ok('the cleared page is empty on the student side too', await waitFor(async () => { const s = await wb(studentPage); return s && s.strokes.length === 0 }))
  await clickLabelPrefix(teacherPage, 'برگرداندن')
  await sleep(600)
  host = await wb(teacherPage)
  ok('undo restores the objects of a cleared page', host.page === 1 && host.strokes.some(s => s.id === page2Shape.id && s.shape === 'triangle'))
  ok('the restored page reaches the student', await waitFor(async () => { const s = await wb(studentPage); return s && s.strokes.some(x => x.id === page2Shape.id) }, 6000))
  await clickLabelPrefix(teacherPage, 'ازنو')
  await sleep(450)
  host = await wb(teacherPage)
  ok('redo clears the page again', host.strokes.length === 0)
  await clickLabel(teacherPage, 'صفحهٔ قبلی')
  await sleep(350)
  host = await wb(teacherPage)
  ok('clearing page 2 left page 1 untouched', host.page === 0 && host.strokes.some(s => s.id === rect1.id))

  // ---------- 13. whiteboard gate: members are view-only, the host keeps writing
  await clickLabel(teacherPage, 'تنظیمات میزبان')
  await waitFor(() => teacherPage.evaluate(() => !!document.querySelector('.meeting-panel [role="switch"]')))
  await teacherPage.evaluate(() => { const sw = [...document.querySelectorAll('.meeting-panel [role="switch"]')].find(b => (b.textContent || '').includes('نوشتن اعضا روی تخته')); sw?.click() })
  ok('the student sees the view-only badge when the host closes the board', await waitFor(() => studentPage.evaluate(() => !!document.querySelector('.wb-badge')), 5000))
  ok('the student loses the drawing tools while the board is view-only', await studentPage.evaluate(() => !document.querySelector('button[aria-label^="قلم"]') && !document.querySelector('button[aria-label^="شکل‌ها"]')))
  const studentBefore = await wb(studentPage)
  await drag(studentPage, toClient(studentBefore, 0.2, 0.2), toClient(studentBefore, 0.4, 0.35), { steps: 8 })
  await sleep(250)
  const studentAfter = await wb(studentPage)
  ok('dragging on a view-only board creates nothing for the student', studentAfter.strokes.length === studentBefore.strokes.length)
  await clickLabelPrefix(teacherPage, 'قلم')
  host = await wb(teacherPage)
  await drag(teacherPage, toClient(host, 0.15, 0.5), toClient(host, 0.35, 0.6), { steps: 10 })
  await sleep(250)
  host = await wb(teacherPage)
  ok('the host can still draw while members are view-only', host.strokes.some(s => !s.shape && s.ownerId === host.strokes.at(-1).ownerId) && host.strokes.length === studentBefore.strokes.length + 1)
  await teacherPage.evaluate(() => { const sw = [...document.querySelectorAll('.meeting-panel [role="switch"]')].find(b => (b.textContent || '').includes('نوشتن اعضا روی تخته')); sw?.click() })
  ok('reopening the board removes the view-only badge for the student', await waitFor(() => studentPage.evaluate(() => !document.querySelector('.wb-badge')), 5000))
  ok('the student gets the drawing tools back', await waitFor(() => studentPage.evaluate(() => !!document.querySelector('button[aria-label^="قلم"]')), 4000))
  await clickLabelPrefix(studentPage, 'قلم')
  const sBoard = await wb(studentPage)
  await drag(studentPage, toClient(sBoard, 0.6, 0.2), toClient(sBoard, 0.8, 0.3), { steps: 10 })
  ok('the student can draw on the board again after it reopens', await waitFor(async () => { const s = await wb(studentPage), h = await wb(teacherPage); return s && h && s.strokes.length === h.strokes.length && s.strokes.length >= 2 }))
  await teacherPage.evaluate(() => document.querySelector('.meeting-panel button[aria-label="بستن پنل"]')?.click())

  // ---------- 14. export PNG (no error banner)
  await clickLabelPrefix(teacherPage, 'ذخیرهٔ این صفحه')
  await sleep(700)
  ok('exporting the page as PNG reports no error', await teacherPage.evaluate(() => !document.querySelector('.wb-error')))

  // ---------- 15. back to the participant view
  await clickLabel(teacherPage, 'تخته سفید')
  await clickLabel(studentPage, 'تخته سفید')
  await waitFor(async () => await teacherPage.evaluate(() => document.querySelectorAll('.meet-tile').length >= 2) && await studentPage.evaluate(() => document.querySelectorAll('.meet-tile').length >= 2))
  await sleep(300)

  // ---------- 16. microphone request → approval → host revokes → request again
  ok('the student microphone starts closed', (await buttonState(studentPage, 'روشن‌کردن میکروفون'))?.pressed === 'false')
  await clickLabel(studentPage, 'روشن‌کردن میکروفون')
  ok('a blocked microphone asks the teacher for permission', await hasText(studentPage, 'درخواست برای معلم ارسال شد'))
  await clickLabel(teacherPage, 'افراد')
  ok('the teacher sees the microphone request in the people panel', await waitFor(async () => await hasText(teacherPage, 'می‌خواهد میکروفون را روشن کند')))
  await teacherPage.evaluate(() => [...document.querySelectorAll('.hn-access .hn-queue-btn')].find(b => (b.textContent || '').includes('اجازه'))?.click())
  ok('the approval reaches the student', await hasText(studentPage, 'معلم اجازه داد'))
  await clickLabel(studentPage, 'روشن‌کردن میکروفون')
  ok('the student microphone turns on after approval', await waitFor(async () => (await buttonState(studentPage, 'خاموش‌کردن میکروفون'))?.pressed === 'true', 8000))
  ok('the host panel marks the student microphone as allowed (exception)', await waitFor(async () => await teacherPage.evaluate(() => { const row = [...document.querySelectorAll('.meeting-panel ul.space-y-2 > li')].find(li => (li.textContent || '').includes('سارا محمدی')); const b = row && [...row.querySelectorAll('button')].find(x => (x.textContent || '').includes('میکروفون')); return !!b && (b.textContent || '').includes('مجاز') })))
  const audioOk = await waitFor(async () => await teacherPage.evaluate(() => [...document.querySelectorAll('.hn-audio-sink audio')].some(a => a.srcObject && a.srcObject.getAudioTracks().some(t => t.readyState === 'live'))), 6000)
  ok('the host hears the student through the audio sink even with the camera off', audioOk, audioOk ? '' : 'host ' + JSON.stringify(await teacherPage.evaluate(() => window.__pcInfo())) + ' student ' + JSON.stringify(await studentPage.evaluate(() => window.__pcInfo())) + ' ws ' + JSON.stringify(await teacherPage.evaluate(() => (window.__wsLog || []).slice(-8))))
  await shot(teacherPage, 'd06-people-mic-exception')
  // host revokes the microphone
  await teacherPage.evaluate(() => { const row = [...document.querySelectorAll('.meeting-panel ul.space-y-2 > li')].find(li => (li.textContent || '').includes('سارا محمدی')); [...(row?.querySelectorAll('button') || [])].find(x => (x.textContent || '').includes('میکروفون'))?.click() })
  ok('revoking the microphone turns the student microphone off without any click', await waitFor(async () => (await buttonState(studentPage, 'روشن‌کردن میکروفون'))?.pressed === 'false', 6000))
  ok('the host panel marks the student microphone as blocked', await waitFor(async () => await teacherPage.evaluate(() => { const row = [...document.querySelectorAll('.meeting-panel ul.space-y-2 > li')].find(li => (li.textContent || '').includes('سارا محمدی')); const b = row && [...row.querySelectorAll('button')].find(x => (x.textContent || '').includes('میکروفون')); return !!b && (b.textContent || '').includes('مسدود') })))
  await sleep(2300)
  await clickLabel(studentPage, 'روشن‌کردن میکروفون')
  ok('after a block the microphone button asks for permission again instead of turning on', await hasText(studentPage, 'درخواست برای معلم ارسال شد') && (await buttonState(studentPage, 'روشن‌کردن میکروفون'))?.pressed === 'false')
  // clear that pending request by approving it again
  ok('the second request reaches the teacher', await waitFor(async () => await hasText(teacherPage, 'می‌خواهد میکروفون را روشن کند'), 4000))
  await teacherPage.evaluate(() => [...document.querySelectorAll('.hn-access .hn-queue-btn')].find(b => (b.textContent || '').includes('اجازه'))?.click())
  ok('the second approval reaches the student', await hasText(studentPage, 'معلم اجازه داد'))
  await sleep(250)

  // ---------- 17. camera: grant → turn on → video flows → revoke → off → grant → on again
  await teacherPage.evaluate(() => { const row = [...document.querySelectorAll('.meeting-panel ul.space-y-2 > li')].find(li => (li.textContent || '').includes('سارا محمدی')); [...(row?.querySelectorAll('button') || [])].find(x => (x.textContent || '').includes('دوربین'))?.click() })
  ok('granting the camera turns the student camera button into an allowed state', await waitFor(async () => (await buttonState(studentPage, 'روشن‌کردن دوربین')) !== null && await studentPage.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => (x.getAttribute('aria-label') || '') === 'روشن‌کردن دوربین'); return !!b && !b.disabled })))
  await clickLabel(studentPage, 'روشن‌کردن دوربین')
  ok('the student camera turns on', await waitFor(async () => (await buttonState(studentPage, 'خاموش‌کردن دوربین'))?.pressed === 'true', 8000))
  ok('the student sees their own camera preview (fake device frames)', await waitFor(async () => { const v = await videoCount(studentPage); return v.playing >= 1 }, 8000))
  const videoOk = await waitFor(async () => { const v = await videoCount(teacherPage); return v.playing >= 1 }, 8000)
  ok('the host receives the student video', videoOk, videoOk ? '' : 'host ' + JSON.stringify(await teacherPage.evaluate(() => window.__pcInfo())) + ' student ' + JSON.stringify(await studentPage.evaluate(() => window.__pcInfo())) + ' tiles ' + JSON.stringify(await teacherPage.evaluate(() => [...document.querySelectorAll('video')].map(v => ({ paused: v.paused, w: v.videoWidth, ready: v.readyState, has: !!v.srcObject, tracks: v.srcObject ? v.srcObject.getTracks().map(t => t.kind + ':' + t.readyState + ':' + t.enabled) : [] })))))
  await shot(teacherPage, 'd07-host-sees-student-camera')
  await shot(studentPage, 'd07-student-camera-on')
  // host revokes the camera
  await teacherPage.evaluate(() => { const row = [...document.querySelectorAll('.meeting-panel ul.space-y-2 > li')].find(li => (li.textContent || '').includes('سارا محمدی')); [...(row?.querySelectorAll('button') || [])].find(x => (x.textContent || '').includes('دوربین'))?.click() })
  ok('revoking the camera turns the student camera off automatically', await waitFor(async () => (await buttonState(studentPage, 'روشن‌کردن دوربین'))?.pressed === 'false', 6000))
  ok('the student preview disappears after the camera is revoked', await waitFor(async () => (await videoCount(studentPage)).total === 0, 6000))
  ok('the host stops receiving the student video after the revoke', await waitFor(async () => (await videoCount(teacherPage)).total === 0, 6000))
  // grant again and turn the camera back on
  await teacherPage.evaluate(() => { const row = [...document.querySelectorAll('.meeting-panel ul.space-y-2 > li')].find(li => (li.textContent || '').includes('سارا محمدی')); [...(row?.querySelectorAll('button') || [])].find(x => (x.textContent || '').includes('دوربین'))?.click() })
  await sleep(400)
  await clickLabel(studentPage, 'روشن‌کردن دوربین')
  ok('the camera can be turned on again after being revoked', await waitFor(async () => (await buttonState(studentPage, 'خاموش‌کردن دوربین'))?.pressed === 'true' && (await videoCount(teacherPage)).playing >= 1, 8000))

  // ---------- 18. room-wide switches: "میکروفون اعضا" is a real mute-all
  // right now: room mic default off, student has a microphone exception (approved above) and camera exception
  await clickLabel(studentPage, 'روشن‌کردن میکروفون')
  ok('the student microphone is on before the master mute test', await waitFor(async () => (await buttonState(studentPage, 'خاموش‌کردن میکروفون'))?.pressed === 'true', 8000), JSON.stringify(await buttonState(studentPage, 'روشن‌کردن میکروفون')))
  await clickLabel(teacherPage, 'تنظیمات میزبان')
  await waitFor(() => teacherPage.evaluate(() => !!document.querySelector('.meeting-panel [role="switch"]')))
  const switchByText = (page, text) => page.evaluate((needle) => {
    const sw = [...document.querySelectorAll('.meeting-panel [role="switch"]')].find(b => (b.textContent || '').includes(needle))
    if (!sw) return null
    sw.click()
    return sw.getAttribute('aria-checked')
  }, text)
  await switchByText(teacherPage, 'میکروفون اعضا')
  await sleep(500)
  await switchByText(teacherPage, 'میکروفون اعضا')
  ok('closing the room-wide microphone switch mutes the student who had an exception', await waitFor(async () => (await buttonState(studentPage, 'روشن‌کردن میکروفون'))?.pressed === 'false', 6000))
  await clickLabel(studentPage, 'روشن‌کردن میکروفون')
  await sleep(450)
  const muteState = { off: await buttonState(studentPage, 'روشن‌کردن میکروفون'), on: await buttonState(studentPage, 'خاموش‌کردن میکروفون'), toast: await studentPage.evaluate(() => document.querySelector('.room-status')?.textContent || '') }
  const muteOk = muteState.off?.pressed === 'false' && muteState.toast.includes('درخواست برای معلم ارسال شد')
  const wsTail = await studentPage.evaluate(() => (window.__wsLog || []).slice(-12))
  ok('after the master mute the student cannot talk and only asks for permission', muteOk, muteOk ? '' : JSON.stringify(muteState) + ' WS ' + JSON.stringify(wsTail))
  ok('the teacher opens the people panel', await ensurePanel(teacherPage, 'افراد', 'صف انتظار ورود'))
  const blockedRow = await waitFor(async () => await teacherPage.evaluate(() => { const row = [...document.querySelectorAll('.meeting-panel ul.space-y-2 > li')].find(li => (li.textContent || '').includes('سارا محمدی')); const b = row && [...row.querySelectorAll('button')].find(x => (x.textContent || '').includes('میکروفون')); return !!b && (b.textContent || '').includes('مسدود') }), 6000)
  const rowDebug = await teacherPage.evaluate(() => { const panel = document.querySelector('.meeting-panel'); const row = [...document.querySelectorAll('.meeting-panel ul.space-y-2 > li')].find(li => (li.textContent || '').includes('سارا محمدی')); return JSON.stringify({ panel: (panel?.textContent || '').slice(0, 80), row: (row?.textContent || '').slice(0, 120) }) })
  ok('the host panel shows the revoked exception as blocked', blockedRow, blockedRow ? '' : rowDebug)
  await clickLabel(teacherPage, 'تنظیمات میزبان')
  await sleep(250)
  await switchByText(teacherPage, 'میکروفون اعضا')
  await sleep(500)
  await clickLabel(studentPage, 'روشن‌کردن میکروفون')
  ok('after the master switch reopens a member without an override can talk again', await waitFor(async () => (await buttonState(studentPage, 'خاموش‌کردن میکروفون'))?.pressed === 'true', 8000))
  await switchByText(teacherPage, 'میکروفون اعضا')
  ok('closing the master switch again mutes the member immediately', await waitFor(async () => (await buttonState(studentPage, 'روشن‌کردن میکروفون'))?.pressed === 'false', 6000))
  // dismiss the pending access request the student just made, if any
  await sleep(300)

  // ---------- 19. camera master switch is a real mute-all too
  // camera is currently on via exception; close the room-wide camera switch twice (open, close)
  ok('the student camera is on before the camera master mute test', (await buttonState(studentPage, 'خاموش‌کردن دوربین'))?.pressed === 'true')
  await switchByText(teacherPage, 'دوربین اعضا')
  await sleep(400)
  await switchByText(teacherPage, 'دوربین اعضا')
  ok('closing the room-wide camera switch turns the student camera off', await waitFor(async () => (await buttonState(studentPage, 'روشن‌کردن دوربین'))?.pressed === 'false' && (await videoCount(teacherPage)).total === 0, 6000))
  await switchByText(teacherPage, 'دوربین اعضا')
  await sleep(400)
  await clickLabel(studentPage, 'روشن‌کردن دوربین')
  ok('after reopening the camera switch the member can turn the camera on again', await waitFor(async () => (await buttonState(studentPage, 'خاموش‌کردن دوربین'))?.pressed === 'true' && (await videoCount(teacherPage)).playing >= 1, 8000))
  await switchByText(teacherPage, 'دوربین اعضا')
  ok('closing the camera switch again turns the camera off at once', await waitFor(async () => (await buttonState(studentPage, 'روشن‌کردن دوربین'))?.pressed === 'false', 6000))

  // ---------- 20. chat master switch
  await clickLabel(studentPage, 'گفتگو')
  await waitFor(() => studentPage.evaluate(() => !!document.querySelector('.meeting-panel input, .meeting-panel textarea')))
  ok('the teacher opens the host settings', await ensurePanel(teacherPage, 'تنظیمات میزبان', 'میکروفون اعضا'))
  await switchByText(teacherPage, 'گفتگوی اعضا')
  await sleep(400)
  ok('the student chat input is replaced by a notice while the chat gate is closed', await waitFor(() => studentPage.evaluate(() => { const panel = document.querySelector('.meeting-panel'); return !!panel && !panel.querySelector('input') && (panel.textContent || '').includes('غیرفعال شده') }), 5000))
  ok('the teacher reopens the host settings', await ensurePanel(teacherPage, 'تنظیمات میزبان', 'میکروفون اعضا'))
  await switchByText(teacherPage, 'گفتگوی اعضا')
  await sleep(400)
  ok('the student chat input returns after the chat gate reopens', await waitFor(() => studentPage.evaluate(() => !!document.querySelector('.meeting-panel input')), 5000))
  ok('the teacher opens the chat panel', await ensurePanel(teacherPage, 'گفتگو', 'گفتگوی جلسه'))
  const chatStudent2 = await studentPage.$('.meeting-panel input')
  if (!chatStudent2) throw new Error('student chat input missing after reopening the gate')
  await chatStudent2.type('پیام باز')
  await studentPage.keyboard.press('Enter')
  ok('the member message arrives after the chat switch reopens', await hasText(teacherPage, 'پیام باز'))

  // ---------- 21. rapid button presses must not break anything
  for (let i = 0; i < 4; i++) {
    await clickLabel(teacherPage, 'افراد')
    await clickLabel(teacherPage, 'گفتگو')
    await clickLabel(teacherPage, 'تنظیمات میزبان')
    await sleep(60)
  }
  for (let i = 0; i < 3; i++) {
    await clickLabel(studentPage, 'روشن‌کردن میکروفون')
    await clickLabel(studentPage, 'روشن‌کردن دوربین')
    await clickLabel(studentPage, 'بالابردن دست')
    await clickLabel(studentPage, 'پایین‌آوردن دست')
    await sleep(90)
  }
  await sleep(500)
  ok('the room still responds after rapid button presses', await teacherPage.evaluate(() => !!document.querySelector('.hn-header')) && await studentPage.evaluate(() => !!document.querySelector('.meet-tile')))
  await shot(teacherPage, 'd08-after-button-spam')

  ok('no page errors in any browser session', errors.length === 0, errors.slice(0, 6).join(' | '))
} catch (error) {
  failures++
  console.log('FAIL harness:', error.stack || error)
} finally {
  await browser.close().catch(() => {})
  if (server.exitCode === null) await new Promise(resolve => { server.once('exit', resolve); server.kill() })
  fs.rmSync(dataDirectory, { recursive: true, force: true, maxRetries: 10, retryDelay: 150 })
}
if (failures) { console.log(`\n${failures} FAILED\n${serverOutput.slice(-900)}`); process.exit(1) }
console.log(`\nALL DEEP UI CHECKS PASSED (screenshots: ${SHOTS})`)
