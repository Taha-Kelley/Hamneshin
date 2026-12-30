// Run with: node test/board-and-queue.mjs
// Covers: optional room password, admission queue timestamps, whiteboard shapes + text objects, deleting pen strokes,
// view-only whiteboard (members can still read the board), and no self-echoed media/share events.
import crypto from 'node:crypto'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import WebSocket from 'ws'

// test fixtures for room/account passwords (not real credentials)
const TEST_PW = 'whatever-123'

const serverDirectory = fileURLToPath(new URL('..', import.meta.url))
const dataDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'meet-room-board-queue-'))
const probe = net.createServer()
await new Promise((resolve, reject) => probe.once('error', reject).listen(0, '127.0.0.1', resolve))
const port = probe.address().port
await new Promise(resolve => probe.close(resolve))
const HOST = `127.0.0.1:${port}`, HTTP = `http://${HOST}`
const env = { ...process.env, NODE_ENV: 'development', DEV_ADMIN_BYPASS: '1', PORT: String(port), BIND_HOST: '127.0.0.1', DATA_DIR: dataDirectory, ACCESS_CODE: '' }
for (const key of ['SECURE_FILE', 'TLS_CERT', 'TLS_KEY', 'LIVEKIT_URL', 'LIVEKIT_API_URL', 'LIVEKIT_API_KEY', 'LIVEKIT_API_SECRET']) delete env[key]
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
  const response = await fetch(`${HTTP}${p}`, { ...init, headers: { ...(init.body ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}) } })
  return { data: await response.json(), response }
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
const room = `board_${crypto.randomUUID().replaceAll('-', '').slice(0, 20)}`

