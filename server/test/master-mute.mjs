// Run with: node test/master-mute.mjs
// Protocol-level checks for the host's room-wide switches ("master" gates):
//   * closing a media gate is a hard mute-all: individual grants (exceptions) for that kind are revoked too,
//     so nobody can keep talking / showing video / sharing behind the host's back;
//   * explicit per-member blocks survive a master toggle;
//   * opening a gate lets members without an override publish, and the host's own controls are never limited;
//   * chat and whiteboard gates apply to members and never to the host.
import crypto from 'node:crypto'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import WebSocket from 'ws'

const serverDirectory = fileURLToPath(new URL('..', import.meta.url))
const dataDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'meet-master-mute-'))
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
  return { data: await response.json().catch(() => ({})), cookie: response.headers.get('set-cookie')?.split(';', 1)[0] }
}
const loginFresh = async (username, initial) => {
  const login = await api('/api/login', { method: 'POST', body: JSON.stringify({ username, password: initial }) })
  return (await api('/api/auth/password', { method: 'POST', cookie: login.cookie, body: JSON.stringify({ password: `Changed-${crypto.randomBytes(10).toString('hex')}` }) })).cookie
}
const connect = cookie => new Promise((resolve, reject) => {
  const ws = new WebSocket(`ws://${HOST}/ws`, { headers: { Cookie: cookie } })
  ws.messages = []
  ws.on('message', data => ws.messages.push(JSON.parse(data)))
  ws.once('open', () => { sockets.add(ws); resolve(ws) })
  ws.once('error', reject)
})
const send = (ws, message) => ws.send(JSON.stringify(message))
const find = (ws, predicate) => ws.messages.find(predicate)
const last = (ws, predicate) => ws.messages.filter(predicate).at(-1)
const room = `mute_${crypto.randomUUID().replaceAll('-', '').slice(0, 20)}`
const ALL_OFF = { chat: true, microphone: false, camera: false, screenShare: false, whiteboard: true, openJoin: false }
const settings = (host, patch) => { const next = { ...(last(host, m => m.t === 'settings')?.settings || ALL_OFF), ...patch }; send(host, { t: 'settings', settings: next }); return next }

