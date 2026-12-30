import crypto from 'node:crypto'
import WebSocket from 'ws'

// test fixtures for room/account passwords (not real credentials)
const TEST_PW = 'strong-class-password'

const HOST = process.env.HOST || 'localhost:3001'
const BASE = `http://${HOST}`
const ok = (name, condition, extra = '') => {
  if (!condition) failures++
  console.log(`${condition ? 'PASS' : 'FAIL'}  ${name}${extra ? `  ${extra}` : ''}`)
}
let failures = 0
const json = async (path, init = {}) => {
  const response = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init.headers },
  })
  return { response, data: await response.json() }
}
const waitFor = async (predicate, timeout = 3000) => {
  const end = Date.now() + timeout
  while (Date.now() < end) {
    if (predicate()) return true
    await new Promise(resolve => setTimeout(resolve, 10))
  }
  return predicate()
}
const openSocket = cookie => new Promise((resolve, reject) => {
  const ws = new WebSocket(`ws://${HOST}/ws`, { headers: { Cookie: cookie } })
  const messages = []
  let closeCode = null
  const closed = new Promise(done => ws.on('close', code => { closeCode = code; done(code) }))
  ws.on('message', data => messages.push(JSON.parse(data)))
  ws.once('open', () => resolve({ ws, messages, closed, get closeCode() { return closeCode } }))
  ws.once('error', reject)
})
const openHostRoom = async (cookie, room) => {
  const socket = await openSocket(cookie)
  socket.ws.send(JSON.stringify({
    t: 'join', room, name: 'معلم آزمایشی', create: true, password: TEST_PW,
  }))
  const joined = await waitFor(() => socket.messages.some(message => message.t === 'welcome'))
  return {
    ws: socket.ws, messages: socket.messages, closed: socket.closed,
    get closeCode() { return socket.closeCode },
    joined, welcome: socket.messages.find(message => message.t === 'welcome'),
  }
}

const session = await json('/api/session')
ok('API routes accept GET session requests', session.response.status === 200)
ok('development admin session is available without a cookie', session.data.user?.role === 'admin')

const username = `t${Date.now().toString(36)}`
const password = crypto.randomBytes(18).toString('base64url')
const created = await json('/api/admin/teachers', {
  method: 'POST',
  body: JSON.stringify({ username, name: 'معلم آزمایشی', password }),
})
ok('admin creates a teacher', created.response.status === 201, `status=${created.response.status}`)
ok('new teacher is forced to change initial password', created.data.teacher?.mustChangePassword === true)
const duplicate = await json('/api/admin/teachers', {
  method: 'POST',
  body: JSON.stringify({ username, name: 'نام تکراری', password }),
})
ok('duplicate teacher username returns conflict', duplicate.response.status === 409)

const login = await json('/api/login', { method: 'POST', body: JSON.stringify({ username, password }) })
const oldCookie = login.response.headers.get('set-cookie')?.split(';')[0]
ok('teacher login creates a session cookie', login.response.status === 200 && !!oldCookie)

const forbidden = await json('/api/admin/teachers', { headers: { Cookie: oldCookie || '' } })
ok('teacher cannot access the admin teacher list', forbidden.response.status === 403)

const newPassword = crypto.randomBytes(20).toString('base64url')
const changed = await json('/api/auth/password', {
  method: 'POST',
  headers: { Cookie: oldCookie || '' },
  body: JSON.stringify({ password: newPassword }),
})
const rotatedCookie = changed.response.headers.get('set-cookie')?.split(';')[0]
ok('teacher can change initial password', changed.response.status === 200 && changed.data.user?.mustChangePassword === false)
ok('password change rotates the session cookie', !!rotatedCookie && rotatedCookie !== oldCookie)

const oldSession = await json('/api/session', { headers: { Cookie: oldCookie || '' } })
ok('password change revokes prior sessions', oldSession.data.user === null, `status=${oldSession.response.status} user=${JSON.stringify(oldSession.data.user)}`)

const newSession = await json('/api/session', { headers: { Cookie: rotatedCookie || '' } })
ok('rotated session remains authenticated', newSession.data.user?.username === username)

const originBlocked = await json('/api/login', {
  method: 'POST',
  headers: { Origin: 'https://attacker.invalid' },
  body: JSON.stringify({ username, password: newPassword }),
})
ok('cross-origin login mutation is rejected', originBlocked.response.status === 403)

const roomPrefix = `auth-revoke-${Date.now()}`
const activeHost = await openHostRoom(rotatedCookie, `${roomPrefix}-password`)
const nextPassword = crypto.randomBytes(20).toString('base64url')
const changedAgain = await json('/api/auth/password', {
  method: 'POST',
  headers: { Cookie: rotatedCookie || '' },
  body: JSON.stringify({ password: nextPassword }),
})
const rotatedAgainCookie = changedAgain.response.headers.get('set-cookie')?.split(';')[0]
ok('password rotation immediately closes an active host socket',
  activeHost.joined && activeHost.welcome?.host === true && await waitFor(() => activeHost.closeCode !== null) &&
  activeHost.closeCode === 4006 && changedAgain.response.status === 200)

const stalePasswordSocket = await openSocket(rotatedCookie || '')
stalePasswordSocket.ws.send(JSON.stringify({
  t: 'join', room: `${roomPrefix}-password`, resume: { id: activeHost.welcome?.id, token: activeHost.welcome?.token },
}))
await waitFor(() => stalePasswordSocket.closeCode !== null)
ok('revoked password session cannot resume an old meeting peer', stalePasswordSocket.closeCode === 4006 &&
  !stalePasswordSocket.messages.some(message => message.t === 'welcome' && message.resumed))

const logoutHost = await openHostRoom(rotatedAgainCookie || '', `${roomPrefix}-logout`)
logoutHost.ws.terminate()
await waitFor(() => logoutHost.closeCode !== null)
const loggedOut = await json('/api/logout', { method: 'POST', headers: { Cookie: rotatedAgainCookie || '' } })
const staleLogoutSocket = await openSocket(rotatedAgainCookie || '')
staleLogoutSocket.ws.send(JSON.stringify({
  t: 'join', room: `${roomPrefix}-logout`, resume: { id: logoutHost.welcome?.id, token: logoutHost.welcome?.token },
}))
await waitFor(() => staleLogoutSocket.closeCode !== null)
ok('logout revokes disconnected peers and prevents session-based resume',
  loggedOut.response.status === 200 && staleLogoutSocket.closeCode === 4006 &&
  !staleLogoutSocket.messages.some(message => message.t === 'welcome' && message.resumed))

const loginAgain = await json('/api/login', {
  method: 'POST', body: JSON.stringify({ username, password: nextPassword }),
})
const finalCookie = loginAgain.response.headers.get('set-cookie')?.split(';')[0]
const deletionHost = await openHostRoom(finalCookie || '', `${roomPrefix}-delete`)
const removed = await json(`/api/admin/teachers/${created.data.teacher.id}`, { method: 'DELETE' })
ok('admin can remove teacher accounts', removed.response.status === 200)
ok('teacher deletion immediately closes active meeting sockets',
  deletionHost.joined && deletionHost.welcome?.host === true &&
  await waitFor(() => deletionHost.closeCode !== null) && deletionHost.closeCode === 4006)
const removedSession = await json('/api/session', { headers: { Cookie: finalCookie || '' } })
ok('teacher removal invalidates their sessions', removedSession.data.user === null, `status=${removedSession.response.status} user=${JSON.stringify(removedSession.data.user)}`)

console.log(failures ? `\n${failures} FAILED` : '\nALL PASSED')
process.exit(failures ? 1 : 0)
