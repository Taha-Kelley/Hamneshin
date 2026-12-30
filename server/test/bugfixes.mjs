// Run with: node test/bugfixes.mjs
// Regression tests for the bugs found in the project audit (teacher lock-out, login throttling, removal, duplicate logins,
// board paging, single share, names, static 404s, graceful shutdown).
import crypto from 'node:crypto'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import WebSocket from 'ws'

// test fixtures for room/account passwords (not real credentials)
const TEST_PW = 'wrong-password-123'

const serverDirectory = fileURLToPath(new URL('..', import.meta.url))
const freePort = async () => {
  const probe = net.createServer()
  await new Promise((resolve, reject) => probe.once('error', reject).listen(0, '127.0.0.1', resolve))
  const port = probe.address().port
  await new Promise(resolve => probe.close(resolve))
  return port
}
const startServer = async (extraEnv = {}) => {
  const dataDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'meet-room-bugfixes-'))
  const adminPassword = `Admin-${crypto.randomBytes(10).toString('hex')}`
  fs.writeFileSync(path.join(dataDirectory, 'secure'), JSON.stringify({ username: 'admin', name: 'مدیر', password: adminPassword }))
  const port = await freePort()
  const env = { ...process.env, NODE_ENV: 'development', PORT: String(port), BIND_HOST: '127.0.0.1', DATA_DIR: dataDirectory, GRACE_MS: '400', ...extraEnv }
  for (const key of ['SECURE_FILE', 'DEV_ADMIN_BYPASS', 'TLS_CERT', 'TLS_KEY', 'LIVEKIT_URL', 'LIVEKIT_API_URL', 'LIVEKIT_API_KEY', 'LIVEKIT_API_SECRET']) delete env[key]
  const child = spawn(process.execPath, [path.join(serverDirectory, 'server.js')], { cwd: serverDirectory, env, stdio: ['ignore', 'pipe', 'pipe', 'ipc'] })
  let output = ''
  child.stdout.setEncoding('utf8').on('data', d => { output += d })
  child.stderr.setEncoding('utf8').on('data', d => { output += d })
  const host = `127.0.0.1:${port}`
  for (let i = 0; i < 200; i++) { try { if ((await fetch(`http://${host}/healthz`)).ok) break } catch { /* wait */ } await sleep(100) }
  return { child, host, http: `http://${host}`, dataDirectory, adminPassword, output: () => output }
}
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
let failures = 0
const ok = (label, condition) => { console.log(`${condition ? 'PASS' : 'FAIL'} ${label}`); if (!condition) failures++ }
const waitFor = async (predicate, timeout = 4000) => { const end = Date.now() + timeout; while (Date.now() < end) { if (predicate()) return true; await sleep(10) } return predicate() }
const sockets = new Set()

const main = await startServer()
const { host: HOST, http: HTTP } = main
const api = async (p, { cookie, ...init } = {}) => {
  const response = await fetch(`${HTTP}${p}`, { ...init, headers: { Origin: HTTP, ...(init.body ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}) } })
  return { status: response.status, data: await response.json().catch(() => ({})), cookie: response.headers.get('set-cookie')?.split(';', 1)[0] }
}
const loginFresh = async (username, initial) => {
  const login = await api('/api/login', { method: 'POST', body: JSON.stringify({ username, password: initial }) })
  const changed = await api('/api/auth/password', { method: 'POST', cookie: login.cookie, body: JSON.stringify({ password: `Changed-${crypto.randomBytes(10).toString('hex')}` }) })
  return changed.cookie
}
const connect = cookie => new Promise((resolve, reject) => {
  const ws = new WebSocket(`ws://${HOST}/ws`, cookie ? { headers: { Cookie: cookie } } : {})
  ws.messages = []
  ws.closeCode = null
  ws.on('message', data => ws.messages.push(JSON.parse(data)))
  ws.on('close', code => { ws.closeCode = code })
  ws.once('open', () => { sockets.add(ws); resolve(ws) })
  ws.once('error', reject)
})
const send = (ws, message) => ws.send(JSON.stringify(message))
const find = (ws, predicate) => ws.messages.find(predicate)
const room = `bug_${crypto.randomUUID().replaceAll('-', '').slice(0, 20)}`