try {
  const admin = await loginFresh('admin', adminPassword)
  const teacherPassword = `Init-${crypto.randomBytes(10).toString('hex')}`, studentPassword = `Init-${crypto.randomBytes(10).toString('hex')}`
  const teacher = await api('/api/admin/teachers', { method: 'POST', cookie: admin, body: JSON.stringify({ username: 'mute_teacher', name: 'معلم', password: teacherPassword }) })
  await api('/api/admin/students', { method: 'POST', cookie: admin, body: JSON.stringify({ username: 'mute_student', name: 'دانش‌آموز', password: studentPassword, teacherIds: [teacher.data.teacher.id] }) })
  const teacherCookie = await loginFresh('mute_teacher', teacherPassword), studentCookie = await loginFresh('mute_student', studentPassword)

  const host = await connect(teacherCookie)
  send(host, { t: 'join', room, name: 'معلم', create: true })
  await waitFor(() => find(host, m => m.t === 'welcome'))
  const student = await connect(studentCookie)
  send(student, { t: 'join', room, name: 'دانش‌آموز' })
  await waitFor(() => find(student, m => m.t === 'welcome'))
  const studentId = find(student, m => m.t === 'welcome').id
  const mediaFor = id => last(host, m => m.t === 'media' && m.id === id)
  const studentPerms = () => last(student, m => m.t === 'participant_permissions' && !m.targetId)?.permissions
  const publish = async (mic, cam) => { send(student, { t: 'media', mic, cam }); await sleep(220) }

  // ---- defaults and host immunity
  const hostId = find(host, m => m.t === 'welcome').id
  send(host, { t: 'media', mic: true, cam: true }); await sleep(200)
  ok('the host can always publish, even with every room-wide switch off', last(student, m => m.t === 'media' && m.id === hostId)?.micOn === true && last(student, m => m.t === 'media' && m.id === hostId)?.camOn === true)
  await publish(true, true)
  ok('members start with microphone and camera blocked by the room defaults', mediaFor(studentId)?.micOn === false && mediaFor(studentId)?.camOn === false)

  // ---- per-member exceptions
  send(host, { t: 'participant_permissions', targetId: studentId, permissions: { microphone: true, camera: true, screenShare: null } })
  await waitFor(() => studentPerms()?.microphone === true && studentPerms()?.camera === true)
  await publish(true, true)
  ok('a member with exceptions can publish microphone and camera while the room defaults are off', mediaFor(studentId)?.micOn === true && mediaFor(studentId)?.camOn === true)

  // ---- opening the room keeps exceptions
  settings(host, { microphone: true, camera: true })
  await waitFor(() => last(student, m => m.t === 'settings')?.settings?.microphone === true)
  await publish(true, true)
  ok('opening the room-wide switches keeps the member publishing', mediaFor(studentId)?.micOn === true && mediaFor(studentId)?.camOn === true)

  // ---- closing the microphone gate = hard mute-all (exception revoked), camera untouched
  settings(host, { microphone: false })
  await waitFor(() => studentPerms()?.microphone === null)
  ok('closing the microphone gate revokes the individual microphone grant', studentPerms()?.microphone === null && studentPerms()?.camera === true)
  ok('closing the microphone gate turns the member microphone off on the host side', mediaFor(studentId)?.micOn === false)
  await publish(true, true)
  ok('the member cannot turn the microphone back on behind the closed gate', mediaFor(studentId)?.micOn === false && mediaFor(studentId)?.camOn === true)
  send(student, { t: 'permission_request', kind: 'microphone' })
  ok('a member can ask the host for the microphone again after the master mute', await waitFor(() => student.messages.some(m => m.t === 'permission_request_sent' && m.kind === 'microphone')))
  const askAgain = find(host, m => m.t === 'permission_request' && m.kind === 'microphone')
  ok('the host receives the new request', !!askAgain)
  send(host, { t: 'permission_decision', requestId: askAgain.requestId, allow: false }); await sleep(200)

  // ---- reopening the gate lets a member without an override talk again
  settings(host, { microphone: true })
  await waitFor(() => last(student, m => m.t === 'settings')?.settings?.microphone === true)
  await publish(true, true)
  ok('after reopening the gate a member with no override can publish the microphone', mediaFor(studentId)?.micOn === true)

  // ---- an explicit block survives master toggles
  send(host, { t: 'participant_permissions', targetId: studentId, permissions: { microphone: false, camera: null, screenShare: null } })
  await waitFor(() => mediaFor(studentId)?.micOn === false)
  settings(host, { microphone: false })
  settings(host, { microphone: true })
  await sleep(250)
  await publish(true, true)
  ok('a blocked member stays blocked after the master switch is toggled off and on', mediaFor(studentId)?.micOn === false && studentPerms()?.microphone === false)

  // ---- camera gate is a hard mute-all too
  send(host, { t: 'participant_permissions', targetId: studentId, permissions: { microphone: null, camera: true, screenShare: null } })
  await waitFor(() => studentPerms()?.camera === true)
  await publish(false, true)
  ok('the camera exception works before the gate closes', mediaFor(studentId)?.camOn === true)
  settings(host, { camera: false })
  await waitFor(() => studentPerms()?.camera === null)
  ok('closing the camera gate revokes the camera exception and turns the camera off', studentPerms()?.camera === null && mediaFor(studentId)?.camOn === false)
  await publish(false, true)
  ok('the member cannot turn the camera back on behind the closed gate', mediaFor(studentId)?.camOn === false)
  settings(host, { camera: true })
  await waitFor(() => last(student, m => m.t === 'settings')?.settings?.camera === true)
  await publish(false, true)
  ok('after reopening the camera gate a member with no override can publish video', mediaFor(studentId)?.camOn === true)
  settings(host, { camera: false })
  await waitFor(() => mediaFor(studentId)?.camOn === false)
  ok('closing the camera gate again turns the member camera off without any exception', mediaFor(studentId)?.camOn === false)

  // ---- screen share gate
  settings(host, { screenShare: true })
  send(host, { t: 'participant_permissions', targetId: studentId, permissions: { microphone: null, camera: null, screenShare: true } })
  await waitFor(() => studentPerms()?.screenShare === true)
  send(student, { t: 'share', on: true, sid: 'screen-1' }); await sleep(250)
  ok('an approved screen share starts while the share gate is open', last(host, m => m.t === 'share' && m.id === studentId)?.on === true)
  settings(host, { screenShare: false })
  await waitFor(() => studentPerms()?.screenShare === null)
  ok('closing the share gate revokes the share exception and stops the share', studentPerms()?.screenShare === null && last(host, m => m.t === 'share' && m.id === studentId)?.on === false)
  send(student, { t: 'share', on: true, sid: 'screen-2' }); await sleep(250)
  ok('the member cannot restart the share behind the closed gate', last(host, m => m.t === 'share' && m.id === studentId)?.on === false)

  // ---- chat gate: members blocked, host never limited
  settings(host, { chat: false })
  await waitFor(() => last(student, m => m.t === 'settings')?.settings?.chat === false)
  const hostChatsBefore = host.messages.filter(m => m.t === 'chat').length
  send(student, { t: 'chat', text: 'پیام دانش‌آموز در حالت بسته' }); await sleep(250)
  ok('a member cannot send chat while the chat gate is closed', host.messages.filter(m => m.t === 'chat').length === hostChatsBefore)
  send(host, { t: 'chat', text: 'پیام معلم' }); await sleep(250)
  ok('the host can still chat while the chat gate is closed', host.messages.some(m => m.t === 'chat' && m.c?.text === 'پیام معلم'))
  settings(host, { chat: true })
  await waitFor(() => last(student, m => m.t === 'settings')?.settings?.chat === true)
  send(student, { t: 'chat', text: 'پیام دانش‌آموز در حالت باز' }); await sleep(250)
  ok('a member can chat again after the chat gate reopens', host.messages.some(m => m.t === 'chat' && m.c?.text === 'پیام دانش‌آموز در حالت باز'))

  // ---- whiteboard gate: members cannot write or edit, the host always can
  settings(host, { whiteboard: false })
  await waitFor(() => last(student, m => m.t === 'settings')?.settings?.whiteboard === false)
  const ptsBefore = host.messages.filter(m => m.t === 'pt').length
  const strokeId = crypto.randomUUID()
  send(student, { t: 'pt', id: strokeId, c: 'fg', w: 3, pts: [[0.2, 0.2], [0.3, 0.3]] }); await sleep(250)
  ok('a member cannot draw on the board while the board gate is closed', host.messages.filter(m => m.t === 'pt').length === ptsBefore)
  send(host, { t: 'pt', id: strokeId, c: 'fg', w: 3, pts: [[0.2, 0.2], [0.3, 0.3]] }); await sleep(250)
  ok('the host can still draw while the board gate is closed', student.messages.some(m => m.t === 'pt' && m.id === strokeId))
  send(student, { t: 'board_edit', action: 'delete', id: strokeId }); await sleep(250)
  ok('a member cannot delete board objects while the board gate is closed', !host.messages.some(m => m.t === 'board_edit' && m.action === 'delete' && m.id === strokeId))
  settings(host, { whiteboard: true })
  await waitFor(() => last(student, m => m.t === 'settings')?.settings?.whiteboard === true)
  const memberStroke = crypto.randomUUID()
  send(student, { t: 'pt', id: memberStroke, c: 'fg', w: 3, pts: [[0.4, 0.4], [0.5, 0.5]] }); await sleep(250)
  ok('a member can draw again after the board gate reopens', host.messages.some(m => m.t === 'pt' && m.id === memberStroke))

  // ---- everything closed: nothing can be published by the member
  settings(host, { microphone: false, camera: false, screenShare: false })
  await sleep(250)
  await publish(true, true)
  send(student, { t: 'share', on: true, sid: 'screen-3' }); await sleep(250)
  ok('with every gate closed the member can neither speak, show video nor share', mediaFor(studentId)?.micOn === false && mediaFor(studentId)?.camOn === false && last(host, m => m.t === 'share' && m.id === studentId)?.on === false)

  // ---- a burst of ICE candidates and pen points must not swallow control messages (renegotiation + fast drawing)
  settings(host, { microphone: false, camera: false, screenShare: false, chat: true, whiteboard: true })
  await sleep(250)
  const sentBefore = student.messages.length
  for (let i = 0; i < 400; i++) send(student, { t: 'sig', to: hostId, data: { cand: { candidate: `candidate:${i} 1 udp 2122265343 10.0.0.1 ${10000 + i} typ host`, sdpMid: '0', sdpMLineIndex: 0 } } })
  for (let i = 0; i < 200; i++) send(student, { t: 'pt', id: crypto.randomUUID(), c: 'fg', w: 3, pts: [[0.2, 0.2], [0.3, 0.3]] })
  send(student, { t: 'chat', text: 'پیام بعد از هجوم کاندیدها' })
  send(student, { t: 'permission_request', kind: 'microphone' })
  ok('control messages survive a burst of ICE candidates and board points', await waitFor(() => student.messages.slice(sentBefore).some(m => m.t === 'permission_request_sent' && m.kind === 'microphone') && host.messages.some(m => m.t === 'chat' && m.c?.text === 'پیام بعد از هجوم کاندیدها')))
} catch (error) {
  failures++
  console.log('FAIL harness:', error)
} finally {
  for (const ws of sockets) ws.terminate()
  server.kill()
  await new Promise(resolve => server.once('exit', resolve))
  fs.rmSync(dataDirectory, { recursive: true, force: true })
}
if (failures) { console.log(`\n${failures} FAILED\n${serverOutput.slice(-800)}`); process.exit(1) }
console.log('\nALL MASTER-MUTE CHECKS PASSED')
