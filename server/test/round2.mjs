// Run with: node test/round2.mjs
// Second bug-fix round: rooms survive a restart, the owner takes the host seat back, stale access requests disappear,
// the board has budgets, the owner's second device fits in a full room, the board is an extendable canvas,
// and temporary passwords / linking an existing student work.
import crypto from 'node:crypto'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import WebSocket from 'ws'

// test fixtures for room/account passwords (not real credentials)
const TEST_PW_1 = 'Class-room-password'
const TEST_PW_2 = 'Temporary-pass-12345'
const TEST_PW_3 = 'Teacher-set-pass-1234'

const serverDirectory = fileURLToPath(new URL('..', import.meta.url))
const dataDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'meet-room-round2-'))
const adminPassword = `Admin-${crypto.randomBytes(10).toString('hex')}`
fs.writeFileSync(path.join(dataDirectory, 'secure'), JSON.stringify({ username: 'admin', name: 'مدیر', password: adminPassword }))
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const freePort = async () => {
  const probe = net.createServer()
  await new Promise((resolve, reject) => probe.once('error', reject).listen(0, '127.0.0.1', resolve))
  const port = probe.address().port
  await new Promise(resolve => probe.close(resolve))
  return port
}
let port = await freePort()
let server = null, serverOutput = ''
const start = async (extra = {}) => {
  const env = { ...process.env, NODE_ENV: 'development', PORT: String(port), BIND_HOST: '127.0.0.1', DATA_DIR: dataDirectory, GRACE_MS: '400', MAX_PEERS: '4', ...extra }
  for (const key of ['SECURE_FILE', 'DEV_ADMIN_BYPASS', 'TLS_CERT', 'TLS_KEY', 'LIVEKIT_URL', 'LIVEKIT_API_URL', 'LIVEKIT_API_KEY', 'LIVEKIT_API_SECRET']) delete env[key]
  server = spawn(process.execPath, [path.join(serverDirectory, 'server.js')], { cwd: serverDirectory, env, stdio: ['ignore', 'pipe', 'pipe', 'ipc'] })
  server.stdout.setEncoding('utf8').on('data', d => { serverOutput += d })
  server.stderr.setEncoding('utf8').on('data', d => { serverOutput += d })
  for (let i = 0; i < 200; i++) { try { if ((await fetch(`http://127.0.0.1:${port}/healthz`)).ok) return } catch { /* wait */ } await sleep(100) }
}
const stop = signal => new Promise(resolve => {
  server.once('exit', code => resolve(code))
  if (process.platform === 'win32' && server.connected) server.send('shutdown')
  else server.kill(signal)
})
await start()
const HTTP = () => `http://127.0.0.1:${port}`
let failures = 0
const ok = (label, condition) => { console.log(`${condition ? 'PASS' : 'FAIL'} ${label}`); if (!condition) failures++ }
const sockets = new Set()
const waitFor = async (predicate, timeout = 4000) => { const end = Date.now() + timeout; while (Date.now() < end) { if (predicate()) return true; await sleep(10) } return predicate() }
const api = async (p, { cookie, ...init } = {}) => {
  const response = await fetch(`${HTTP()}${p}`, { ...init, headers: { Origin: HTTP(), ...(init.body ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}) } })
  return { status: response.status, data: await response.json().catch(() => ({})), cookie: response.headers.get('set-cookie')?.split(';', 1)[0] }
}
const loginFresh = async (username, initial) => {
  const login = await api('/api/login', { method: 'POST', body: JSON.stringify({ username, password: initial }) })
  return (await api('/api/auth/password', { method: 'POST', cookie: login.cookie, body: JSON.stringify({ password: `Changed-${crypto.randomBytes(10).toString('hex')}` }) })).cookie
}
const connect = cookie => new Promise((resolve, reject) => {
  const ws = new WebSocket(`ws://127.0.0.1:${port}/ws`, { headers: { Cookie: cookie } })
  ws.messages = []
  ws.closeCode = null
  ws.on('message', data => ws.messages.push(JSON.parse(data)))
  ws.on('close', code => { ws.closeCode = code })
  ws.once('open', () => { sockets.add(ws); resolve(ws) })
  ws.once('error', reject)
})
const send = (ws, message) => ws.send(JSON.stringify(message))
const find = (ws, predicate) => ws.messages.find(predicate)
const joinAs = async (cookie, room, extra = {}) => {
  const ws = await connect(cookie)
  send(ws, { t: 'join', room, name: 'x', ...extra })
  await waitFor(() => find(ws, m => m.t === 'welcome' || m.t === 'join_result'))
  return ws
}
const room = `r2_${crypto.randomUUID().replaceAll('-', '').slice(0, 20)}`

