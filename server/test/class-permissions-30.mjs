// Run with: node test/class-permissions-30.mjs
import crypto from 'node:crypto'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import WebSocket from 'ws'

// test fixtures for room/account passwords (not real credentials)
const TEST_PW = 'class-password-30'

const serverDirectory = fileURLToPath(new URL('..', import.meta.url))
const serverPath = fileURLToPath(new URL('../server.js', import.meta.url))
const dataDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'meet-room-class-permissions-'))
const portProbe = net.createServer()
await new Promise((resolve, reject) => portProbe.once('error', reject).listen(0, '127.0.0.1', resolve))
const port = portProbe.address().port
await new Promise((resolve, reject) => portProbe.close(error => error ? reject(error) : resolve()))
const HOST = `127.0.0.1:${port}`
const HTTP = `http://${HOST}`
const serverEnv = { ...process.env, NODE_ENV: 'development', DEV_ADMIN_BYPASS: '1', MESH_MEMBER_MEDIA: '0', PORT: String(port), BIND_HOST: '127.0.0.1', MAX_PEERS: '32', MAX_CONN_PER_IP: '50', DATA_DIR: dataDirectory, ACCESS_CODE: '' }
for (const key of ['SECURE_FILE', 'TLS_CERT', 'TLS_KEY', 'LIVEKIT_URL', 'LIVEKIT_API_URL', 'LIVEKIT_API_KEY', 'LIVEKIT_API_SECRET']) delete serverEnv[key]
const server = spawn(process.execPath, [serverPath], { cwd: serverDirectory, env: serverEnv, stdio: ['ignore', 'pipe', 'pipe'] })
let serverOutput = ''
server.stdout.setEncoding('utf8').on('data', data => { serverOutput += data })
server.stderr.setEncoding('utf8').on('data', data => { serverOutput += data })
const startupDeadline = Date.now() + 20000
let serverReady = false
while (Date.now() < startupDeadline) {
  if (server.exitCode !== null) {
    fs.rmSync(dataDirectory, { recursive: true, force: true })
    throw new Error(`Local test server exited before starting:\n${serverOutput}`)
  }
  try {
    const response = await fetch(`${HTTP}/healthz`)
    if (response.ok) { serverReady = true; break }
  } catch { /* Wait for the local server to bind. */ }
  await new Promise(resolve => setTimeout(resolve, 100))
}
if (!serverReady) {
  server.kill()
  await new Promise(resolve => server.once('exit', resolve))
  fs.rmSync(dataDirectory, { recursive: true, force: true })
  throw new Error(`Local test server did not start:\n${serverOutput}`)
}
const room = `class_${crypto.randomUUID().replaceAll('-', '').slice(0, 24)}`
const teacherName = `teacher_${crypto.randomUUID().replaceAll('-', '').slice(0, 12)}`
const teacherPassword = `Teacher-${crypto.randomBytes(18).toString('hex')}`
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const ok = (label, condition) => {
  console.log(`${condition ? 'PASS' : 'FAIL'} ${label}`)
  if (!condition) failures++
}
let failures = 0
const sockets = new Set()
let teacherId

