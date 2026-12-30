// Run with: node test/hardening.mjs
// Regression tests for the hardening round:
//  - a peer that left (bye) or was removed cannot keep writing to chat / the board
//  - class titles are cleaned, stored, restored after a restart and shown to members
//  - a student joining a sleeping (dormant) class is told to wait instead of "room not found"
//  - chat control characters are stripped; non-object JSON bodies are rejected
//  - login throttling also counts failures per account across different client addresses
//  - the CSP never allows arbitrary ws:// / wss:// origins
//  - LiveKit mode: no third-party STUN in ICE, the SFU room includes the two extra seats, a failing SFU removal never blocks a kick,
//    and a sleeping class refuses a new invite key
import crypto from 'node:crypto'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import WebSocket from 'ws'

// test fixtures for room/account passwords (not real credentials)
const TEST_PW = 'hardening-password'

const serverDirectory = fileURLToPath(new URL('..', import.meta.url))
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const freePort = async () => {
  const probe = net.createServer()
  await new Promise((resolve, reject) => probe.once('error', reject).listen(0, '127.0.0.1', resolve))
  const { port } = probe.address()
  await new Promise(resolve => probe.close(resolve))
  return port
}
const waitFor = async (predicate, timeout = 5000) => { const end = Date.now() + timeout; while (Date.now() < end) { if (await predicate()) return true; await sleep(15) } return !!(await predicate()) }
let failures = 0
const ok = (label, condition, extra = '') => { console.log(`${condition ? 'PASS' : 'FAIL'} ${label}${extra ? `  ${extra}` : ''}`); if (!condition) failures++ }

const removeDir = dir => { try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 20, retryDelay: 150 }) } catch { /* Windows may keep SQLite files locked for a moment */ } }
const startServer = async ({ livekitApiUrl = null, extraEnv = {}, dataDirectory: reuseDirectory = null, adminPassword: reusePassword = null } = {}) => {
  const dataDirectory = reuseDirectory || fs.mkdtempSync(path.join(os.tmpdir(), 'hamneshin-hardening-'))
  const adminPassword = reusePassword || `Admin-${crypto.randomBytes(8).toString('hex')}`
  if (!reuseDirectory && extraEnv.DEV_ADMIN_BYPASS !== '1') fs.writeFileSync(path.join(dataDirectory, 'secure'), JSON.stringify({ username: 'admin', name: 'مدیر', password: adminPassword }))
  const port = await freePort()
  const env = {
    ...process.env, NODE_ENV: 'development', PORT: String(port), BIND_HOST: '127.0.0.1', DATA_DIR: dataDirectory,
    GRACE_MS: '600', MAX_PEERS: '4', MAX_CONN_PER_IP: '200', ...extraEnv,
  }
  for (const key of ['SECURE_FILE', 'DEV_ADMIN_BYPASS', 'TLS_CERT', 'TLS_KEY', 'LIVEKIT_URL', 'LIVEKIT_API_URL', 'LIVEKIT_API_KEY', 'LIVEKIT_API_SECRET', 'ACCESS_CODE', 'TRUST_PROXY']) delete env[key]
  if (livekitApiUrl) Object.assign(env, { LIVEKIT_URL: 'wss://meet.example.test', LIVEKIT_API_URL: livekitApiUrl, LIVEKIT_API_KEY: 'test-key', LIVEKIT_API_SECRET: 'test-secret-with-more-than-32-bytes' })
  Object.assign(env, extraEnv)
  const child = spawn(process.execPath, ['server.js'], { cwd: serverDirectory, env, stdio: ['ignore', 'pipe', 'pipe', 'ipc'] })
  let output = ''
  child.stdout.setEncoding('utf8').on('data', d => { output += d })
  child.stderr.setEncoding('utf8').on('data', d => { output += d })
  const base = `http://127.0.0.1:${port}`
  for (let i = 0; i < 200; i++) { try { if ((await fetch(`${base}/healthz`)).ok) break } catch { /* starting */ } await sleep(50) }
  const stop = async () => {
    if (child.exitCode !== null) return child.exitCode
    const exited = new Promise(resolve => child.once('exit', code => resolve(code)))
    if (process.platform === 'win32' && child.connected) child.send('shutdown'); else child.kill('SIGTERM')
    return Promise.race([exited, sleep(5000).then(() => 'timeout')])
  }
  return { child, base, port, dataDirectory, adminPassword, output: () => output, stop }
}