try {
  const admin = await loginFresh('admin', main.adminPassword)
  const pw = () => `Init-${crypto.randomBytes(10).toString('hex')}`
  const initial = { t1: pw(), t2: pw(), s1: pw(), s2: pw() }
  const teacher = await api('/api/admin/teachers', { method: 'POST', cookie: admin, body: JSON.stringify({ username: 'teacher_a', name: 'معلم', password: initial.t1 }) })
  await api('/api/admin/teachers', { method: 'POST', cookie: admin, body: JSON.stringify({ username: 'teacher_b', name: 'معلم دیگر', password: initial.t2 }) })
  const roster = [teacher.data.teacher.id]
  await api('/api/admin/students', { method: 'POST', cookie: admin, body: JSON.stringify({ username: 'stu_a', name: 'دانش‌آموز یک', password: initial.s1, teacherIds: roster }) })
  await api('/api/admin/students', { method: 'POST', cookie: admin, body: JSON.stringify({ username: 'stu_b', name: 'دانش‌آموز دو', password: initial.s2, teacherIds: roster }) })
  const cookies = { t1: await loginFresh('teacher_a', initial.t1), t2: await loginFresh('teacher_b', initial.t2), s1: await loginFresh('stu_a', initial.s1), s2: await loginFresh('stu_b', initial.s2) }

  // ---------------- teacher lock-out
  let host = await connect(cookies.t1)
  send(host, { t: 'join', room, name: 'x', create: true })
  await waitFor(() => find(host, m => m.t === 'welcome'))
  const firstHostId = find(host, m => m.t === 'welcome').id
  const s1 = await connect(cookies.s1)
  send(s1, { t: 'join', room, name: 'x' })
  await waitFor(() => find(s1, m => m.t === 'welcome'))
  const s2 = await connect(cookies.s2)
  send(s2, { t: 'join', room, name: 'x' })
  await waitFor(() => find(s2, m => m.t === 'welcome'))

  // refresh: the page reconnects at once (no resume token) while the old connection is still in its grace period
  host.terminate()
  await sleep(100)
  const refreshed = await connect(cookies.t1)
  send(refreshed, { t: 'join', room, name: 'x' })
  ok('a refreshing teacher goes straight back into the room as host', await waitFor(() => find(refreshed, m => m.t === 'welcome' && m.host === true)))
  const teacherTiles = () => s1.messages.filter(m => m.t === 'leave' && m.id === firstHostId).length
  ok('the old connection of the teacher is replaced, not duplicated', await waitFor(() => teacherTiles() === 1))
  ok('students are told who the host is now', await waitFor(() => find(s1, m => m.t === 'host' && m.id === find(refreshed, x => x.t === 'welcome').id)))

  // longer outage: grace expired, the room has no host, a visitor waits, then the teacher returns
  refreshed.terminate()
  await sleep(1200)
  ok('with the teacher gone, students see the room without a host', !!find(s1, m => m.t === 'host' && m.id === null))
  const otherTeacher = await connect(cookies.t2)
  send(otherTeacher, { t: 'join', room, name: 'x' })
  await waitFor(() => find(otherTeacher, m => m.t === 'join_result'))
  ok('another teacher cannot take over a room whose owner is away', find(otherTeacher, m => m.t === 'join_result')?.status === 'approval_required' && !find(otherTeacher, m => m.t === 'welcome'))
  send(otherTeacher, { t: 'request' })
  ok('a person waiting at the door is told the host is away', await waitFor(() => find(otherTeacher, m => m.t === 'join_result' && m.status === 'host_away')))
  host = await connect(cookies.t1)
  send(host, { t: 'join', room, name: 'x' })
  ok('the owner re-enters after the grace period and becomes host again', await waitFor(() => find(host, m => m.t === 'welcome' && m.host === true)))
  ok('the queued visitor is handed to the returning teacher', find(host, m => m.t === 'welcome').requests.some(r => r.name === 'معلم دیگر'))
  send(host, { t: 'admission_decision', requestId: find(host, m => m.t === 'welcome').requests[0].requestId, allow: false })

  // ---------------- removal needs approval to come back
  const s2Id = find(s2, m => m.t === 'welcome').id
  send(host, { t: 'remove_peer', targetId: s2Id })
  await waitFor(() => s2.closeCode !== null)
  const s2Back = await connect(cookies.s2)
  send(s2Back, { t: 'join', room, name: 'x' })
  await waitFor(() => find(s2Back, m => m.t === 'join_result'))
  ok('a removed student on the roster cannot walk straight back in', find(s2Back, m => m.t === 'join_result')?.status === 'approval_required' && !find(s2Back, m => m.t === 'welcome'))
  send(s2Back, { t: 'request' })
  await waitFor(() => find(host, m => m.t === 'admission_request' && m.name === 'دانش‌آموز دو'))
  send(host, { t: 'admission_decision', requestId: find(host, m => m.t === 'admission_request' && m.name === 'دانش‌آموز دو').requestId, allow: true })
  ok('the host can let the removed student in again', await waitFor(() => find(s2Back, m => m.t === 'welcome')))

  // ---------------- one account, one seat
  const s1Again = await connect(cookies.s1)
  send(s1Again, { t: 'join', room, name: '\u202eتیم معلم\u202c' })   // a typed name is ignored; the account name is used
  ok('a second login of the same student takes over the seat', await waitFor(() => find(s1Again, m => m.t === 'welcome')))
  const s1AgainId = find(s1Again, m => m.t === 'welcome').id
  ok('the first connection of that student is closed as replaced', await waitFor(() => s1.closeCode === 4007))

  // ---------------- names come from the account
  const joinBroadcast = host.messages.filter(m => m.t === 'join' && m.name.includes('دانش‌آموز یک')).at(-1)
  ok('the displayed name is the account name (persian half-spaces kept)', joinBroadcast?.name === 'دانش‌آموز یک')
  ok('a typed name with direction-override characters is ignored', !host.messages.some(m => m.t === 'join' && /[\u202a-\u202e]/.test(m.name || '')))

  // ---------------- board paging is the host's
  send(host, { t: 'board_page', action: 'add' })
  await waitFor(() => find(s1Again, m => m.t === 'board_page'))
  s1Again.messages.length = 0; host.messages.length = 0
  send(s1Again, { t: 'board_page', action: 'previous' })
  await sleep(300)
  ok('a student cannot turn the board page for everyone', !find(host, m => m.t === 'board_page'))
  send(host, { t: 'board_page', action: 'previous' })
  ok('the host can', await waitFor(() => find(s1Again, m => m.t === 'board_page')))

  // ---------------- one screen share at a time
  send(host, { t: 'participant_permissions', targetId: s1AgainId, permissions: { microphone: null, camera: null, screenShare: true } })
  send(host, { t: 'share', on: true, sid: 'host-share' })
  await waitFor(() => find(s1Again, m => m.t === 'share' && m.on === true))
  send(s1Again, { t: 'share', on: true, sid: 'student-share' })
  ok('a second share is refused while someone is already sharing', await waitFor(() => find(s1Again, m => m.t === 'media_warning' && m.status === 'share_busy')))

  // ---------------- login throttling: only failures count, per account
  let limited = 0
  for (let i = 0; i < 9; i++) if ((await api('/api/login', { method: 'POST', body: JSON.stringify({ username: 'stu_b', password: TEST_PW }) })).status === 429) limited++
  ok('repeated wrong passwords for one account are throttled', limited >= 3)
  // a whole class logging in from one address (successful logins are never counted)
  const classPasswords = []
  for (let i = 0; i < 14; i++) {
    const password = pw()
    classPasswords.push(password)
    await api('/api/admin/students', { method: 'POST', cookie: admin, body: JSON.stringify({ username: `class_${i}`, name: `هم‌کلاسی ${i}`, password, teacherIds: roster }) })
  }
  const classLogins = await Promise.all(classPasswords.map((password, i) => api('/api/login', { method: 'POST', body: JSON.stringify({ username: `class_${i}`, password }) })))
  ok('14 students can log in within seconds from the same address', classLogins.every(result => result.status === 200))
  ok('the throttled account is still throttled while the class logs in', (await api('/api/login', { method: 'POST', body: JSON.stringify({ username: 'stu_b', password: TEST_PW }) })).status === 429)

  // ---------------- static files
  const missing = await fetch(`${HTTP}/assets/index-gone.js`)
  ok('a missing bundle is a 404, not the app page', missing.status === 404)
  const route = await fetch(`${HTTP}/some/app/route`)
  ok('an app route still serves the page', route.status === 200 && (route.headers.get('content-type') || '').includes('html'))
} catch (error) {
  failures++
  console.log('FAIL harness:', error)
} finally {
  for (const ws of sockets) ws.terminate()
}

// ---------------- graceful shutdown
{
  const second = await startServer()
  const exited = new Promise(resolve => second.child.once('exit', (code, signal) => resolve({ code, signal })))
  if (process.platform === 'win32' && second.child.connected) second.child.send('shutdown')
  else second.child.kill('SIGTERM')
  const result = await Promise.race([exited, sleep(4000).then(() => 'timeout')])
  ok('SIGTERM stops the server cleanly and quickly', result !== 'timeout' && result.code === 0)
  fs.rmSync(second.dataDirectory, { recursive: true, force: true })
}
main.child.kill()
await new Promise(resolve => main.child.once('exit', resolve))
fs.rmSync(main.dataDirectory, { recursive: true, force: true })
if (failures) { console.log(`\n${failures} FAILED\n${main.output().slice(-900)}`); process.exit(1) }
console.log('\nALL BUG-FIX CHECKS PASSED')