const api = async (path, { cookie, ...init } = {}) => {
  const response = await fetch(`${HTTP}${path}`, {
    ...init,
    headers: {
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
      ...init.headers,
    },
  })
  const data = await response.json()
  if (!response.ok) throw new Error(`${path}: ${response.status} ${data.error || ''}`)
  return { data, response }
}
const waitFor = async (predicate, timeout = 10000) => {
  const end = Date.now() + timeout
  while (Date.now() < end) {
    if (predicate()) return true
    await sleep(10)
  }
  return predicate()
}
const connect = cookie => new Promise((resolve, reject) => {
  const ws = new WebSocket(`ws://${HOST}/ws`, cookie ? { headers: { Cookie: cookie } } : {})
  ws.messages = []
  ws.on('message', data => ws.messages.push(JSON.parse(data)))
  ws.once('open', () => { sockets.add(ws); resolve(ws) })
  ws.on('close', () => sockets.delete(ws))
  ws.once('error', reject)
})
const join = async (ws, name, create = false) => {
  ws.send(JSON.stringify({
    t: 'join', room, name, create,
    ...(create ? { password: TEST_PW } : { password: TEST_PW }),
  }))
  const ready = await waitFor(() => ws.messages.some(message => message.t === 'welcome' || message.t === 'join_result'))
  if (!ready) throw new Error(`${name} join timed out`)
  const rejected = ws.messages.find(message => message.t === 'join_result')
  if (rejected) throw new Error(`${name} was rejected: ${rejected.status}`)
  return ws.messages.find(message => message.t === 'welcome')
}
const send = (ws, message) => ws.send(JSON.stringify(message))
const allPermissions = { microphone: true, camera: true, screenShare: true }
const outboundSdp = 'v=0\r\nm=audio 9 UDP/TLS/RTP/SAVPF 111\r\na=sendonly\r\nm=video 9 UDP/TLS/RTP/SAVPF 96\r\na=sendonly\r\n'
const receiveOnlySdp = 'v=0\r\nm=audio 9 UDP/TLS/RTP/SAVPF 111\r\na=recvonly\r\nm=video 9 UDP/TLS/RTP/SAVPF 96\r\na=recvonly\r\n'