const makeClient = base => {
  const host = base.replace('http://', '')
  const api = async (p, { cookie, headers = {}, ...init } = {}) => {
    const response = await fetch(`${base}${p}`, { ...init, headers: { Origin: base, ...(init.body ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}), ...headers } })
    return { status: response.status, headers: response.headers, data: await response.json().catch(() => ({})), cookie: response.headers.get('set-cookie')?.split(';', 1)[0] }
  }
  const loginFresh = async (username, initial) => {
    const login = await api('/api/login', { method: 'POST', body: JSON.stringify({ username, password: initial }) })
    const changed = await api('/api/auth/password', { method: 'POST', cookie: login.cookie, body: JSON.stringify({ password: `Next-${crypto.randomBytes(10).toString('hex')}` }) })
    return changed.cookie
  }
  const sockets = new Set()
  const connect = (cookie, headers = {}) => new Promise((resolve, reject) => {
    const ws = new WebSocket(`ws://${host}/ws`, { headers: { ...(cookie ? { Cookie: cookie } : {}), ...headers } })
    ws.msgs = []
    ws.code = null
    ws.on('message', data => ws.msgs.push(JSON.parse(data)))
    ws.on('close', code => { ws.code = code })
    ws.once('open', () => { sockets.add(ws); resolve(ws) })
    ws.once('error', reject)
  })
  const send = (ws, message) => ws.send(JSON.stringify(message))
  const find = (ws, predicate) => ws.msgs.find(predicate)
  const joinAs = async (cookie, room, extra = {}) => {
    const ws = await connect(cookie)
    send(ws, { t: 'join', room, name: 'x', ...extra })
    await waitFor(() => find(ws, m => m.t === 'welcome' || m.t === 'join_result') || ws.code !== null)
    return ws
  }
  return { api, loginFresh, connect, send, find, joinAs, sockets }
}

