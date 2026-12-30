// Usage: PORT=3001 ACCESS_CODE=s3cret MAX_PEERS=3 MAX_CONN_PER_IP=10 GRACE_MS=3000 ADMIN_PASSWORD=... node server.js   then   ADMIN_PASSWORD=... node test/security.mjs
// Real accounts (administrator, two teachers, three students) exercise the protocol the way the browser does: cookie
// sessions, room passwords, the admission queue, per-role capacity and the access-code throttle.
import crypto from 'node:crypto'
import net from 'node:net'
import WebSocket from 'ws'

// test fixtures for room/account passwords (not real credentials)
const TEST_PW = 'wrong-password'

const HOST = process.env.HOST || 'localhost:3001', CODE = process.env.CODE || 's3cret'
const BASE = `http://${HOST}`
const ADMIN_USER = process.env.ADMIN_USER || 'admin'
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || ''
const sleep = ms => new Promise(r => setTimeout(r, ms))
const waitFor = async (predicate, timeout = 3000) => {
  const end = Date.now() + timeout
  while (Date.now() < end) {
    if (predicate()) return true
    await sleep(5)
  }
  return predicate()
}
let fails = 0
const ok = (label, condition, extra = '') => {
  if (!condition) fails++
  console.log(`${condition ? 'PASS' : 'FAIL'}  ${label}${extra ? `  ${extra}` : ''}`)
}
const api = async (p, { cookie, ...init } = {}) => {
  const response = await fetch(`${BASE}${p}`, {
    ...init,
    headers: { Origin: BASE, ...(init.body ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}) },
  })
  return { status: response.status, data: await response.json().catch(() => ({})), cookie: response.headers.get('set-cookie')?.split(';', 1)[0] }
}
const loginFresh = async (username, initial) => {
  const login = await api('/api/login', { method: 'POST', body: JSON.stringify({ username, password: initial }) })
  if (login.status !== 200 || !login.cookie) throw new Error(`login failed for ${username}: ${login.status} ${JSON.stringify(login.data)}`)
  const next = `Sec-${crypto.randomBytes(12).toString('hex')}`
  const changed = await api('/api/auth/password', { method: 'POST', cookie: login.cookie, body: JSON.stringify({ password: next }) })
  if (changed.status !== 200 || !changed.cookie) throw new Error(`password change failed for ${username}: ${changed.status} ${JSON.stringify(changed.data)}`)
  return changed.cookie
}

// ---------- accounts (real sessions, real roles)
if (!ADMIN_PASSWORD) throw new Error('ADMIN_PASSWORD (the bootstrap admin password of the test server) is required')
const admin = await loginFresh(ADMIN_USER, ADMIN_PASSWORD)
const pw = () => `Init-${crypto.randomBytes(10).toString('hex')}`
const init = { a: pw(), b: pw(), c: pw(), s1: pw(), s2: pw(), s3: pw() }
const names = { a: 'معلم الف', b: 'معلم ب', c: 'معلم ج', s1: 'دانش‌آموز یک', s2: 'دانش‌آموز دو', s3: 'دانش‌آموز سه' }
const teacherA = await api('/api/admin/teachers', { method: 'POST', cookie: admin, body: JSON.stringify({ username: 'sec_ta', name: names.a, password: init.a }) })
if (teacherA.status !== 201) throw new Error(`could not create teacher A: ${teacherA.status} ${JSON.stringify(teacherA.data)}`)
const teacherB = await api('/api/admin/teachers', { method: 'POST', cookie: admin, body: JSON.stringify({ username: 'sec_tb', name: names.b, password: init.b }) })
await api('/api/admin/teachers', { method: 'POST', cookie: admin, body: JSON.stringify({ username: 'sec_tc', name: names.c, password: init.c }) })
for (const key of ['s1', 's2', 's3']) {
  const created = await api('/api/admin/students', { method: 'POST', cookie: admin, body: JSON.stringify({ username: `sec_${key}`, name: names[key], password: init[key], teacherIds: [teacherA.data.teacher.id, teacherB.data.teacher.id] }) })   // on both teachers' rosters: A teaches them, B owns the capacity room
  if (created.status !== 201) throw new Error(`could not create student ${key}: ${created.status} ${JSON.stringify(created.data)}`)
}
const usernames = { a: 'sec_ta', b: 'sec_tb', c: 'sec_tc', s1: 'sec_s1', s2: 'sec_s2', s3: 'sec_s3' }
const cookies = {}
for (const key of Object.keys(usernames)) cookies[key] = await loginFresh(usernames[key], init[key])