let teacherCookie
try {
  const adminSession = await api('/api/session')
  ok('local development session identifies the administrator', adminSession.data.user?.role === 'admin')
  const created = await api('/api/admin/teachers', {
    method: 'POST',
    body: JSON.stringify({ username: teacherName, name: 'معلم آزمایشی', password: teacherPassword }),
  })
  teacherId = created.data.teacher.id
  const login = await api('/api/login', {
    method: 'POST',
    body: JSON.stringify({ username: teacherName, password: teacherPassword }),
  })
  const initialTeacherCookie = login.response.headers.get('set-cookie')?.split(';', 1)[0]
  const initialTeacherSession = await api('/api/session', { cookie: initialTeacherCookie })
  const changedTeacherPassword = await api('/api/auth/password', {
    method: 'POST',
    cookie: initialTeacherCookie,
    body: JSON.stringify({ password: `Changed-${crypto.randomBytes(18).toString('hex')}` }),
  })
  teacherCookie = changedTeacherPassword.response.headers.get('set-cookie')?.split(';', 1)[0]
  ok('new teacher must change the initial password before hosting',
    initialTeacherSession.data.user?.mustChangePassword === true && changedTeacherPassword.data.user?.mustChangePassword === false)
  const teacherSession = await api('/api/session', { cookie: teacherCookie })
  ok('administrator can provision a teacher who can host a class', teacherSession.data.user?.role === 'teacher')

  const host = await connect(teacherCookie)
  const hostWelcome = await join(host, 'معلم', true)
  ok('teacher receives host access and media permissions', hostWelcome.host === true && JSON.stringify(hostWelcome.permissions) === JSON.stringify(allPermissions))

  const students = []
  for (let index = 1; index <= 30; index++) {
    const ws = await connect()
    const welcome = await join(ws, `دانش‌آموز ${index}`)
    students.push({ ws, id: welcome.id, welcome })
  }
  ok('30 students can join the same teacher-led class', students.length === 30 && students.every(student => !student.welcome.host))
  ok('students start with microphone, camera, and screen sharing denied (they follow the room defaults, which are off)',
    students.every(student => JSON.stringify(student.welcome.permissions) === JSON.stringify({
      microphone: null, camera: null, screenShare: null,
    })) && [hostWelcome.settings.microphone, hostWelcome.settings.camera, hostWelcome.settings.screenShare].every(value => value === false))

  const signalTarget = students[1]
  const hostSignalOffset = host.messages.length
  send(host, { t: 'sig', to: signalTarget.id, data: { desc: { type: 'offer', sdp: outboundSdp } } })
  const hostOfferDelivered = await waitFor(() => signalTarget.ws.messages.some(message =>
    message.t === 'sig' && message.from === hostWelcome.id && message.data?.desc?.type === 'offer'))
  send(signalTarget.ws, { t: 'sig', to: hostWelcome.id, data: { desc: { type: 'answer', sdp: receiveOnlySdp } } })
  const receiveOnlyAnswerDelivered = await waitFor(() => host.messages.some(message =>
    message.t === 'sig' && message.from === signalTarget.id && message.data?.desc?.type === 'answer'))
  const blockedSignalOffset = signalTarget.ws.messages.length
  send(signalTarget.ws, { t: 'sig', to: hostWelcome.id, data: { desc: { type: 'offer', sdp: outboundSdp } } })
  const blockedOffer = await waitFor(() => signalTarget.ws.messages.slice(blockedSignalOffset).some(message =>
    message.t === 'media_warning' && message.status === 'peer_mesh_media_blocked'))
  ok('mesh mode allows receive-only student negotiation but blocks student media offers',
    hostOfferDelivered && receiveOnlyAnswerDelivered && blockedOffer &&
    !host.messages.slice(hostSignalOffset).some(message => message.t === 'sig' && message.from === signalTarget.id && message.data?.desc?.type === 'offer'))

  for (const student of students) {
    send(student.ws, { t: 'media', mic: true, cam: true })
    send(student.ws, { t: 'share', on: true, sid: `attempt-${student.id}` })
  }
  await sleep(300)
  ok('unapproved media and screen-share requests are rejected by the server',
    students.every(student =>
      !host.messages.some(message => message.t === 'media' && message.id === student.id && (message.micOn || message.camOn)) &&
      !host.messages.some(message => message.t === 'share' && message.id === student.id && message.on)))

  const approved = students[0]
  send(host, { t: 'participant_permissions', targetId: approved.id, permissions: allPermissions })
  const permissionDelivered = await waitFor(() => approved.ws.messages.some(message =>
    message.t === 'participant_permissions' && message.permissions?.microphone && message.permissions?.camera && message.permissions?.screenShare))
  const approvedHostOffset = host.messages.length
  const approvedMessageOffset = approved.ws.messages.length
  send(approved.ws, { t: 'media', mic: true, cam: true })
  send(approved.ws, { t: 'share', on: true, sid: `approved-${approved.id}` })
  send(approved.ws, { t: 'sig', to: hostWelcome.id, data: { desc: { type: 'offer', sdp: outboundSdp } } })
  const blockedApprovedMedia = await waitFor(() => approved.ws.messages.slice(approvedMessageOffset).some(message =>
    message.t === 'media_warning' && message.status === 'peer_mesh_media_blocked'))
  await sleep(100)
  ok('mesh mode blocks direct student media publication even after a teacher grant',
    permissionDelivered && blockedApprovedMedia &&
    !host.messages.slice(approvedHostOffset).some(message =>
      (message.t === 'sig' && message.from === approved.id) ||
      (message.t === 'media' && message.id === approved.id && (message.micOn || message.camOn)) ||
      (message.t === 'share' && message.id === approved.id && message.on)))

  const revokeOffset = approved.ws.messages.length
  const revokeHostOffset = host.messages.length
  send(host, { t: 'participant_permissions', targetId: approved.id, permissions: { ...allPermissions, microphone: false, camera: false, screenShare: false } })
  await waitFor(() => approved.ws.messages.filter(message => message.t === 'participant_permissions').length >= 2)
  send(approved.ws, { t: 'media', mic: true, cam: true })
  send(approved.ws, { t: 'share', on: true, sid: `revoked-${approved.id}` })
  await waitFor(() => host.messages.slice(revokeHostOffset).some(message => message.t === 'media' && message.id === approved.id))
  await sleep(100)
  const latestMedia = host.messages.filter(message => message.t === 'media' && message.id === approved.id).at(-1)
  ok('revoking student permissions keeps mesh publication blocked',
    !!latestMedia && !latestMedia.micOn && !latestMedia.camOn &&
    !host.messages.some(message => message.t === 'share' && message.sid === `revoked-${approved.id}`) &&
    !host.messages.some(message => message.t === 'share' && message.id === approved.id && message.on) &&
    approved.ws.messages.slice(revokeOffset).some(message => message.t === 'media_warning' && message.status === 'peer_mesh_media_blocked'))

  const settingsOffset = signalTarget.ws.messages.length
  send(host, { t: 'settings', settings: { chat: false, microphone: false, camera: false, screenShare: false, whiteboard: false, openJoin: false } })
  const mediaResetDelivered = await waitFor(() => signalTarget.ws.messages.slice(settingsOffset).some(message => message.t === 'media_reset'))
  ok('teacher media-setting changes trigger peer-connection renegotiation', mediaResetDelivered)

  const hostFeatureOffset = signalTarget.ws.messages.length
  send(host, { t: 'media', mic: true, cam: true })
  send(host, { t: 'share', on: true, sid: 'teacher-screen-share' })
  send(host, { t: 'chat', text: 'پیام معلم با دسترسی‌های محدود' })
  send(host, { t: 'pt', id: 'teacher-board-stroke', c: '#000000', w: 2, pts: [[0.1, 0.1], [0.2, 0.2]] })
  const teacherFeaturesDelivered = await waitFor(() => {
    const messages = signalTarget.ws.messages.slice(hostFeatureOffset)
    return messages.some(message => message.t === 'media' && message.id === hostWelcome.id && message.micOn && message.camOn) &&
      messages.some(message => message.t === 'share' && message.id === hostWelcome.id && message.on && message.sid === 'teacher-screen-share') &&
      messages.some(message => message.t === 'chat' && message.c.text === 'پیام معلم با دسترسی‌های محدود') &&
      messages.some(message => message.t === 'pt' && message.id === 'teacher-board-stroke')
  })
  ok('teacher retains microphone, camera, screen-share, chat, and whiteboard while limiting students',
    teacherFeaturesDelivered)

  const studentBlockedOffset = signalTarget.ws.messages.length
  send(signalTarget.ws, { t: 'chat', text: 'پیام مسدود دانش‌آموز' })
  send(signalTarget.ws, { t: 'pt', id: 'student-board-stroke', c: '#000000', w: 2, pts: [[0.3, 0.3]] })
  await sleep(100)
  ok('disabled room features remain blocked for students',
    !signalTarget.ws.messages.slice(studentBlockedOffset).some(message =>
      message.t === 'chat' && message.c.text === 'پیام مسدود دانش‌آموز' ||
      message.t === 'pt' && message.id === 'student-board-stroke'))

  const teacherReport = await api('/api/meetings', { cookie: teacherCookie })
  const meeting = teacherReport.data.meetings.find(item => item.room === room)
  const adminReport = await api('/api/meetings')
  ok('teacher and administrator reports include all 31 class participants',
    meeting?.participants.length === 31 && adminReport.data.meetings.some(item => item.room === room && item.participants.length === 31))
} catch (error) {
  console.error(error)
  failures++
} finally {
  for (const ws of sockets) ws.close()
  if (teacherId) {
    try { await api(`/api/admin/teachers/${teacherId}`, { method: 'DELETE' }) }
    catch (error) { console.error(`Teacher cleanup failed: ${error.message}`); failures++ }
  }
  server.kill()
  await new Promise(resolve => {
    if (server.exitCode !== null) resolve()
    else server.once('exit', resolve)
  })
  fs.rmSync(dataDirectory, { recursive: true, force: true })
}

console.log(failures ? `\n${failures} checks failed` : '\nALL CLASS PERMISSION CHECKS PASSED')
process.exit(failures ? 1 : 0)
