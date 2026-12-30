// Run with: node test/login-and-permissions.mjs
// Covers: login is required to join (no unauthenticated bypass), per-member exceptions that really apply,
// blocking one member while the room is open, and the member's request for microphone/camera/screen-share access.
import crypto from 'node:crypto'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import WebSocket from 'ws'

const serverDirectory = fileURLToPath(new URL('..', import.meta.url))
const dataDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'meet-room-login-perms-'))
const adminPassword = `Admin-${crypto.randomBytes(10).toString('hex')}`
fs.writeFileSync(path.join(dataDirectory, 'secure'), JSON.stringify({ username: 'admin', name: 'مدیر', password: adminPassword }))
const probe = net.createServer()
await new Promise((resolve, reject) => probe.once('error', reject).listen(0, '127.0.0.1', resolve))
const port = probe.address().port
await new Promise(resolve => probe.close(resolve))
const HOST = `127.0.0.1:${port}`, HTTP = `http://${HOST}`
const env = { ...process.env, NODE_ENV: 'development', PORT: String(port), BIND_HOST: '127.0.0.1', DATA_DIR: dataDirectory, MESH_MEMBER_MEDIA: '1', ACCESS_CODE: '' }
for (const key of ['SECURE_FILE', 'DEV_ADMIN_BYPASS', 'TLS_CERT', 'TLS_KEY', 'LIVEKIT_URL', 'LIVEKIT_API_URL', 'LIVEKIT_API_KEY', 'LIVEKIT_API_SECRET']) delete env[key]
const server = spawn(process.execPath, [path.join(serverDirectory, 'server.js')], { cwd: serverDirectory, env, stdio: ['ignore', 'pipe', 'pipe'] })
let serverOutput = ''
server.stdout.setEncoding('utf8').on('data', d => { serverOutput += d })
server.stderr.setEncoding('utf8').on('data', d => { serverOutput += d })
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
for (let i = 0; i < 200; i++) { try { if ((await fetch(`${HTTP}/healthz`)).ok) break } catch { /* wait */ } await sleep(100) }

let failures = 0
const ok = (label, condition) => { console.log(`${condition ? 'PASS' : 'FAIL'} ${label}`); if (!condition) failures++ }
const sockets = new Set()
const waitFor = async (predicate, timeout = 4000) => { const end = Date.now() + timeout; while (Date.now() < end) { if (predicate()) return true; await sleep(10) } return predicate() }
const api = async (p, { cookie, ...init } = {}) => {
  const response = await fetch(`${HTTP}${p}`, { ...init, headers: { Origin: HTTP, ...(init.body ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}) } })
  return { data: await response.json().catch(() => ({})), response, cookie: response.headers.get('set-cookie')?.split(';', 1)[0] }
}
const loginFresh = async (username, initial) => {
  const login = await api('/api/login', { method: 'POST', body: JSON.stringify({ username, password: initial }) })
  const changed = await api('/api/auth/password', { method: 'POST', cookie: login.cookie, body: JSON.stringify({ password: `Changed-${crypto.randomBytes(10).toString('hex')}` }) })
  return changed.cookie
}
const connect = cookie => new Promise((resolve, reject) => {
  const ws = new WebSocket(`ws://${HOST}/ws`, cookie ? { headers: { Cookie: cookie } } : {})
  ws.messages = []
  ws.on('message', data => ws.messages.push(JSON.parse(data)))
  ws.once('open', () => { sockets.add(ws); resolve(ws) })
  ws.once('error', reject)
})
const send = (ws, message) => ws.send(JSON.stringify(message))
const find = (ws, predicate) => ws.messages.find(predicate)
const last = (ws, predicate) => ws.messages.filter(predicate).at(-1)
const room = `perm_${crypto.randomUUID().replaceAll('-', '').slice(0, 20)}`