// =====================================================================================
// Part 1 — dev mode, real accounts
// =====================================================================================
{
  const server = await startServer()
  const { api, loginFresh, connect, send, find, joinAs, sockets } = makeClient(server.base)
  try {
    const admin = await loginFresh('admin', server.adminPassword)
    const pw = () => `Init-${crypto.randomBytes(10).toString('hex')}`
    const tInit = pw(), sInit = pw(), s2Init = pw()
    const teacher = await api('/api/admin/teachers', { method: 'POST', cookie: admin, body: JSON.stringify({ username: 'hard_teacher', name: 'معلم سخت', password: tInit }) })
    await api('/api/admin/students', { method: 'POST', cookie: admin, body: JSON.stringify({ username: 'hard_student', name: 'دانش‌آموز سخت', password: sInit, teacherIds: [teacher.data.teacher.id] }) })
    await api('/api/admin/students', { method: 'POST', cookie: admin, body: JSON.stringify({ username: 'hard_student2', name: 'دانش‌آموز دوم', password: s2Init, teacherIds: [teacher.data.teacher.id] }) })
    const teacherCookie = await loginFresh('hard_teacher', tInit)
    const studentCookie = await loginFresh('hard_student', sInit)
    const student2Cookie = await loginFresh('hard_student2', s2Init)

    // --- a peer that said bye cannot keep writing (messages are ordered on one socket)
    const room = `hard_${crypto.randomBytes(6).toString('hex')}`
    const host = await joinAs(teacherCookie, room, { create: true, password: TEST_PW, title: '  کلاس\u0007 ریاضی\n پایهٔ نهم  ' })
    const hostWelcome = find(host, m => m.t === 'welcome')
    ok('class title is cleaned (control characters removed, whitespace collapsed)', hostWelcome?.title === 'کلاس ریاضی پایهٔ نهم', JSON.stringify(hostWelcome?.title))
    const longTitle = await joinAs(teacherCookie, `hard_long_${crypto.randomBytes(4).toString('hex')}`, { create: true, title: 'ب'.repeat(200) })
    ok('an overlong class title is cut to 60 characters', find(longTitle, m => m.t === 'welcome')?.title?.length === 60)
    const member = await joinAs(studentCookie, room)
    ok('members receive the class title', find(member, m => m.t === 'welcome')?.title === 'کلاس ریاضی پایهٔ نهم')
    send(member, { t: 'bye' })
    send(member, { t: 'chat', text: 'پیام بعد از خروج' })
    send(member, { t: 'pt', id: 'after-bye', c: 'fg', w: 3, pts: [[0.2, 0.2]] })
    await sleep(350)
    ok('a peer that left cannot write to chat or the board any more',
      !find(host, m => m.t === 'chat' && m.c?.text === 'پیام بعد از خروج') && !find(host, m => m.t === 'pt' && m.id === 'after-bye'))

    // --- chat control characters are stripped
    const member2 = await joinAs(studentCookie, room)
    send(member2, { t: 'chat', text: 'سلام\u0007 دنیا\u0000' })
    ok('chat strips control characters', await waitFor(() => find(host, m => m.t === 'chat' && m.c?.text === 'سلام دنیا')))

    // --- a removed peer cannot act either (host removes, member's next message is ignored)
    send(host, { t: 'remove_peer', targetId: find(member2, m => m.t === 'welcome').id })
    await waitFor(() => member2.code === 4005)
    const hostMsgsAfterRemove = host.msgs.length
    send(member2, { t: 'chat', text: 'پیام بعد از حذف' })
    await sleep(250)
    ok('a removed peer is closed with 4005 and cannot post afterwards', member2.code === 4005 && !host.msgs.slice(hostMsgsAfterRemove).some(m => m.t === 'chat' && m.c?.text === 'پیام بعد از حذف'))

    // --- sleeping class: student is told to wait (dormant), owner wakes it and the title comes back
    const code = await server.stop()
    ok('server stops cleanly through the IPC channel', code === 0, `code=${code}`)
    for (const ws of sockets) ws.terminate()
    const revived = await startServer({ dataDirectory: server.dataDirectory, adminPassword: server.adminPassword })
    const c2 = makeClient(revived.base)
    // sessions live in SQLite, so the cookies issued before the restart are still valid
    const sleeping = await c2.joinAs(student2Cookie, room)
    const sleepingResult = c2.find(sleeping, m => m.t === 'join_result')
    ok('a student joining a sleeping class is told to wait (not_found + dormant)', sleepingResult?.status === 'not_found' && sleepingResult?.dormant === true, JSON.stringify(sleepingResult))
    const owner = await c2.joinAs(teacherCookie, room, { create: true, e2eeVerifier: undefined })
    const ownerWelcome = c2.find(owner, m => m.t === 'welcome')
    ok('the owner wakes the sleeping class and gets the title and board back', ownerWelcome?.restored === true && ownerWelcome?.title === 'کلاس ریاضی پایهٔ نهم' && ownerWelcome?.host === true)
    const retried = await (async () => {
      c2.send(sleeping, { t: 'join', room, name: 'x' })
      return waitFor(() => c2.find(sleeping, m => m.t === 'welcome'), 3000)
    })()
    ok('a student who retries the same socket enters once the class is awake', retried, JSON.stringify(sleeping.msgs).slice(0, 160) + ` code=${sleeping.code}`)
    for (const ws of c2.sockets) ws.terminate()

    // --- JSON body validation and security headers
    const nullBody = await c2.api('/api/login', { method: 'POST', body: 'null' })
    const arrayBody = await c2.api('/api/login', { method: 'POST', body: '[]' })
    ok('non-object JSON bodies are rejected with 400', nullBody.status === 400 && arrayBody.status === 400, `null=${nullBody.status} array=${arrayBody.status}`)
    const html = await fetch(`${revived.base}/`).then(r => ({ csp: r.headers.get('content-security-policy') || '', corp: r.headers.get('cross-origin-resource-policy') || '' }))
    ok('CSP does not allow arbitrary ws/wss origins and sets same-origin resource policy',
      /connect-src 'self'/.test(html.csp) && !/connect-src[^;]*\bws:/.test(html.csp) && !/connect-src[^;]*\bwss:/.test(html.csp) && html.corp === 'same-origin', html.csp)
    await revived.stop()
    removeDir(revived.dataDirectory)
  } finally {
    for (const ws of sockets) ws.terminate()
    await server.stop()
    removeDir(server.dataDirectory)
  }
}

// =====================================================================================
// Part 2 — login throttling across addresses (trusted proxy supplies the client address)
// =====================================================================================
{
  const server = await startServer({ extraEnv: { TRUST_PROXY: '1' } })
  try {
    const admin = await (async () => {
      const response = await fetch(`${server.base}/api/login`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: server.base }, body: JSON.stringify({ username: 'admin', password: server.adminPassword }) })
      return response.headers.get('set-cookie')?.split(';', 1)[0]
    })()
    for (const username of ['throttle_user', 'throttle_user2']) {
      await fetch(`${server.base}/api/admin/teachers`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: server.base, Cookie: admin }, body: JSON.stringify({ username, name: 'کاربر آزمون', password: `Init-${crypto.randomBytes(8).toString('hex')}` }) })
    }
    const attempt = async (ip, password, username = 'throttle_user') => {
      const response = await fetch(`${server.base}/api/login`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: server.base, 'X-Forwarded-For': ip }, body: JSON.stringify({ username, password }) })
      return response.status
    }
    // per-(address+user) limit: six failures from one address lock that address+username pair for a minute
    const perIp = []
    for (let i = 0; i < 7; i++) perIp.push(await attempt('10.9.9.9', `bad-${i}`, 'throttle_user2'))
    ok('six failures from one address lock that address+username pair for a minute', perIp.slice(0, 6).every(s => s === 401) && perIp[6] === 429, perIp.join(','))
    // account-wide limit: 30 failures for one account spread over 30 different addresses block the 31st address too
    const statuses = []
    for (let i = 0; i < 31; i++) statuses.push(await attempt(`10.0.0.${i + 1}`, `wrong-password-${i}`))
    const blocked = await attempt('10.0.0.200', 'another-wrong-one')
    ok('failed logins for one account are throttled across different client addresses', statuses.slice(0, 30).every(s => s === 401) && blocked === 429, `blocked=${blocked}`)
  } finally {
    await server.stop()
    removeDir(server.dataDirectory)
  }
}

