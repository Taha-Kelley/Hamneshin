// Run with: node test/student-rosters.mjs
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import WebSocket from 'ws'

// test fixtures for room/account passwords (not real credentials)
const TEST_PW = 'strong-class-password'

const serverDirectory = fileURLToPath(new URL('..', import.meta.url))
const serverPath = fileURLToPath(new URL('../server.js', import.meta.url))
const dataDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'meet-room-student-rosters-'))
const portProbe = net.createServer()
await new Promise((resolve, reject) => portProbe.once('error', reject).listen(0, '127.0.0.1', resolve))
const port = portProbe.address().port
await new Promise((resolve, reject) => portProbe.close(error => error ? reject(error) : resolve()))
const HOST = `127.0.0.1:${port}`
const HTTP = `http://${HOST}`
const serverEnv = { ...process.env, NODE_ENV: 'development', DEV_ADMIN_BYPASS: '1', PORT: String(port), BIND_HOST: '127.0.0.1', DATA_DIR: dataDirectory, GRACE_MS: '100' }
for (const key of ['SECURE_FILE', 'TLS_CERT', 'TLS_KEY', 'LIVEKIT_URL', 'LIVEKIT_API_URL', 'LIVEKIT_API_KEY', 'LIVEKIT_API_SECRET']) delete serverEnv[key]
const server = spawn(process.execPath, [serverPath], { cwd: serverDirectory, env: serverEnv, stdio: ['ignore', 'pipe', 'pipe'] })
let serverOutput = ''
server.stdout.setEncoding('utf8').on('data', data => { serverOutput += data })
server.stderr.setEncoding('utf8').on('data', data => { serverOutput += data })
const sockets = new Set()
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const waitFor = async (predicate, timeout = 5000) => {
  const end = Date.now() + timeout
  while (Date.now() < end) {
    if (predicate()) return true
    await sleep(10)
  }
  return predicate()
}
const json = async (url, { cookie, ...init } = {}) => {
  const response = await fetch(`${HTTP}${url}`, {
    ...init,
    headers: {
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
      ...init.headers,
    },
  })
  return { response, data: await response.json() }
}
const connect = cookie => new Promise((resolve, reject) => {
  const ws = new WebSocket(`ws://${HOST}/ws`, cookie ? { headers: { Cookie: cookie } } : {})
  ws.messages = []
  ws.on('message', data => ws.messages.push(JSON.parse(data)))
  ws.once('open', () => { sockets.add(ws); resolve(ws) })
  ws.on('close', () => sockets.delete(ws))
  ws.once('error', reject)
})
const joinMessage = async (ws, message) => {
  ws.send(JSON.stringify(message))
  const ready = await waitFor(() => ws.messages.some(item => item.t === 'welcome' || item.t === 'join_result'))
  assert.equal(ready, true, 'join response should arrive')
  return ws.messages.find(item => item.t === 'welcome' || item.t === 'join_result')
}
const api = async (url, init) => {
  const result = await json(url, init)
  assert.ok(result.response.ok, `${url} returned ${result.response.status}: ${result.data.error || ''}`)
  return result
}
let ready = false
try {
  const deadline = Date.now() + 20000
  while (Date.now() < deadline) {
    if (server.exitCode !== null) throw new Error(`Local test server exited:\n${serverOutput}`)
    try {
      const response = await fetch(`${HTTP}/healthz`)
      if (response.ok) { ready = true; break }
    } catch { /* Wait for the local server to bind. */ }
    await sleep(100)
  }
  assert.equal(ready, true, `Local test server did not start:\n${serverOutput}`)

  const admin = await api('/api/session')
  assert.equal(admin.data.user?.role, 'admin')
  const password = () => `Initial-${crypto.randomBytes(18).toString('hex')}`
  const firstTeacherName = `teacher-${crypto.randomBytes(5).toString('hex')}`
  const secondTeacherName = `teacher-${crypto.randomBytes(5).toString('hex')}`
  const firstTeacherPassword = password()
  const secondTeacherPassword = password()
  const firstTeacher = (await api('/api/admin/teachers', {
    method: 'POST', body: JSON.stringify({ username: firstTeacherName, name: 'معلم اول', password: firstTeacherPassword }),
  })).data.teacher
  const secondTeacher = (await api('/api/admin/teachers', {
    method: 'POST', body: JSON.stringify({ username: secondTeacherName, name: 'معلم دوم', password: secondTeacherPassword }),
  })).data.teacher
  const teacherLogin = await api('/api/login', {
    method: 'POST', body: JSON.stringify({ username: firstTeacherName, password: firstTeacherPassword }),
  })
  const unconfirmedTeacherCookie = teacherLogin.response.headers.get('set-cookie')?.split(';', 1)[0]
  assert.equal(teacherLogin.data.user.mustChangePassword, true)
  const forcedChangeHost = await connect(unconfirmedTeacherCookie)
  assert.equal((await joinMessage(forcedChangeHost, { t: 'join', room: 'forbidden', create: true, name: 'معلم', password: TEST_PW })).status, 'password_change_required')
  assert.equal((await json('/api/meetings', { cookie: unconfirmedTeacherCookie })).response.status, 403)
  const confirmedTeacherPassword = password()
  const passwordChanged = await api('/api/auth/password', {
    method: 'POST', cookie: unconfirmedTeacherCookie, body: JSON.stringify({ password: confirmedTeacherPassword }),
  })
  const teacherCookie = passwordChanged.response.headers.get('set-cookie')?.split(';', 1)[0]
  assert.equal(passwordChanged.data.user.mustChangePassword, false)

  const classRoom = `roster-${crypto.randomUUID().replaceAll('-', '').slice(0, 20)}`
  const host = await connect(teacherCookie)
  assert.ok((await joinMessage(host, { t: 'join', room: classRoom, create: true, name: 'معلم', password: TEST_PW })).host)

  const studentPassword = password()
  const studentName = `student-${crypto.randomBytes(5).toString('hex')}`
  const createdStudent = await api('/api/teacher/students', {
    method: 'POST', cookie: teacherCookie,
    body: JSON.stringify({
      username: studentName, name: 'دانش‌آموز مجاز', password: studentPassword,
      teacherIds: [secondTeacher.id],
    }),
  })
  const student = createdStudent.data.student
  assert.equal(student.mustChangePassword, true)
  assert.deepEqual(student.teacherIds, [firstTeacher.id], 'teacher-created accounts must only join their creator’s roster')
  const teacherRoster = await api('/api/students', { cookie: teacherCookie })
  assert.ok(teacherRoster.data.students.some(item => item.id === student.id))
  assert.equal((await json('/api/admin/teachers', { cookie: teacherCookie })).response.status, 403)

  const studentLogin = await api('/api/login', {
    method: 'POST', body: JSON.stringify({ username: studentName, password: studentPassword }),
  })
  const unconfirmedStudentCookie = studentLogin.response.headers.get('set-cookie')?.split(';', 1)[0]
  assert.equal(studentLogin.data.user.role, 'student')
  assert.equal((await json('/api/students', { cookie: unconfirmedStudentCookie })).response.status, 403)
  assert.equal((await json('/api/student/attendance', { cookie: unconfirmedStudentCookie })).response.status, 403)
  assert.equal((await json('/api/student/attendance', { cookie: teacherCookie })).response.status, 403)
  const unconfirmedStudent = await connect(unconfirmedStudentCookie)
  assert.equal((await joinMessage(unconfirmedStudent, { t: 'join', room: classRoom, name: 'جعلی' })).status, 'password_change_required')
  const confirmedStudentPassword = password()
  const studentPasswordChanged = await api('/api/auth/password', {
    method: 'POST', cookie: unconfirmedStudentCookie,
    body: JSON.stringify({ password: confirmedStudentPassword }),
  })
  const studentCookie = studentPasswordChanged.response.headers.get('set-cookie')?.split(';', 1)[0]
  assert.equal(studentPasswordChanged.data.user.mustChangePassword, false)
  assert.equal((await json('/api/meetings', { cookie: studentCookie })).response.status, 403)
  const studentSocket = await connect(studentCookie)
  const studentWelcome = await joinMessage(studentSocket, { t: 'join', room: classRoom, name: 'نام جعلی' })
  assert.ok(studentWelcome.id, 'rostered student should join directly')
  assert.equal(studentWelcome.host, false)
  const studentAttendance = await api('/api/student/attendance', { cookie: studentCookie })
  assert.equal(studentAttendance.data.meetings.find(meeting => meeting.room === classRoom)?.attended, true)
  assert.equal((await joinMessage(await connect(studentCookie), {
    t: 'join', room: `student-room-${crypto.randomUUID().replaceAll('-', '').slice(0, 20)}`, create: true, name: 'دانش‌آموز', password: TEST_PW,
  })).status, 'role_required')

  const otherStudentName = `student-${crypto.randomBytes(5).toString('hex')}`
  const otherStudentPassword = password()
  const otherStudent = (await api('/api/admin/students', {
    method: 'POST',
    body: JSON.stringify({
      username: otherStudentName, name: 'دانش‌آموز مهمان', password: otherStudentPassword,
      teacherIds: [secondTeacher.id],
    }),
  })).data.student
  assert.deepEqual(otherStudent.teacherIds, [secondTeacher.id])
  const updatedTeacherRoster = await api('/api/students', { cookie: teacherCookie })
  assert.equal(updatedTeacherRoster.data.students.some(item => item.id === otherStudent.id), false)
  assert.equal((await json(`/api/teacher/students/${otherStudent.id}`, { method: 'DELETE', cookie: teacherCookie })).response.status, 404)
  assert.equal((await api('/api/students')).data.students.some(item => item.id === otherStudent.id), true)
  const otherLogin = await api('/api/login', {
    method: 'POST', body: JSON.stringify({ username: otherStudentName, password: otherStudentPassword }),
  })
  const otherCookie = otherLogin.response.headers.get('set-cookie')?.split(';', 1)[0]
  const otherPasswordChange = await api('/api/auth/password', {
    method: 'POST', cookie: otherCookie, body: JSON.stringify({ password: password() }),
  })
  const otherStudentSocket = await connect(otherPasswordChange.response.headers.get('set-cookie')?.split(';', 1)[0])
  assert.equal((await joinMessage(otherStudentSocket, { t: 'join', room: classRoom, name: 'دانش‌آموز مهمان' })).status, 'approval_required')
  otherStudentSocket.send(JSON.stringify({ t: 'request' }))
  assert.equal(await waitFor(() => host.messages.some(item => item.t === 'admission_request' && item.name === 'دانش‌آموز مهمان')), true)
  const request = host.messages.find(item => item.t === 'admission_request' && item.name === 'دانش‌آموز مهمان')
  host.send(JSON.stringify({ t: 'admission_decision', requestId: request.requestId, allow: true }))
  assert.equal(await waitFor(() => otherStudentSocket.messages.some(item => item.t === 'welcome')), true)
  host.close()
  assert.equal(await waitFor(() => studentSocket.messages.some(item => item.t === 'host' && item.id === null)), true)
  const returningStudent = await connect(studentCookie)
  const returningWelcome = await joinMessage(returningStudent, { t: 'join', room: classRoom, name: 'دانش‌آموز' })
  assert.equal(returningWelcome.host, false, 'a student must not become host when the teacher leaves')
  assert.deepEqual(returningWelcome.permissions, { microphone: null, camera: null, screenShare: null })

  console.log('PASS  password-change enforcement, student account roles, teacher rosters, direct admission, and host approval')
} finally {
  for (const ws of sockets) ws.close()
  if (server.exitCode === null) {
    server.kill()
    await new Promise(resolve => server.once('exit', resolve))
  }
  fs.rmSync(dataDirectory, { recursive: true, force: true })
}
