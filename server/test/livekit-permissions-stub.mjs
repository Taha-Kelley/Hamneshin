// Run with: node test/livekit-permissions-stub.mjs
// Runs the server in LiveKit mode against a STUB of livekit-server-sdk (no media!) and checks which publish sources the
// server grants: room defaults, per-member exceptions/blocks, approved requests, token lifetime and kicks.
// It proves the permission logic and the calls; it does not replace a test against a real LiveKit server.
import crypto from 'node:crypto'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import WebSocket from 'ws'

const serverDirectory = fileURLToPath(new URL('..', import.meta.url))
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'meet-room-lk-stub-'))
fs.mkdirSync(path.join(work, 'server', 'node_modules'), { recursive: true })
fs.mkdirSync(path.join(work, 'client', 'dist'), { recursive: true })
fs.writeFileSync(path.join(work, 'client', 'dist', 'index.html'), '<!doctype html>')
for (const file of ['server.js', 'auth.js', 'package.json']) fs.copyFileSync(path.join(serverDirectory, file), path.join(work, 'server', file))
fs.cpSync(path.join(serverDirectory, 'test', 'stubs', 'livekit-server-sdk'), path.join(work, 'server', 'node_modules', 'livekit-server-sdk'), { recursive: true })
fs.symlinkSync(path.join(serverDirectory, 'node_modules', 'ws'), path.join(work, 'server', 'node_modules', 'ws'), 'dir')
const dataDirectory = path.join(work, 'data'); fs.mkdirSync(dataDirectory)
const adminPassword = `Admin-${crypto.randomBytes(10).toString('hex')}`
fs.writeFileSync(path.join(dataDirectory, 'secure'), JSON.stringify({ username: 'admin', name: 'مدیر', password: adminPassword }))
const stubLog = path.join(work, 'lk.log'); fs.writeFileSync(stubLog, '')
const probe = net.createServer()
await new Promise((resolve, reject) => probe.once('error', reject).listen(0, '127.0.0.1', resolve))
const port = probe.address().port
await new Promise(resolve => probe.close(resolve))
const HOST = `127.0.0.1:${port}`, HTTP = `http://${HOST}`
const env = { ...process.env, NODE_ENV: 'development', PORT: String(port), BIND_HOST: '127.0.0.1', DATA_DIR: dataDirectory, LK_STUB_LOG: stubLog,
  LIVEKIT_URL: 'ws://127.0.0.1:7880', LIVEKIT_API_URL: 'http://127.0.0.1:7880', LIVEKIT_API_KEY: 'devkey', LIVEKIT_API_SECRET: 'x'.repeat(40) }
for (const key of ['SECURE_FILE', 'DEV_ADMIN_BYPASS', 'TLS_CERT', 'TLS_KEY']) delete env[key]
const server = spawn(process.execPath, [path.join(work, 'server', 'server.js')], { cwd: path.join(work, 'server'), env, stdio: ['ignore', 'pipe', 'pipe'] })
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
const calls = () => fs.readFileSync(stubLog, 'utf8').split('\n').filter(Boolean).map(line => JSON.parse(line))
const lastSources = identity => calls().filter(c => c.call === 'updateParticipant' && c.identity === identity).at(-1)?.sources
const names = sources => (sources || []).map(source => ({ 1: 'camera', 2: 'microphone', 3: 'share', 4: 'shareAudio' })[source]).join(',')
const verifier = crypto.randomBytes(32).toString('base64url')
const room = `lk_${crypto.randomUUID().replaceAll('-', '').slice(0, 20)}`