const clients = new Set()
const conn = (cookie, headers = {}) => new Promise((resolve, reject) => {
  const ws = new WebSocket(`ws://${HOST}/ws`, { headers: { ...(cookie ? { Cookie: cookie } : {}), ...headers } })
  ws.msgs = []
  ws.code = null
  ws.on('message', d => ws.msgs.push(JSON.parse(d)))
  ws.on('close', code => { ws.code = code })
  ws.once('open', () => { clients.add(ws); resolve(ws) })
  ws.once('error', reject)
})
const J = (ws, message) => ws.send(JSON.stringify(message))
const has = (ws, t) => ws.msgs.some(m => m.t === t)
const createdRooms = new Set()
const join = async (room, o = {}, cookie = cookies.a, expectedFailure = null) => {
  const ws = await conn(cookie)
  const create = o.create !== undefined ? o.create : !createdRooms.has(room)
  if (create) createdRooms.add(room)
  J(ws, { t: 'join', room, name: 'n', code: CODE, password: 'password123', ...o, create })
  const joined = await waitFor(() => has(ws, 'welcome') || has(ws, 'join_result') || ws.code !== null)
  const result = ws.msgs.find(message => message.t === 'join_result')
  if (!joined || (!has(ws, 'welcome') && result?.status !== expectedFailure)) {
    throw new Error(`Could not join ${room}: ${JSON.stringify(ws.msgs)} code=${ws.code}`)
  }
  return ws
}
const raw = (req) => new Promise(r => { const s = net.connect(+HOST.split(':')[1], 'localhost', () => s.write(req)); let b = ''; s.on('data', d => (b += d)); s.on('close', () => r(b)); setTimeout(() => s.destroy(), 800) })

// --- WebSocket origin / auth / validation
await conn(null, { Origin: 'http://evil.example' }).then(() => ok('cross-site origin rejected', false), e => ok('cross-site origin rejected (403)', /403/.test(e.message)))
let w = await conn(cookies.b); J(w, { t: 'join', room: 'r1', name: 'x', code: 'wrong' }); await sleep(200); ok('wrong access code -> close 4001', w.code === 4001)
w = await conn(cookies.b); J(w, { t: 'join', room: 'r1', name: 'x' }); await sleep(200); ok('missing access code -> close 4001', w.code === 4001)
w = await conn(cookies.b); J(w, { t: 'join', room: '../../etc', name: 'x', code: CODE }); await sleep(200); ok('invalid room name -> close 4004', w.code === 4004)
w = await conn(null); J(w, { t: 'join', room: 'r1', name: 'x', code: CODE }); await sleep(200); ok('a visitor without a session cannot enter -> login_required', w.msgs.some(m => m.t === 'join_result' && m.status === 'login_required') && w.code === null)
w = await join('r1'); w.send('x'.repeat(100 * 1024)); await sleep(300); ok('oversize frame (100 KB) -> close 1009', w.code === 1009, `code=${w.code}`)
w = await join('garbage-survives'); w.send('{{{not json'); w.send(Buffer.from([1, 2, 3])); J(w, { t: 'ping' }); await sleep(200); ok('garbage/binary ignored, connection survives', has(w, 'pong') && w.code === null)