try {
  const admin = await loginFresh('admin', adminPassword)
  ok('the administrator can log in with the generated credentials', !!admin)
  const initialTeacher = `Teacher-${crypto.randomBytes(10).toString('hex')}`, initialStudent = `Student-${crypto.randomBytes(10).toString('hex')}`
  const teacher = await api('/api/admin/teachers', { method: 'POST', cookie: admin, body: JSON.stringify({ username: 'teacher_a', name: 'معلم', password: initialTeacher }) })
  await api('/api/admin/students', { method: 'POST', cookie: admin, body: JSON.stringify({ username: 'student_a', name: 'دانش‌آموز', password: initialStudent, teacherIds: [teacher.data.teacher.id] }) })
  const teacherCookie = await loginFresh('teacher_a', initialTeacher), studentCookie = await loginFresh('student_a', initialStudent)

  // ---- login is required, for joining as well as creating
  const nobody = await connect()
  send(nobody, { t: 'join', room, name: 'بدون ورود' })
  ok('joining without logging in is refused', await waitFor(() => find(nobody, m => m.t === 'join_result' && m.status === 'login_required')))
  send(nobody, { t: 'join', room, name: 'بدون ورود', create: true })
  ok('creating a room without logging in is refused', await waitFor(() => nobody.messages.filter(m => m.t === 'join_result' && m.status === 'login_required').length >= 2))
  const stale = await connect('hamneshin_session=' + 'a'.repeat(43))
  send(stale, { t: 'join', room, name: 'نشست باطل' })
  ok('a stale or invalid session is closed as revoked', await new Promise(resolve => { stale.once('close', code => resolve(code === 4006)); setTimeout(() => resolve(false), 3000) }))

  const host = await connect(teacherCookie)
  send(host, { t: 'join', room, name: 'معلم', create: true })
  await waitFor(() => find(host, m => m.t === 'welcome'))
  const student = await connect(studentCookie)
  send(student, { t: 'join', room, name: 'x' })
  await waitFor(() => find(student, m => m.t === 'welcome'))
  const studentId = find(student, m => m.t === 'welcome').id
  const hostSees = predicate => host.messages.some(predicate)
  const micOnFor = () => last(host, m => m.t === 'media' && m.id === studentId)?.micOn === true
  const camOnFor = () => last(host, m => m.t === 'media' && m.id === studentId)?.camOn === true
  const ask = async (message, check) => { send(student, message); await sleep(250); return check() }

  // ---- defaults: the room is closed, the member follows it
  await ask({ t: 'media', mic: true, cam: false }, () => 0)
  ok('a member cannot start the microphone while the room default is off', !micOnFor())

  // ---- an exception for one member really applies even though the room-wide switch is off
  send(host, { t: 'participant_permissions', targetId: studentId, permissions: { microphone: true, camera: null, screenShare: null } })
  ok('the member is told about the exception', await waitFor(() => last(student, m => m.t === 'participant_permissions')?.permissions?.microphone === true))
  await ask({ t: 'media', mic: true, cam: false }, () => 0)
  ok('with the exception the microphone works although the room-wide switch is off', micOnFor())
  await ask({ t: 'media', mic: false, cam: true }, () => 0)
  ok('the exception covers only the microphone: the camera stays blocked', !camOnFor())

  // ---- room opened for everyone, one member blocked
  send(host, { t: 'settings', settings: { chat: true, microphone: true, camera: true, screenShare: false, whiteboard: true, openJoin: false } })
  await waitFor(() => last(student, m => m.t === 'settings')?.settings?.camera === true)
  await ask({ t: 'media', mic: true, cam: true }, () => 0)
  ok('when the room is opened, a member without an override can use microphone and camera', micOnFor() && camOnFor())
  send(host, { t: 'participant_permissions', targetId: studentId, permissions: { microphone: false, camera: null, screenShare: null } })
  await waitFor(() => last(host, m => m.t === 'media' && m.id === studentId)?.micOn === false)
  ok('blocking one member turns only their microphone off', !micOnFor() && camOnFor())
  await ask({ t: 'media', mic: true, cam: true }, () => 0)
  ok('a blocked member cannot turn the microphone back on', !micOnFor())
  send(host, { t: 'participant_permissions', targetId: studentId, permissions: { microphone: 'yes', camera: null, screenShare: null } })
  await sleep(200)
  ok('invalid permission values are ignored', last(student, m => m.t === 'participant_permissions')?.permissions?.microphone === false)

  // ---- the member asks for access; the teacher decides
  send(host, { t: 'settings', settings: { chat: true, microphone: false, camera: false, screenShare: false, whiteboard: true, openJoin: false } })
  send(host, { t: 'participant_permissions', targetId: studentId, permissions: { microphone: null, camera: null, screenShare: null } })
  await sleep(300)
  send(student, { t: 'permission_request', kind: 'camera' })
  ok('the member gets a receipt for the request', await waitFor(() => find(student, m => m.t === 'permission_request_sent' && m.kind === 'camera')))
  ok('the teacher receives the request with the name and time', await waitFor(() => find(host, m => m.t === 'permission_request' && m.kind === 'camera' && m.name && Number.isFinite(m.at))))
  send(student, { t: 'permission_request', kind: 'camera' })
  await sleep(2300)
  send(student, { t: 'permission_request', kind: 'camera' })
  await sleep(300)
  ok('a pending request is not duplicated', host.messages.filter(m => m.t === 'permission_request' && m.kind === 'camera').length === 1)
  send(student, { t: 'permission_request', kind: 'sudo' })
  await sleep(200)
  ok('unknown request kinds are ignored', !hostSees(m => m.t === 'permission_request' && m.kind === 'sudo'))
  const request = find(host, m => m.t === 'permission_request' && m.kind === 'camera')
  send(host, { t: 'permission_decision', requestId: request.requestId, allow: false })
  ok('a denied request is reported to the member', await waitFor(() => find(student, m => m.t === 'permission_request_result' && m.kind === 'camera' && m.allowed === false)))
  await ask({ t: 'media', mic: false, cam: true }, () => 0)
  ok('a denied request grants nothing', !camOnFor())
  await sleep(2100)
  send(student, { t: 'permission_request', kind: 'camera' })
  await waitFor(() => host.messages.filter(m => m.t === 'permission_request' && m.kind === 'camera').length === 2)
  const second = host.messages.filter(m => m.t === 'permission_request' && m.kind === 'camera').at(-1)
  send(host, { t: 'permission_decision', requestId: second.requestId, allow: true })
  ok('an approved request becomes an exception for that member', await waitFor(() => last(student, m => m.t === 'participant_permissions')?.permissions?.camera === true))
  await ask({ t: 'media', mic: false, cam: true }, () => 0)
  ok('after approval the camera works', camOnFor())

  // ---- requests of people who leave disappear from the teacher's list
  await sleep(2100)
  send(student, { t: 'permission_request', kind: 'screenShare' })
  await waitFor(() => find(host, m => m.t === 'permission_request' && m.kind === 'screenShare'))
  const shareRequest = find(host, m => m.t === 'permission_request' && m.kind === 'screenShare')
  send(student, { t: 'bye' })   // an abrupt socket close keeps the seat for a short grace period; leaving on purpose frees it at once
  ok('when the member leaves, the pending request is withdrawn', await waitFor(() => find(host, m => m.t === 'permission_request_resolved' && m.requestId === shareRequest.requestId)))
} catch (error) {
  failures++
  console.log('FAIL harness:', error)
} finally {
  for (const ws of sockets) ws.close()
  server.kill()
  await new Promise(resolve => server.once('exit', resolve))
  fs.rmSync(dataDirectory, { recursive: true, force: true })
}
if (failures) { console.log(`\n${failures} FAILED\n${serverOutput.slice(-800)}`); process.exit(1) }
console.log('\nALL LOGIN AND PERMISSION CHECKS PASSED')