try {
  const admin = await loginFresh('admin', adminPassword)
  const teacherPassword = `Init-${crypto.randomBytes(10).toString('hex')}`, studentPassword = `Init-${crypto.randomBytes(10).toString('hex')}`
  const teacher = await api('/api/admin/teachers', { method: 'POST', cookie: admin, body: JSON.stringify({ username: 'lk_teacher', name: 'معلم', password: teacherPassword }) })
  await api('/api/admin/students', { method: 'POST', cookie: admin, body: JSON.stringify({ username: 'lk_student', name: 'دانش‌آموز', password: studentPassword, teacherIds: [teacher.data.teacher.id] }) })
  const teacherCookie = await loginFresh('lk_teacher', teacherPassword), studentCookie = await loginFresh('lk_student', studentPassword)

  const host = await connect(teacherCookie)
  send(host, { t: 'join', room, name: 'x', create: true, e2eeVerifier: verifier })
  await waitFor(() => find(host, m => m.t === 'welcome'))
  const student = await connect(studentCookie)
  send(student, { t: 'join', room, name: 'x', e2eeVerifier: verifier })
  await waitFor(() => find(student, m => m.t === 'welcome'))
  const studentId = find(student, m => m.t === 'welcome').id
  ok('the media token lives long enough for a full class', calls().filter(c => c.call === 'token').every(c => c.ttl === '8h'))

  send(student, { t: 'media_ready' })
  await waitFor(() => find(student, m => m.t === 'media_ready_ack'))
  ok('by default a member may publish nothing', lastSources(studentId)?.length === 0)
  send(host, { t: 'participant_permissions', targetId: studentId, permissions: { microphone: true, camera: null, screenShare: null } })
  await waitFor(() => names(lastSources(studentId)) === 'microphone')
  ok('an exception for the microphone is sent to the SFU although the room switch is off', names(lastSources(studentId)) === 'microphone')
  send(host, { t: 'settings', settings: { chat: true, microphone: true, camera: true, screenShare: false, whiteboard: true, openJoin: false } })
  await waitFor(() => names(lastSources(studentId)) === 'camera,microphone' || names(lastSources(studentId)) === 'microphone,camera')
  ok('opening the room adds the camera and keeps the exception', ['camera,microphone', 'microphone,camera'].includes(names(lastSources(studentId))))
  send(host, { t: 'participant_permissions', targetId: studentId, permissions: { microphone: false, camera: null, screenShare: null } })
  await waitFor(() => names(lastSources(studentId)) === 'camera')
  ok('blocking one member removes only the microphone', names(lastSources(studentId)) === 'camera')
  send(host, { t: 'settings', settings: { chat: true, microphone: false, camera: false, screenShare: false, whiteboard: true, openJoin: false } })
  send(host, { t: 'participant_permissions', targetId: studentId, permissions: { microphone: null, camera: null, screenShare: null } })
  await waitFor(() => (lastSources(studentId) || []).length === 0)
  ok('closing the room-wide camera switch clears the camera source at the SFU', (lastSources(studentId) || []).length === 0)
  // master mute: an individual grant made while the room is open is revoked when the room-wide switch closes
  send(host, { t: 'settings', settings: { chat: true, microphone: true, camera: false, screenShare: false, whiteboard: true, openJoin: false } })
  send(host, { t: 'participant_permissions', targetId: studentId, permissions: { microphone: true, camera: null, screenShare: null } })
  await waitFor(() => names(lastSources(studentId)) === 'microphone')
  send(host, { t: 'settings', settings: { chat: true, microphone: false, camera: false, screenShare: false, whiteboard: true, openJoin: false } })
  await waitFor(() => (lastSources(studentId) || []).length === 0)
  ok('turning the room-wide microphone off revokes the member exception at the SFU',
    (lastSources(studentId) || []).length === 0 && student.messages.filter(m => m.t === 'participant_permissions').at(-1)?.permissions?.microphone === null)
  await sleep(300)
  send(student, { t: 'permission_request', kind: 'screenShare' })
  const request = await waitFor(() => find(host, m => m.t === 'permission_request')) && find(host, m => m.t === 'permission_request')
  send(host, { t: 'permission_decision', requestId: request.requestId, allow: true })
  await waitFor(() => names(lastSources(studentId)).includes('share'))
  ok('an approved screen-share request grants the share sources', names(lastSources(studentId)) === 'share,shareAudio')
  send(host, { t: 'remove_peer', targetId: studentId })
  ok('removing a member removes them from the SFU too', await waitFor(() => calls().some(c => c.call === 'removeParticipant' && c.identity === studentId)))
} catch (error) {
  failures++
  console.log('FAIL harness:', error)
} finally {
  for (const ws of sockets) ws.terminate()
  server.kill()
  await new Promise(resolve => server.once('exit', resolve))
  fs.rmSync(work, { recursive: true, force: true })
}
if (failures) { console.log(`\n${failures} FAILED\n${serverOutput.slice(-800)}`); process.exit(1) }
console.log('\nALL LIVEKIT PERMISSION CHECKS (STUB SDK) PASSED')