// --- isolation and message validation
const A = await join('iso-a', { name: 'A' }, cookies.a), B = await join('iso-b', { name: 'B' }, cookies.b), A2 = await join('iso-a', { name: 'A2' }, cookies.s1)
const idA = A.msgs.find(m => m.t === 'welcome').id
J(B, { t: 'sig', to: idA, data: { desc: { type: 'offer', sdp: 'v=0' } } }); await sleep(150)
ok('signaling cannot cross rooms', !has(A, 'sig'))
const idA2 = A2.msgs.find(m => m.t === 'welcome').id
J(A, { t: 'sig', to: idA2, data: { desc: { type: 'rollback', sdp: 'x' } } }); J(A, { t: 'sig', to: idA2, data: { desc: { type: 'offer', sdp: 'x'.repeat(40000) } } }); await sleep(150)
ok('invalid SDP type / oversize SDP not relayed', !has(A2, 'sig'))
J(A, { t: 'sig', to: idA2, data: { desc: { type: 'offer', sdp: 'v=0', evil: '<x>' }, extra: 1 } }); await sleep(150)
const relayed = A2.msgs.find(m => m.t === 'sig')
ok('valid SDP relayed with unknown fields stripped', relayed && !('evil' in relayed.data.desc) && !('extra' in relayed.data))
// the board is an extendable canvas (-2..3); 4 is outside it
const bad = [{ id: 's1', c: 'javascript:1', w: 3, pts: [[.1, .1]] }, { id: 's2', c: 'fg', w: 3, pts: [[4, 0]] }, { id: 's3', c: 'fg', w: 3, pts: Array(65).fill([.1, .1]) }, { id: 's4', c: 'fg', w: 'x', pts: [[.1, .1]] }, { id: 's5', c: 'fg', w: 3, pts: [[NaN, 0]] }]
bad.forEach(s => J(A, { t: 'pt', ...s })); J(A, { t: 'pt', id: 'ok', c: '#ff0000', w: 99, pts: [[.1, .2]] }); await sleep(200)
const pts = A2.msgs.filter(m => m.t === 'pt')
ok('invalid strokes dropped, valid stroke relayed (width clamped to 12)', pts.length === 1 && pts[0].id === 'ok' && pts[0].w === 12, `received=${pts.length}`)
J(A, { t: 'pt', id: 'rect', c: '#3b82f6', w: 3, shape: 'rectangle', pts: [[.1, .2], [.8, .9]] })
J(A, { t: 'pt', id: 'bad-shape', c: 'fg', w: 3, shape: 'script', pts: [[.1, .2], [.8, .9]] })
await waitFor(() => A2.msgs.some(m => m.t === 'pt' && m.id === 'rect'))
J(A2, { t: 'pt', id: 'rect', c: '#ef4444', w: 3, pts: [[.4, .4]] })
await sleep(100)
ok('built-in board shapes are relayed while unknown shapes and foreign stroke IDs are rejected', A2.msgs.some(m => m.t === 'pt' && m.id === 'rect' && m.shape === 'rectangle') && !A2.msgs.some(m => m.t === 'pt' && m.id === 'bad-shape') && !A.msgs.some(m => m.t === 'pt' && m.id === 'rect'))
J(A2, { t: 'board_edit', action: 'update', id: 'rect', stroke: { id: 'rect', c: '#ef4444', w: 6, shape: 'rectangle', rotation: 35, pts: [[.2, .2], [.7, .8]] } })
J(A2, { t: 'pt', id: 'rect-two', c: '#22c55e', w: 3, shape: 'square', pts: [[.2, .3], [.5, .6]] })
J(A2, { t: 'board_edit', action: 'update', id: 'rect-two', stroke: { id: 'rect-two', c: '#ef4444', w: 6, shape: 'square', rotation: 35, pts: [[.2, .2], [.7, .8]] } })
J(A2, { t: 'board_edit', action: 'reorder', id: 'rect-two', delta: -1 })
J(A2, { t: 'board_edit', action: 'delete', id: 'rect-two' })
await sleep(100)
J(A, { t: 'board_edit', action: 'update', id: 'rect', stroke: { id: 'rect', c: '#ef4444', w: 6, shape: 'rectangle', rotation: 35, pts: [[.2, .2], [.7, .8]] } })
await sleep(100)
ok('shape owners can edit their own layers while guests cannot alter another owner’s shape', !A.msgs.some(m => m.t === 'board_edit' && m.stroke?.id === 'rect' && m.stroke.rotation === 35) && A.msgs.some(m => m.t === 'board_edit' && m.action === 'update' && m.stroke?.id === 'rect-two' && m.stroke.rotation === 35) && A.msgs.some(m => m.t === 'board_edit' && m.action === 'reorder' && m.id === 'rect-two') && A.msgs.some(m => m.t === 'board_edit' && m.action === 'delete' && m.id === 'rect-two') && A2.msgs.some(m => m.t === 'board_edit' && m.action === 'update' && m.stroke?.id === 'rect' && m.stroke.rotation === 35))
J(A2, { t: 'board_page', action: 'add' }); await sleep(100)
ok('only the host can add a whiteboard page', !A.msgs.some(m => m.t === 'board_page' && m.pageCount > 1))
J(A, { t: 'board_page', action: 'add' }); await sleep(100)
ok('new whiteboard page is shared with every participant', A.msgs.some(m => m.t === 'board_page' && m.page === 1 && m.pageCount === 2) && A2.msgs.some(m => m.t === 'board_page' && m.page === 1 && m.pageCount === 2))
J(A, { t: 'pt', id: 'page-two', c: '#3b82f6', w: 3, shape: 'rectangle', pts: [[.1, .2], [.8, .9]] }); await sleep(100)
J(A2, { t: 'board_page', action: 'previous' }); await sleep(100)
ok('a guest cannot turn the shared board page', !A.msgs.some(m => m.t === 'board_page' && m.page === 0))
J(A, { t: 'board_page', action: 'previous' }); await sleep(100)
const firstPage = A2.msgs.filter(m => m.t === 'board_page').at(-1)
ok('previous navigation restores that page’s own drawings', firstPage?.page === 0 && firstPage.board.some(s => s.id === 'rect') && !firstPage.board.some(s => s.id === 'page-two'))
J(A, { t: 'clear' }); await sleep(100)
J(A, { t: 'board_page', action: 'next' }); await sleep(100)
const secondPage = A2.msgs.filter(m => m.t === 'board_page').at(-1)
ok('clearing one page preserves drawings on other pages', secondPage?.page === 1 && secondPage.board.some(s => s.id === 'page-two'))
J(A2, { t: 'pt', id: 'host-delete', c: '#22c55e', w: 3, shape: 'square', pts: [[.2, .3], [.5, .6]] })
await waitFor(() => A.msgs.some(m => m.t === 'pt' && m.id === 'host-delete'))
J(A, { t: 'board_edit', action: 'delete', id: 'host-delete' })
await waitFor(() => A2.msgs.some(m => m.t === 'board_edit' && m.action === 'delete' && m.id === 'host-delete'))
ok('host can remove another participant’s shape', A2.msgs.some(message => message.t === 'board_edit' && message.action === 'delete' && message.id === 'host-delete'))
J(A, { t: 'chat', text: 'x'.repeat(1001) }); J(A, { t: 'chat', text: '   ' }); J(A, { t: 'chat', text: '<img src=x onerror=alert(1)>' }); await sleep(200)
const chats = A2.msgs.filter(m => m.t === 'chat')
ok('oversize/blank chat dropped; HTML kept as inert text (React escapes it)', chats.length === 1 && chats[0].c.text.startsWith('<img'))

