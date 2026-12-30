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
const reservePort = async () => {
  const listener = http.createServer()
  await new Promise(resolve => listener.listen(0, '127.0.0.1', resolve))
  const { port } = listener.address()
  await new Promise(resolve => listener.close(resolve))
  return port
}
const waitFor = async (predicate, timeout = 10000) => {
  const end = Date.now() + timeout
  while (Date.now() < end) {
    if (predicate()) return true
    await new Promise(resolve => setTimeout(resolve, 10))
  }
  return predicate()
}
const waitForServer = async port => {
  const end = Date.now() + 10000
  while (Date.now() < end) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/healthz`)
      if (response.ok) return
    } catch { /* the child may still be starting */ }
    await new Promise(resolve => setTimeout(resolve, 50))
  }
  throw new Error('test server did not become ready')
}
const connect = async (url, message) => {
  const ws = new WebSocket(url)
  ws.messages = []
  ws.on('message', data => ws.messages.push(JSON.parse(data)))
  await new Promise((resolve, reject) => {
    ws.once('open', resolve)
    ws.once('error', reject)
  })
  ws.send(JSON.stringify(message))
  await waitFor(() => ws.messages.some(item => item.t === 'welcome' || item.t === 'join_result'))
  return ws
}
const verifier = key => createHash('sha256').update(key).digest('base64url')

const participantUpdates = []
const fakeLiveKit = http.createServer((req, res) => {
  let body = ''
  req.setEncoding('utf8')
  req.on('data', chunk => { body += chunk })
  req.on('end', () => {
    if (req.url?.toLowerCase().includes('updateparticipant')) participantUpdates.push(JSON.parse(body))
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end('{}')
  })
})
await new Promise(resolve => fakeLiveKit.listen(0, '127.0.0.1', resolve))
const livekitPort = fakeLiveKit.address().port
const appPort = await reservePort()
const dataDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'meet-e2ee-admission-'))
const child = spawn(process.execPath, ['server.js'], {
  cwd: serverDir,
  stdio: 'ignore',
  env: {
    ...process.env,
    NODE_ENV: 'development',
    DEV_ADMIN_BYPASS: '1',
    DATA_DIR: dataDirectory,
    PORT: String(appPort),
    MAX_PEERS: '5',
    MAX_CONN_PER_IP: '20',
    LIVEKIT_URL: 'wss://meet.example.test',
    LIVEKIT_API_URL: `http://127.0.0.1:${livekitPort}`,
    LIVEKIT_API_KEY: 'test-key',
    LIVEKIT_API_SECRET: 'test-secret-with-more-than-32-bytes',
  },
})
const clients = []
let failures = 0
const check = (label, condition) => {
  console.log(`${condition ? 'PASS' : 'FAIL'} ${label}`)
  if (!condition) failures++
}