try {
  const teacherName = `t_${crypto.randomUUID().replaceAll('-', '').slice(0, 10)}`, initial = `Teacher-${crypto.randomBytes(12).toString('hex')}`
  await api('/api/admin/teachers', { method: 'POST', body: JSON.stringify({ username: teacherName, name: 'معلم آزمایشی', password: initial }) })
  const login = await api('/api/login', { method: 'POST', body: JSON.stringify({ username: teacherName, password: initial }) })
  const changed = await api('/api/auth/password', { method: 'POST', cookie: login.response.headers.get('set-cookie').split(';', 1)[0], body: JSON.stringify({ password: `Changed-${crypto.randomBytes(12).toString('hex')}` }) })
  const cookie = changed.response.headers.get('set-cookie').split(';', 1)[0]
  // two more logged-in people who are NOT on this teacher's list: they have to wait at the door
  const makeVisitor = async username => {
    const initialVisitor = `Visitor-${crypto.randomBytes(12).toString('hex')}`
    await api('/api/admin/teachers', { method: 'POST', body: JSON.stringify({ username, name: username, password: initialVisitor }) })
    const visitorLogin = await api('/api/login', { method: 'POST', body: JSON.stringify({ username, password: initialVisitor }) })
    const visitorChanged = await api('/api/auth/password', { method: 'POST', cookie: visitorLogin.response.headers.get('set-cookie').split(';', 1)[0], body: JSON.stringify({ password: `Changed-${crypto.randomBytes(12).toString('hex')}` }) })
    return visitorChanged.response.headers.get('set-cookie').split(';', 1)[0]
  }
  const guestCookie = await makeVisitor(`g_${crypto.randomUUID().replaceAll('-', '').slice(0, 8)}`)
  const lateCookie = await makeVisitor(`l_${crypto.randomUUID().replaceAll('-', '').slice(0, 8)}`)

  // --- room creation: password is optional, but a too-short one is still refused
  const weak = await connect(cookie)
  send(weak, { t: 'join', room, name: 'معلم', create: true, password: 'short' })
  ok('a 5-character room password is still rejected', await waitFor(() => find(weak, m => m.t === 'join_result' && m.status === 'weak_password')))
  const host = await connect(cookie)
  send(host, { t: 'join', room, name: 'معلم', create: true })
  ok('teacher can create a room without any password', await waitFor(() => find(host, m => m.t === 'welcome' && m.host === true)))
  const hostId = find(host, m => m.t === 'welcome').id

  // --- people outside the roster wait in the queue (even if they type a password the room does not have)
  const guest = await connect(guestCookie)
  send(guest, { t: 'join', room, name: 'مهمان', password: TEST_PW })
  ok('a guest is asked to wait for approval in a password-less room', await waitFor(() => find(guest, m => m.t === 'join_result' && m.status === 'approval_required')))
  send(guest, { t: 'request' })
  ok('host receives the queue entry with a timestamp', await waitFor(() => find(host, m => m.t === 'admission_request' && m.name.startsWith('g_') && Number.isFinite(m.at))))
  const request = find(host, m => m.t === 'admission_request')
  send(host, { t: 'admission_decision', requestId: request.requestId, allow: true })
  ok('approved guest enters the room', await waitFor(() => find(guest, m => m.t === 'welcome')))
  const guestId = find(guest, m => m.t === 'welcome').id

  // --- whiteboard objects
  const drawn = (ws, id) => ws.messages.filter(m => m.t === 'pt' && m.id === id)
  send(host, { t: 'pt', id: 'rect1', c: 'fg', w: 4, shape: 'rectangle', pts: [[0.1, 0.1], [0.4, 0.3]] })
  send(host, { t: 'pt', id: 'cube1', c: '#3b82f6', w: 4, shape: 'cube', pts: [[0.5, 0.5], [0.7, 0.8]] })
  send(host, { t: 'pt', id: 'arrow1', c: 'fg', w: 4, shape: 'arrow', pts: [[0.5, 0.1], [0.9, 0.2]] })
  send(host, { t: 'pt', id: 'diamond1', c: 'fg', w: 4, shape: 'diamond', pts: [[0.1, 0.5], [0.3, 0.9]] })
  send(host, { t: 'pt', id: 'text1', c: 'fg', w: 3, shape: 'text', text: 'سلام کلاس', fs: 0.05, pts: [[0.2, 0.2], [0.4, 0.26]] })
  ok('members receive rectangle, cube, arrow, diamond and text objects',
    await waitFor(() => ['rect1', 'cube1', 'arrow1', 'diamond1', 'text1'].every(id => drawn(guest, id).length === 1)))
  ok('text objects carry their text, font size and owner', drawn(guest, 'text1')[0]?.text === 'سلام کلاس' && drawn(guest, 'text1')[0]?.fs === 0.05 && drawn(guest, 'text1')[0]?.ownerId === hostId)
  send(host, { t: 'pt', id: 'bad1', c: 'fg', w: 3, shape: 'text', text: '', fs: 0.05, pts: [[0.2, 0.2], [0.4, 0.26]] })
  send(host, { t: 'pt', id: 'bad2', c: 'fg', w: 3, shape: 'text', text: 'x', fs: 0.9, pts: [[0.2, 0.2], [0.4, 0.26]] })
  send(host, { t: 'pt', id: 'bad3', c: 'fg', w: 3, shape: 'rectangle', text: 'no text on rectangles', pts: [[0.2, 0.2], [0.4, 0.26]] })
  await sleep(300)
  ok('empty text, absurd font size and text on a rectangle are rejected', ['bad1', 'bad2', 'bad3'].every(id => drawn(guest, id).length === 0))

  send(host, { t: 'board_edit', action: 'update', id: 'text1', stroke: { id: 'text1', c: 'fg', w: 3, shape: 'text', text: 'سلام دوباره', fs: 0.08, rotation: 15, pts: [[0.25, 0.25], [0.5, 0.33]] } })
  ok('text can be edited and rotated', await waitFor(() => find(guest, m => m.t === 'board_edit' && m.action === 'update' && m.stroke?.id === 'text1' && m.stroke.text === 'سلام دوباره' && m.stroke.rotation === 15)))

  // --- pen strokes can be deleted by their owner (undo), but not by another member
  send(guest, { t: 'pt', id: 'pen1', c: 'fg', w: 4, pts: [[0.1, 0.1], [0.11, 0.12]] })
  ok('a stroke drawn by a member reaches the host', await waitFor(() => drawn(host, 'pen1').length === 1))
  send(host, { t: 'pt', id: 'pen2', c: 'fg', w: 4, pts: [[0.3, 0.1], [0.31, 0.12]] })
  await waitFor(() => drawn(guest, 'pen2').length === 1)
  send(guest, { t: 'board_edit', action: 'delete', id: 'pen2' })
  await sleep(300)
  ok("a member cannot delete someone else's pen stroke", !find(host, m => m.t === 'board_edit' && m.action === 'delete' && m.id === 'pen2'))
  send(guest, { t: 'board_edit', action: 'delete', id: 'pen1' })
  ok('the owner can undo (delete) their own pen stroke', await waitFor(() => find(host, m => m.t === 'board_edit' && m.action === 'delete' && m.id === 'pen1')))

  // --- view-only: closing the whiteboard stops writing but not reading, and nobody receives an event about themselves
  guest.messages.length = 0
  send(host, { t: 'settings', settings: { chat: true, microphone: false, camera: false, screenShare: false, whiteboard: false, openJoin: false } })
  await waitFor(() => find(guest, m => m.t === 'settings'))
  send(guest, { t: 'pt', id: 'pen3', c: 'fg', w: 4, pts: [[0.6, 0.6], [0.61, 0.62]] })
  await sleep(300)
  ok('members can no longer draw while the whiteboard is closed', drawn(host, 'pen3').length === 0)
  ok('closing the whiteboard does not echo media/share events about the member to themselves',
    !guest.messages.some(m => (m.t === 'media' || m.t === 'share') && m.id === guestId))
  const late = await connect(lateCookie)
  send(late, { t: 'join', room, name: 'دیرآمده' })
  await waitFor(() => find(late, m => m.t === 'join_result'))
  send(late, { t: 'request' })
  await waitFor(() => host.messages.filter(m => m.t === 'admission_request').length >= 2)
  send(host, { t: 'admission_decision', requestId: host.messages.filter(m => m.t === 'admission_request').at(-1).requestId, allow: true })
  const lateWelcome = await waitFor(() => find(late, m => m.t === 'welcome')) && find(late, m => m.t === 'welcome')
  ok('a member who joins while writing is closed still receives the whole board', lateWelcome && lateWelcome.board.some(s => s.id === 'rect1') && lateWelcome.board.some(s => s.id === 'text1' && s.text === 'سلام دوباره'))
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
console.log('\nALL BOARD AND QUEUE CHECKS PASSED')