// --- host permissions
const weakRoom = await conn(cookies.a)
J(weakRoom, { t: 'join', room: 'weak-room', name: 'host', code: CODE, create: true, password: 'short' })
await sleep(100)
ok('room creation requires a sufficiently long password', weakRoom.msgs.some(m => m.t === 'join_result' && m.status === 'weak_password') && !has(weakRoom, 'welcome'))
const host = await join('permissions', { name: 'host' }), guest = await join('permissions', { name: 'guest' }, cookies.b)
const hostWelcome = host.msgs.find(m => m.t === 'welcome')
ok('first participant receives host role and default permissions', hostWelcome?.host === true && hostWelcome.settings?.chat === true && hostWelcome.settings?.microphone === false && hostWelcome.settings?.camera === false && hostWelcome.settings?.screenShare === false && hostWelcome.settings?.whiteboard === true && hostWelcome.settings?.openJoin === false)
J(host, { t: 'settings', settings: { chat: false, microphone: false, camera: true, screenShare: true, whiteboard: true, openJoin: false } })
await sleep(150)
J(guest, { t: 'settings', settings: { chat: true, microphone: true, camera: true, screenShare: true, whiteboard: true, openJoin: false } })
J(guest, { t: 'chat', text: 'blocked by host setting' })
await sleep(150)
ok('only host can change permissions; disabled chat is rejected', guest.msgs.some(m => m.t === 'settings' && m.settings.chat === false) && !host.msgs.some(m => m.t === 'chat' && m.c?.text === 'blocked by host setting'))
J(host, { t: 'settings', settings: { chat: true, microphone: false, camera: true, screenShare: true, whiteboard: true, openJoin: false } })
J(guest, { t: 'media', mic: true, cam: true })
await sleep(150)
ok('server advertises permission state and does not report a muted mic as active', guest.msgs.some(m => m.t === 'settings' && m.settings.microphone === false) && host.msgs.some(m => m.t === 'media' && m.micOn === false))
const boardHost = await join('board-disabled', { name: 'teacher' }), boardStudent = await join('board-disabled', { name: 'student' }, cookies.s1)
J(boardHost, { t: 'settings', settings: { chat: true, microphone: true, camera: true, screenShare: true, whiteboard: false, openJoin: false } })
await sleep(150)
const disabledBoardStart = boardHost.msgs.length
J(boardStudent, { t: 'pt', id: 'student-disabled', c: '#3b82f6', w: 3, pts: [[.1, .2]] })
J(boardStudent, { t: 'board_page', action: 'add' })
J(boardStudent, { t: 'clear' })
await sleep(100)
ok('disabled whiteboard rejects student drawing, page changes, and clearing', !boardHost.msgs.slice(disabledBoardStart).some(m => ['pt', 'board_page', 'clear'].includes(m.t)))
J(boardHost, { t: 'pt', id: 'teacher-disabled-shape', c: '#3b82f6', w: 3, shape: 'rectangle', pts: [[.1, .2], [.8, .9]] })
await sleep(100)
J(boardStudent, { t: 'board_edit', action: 'delete', id: 'teacher-disabled-shape' })
J(boardHost, { t: 'board_edit', action: 'update', id: 'teacher-disabled-shape', stroke: { id: 'teacher-disabled-shape', c: '#ef4444', w: 5, shape: 'rectangle', rotation: 20, pts: [[.1, .2], [.8, .9]] } })
J(boardHost, { t: 'board_page', action: 'add' })
await sleep(100)
J(boardHost, { t: 'pt', id: 'teacher-disabled-page-two', c: '#22c55e', w: 3, pts: [[.2, .3]] })
await sleep(100)
J(boardHost, { t: 'clear' })
await sleep(100)
ok('host whiteboard actions remain synchronized while disabled', boardStudent.msgs.some(m => m.t === 'pt' && m.id === 'teacher-disabled-shape') &&
  boardStudent.msgs.some(m => m.t === 'board_edit' && m.action === 'update' && m.stroke?.id === 'teacher-disabled-shape' && m.stroke.rotation === 20) &&
  boardStudent.msgs.some(m => m.t === 'board_page' && m.page === 1 && m.pageCount === 2) &&
  boardStudent.msgs.some(m => m.t === 'pt' && m.id === 'teacher-disabled-page-two') &&
  boardStudent.msgs.some(m => m.t === 'clear' && m.page === 1) &&
  !boardHost.msgs.some(m => m.t === 'board_edit' && m.action === 'delete' && m.id === 'teacher-disabled-shape'))