try {
  await waitForServer(appPort)
  const url = `ws://127.0.0.1:${appPort}/ws`
  const key = 'a-256-bit-secret-used-only-in-this-test-123456'
  const room = `e2ee_${Date.now().toString(36)}`
  const missingCreate = await connect(url, { t: 'join', room: `${room}_missing`, name: 'host', create: true, password: TEST_PW })
  clients.push(missingCreate)
  check('LiveKit room creation requires a client-generated E2EE verifier', missingCreate.messages.some(item => item.t === 'join_result' && item.status === 'e2ee_key_required'))

  const host = await connect(url, { t: 'join', room, name: 'host', create: true, password: TEST_PW, e2eeVerifier: verifier(key) })
  clients.push(host)
  const hostWelcome = host.messages.find(item => item.t === 'welcome')
  check('valid verifier creates an E2EE-required LiveKit room', hostWelcome?.e2eeRequired === true && !!hostWelcome.mediaToken)
  check('server welcome does not expose the media key or its verifier', !JSON.stringify(hostWelcome).includes(key) && !JSON.stringify(hostWelcome).includes(verifier(key)))

  const missingJoin = await connect(url, { t: 'join', room, name: 'missing', password: TEST_PW })
  clients.push(missingJoin)
  check('LiveKit admission rejects missing E2EE verifier', missingJoin.messages.some(item => item.t === 'join_result' && item.status === 'e2ee_key_required'))

  const wrongJoin = await connect(url, { t: 'join', room, name: 'wrong', password: TEST_PW, e2eeVerifier: verifier('wrong-key') })
  clients.push(wrongJoin)
  check('LiveKit admission rejects mismatched E2EE verifier', wrongJoin.messages.some(item => item.t === 'join_result' && item.status === 'e2ee_key_required'))

  const validJoin = await connect(url, { t: 'join', room, name: 'member', password: TEST_PW, e2eeVerifier: verifier(key) })
  clients.push(validJoin)
  check('valid E2EE verifier admits participant and issues LiveKit token', validJoin.messages.some(item => item.t === 'welcome' && item.e2eeRequired === true && item.mediaToken))

  const hostSignalOffset = host.messages.length
  const memberSignalOffset = validJoin.messages.length
  validJoin.send(JSON.stringify({
    t: 'sig', to: hostWelcome.id,
    data: { desc: { type: 'offer', sdp: 'v=0\r\nm=audio 9 UDP/TLS/RTP/SAVPF 111\r\na=sendrecv\r\n' } },
  }))
  const meshDisabled = await waitFor(() => validJoin.messages.slice(memberSignalOffset).some(item =>
    item.t === 'media_warning' && item.status === 'peer_mesh_media_blocked'))
  check('LiveKit rooms reject direct peer-mesh signaling', meshDisabled &&
    !host.messages.slice(hostSignalOffset).some(item => item.t === 'sig' && item.from === validJoin.messages.find(message => message.t === 'welcome')?.id))

  host.send(JSON.stringify({ t: 'media_ready' }))
  validJoin.send(JSON.stringify({ t: 'media_ready' }))
  await waitFor(() => host.messages.some(item => item.t === 'media_ready_ack') && validJoin.messages.some(item => item.t === 'media_ready_ack'))

  host.send(JSON.stringify({ t: 'settings', settings: { chat: true, microphone: true, camera: true, screenShare: true, whiteboard: true, openJoin: true } }))
  await waitFor(() => host.messages.some(item => item.t === 'settings' && item.settings.openJoin))
  const burst = await Promise.all(Array.from({ length: 8 }, (_, index) =>
    connect(url, { t: 'join', room, name: `burst-${index}`, e2eeVerifier: verifier(key) })))
  clients.push(...burst)
  const admitted = burst.filter(ws => ws.messages.some(item => item.t === 'welcome')).length
  const full = burst.filter(ws => ws.messages.some(item => item.t === 'join_result' && item.status === 'full')).length
  // The dev-bypass account is an administrator and administrators get two extra seats: 2 peers in the room + 5 of 8 burst joins = 7.
  check('parallel SFU token issuance never exceeds room capacity', admitted === 5 && full === 3)

  host.send(JSON.stringify({ t: 'settings', settings: { chat: true, microphone: false, camera: false, screenShare: false, whiteboard: true, openJoin: true } }))
  await waitFor(() => host.messages.some(item =>
    item.t === 'settings' && !item.settings.microphone && !item.settings.camera && !item.settings.screenShare))
  await waitFor(() => participantUpdates.some(item =>
    item.permission?.canSubscribe === true && item.permission.canPublish !== true &&
    (!Array.isArray(item.permission.canPublishSources) || item.permission.canPublishSources.length === 0)))
  const revoked = participantUpdates.some(item =>
    item.permission?.canSubscribe === true && item.permission.canPublish !== true &&
    (!Array.isArray(item.permission.canPublishSources) || item.permission.canPublishSources.length === 0))
  check('disabling every publishing source revokes LiveKit publishing', revoked)
  const latestPermission = identity => participantUpdates.filter(item => item.identity === identity).at(-1)?.permission
  const hostPermission = latestPermission(hostWelcome.id)
  const studentPermission = latestPermission(validJoin.messages.find(message => message.t === 'welcome')?.id)
  const studentBlocked = studentPermission?.canPublish !== true &&
    (!Array.isArray(studentPermission?.canPublishSources) || studentPermission.canPublishSources.length === 0)
  if (!hostPermission || !studentBlocked) {
    console.log(`Mock LiveKit participant updates: ${JSON.stringify(participantUpdates)}`)
  }
  check('room restrictions revoke student publishing without restricting the teacher host',
    hostPermission?.canPublish === true && hostPermission.canPublishSources?.length > 0 &&
    studentBlocked)
} catch (error) {
  console.error(`FAIL E2EE admission harness: ${error.message}`)
  failures++
} finally {
  clients.forEach(ws => { if (ws.readyState === WebSocket.OPEN) ws.close() })
  if (child.exitCode === null) await new Promise(resolve => { child.once('exit', resolve); child.kill() })
  await new Promise(resolve => fakeLiveKit.close(resolve))
  fs.rmSync(dataDirectory, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
}

process.exit(failures ? 1 : 0)