// =====================================================================================
// Part 3 — LiveKit mode against a fake SFU HTTP API
// =====================================================================================
{
  const calls = []
  let failRemovals = false
  const fakeLiveKit = http.createServer((req, res) => {
    let body = ''
    req.setEncoding('utf8')
    req.on('data', chunk => { body += chunk })
    req.on('end', () => {
      const method = req.url.split('/').pop()
      const payload = body ? JSON.parse(body) : {}
      calls.push({ method, ...payload })
      if (failRemovals && method === 'RemoveParticipant') {
        res.writeHead(500, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({ code: 'internal', msg: 'sfu is down' }))
      }
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end('{}')
    })
  })
  await new Promise(resolve => fakeLiveKit.listen(0, '127.0.0.1', resolve))
  const lkUrl = `http://127.0.0.1:${fakeLiveKit.address().port}`
  const server = await startServer({ livekitApiUrl: lkUrl, extraEnv: { DEV_ADMIN_BYPASS: '1', MAX_PEERS: '4' } })
  const { connect, send, find, joinAs, sockets } = makeClient(server.base)
  try {
    const room = `hard_lk_${crypto.randomBytes(5).toString('hex')}`
    const verifierA = crypto.randomBytes(32).toString('base64url')
    const verifierB = crypto.randomBytes(32).toString('base64url')
    const host = await joinAs(null, room, { create: true, password: TEST_PW, e2eeVerifier: verifierA, title: 'کلاس رمزدار' })
    const hostWelcome = find(host, m => m.t === 'welcome')
    ok('LiveKit mode never hands out a third-party STUN server', Array.isArray(hostWelcome?.ice) && hostWelcome.ice.length === 0, JSON.stringify(hostWelcome?.ice))
    ok('the SFU room is created with the two extra owner/admin seats', calls.some(c => c.method === 'CreateRoom' && c.maxParticipants === 6), JSON.stringify(calls.filter(c => c.method === 'CreateRoom').map(c => c.maxParticipants)))
    const member = await joinAs(null, room, { e2eeVerifier: verifierA })
    const memberId = find(member, m => m.t === 'welcome')?.id
    ok('a member with the right invite key joins the LiveKit room', !!memberId && find(member, m => m.t === 'welcome')?.e2eeRequired === true)
    failRemovals = true
    send(host, { t: 'remove_peer', targetId: memberId })
    ok('a failing SFU removal never blocks a kick (member is dropped and closed)',
      await waitFor(() => member.code === 4005) && find(host, m => m.t === 'leave' && m.id === memberId) !== undefined)
    failRemovals = false
    for (const ws of sockets) ws.terminate()
    const code = await server.stop()
    ok('LiveKit-mode server shuts down cleanly', code === 0, `code=${code} signal=${server.child.signalCode} output=${JSON.stringify(server.output().slice(-1200))}`)

    const revived = await startServer({ livekitApiUrl: lkUrl, extraEnv: { DEV_ADMIN_BYPASS: '1', MAX_PEERS: '4' }, dataDirectory: server.dataDirectory, adminPassword: server.adminPassword })
    const c2 = makeClient(revived.base)
    try {
      const wrongKey = await c2.joinAs(null, room, { create: true, e2eeVerifier: verifierB })
      ok('a sleeping class refuses a different invite key', c2.find(wrongKey, m => m.t === 'join_result')?.status === 'e2ee_key_required')
      const sameKey = await c2.joinAs(null, room, { create: true, e2eeVerifier: verifierA })
      const welcome = c2.find(sameKey, m => m.t === 'welcome')
      ok('the original invite key wakes the class with its title and the E2EE requirement intact', welcome?.restored === true && welcome?.title === 'کلاس رمزدار' && welcome?.e2eeRequired === true)
      for (const ws of c2.sockets) ws.terminate()
    } finally {
      await revived.stop()
      removeDir(revived.dataDirectory)
    }
  } finally {
    for (const ws of sockets) ws.terminate()
    await server.stop()
    await new Promise(resolve => fakeLiveKit.close(resolve))
    removeDir(server.dataDirectory)
  }
}

console.log(failures ? `\n${failures} FAILED` : '\nALL HARDENING CHECKS PASSED')
process.exit(failures ? 1 : 0)