J(boardHost, { t: 'settings', settings: { chat: true, microphone: true, camera: true, screenShare: true, whiteboard: true, openJoin: false } })
await sleep(100)
const enabledBoardStart = boardHost.msgs.length
J(boardStudent, { t: 'pt', id: 'student-enabled', c: '#3b82f6', w: 3, pts: [[.3, .4]] })
await sleep(100)
ok('students can draw again when the host re-enables the whiteboard', boardHost.msgs.slice(enabledBoardStart).some(m => m.t === 'pt' && m.id === 'student-enabled'))
const moderationHost = await join('moderation-room', { name: 'moderator' })
const removedGuest = await join('moderation-room', { name: 'removed' }, cookies.s2)
const removedId = removedGuest.msgs.find(m => m.t === 'welcome')?.id
J(removedGuest, { t: 'remove_peer', targetId: moderationHost.msgs.find(m => m.t === 'welcome')?.id })
J(moderationHost, { t: 'remove_peer', targetId: removedId })
await sleep(150)
ok('host can remove a participant but a guest cannot remove the host', removedGuest.code === 4005 && moderationHost.code === null && has(moderationHost, 'leave'))

// --- admission queue (a teacher who is not the owner is treated like any other visitor)
const approvalHost = await join('approval-room', { name: 'organizer' })
const requester = await conn(cookies.b)
J(requester, { t: 'join', room: 'approval-room', name: 'visitor', code: CODE, password: TEST_PW })
await sleep(150)
const accessStatus = requester.msgs.find(m => m.t === 'join_result')?.status
J(requester, { t: 'request' }); await sleep(100)
const request = approvalHost.msgs.find(m => m.t === 'admission_request')
J(approvalHost, { t: 'admission_decision', requestId: request?.requestId, allow: true }); await sleep(200)
ok('wrong password can fall back to explicit host-approved admission', accessStatus === 'wrong_password' && request?.name === names.b && requester.msgs.some(m => m.t === 'welcome'), `status=${accessStatus}, request=${request?.name}, admitted=${has(requester, 'welcome')}`)
const deniedGuest = await conn(cookies.b)
J(deniedGuest, { t: 'join', room: 'approval-room', name: 'denied visitor', code: CODE })
await sleep(150); J(deniedGuest, { t: 'request' }); await sleep(100)
const deniedRequest = approvalHost.msgs.filter(m => m.t === 'admission_request' && m.requestId !== request?.requestId).at(-1)
J(approvalHost, { t: 'admission_decision', requestId: deniedRequest?.requestId, allow: false }); await sleep(100)
ok('host can deny an admission request without admitting the guest', deniedGuest.msgs.some(m => m.t === 'admission_decision' && m.allowed === false) && !has(deniedGuest, 'welcome'))
const queueHost = await join('request-queue-room', { name: 'queue host' })
const queueHostWelcome = queueHost.msgs.find(m => m.t === 'welcome')
const queuedRequesters = await Promise.all([conn(cookies.b), conn(cookies.c)])
queuedRequesters.forEach((requester, index) => J(requester, { t: 'join', room: 'request-queue-room', name: `visitor ${index + 1}`, code: CODE }))
await sleep(150)
queuedRequesters.forEach(requester => J(requester, { t: 'request' }))
await sleep(150)
const queuedAdmissions = queueHost.msgs.filter(message => message.t === 'admission_request')
const queuedIds = queuedAdmissions.slice(-2).map(message => message.requestId)
J(queueHost, { t: 'admission_decision', requestId: queuedIds[0], allow: true })
await sleep(150)
queueHost.terminate()
await sleep(50)
const resumedQueueHost = await conn(cookies.a)
J(resumedQueueHost, {
  t: 'join', room: 'request-queue-room', name: 'queue host', code: CODE, password: 'password123',
  resume: { id: queueHostWelcome.id, token: queueHostWelcome.token },
})
await sleep(200)
const queuedSnapshot = resumedQueueHost.msgs.find(message => message.t === 'welcome')?.requests ?? []
ok('simultaneous admission requests remain independently queued after one is approved', queuedIds.length === 2 && new Set(queuedIds).size === 2 && queuedSnapshot.some(request => request.requestId === queuedIds[1]))
J(resumedQueueHost, { t: 'admission_decision', requestId: queuedIds[1], allow: false })
queuedRequesters.forEach(requester => requester.close())
resumedQueueHost.close()
const direct = await conn(cookies.c)
J(approvalHost, { t: 'settings', settings: { chat: true, microphone: true, camera: true, screenShare: true, whiteboard: true, openJoin: true } })
await sleep(100)
J(direct, { t: 'join', room: 'approval-room', name: 'direct', code: CODE })
await sleep(200)
ok('open-join setting admits participants without the room password', direct.msgs.some(m => m.t === 'welcome'))