try {
  const admin = await loginFresh('admin', adminPassword)
  const pw = () => `Init-${crypto.randomBytes(10).toString('hex')}`
  const init = { t1: pw(), s1: pw(), s2: pw(), s3: pw(), lone: pw(), d: pw() }
  const t1 = await api('/api/admin/teachers', { method: 'POST', cookie: admin, body: JSON.stringify({ username: 'teacher_a', name: 'معلم', password: init.t1 }) })
  const mk = (u, n, p, teachers) => api('/api/admin/students', { method: 'POST', cookie: admin, body: JSON.stringify({ username: u, name: n, password: p, teacherIds: teachers }) })
  const roster = [t1.data.teacher.id]
  const s1Account = await mk('stu_a', 'دانش‌آموز الف', init.s1, roster)
  await mk('stu_b', 'دانش‌آموز ب', init.s2, roster)
  await mk('stu_c', 'دانش‌آموز ج', init.s3, roster)
  const t2 = await api('/api/admin/teachers', { method: 'POST', cookie: admin, body: JSON.stringify({ username: 'teacher_b', name: 'معلم دوم', password: pw() }) })
  await mk('stu_lone', 'دانش‌آموز تنها', init.lone, [t2.data.teacher.id])   // on the OTHER teacher's list, not on teacher_a's
  await mk('stu_d', 'دانش‌آموز د', init.d, roster)
  const cookies = { t1: await loginFresh('teacher_a', init.t1), s1: await loginFresh('stu_a', init.s1), s2: await loginFresh('stu_b', init.s2), s3: await loginFresh('stu_c', init.s3), d: await loginFresh('stu_d', init.d) }

  // ---------------- 1. a restart in the middle of a class
  let host = await joinAs(cookies.t1, room, { create: true, password: TEST_PW_1 })
  let student = await joinAs(cookies.s1, room)
  send(host, { t: 'chat', text: 'پیام قبل از ری‌استارت' })
  send(host, { t: 'pt', id: 'before', c: 'fg', w: 3, pts: [[0.1, 0.1], [0.2, 0.2]] })
  send(host, { t: 'pt', id: 'rect', c: '#086cc9', w: 3, shape: 'rectangle', pts: [[-1.5, 0.2], [2.5, 0.4]] })   // outside the first page: allowed
  send(host, { t: 'settings', settings: { chat: true, microphone: false, camera: false, screenShare: false, whiteboard: false, openJoin: false } })
  await waitFor(() => find(student, m => m.t === 'settings'))
  await sleep(300)
  const code = await stop('SIGTERM')
  ok('a clean shutdown saves the running rooms', code === 0 && fs.existsSync(path.join(dataDirectory, 'rooms.json')))
  host.terminate(); student.terminate()
  await start()
  const stranger = await connect(cookies.s1)
  send(stranger, { t: 'join', room, name: 'x' })
  await waitFor(() => find(stranger, m => m.t === 'join_result'))
  ok('students wait outside until the teacher wakes the room', find(stranger, m => m.t === 'join_result')?.status === 'not_found')
  host = await joinAs(cookies.t1, room, { create: true })
  const welcome = find(host, m => m.t === 'welcome')
  ok('the owner wakes the room and is host again', welcome?.host === true && welcome.restored === true)
  ok('the board comes back (pen stroke and the shape outside the first page)', welcome.board.some(s => s.id === 'before') && welcome.board.some(s => s.id === 'rect' && s.pts[0][0] === -1.5))
  ok('the chat and the host settings come back', welcome.chat.some(m => m.text === 'پیام قبل از ری‌استارت') && welcome.settings.whiteboard === false)
  send(stranger, { t: 'join', room, name: 'x' })
  ok('students re-enter once the room is awake', await waitFor(() => find(stranger, m => m.t === 'welcome')))
  host.messages.length = 0
  send(stranger, { t: 'pt', id: 'late', c: 'fg', w: 3, pts: [[0.5, 0.5], [0.6, 0.6]] })
  await sleep(300)
  ok('the restored room keeps the host\'s "writing closed" setting', !find(host, m => m.t === 'pt' && m.id === 'late'))
  stranger.terminate()

  // ---------------- 2. the board is bounded
  send(host, { t: 'settings', settings: { chat: true, microphone: false, camera: false, screenShare: false, whiteboard: true, openJoin: false } })
  const kid = await joinAs(cookies.s2, room)
  host.messages.length = 0
  send(kid, { t: 'pt', id: 'far', c: 'fg', w: 3, shape: 'rectangle', pts: [[0.1, 0.1], [3.5, 0.4]] })
  send(kid, { t: 'pt', id: 'near', c: 'fg', w: 3, shape: 'rectangle', pts: [[-1.9, 0.1], [2.9, 0.4]] })
  await sleep(300)
  ok('points beyond the canvas are refused, points inside it are accepted', !find(host, m => m.t === 'pt' && m.id === 'far') && !!find(host, m => m.t === 'pt' && m.id === 'near'))
  let accepted = 0
  const big = 'ب'.repeat(400)
  for (let i = 0; i < 400; i++) { send(kid, { t: 'pt', id: 'txt' + i, c: 'fg', w: 3, shape: 'text', text: big, fs: 0.05, pts: [[0.1, 0.1], [0.2, 0.15]] }); if (i % 80 === 79) await sleep(600) }
  await sleep(1500)
  accepted = host.messages.filter(m => m.t === 'pt' && String(m.id).startsWith('txt')).length
  ok(`one student cannot flood the board with texts (${accepted} of 400 accepted, limit about 150)`, accepted > 0 && accepted < 200)
  send(host, { t: 'clear' })
  await sleep(300)

  // ---------------- 3. stale access requests
  send(host, { t: 'settings', settings: { chat: true, microphone: false, camera: false, screenShare: false, whiteboard: true, openJoin: false } })
  await sleep(200)
  host.messages.length = 0
  send(kid, { t: 'permission_request', kind: 'microphone' })
  await waitFor(() => find(host, m => m.t === 'permission_request'))
  const request = find(host, m => m.t === 'permission_request')
  send(host, { t: 'settings', settings: { chat: true, microphone: true, camera: false, screenShare: false, whiteboard: true, openJoin: false } })
  ok('a request disappears once the host opens the room for everyone', await waitFor(() => find(host, m => m.t === 'permission_request_resolved' && m.requestId === request.requestId)))

  // ---------------- 4. the owner's second device fits in a full room (MAX_PEERS is 4)
  const kid2 = await joinAs(cookies.s3, room)
  const fourth = await joinAs(cookies.s1, room)
  const fifth = await joinAs(cookies.d, room)
  ok('the room is full for a fifth student', find(fifth, m => m.t === 'join_result')?.status === 'full')
  const secondDevice = await joinAs(cookies.t1, room)
  ok('the owner can still bring a second device (two extra seats)', find(secondDevice, m => m.t === 'welcome') !== undefined)
  void kid2; void fourth; void 0

  // ---------------- 5. the owner takes the host seat back from an administrator
  const second = `${room}b`.slice(0, 40)
  const ownerFirst = await joinAs(cookies.t1, second, { create: true })
  const keepAlive = await joinAs(cookies.s1, second)   // somebody stays, so the room does not close when the owner leaves
  send(ownerFirst, { t: 'bye' })
  await sleep(700)
  const adminIn = await joinAs(admin, second)
  ok('an administrator can hold the host seat while the owner is away', find(adminIn, m => m.t === 'welcome')?.host === true)
  void keepAlive
  const ownerBack = await joinAs(cookies.t1, second)
  ok('the owner takes the host seat back when returning', find(ownerBack, m => m.t === 'welcome')?.host === true)
  ok('the administrator is told they are a member again', await waitFor(() => find(adminIn, m => m.t === 'host' && m.id === find(ownerBack, x => x.t === 'welcome').id)))

  // ---------------- 6. temporary passwords and linking an existing student
  const lone = await api('/api/admin/users/' + (await api('/api/students', { cookie: admin })).data.students?.find?.(s => s.username === 'stu_lone')?.id + '/password', { method: 'POST', cookie: admin, body: JSON.stringify({ password: TEST_PW_2 }) })
  ok('the administrator can give a temporary password', lone.status === 200)
  const after = await api('/api/login', { method: 'POST', body: JSON.stringify({ username: 'stu_lone', password: TEST_PW_2 }) })
  ok('the student logs in with it and must choose their own', after.status === 200 && after.data.user?.mustChangePassword === true)
  const weak = await api('/api/admin/users/' + s1Account.data.student.id + '/password', { method: 'POST', cookie: admin, body: JSON.stringify({ password: 'short' }) })
  ok('a weak temporary password is refused', weak.status === 400)
  const link = await api('/api/teacher/students/link', { method: 'POST', cookie: cookies.t1, body: JSON.stringify({ username: 'stu_lone' }) })
  ok('a teacher can add an existing student to their own list', link.status === 200 && link.data.student?.username === 'stu_lone')
  const mine = await api('/api/students', { cookie: cookies.t1 })
  ok('the student now appears on the teacher\'s list', (mine.data.students || []).some(s => s.username === 'stu_lone'))
  const resetOwn = await api(`/api/teacher/students/${s1Account.data.student.id}/password`, { method: 'POST', cookie: cookies.t1, body: JSON.stringify({ password: TEST_PW_3 }) })
  ok('a teacher can set a temporary password for a student on their list', resetOwn.status === 200)
  const outsider = await api(`/api/teacher/students/${crypto.randomUUID()}/password`, { method: 'POST', cookie: cookies.t1, body: JSON.stringify({ password: TEST_PW_3 }) })
  ok('but not for someone who is not on their list', outsider.status === 404)
  const asStudent = await api(`/api/admin/users/${s1Account.data.student.id}/password`, { method: 'POST', cookie: cookies.s2, body: JSON.stringify({ password: TEST_PW_3 }) })
  ok('students cannot reset passwords', asStudent.status === 403)
} catch (error) {
  failures++
  console.log('FAIL harness:', error)
} finally {
  for (const ws of sockets) ws.terminate()
  await stop('SIGKILL').catch(() => {})
  fs.rmSync(dataDirectory, { recursive: true, force: true })
}
if (failures) { console.log(`\n${failures} FAILED\n${serverOutput.slice(-900)}`); process.exit(1) }
console.log('\nALL ROUND-2 CHECKS PASSED')
