// Run with: node test/stress-1000.mjs
import crypto from 'node:crypto'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import WebSocket from 'ws'

// test fixtures for room/account passwords (not real credentials)
const TEST_PW = 'stress-test-password'

const serverDirectory = fileURLToPath(new URL('..', import.meta.url))
const serverPath = fileURLToPath(new URL('../server.js', import.meta.url))
const dataDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'meet-room-stress-1000-'))
const portProbe = net.createServer()
await new Promise((resolve, reject) => portProbe.once('error', reject).listen(0, '127.0.0.1', resolve))
const port = portProbe.address().port
await new Promise((resolve, reject) => portProbe.close(error => error ? reject(error) : resolve()))
const host = `127.0.0.1:${port}`
const serverEnv = {
  ...process.env, NODE_ENV: 'development', DEV_ADMIN_BYPASS: '1', PORT: String(port), BIND_HOST: '127.0.0.1',
  DATA_DIR: dataDirectory, MAX_PEERS: '8', MAX_CONN_PER_IP: '8',
}
for (const key of ['SECURE_FILE', 'TLS_CERT', 'TLS_KEY', 'LIVEKIT_URL', 'LIVEKIT_API_URL', 'LIVEKIT_API_KEY', 'LIVEKIT_API_SECRET']) delete serverEnv[key]
const server = spawn(process.execPath, [serverPath], { cwd: serverDirectory, env: serverEnv, stdio: ['ignore', 'pipe', 'pipe'] })
let serverOutput = ''
server.stdout.setEncoding('utf8').on('data', data => { serverOutput += data })
server.stderr.setEncoding('utf8').on('data', data => { serverOutput += data })
const clients = new Set()
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const waitFor = async (predicate, timeout = 5000) => {
  const end = Date.now() + timeout
  while (Date.now() < end) {
    if (predicate()) return true
    await sleep(5)
  }
  return predicate()
}
const connect = () => new Promise((resolve, reject) => {
  const ws = new WebSocket(`ws://${host}/ws`)
  ws.messages = []
  ws.pongs = 0
  ws.on('message', data => {
    const message = JSON.parse(data)
    ws.messages.push(message)
    if (message.t === 'pong') ws.pongs++
  })
  ws.once('open', () => { clients.add(ws); resolve(ws) })
  ws.on('close', () => clients.delete(ws))
  ws.once('error', reject)
})
const send = (ws, message) => ws.send(JSON.stringify(message))
const room = `stress1000_${crypto.randomUUID().replaceAll('-', '').slice(0, 20)}`
let failures = 0

try {
  const deadline = Date.now() + 20000
  let ready = false
  while (Date.now() < deadline) {
    if (server.exitCode !== null) throw new Error(`Test server exited during startup:\n${serverOutput}`)
    try {
      const response = await fetch(`http://${host}/healthz`)
      if (response.ok) { ready = true; break }
    } catch { /* Wait for the local server to bind. */ }
    await sleep(100)
  }
  if (!ready) throw new Error(`Test server did not start:\n${serverOutput}`)

  const join = async (ws, name, create = false) => {
    send(ws, { t: 'join', room, name, create, password: TEST_PW })
    const responseArrived = await waitFor(() => ws.messages.some(message => message.t === 'welcome' || message.t === 'join_result'))
    if (!responseArrived) throw new Error(`${name} join timed out`)
    const response = ws.messages.find(message => message.t === 'welcome' || message.t === 'join_result')
    if (response.t !== 'welcome') throw new Error(`${name} could not join: ${response.status}`)
    return response
  }

  const hostSocket = await connect()
  const hostWelcome = await join(hostSocket, 'host', true)
  const observer = await connect()
  const observerWelcome = await join(observer, 'observer')
  const attacker = await connect()
  await join(attacker, 'attacker')
  if (!hostWelcome.host) throw new Error('Test room creator did not become host')
  for (const ws of [hostSocket, observer, attacker]) ws.messages.length = 0

  const cases = [
    ...Array.from({ length: 200 }, (_, index) => ({
      label: `oversized chat ${index + 1}`,
      message: { t: 'chat', text: 'x'.repeat(1001 + index) },
      event: 'chat',
    })),
    ...Array.from({ length: 200 }, (_, index) => ({
      label: `invalid board coordinate ${index + 1}`,
      message: { t: 'pt', id: `invalid-${index}`, c: '#123456', w: 2, pts: [[3.01 + index / 100, 0.5]] },
      event: 'pt',
    })),
    ...Array.from({ length: 200 }, (_, index) => ({
      label: `non-host settings change ${index + 1}`,
      message: { t: 'settings', settings: { chat: index % 2 === 0, microphone: true, camera: true, screenShare: true, whiteboard: true, openJoin: false } },
      event: 'settings',
    })),
    ...Array.from({ length: 200 }, (_, index) => ({
      label: `non-host removal attempt ${index + 1}`,
      message: { t: 'remove_peer', targetId: hostWelcome.id },
      event: 'leave',
    })),
    ...Array.from({ length: 200 }, (_, index) => ({
      label: `non-host permission change ${index + 1}`,
      message: { t: 'participant_permissions', targetId: observerWelcome.id, permissions: { microphone: false, camera: false, screenShare: false } },
      event: 'participant_permissions',
    })),
  ]

  const failedCases = []
  for (const test of cases) {
    const beforePongs = attacker.pongs
    const observerOffset = observer.messages.length
    send(attacker, test.message)
    send(attacker, { t: 'ping' })
    const pongReceived = await waitFor(() => attacker.pongs > beforePongs)
    const leaked = observer.messages.slice(observerOffset).some(message => message.t === test.event)
    const hostRemoved = hostSocket.readyState !== WebSocket.OPEN
    if (!pongReceived || leaked || hostRemoved) failedCases.push(test.label)
    await sleep(20)
  }
  failures = failedCases.length
  console.log(`${cases.length - failures}/${cases.length} adversarial protocol cases passed`)
  if (failedCases.length) console.error(failedCases.join('\n'))
} catch (error) {
  failures++
  console.error(error)
} finally {
  for (const ws of clients) ws.close()
  if (server.exitCode === null) {
    server.kill()
    await new Promise(resolve => server.once('exit', resolve))
  }
  fs.rmSync(dataDirectory, { recursive: true, force: true })
}

if (failures) process.exitCode = 1