// --- resume / grace
const tokA = A.msgs.find(m => m.t === 'welcome').token
const evil = await conn(cookies.b); J(evil, { t: 'join', room: 'iso-a', name: 'evil', code: CODE, password: 'password123', resume: { id: idA, token: 'bad' } }); await sleep(200)
const ew = evil.msgs.find(m => m.t === 'welcome')
ok('resume with wrong token cannot hijack an identity', !ew || (!ew.resumed && ew.id !== idA))
A.terminate(); await sleep(1200)
ok('abrupt disconnect: peers not told to drop during grace period', !has(A2, 'leave'))
const back = await conn(cookies.a); J(back, { t: 'join', room: 'iso-a', name: 'A', code: CODE, password: 'password123', resume: { id: idA, token: tokA } }); await sleep(200)
const bw = back.msgs.find(m => m.t === 'welcome')
ok('resume with valid token restores same identity', bw?.resumed === true && bw.id === idA)
back.terminate(); await sleep(4000)
ok('after grace expires, peers receive leave', has(A2, 'leave'))

// --- capacity: MAX_PEERS=3; teacher A is not the owner, so A's host seat has exactly three places
const capOwner = await join('cap', { name: 'cap owner' }, cookies.b)
const capHost = await join('cap', {}, cookies.a)
capOwner.terminate()
await sleep(4000)   // GRACE_MS=3000: the owner drops, A is promoted to host
const cap = [capHost]
for (let i = 0; i < 3; i++) cap.push(await join('cap', {}, cookies[`s${i + 1}`], i === 2 ? 'full' : null))
ok('room capacity enforced (4th peer -> close 4002)', cap[3].code === 4002 && cap.slice(0, 3).every(c => c.code === null), `codes=${cap.map(c => c.code).join(',')}`)
const fl = await join('flood'); for (let i = 0; i < 3000; i++) J(fl, { t: 'ping' }); await sleep(600)
ok('message flood -> close 4003', fl.code === 4003, `code=${fl.code}`)
for (const client of clients) client.terminate()
await sleep(150)
const many = await Promise.allSettled(Array.from({ length: 30 }, () => conn(cookies.a))); const rej = many.filter(r => r.status === 'rejected').length
ok('per-IP connection limit enforced (429)', rej >= 1, `${rej} of 30 rejected`)
many.forEach(r => r.value?.terminate())

