import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import WebSocket from 'ws'

// test fixtures for room/account passwords (not real credentials)
const TEST_PW = 'secure-room-password'

const serverDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hamneshin-production-'))
const secureFile = path.join(dataDir, 'secure')
const username = `admin-${crypto.randomBytes(6).toString('hex')}`
const password = crypto.randomBytes(24).toString('base64url')
const reservePort = async () => {
  const listener = http.createServer()
  await new Promise(resolve => listener.listen(0, '127.0.0.1', resolve))
  const { port } = listener.address()
  await new Promise(resolve => listener.close(resolve))
  return port
}
const json = async (port, route, init = {}) => {
  const response = await fetch(`http://127.0.0.1:${port}${route}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init.headers },
  })
  return { response, data: await response.json() }
}
const waitForServer = async (child, port) => {
  const end = Date.now() + 10000
  while (Date.now() < end) {
    if (child.exitCode !== null) throw new Error(`server exited early: ${child.stderrText}`)
    try { if ((await fetch(`http://127.0.0.1:${port}/healthz`)).ok) return } catch {}
    await new Promise(resolve => setTimeout(resolve, 50))
  }
  throw new Error(`server did not become ready: ${child.stderrText}`)
}
const startServer = async port => {
  const child = spawn(process.execPath, ['server.js'], {
    cwd: serverDir,
    stdio: ['ignore', 'ignore', 'pipe'],
    env: {
      ...process.env, NODE_ENV: 'production', PORT: String(port), BIND_HOST: '127.0.0.1',
      DATA_DIR: dataDir, SECURE_FILE: secureFile, MAX_PEERS: '100', GRACE_MS: '100', ACCESS_CODE: '',
    },
  })
  child.stderrText = ''
  child.stderr.setEncoding('utf8').on('data', text => { child.stderrText += text })
  await waitForServer(child, port)
  return child
}
const stopServer = child => new Promise(resolve => {
  if (!child || child.exitCode !== null) return resolve()
  child.once('exit', resolve)
  child.kill('SIGTERM')
})
let child
let socket

try {
  fs.writeFileSync(secureFile, JSON.stringify({ username, name: 'مدیر آزمایش', password }), { mode: 0o600 })
  const port = await reservePort()
  child = await startServer(port)

  const anonymous = await json(port, '/api/session')
  assert.equal(anonymous.data.user, null, 'production must not provide a development admin bypass')
  const denied = await json(port, '/api/admin/teachers', { method: 'POST', body: '{}' })
  assert.equal(denied.response.status, 403, 'anonymous teacher creation must be rejected')

  const login = await json(port, '/api/login', { method: 'POST', body: JSON.stringify({ username, password }) })
  assert.equal(login.response.status, 200, 'seed admin can sign in')
  const cookie = login.response.headers.get('set-cookie')?.split(';')[0]
  assert.match(login.response.headers.get('set-cookie') || '', /HttpOnly/i)
  assert.ok(cookie)

  const room = `production_${Date.now().toString(36)}`
  socket = new WebSocket(`ws://127.0.0.1:${port}/ws`, { headers: { Cookie: cookie } })
  const messages = []
  socket.on('message', data => messages.push(JSON.parse(data)))
  await new Promise((resolve, reject) => {
    socket.once('open', resolve)
    socket.once('error', reject)
  })
  socket.send(JSON.stringify({ t: 'join', room, name: 'مدیر', create: true, password: TEST_PW }))
  const end = Date.now() + 5000
  while (Date.now() < end && !messages.some(message => message.t === 'welcome' || message.t === 'join_result')) {
    await new Promise(resolve => setTimeout(resolve, 10))
  }
  assert.ok(messages.some(message => message.t === 'welcome' && message.host), 'authenticated admin can create a room')

  const report = await json(port, '/api/meetings', { headers: { Cookie: cookie } })
  assert.equal(report.data.meetings.length, 1)
  assert.equal(report.data.meetings[0].participants[0].name, 'مدیر آزمایش')   // names come from the account, never from what was typed
  socket.close()
  socket = null
  await new Promise(resolve => setTimeout(resolve, 350))
  const attendance = await json(port, '/api/meetings', { headers: { Cookie: cookie } })
  assert.ok(attendance.data.meetings[0].participants[0].leftAt, 'departure should end attendance')

  const storedSeed = JSON.parse(fs.readFileSync(secureFile, 'utf8'))
  assert.equal(storedSeed.password, undefined, 'plaintext seed password must be removed')
  assert.equal(storedSeed.algorithm, 'scrypt')
  await stopServer(child)
  child = await startServer(port)
  const resumedLogin = await json(port, '/api/login', { method: 'POST', body: JSON.stringify({ username, password }) })
  assert.equal(resumedLogin.response.status, 200, 'hashed secure file must support production restart')
  assert.equal((await json(port, '/api/meetings', { headers: { Cookie: cookie } })).data.meetings.length, 1)

  const rotatedPassword = crypto.randomBytes(24).toString('base64url')
  fs.writeFileSync(secureFile, JSON.stringify({ username, name: 'مدیر آزمایش', password: rotatedPassword }), { mode: 0o600 })
  await stopServer(child)
  child = await startServer(port)
  const revokedSession = await json(port, '/api/session', { headers: { Cookie: cookie } })
  assert.equal(revokedSession.data.user, null, 'bootstrap credential rotation must revoke existing admin sessions')
  const oldCredentialLogin = await json(port, '/api/login', { method: 'POST', body: JSON.stringify({ username, password }) })
  assert.equal(oldCredentialLogin.response.status, 401, 'rotated bootstrap password must reject old credentials')
  const rotatedLogin = await json(port, '/api/login', { method: 'POST', body: JSON.stringify({ username, password: rotatedPassword }) })
  assert.equal(rotatedLogin.response.status, 200, 'rotated bootstrap password should authenticate')
  console.log('PASS  production admin login, attendance, unchanged restart persistence, and bootstrap session revocation')
} catch (error) {
  console.error(`FAIL  production auth integration: ${error.message}`)
  process.exitCode = 1
} finally {
  socket?.close()
  await stopServer(child)
  fs.rmSync(dataDir, { recursive: true, force: true })
}
