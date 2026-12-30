// Regression test: room switches, member media defaults and SFU cleanup must not depend on LiveKit health.
// Run: node test/room-resilience.mjs   (starts its own server and a fake LiveKit HTTP API)
import { createHash } from 'node:crypto'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import WebSocket from 'ws'

// test fixtures for room/account passwords (not real credentials)
const TEST_PW = 'secure-password'

const serverDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const waitFor = async (predicate, timeout = 5000) => {
  const end = Date.now() + timeout
  while (Date.now() < end) { if (predicate()) return true; await sleep(10) }
  return predicate()
}
const reservePort = async () => {
  const listener = http.createServer()
  await new Promise(resolve => listener.listen(0, '127.0.0.1', resolve))
  const { port } = listener.address()
  await new Promise(resolve => listener.close(resolve))
  return port
}
const connect = async (url, message) => {
  const ws = new WebSocket(url)
  ws.messages = []
  ws.on('message', data => ws.messages.push(JSON.parse(data)))
  await new Promise((resolve, reject) => { ws.once('open', resolve); ws.once('error', reject) })
  ws.send(JSON.stringify(message))
  await waitFor(() => ws.messages.some(item => item.t === 'welcome' || item.t === 'join_result'))
  return ws
}
const verifier = key => createHash('sha256').update(key).digest('base64url')

const calls = []
let failUpdates = false
const fakeLiveKit = http.createServer((req, res) => {
  let body = ''
  req.setEncoding('utf8')
  req.on('data', chunk => { body += chunk })
  req.on('end', () => {
    const method = req.url.split('/').pop()
    const payload = body ? JSON.parse(body) : {}
    calls.push({ method, ...payload })
    if (failUpdates && method === 'UpdateParticipant') {
      res.writeHead(404, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify({ code: 'not_found', msg: 'participant does not exist' }))
    }
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end('{}')
  })
})
await new Promise(resolve => fakeLiveKit.listen(0, '127.0.0.1', resolve))
const appPort = await reservePort()
const dataDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'meet-room-resilience-'))
const child = spawn(process.execPath, ['server.js'], {
  cwd: serverDir, stdio: 'ignore',
  env: {
    ...process.env, NODE_ENV: 'development', DEV_ADMIN_BYPASS: '1', DATA_DIR: dataDirectory, PORT: String(appPort), MAX_PEERS: '5', MAX_CONN_PER_IP: '20',
    LIVEKIT_URL: 'wss://meet.example.test', LIVEKIT_API_URL: `http://127.0.0.1:${fakeLiveKit.address().port}`,
    LIVEKIT_API_KEY: 'test-key', LIVEKIT_API_SECRET: 'test-secret-with-more-than-32-bytes',
  },
})
const clients = []
let failures = 0
const check = (label, condition) => { console.log(`${condition ? 'PASS' : 'FAIL'} ${label}`); if (!condition) failures++ }

try {
  const end = Date.now() + 10000
  while (Date.now() < end) {
    try { if ((await fetch(`http://127.0.0.1:${appPort}/healthz`)).ok) break } catch { /* still starting */ }
    await sleep(50)
  }
  const url = `ws://127.0.0.1:${appPort}/ws`
  const key = 'resilience-test-media-key-0123456789abcdef'
  const room = `res_${Date.now().toString(36)}`
  const host = await connect(url, { t: 'join', room, name: 'teacher', create: true, password: TEST_PW, e2eeVerifier: verifier(key) })
  const member = await connect(url, { t: 'join', room, name: 'student', password: TEST_PW, e2eeVerifier: verifier(key) })
  clients.push(host, member)
  const hostWelcome = host.messages.find(item => item.t === 'welcome')
  const memberWelcome = member.messages.find(item => item.t === 'welcome')

  check('new rooms keep member microphone, camera and screen sharing closed by default',
    memberWelcome.settings.microphone === false && memberWelcome.settings.camera === false &&
    memberWelcome.settings.screenShare === false && memberWelcome.settings.whiteboard === true &&
    memberWelcome.permissions.microphone !== true && memberWelcome.permissions.camera !== true && memberWelcome.permissions.screenShare !== true)

  host.send(JSON.stringify({ t: 'media_ready' }))
  member.send(JSON.stringify({ t: 'media_ready' }))
  await waitFor(() => host.messages.some(item => item.t === 'media_ready_ack') && member.messages.some(item => item.t === 'media_ready_ack'))
  const memberUpdate = calls.filter(item => item.method === 'UpdateParticipant' && item.identity === memberWelcome.id).at(-1)
  check('student LiveKit permission: no publishing and no data channel',
    memberUpdate?.permission?.canPublish !== true && memberUpdate?.permission?.canPublishData !== true)

  // LiveKit starts rejecting participant updates (participant gone / SFU unhealthy)
  failUpdates = true
  const current = memberWelcome.settings
  const memberOffset = member.messages.length
  const hostOffset = host.messages.length
  host.send(JSON.stringify({ t: 'settings', settings: { ...current, whiteboard: false } }))
  const delivered = await waitFor(() => member.messages.slice(memberOffset).some(item => item.t === 'settings' && item.settings.whiteboard === false), 3000)
  check('settings reach members even when LiveKit rejects the permission update', delivered)
  check('host is warned without a blocking join_result dialog',
    await waitFor(() => host.messages.slice(hostOffset).some(item => item.t === 'media_warning' && item.status === 'permission_sync_failed'), 3000) &&
    !host.messages.slice(hostOffset).some(item => item.t === 'join_result'))

  host.send(JSON.stringify({ t: 'settings', settings: { ...current, whiteboard: true } }))
  await waitFor(() => member.messages.slice(memberOffset).some(item => item.t === 'settings' && item.settings.whiteboard === true), 3000)
  const hostBoardOffset = host.messages.length
  member.send(JSON.stringify({ t: 'pt', id: 'student-stroke', c: '#000000', w: 3, pts: [[0.1, 0.1], [0.2, 0.2]] }))
  check('student can draw on the whiteboard while LiveKit is failing',
    await waitFor(() => host.messages.slice(hostBoardOffset).some(item => item.t === 'pt' && item.id === 'student-stroke'), 3000))

  failUpdates = false
  member.send(JSON.stringify({ t: 'bye' }))
  check('a participant who leaves is removed from the SFU as well',
    await waitFor(() => calls.some(item => item.method === 'RemoveParticipant' && item.identity === memberWelcome.id), 3000))
} catch (error) {
  console.error(`FAIL resilience harness: ${error.message}`)
  failures++
} finally {
  clients.forEach(ws => { if (ws.readyState === WebSocket.OPEN) ws.close() })
  if (child.exitCode === null) await new Promise(resolve => { child.once('exit', resolve); child.kill() })
  await new Promise(resolve => fakeLiveKit.close(resolve))
  fs.rmSync(dataDirectory, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
}
process.exit(failures ? 1 : 0)