// --- HTTP
const trav = await raw('GET /../../../../etc/passwd HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n')
const enc = await raw('GET /%2e%2e/%2e%2e/%2e%2e/etc/passwd HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n')
ok('path traversal does not leak files', !/root:/.test(trav + enc))
ok('POST rejected (405)', /405/.test(await raw('POST / HTTP/1.1\r\nHost: x\r\nContent-Length: 0\r\nConnection: close\r\n\r\n')))
const hdr = await raw('GET /healthz HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n')
ok('security headers present (CSP, nosniff, frame-deny)', /content-security-policy/i.test(hdr) && /nosniff/i.test(hdr) && /x-frame-options: DENY/i.test(hdr))

const passwordHost = await join('password-rate-room', { name: 'password host' })
const passwordAttempts = []
for (let i = 0; i < 5; i++) {
  const attempt = await conn(cookies.b)
  passwordAttempts.push(attempt)
  J(attempt, { t: 'join', room: 'password-rate-room', name: 'guess', code: CODE, password: `wrong-${i}` })
  await waitFor(() => attempt.msgs.some(message => message.t === 'join_result') || attempt.code !== null, 10000)
}
ok('repeated room-password guesses are throttled per room and client IP',
  passwordAttempts.slice(0, 4).every(attempt => attempt.msgs.some(message => message.t === 'join_result' && message.status === 'wrong_password')) &&
  passwordAttempts[4].code === 4003,
  `codes=${passwordAttempts.map(attempt => attempt.code).join(',')}, results=${passwordAttempts.map(attempt => attempt.msgs.map(message => message.status).filter(Boolean).join('+')).join(',')}`)
passwordAttempts.forEach(attempt => attempt.close())
passwordHost.close()

const codeAttempts = []
for (let i = 0; i < 5; i++) {
  const attempt = await conn(cookies.b)
  codeAttempts.push(attempt)
  J(attempt, { t: 'join', room: 'r1', name: 'guess', code: `wrong-${i}` })
  await waitFor(() => attempt.code !== null, 10000)
}
ok('repeated global access-code guesses are throttled per client IP',
  codeAttempts.slice(0, 4).every(attempt => attempt.code === 4001) && codeAttempts[4].code === 4003)
codeAttempts.forEach(attempt => attempt.close())
console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED'); process.exit(fails ? 1 : 0)
