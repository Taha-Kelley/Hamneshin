import http from 'node:http'
import https from 'node:https'
import crypto from 'node:crypto'
import fs from 'node:fs'
import zlib from 'node:zlib'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { WebSocketServer } from 'ws'
import { AccessToken, RoomServiceClient, TrackSource } from 'livekit-server-sdk'
import { createAuthStore } from './auth.js'

const env = process.env
const PORT = +env.PORT || 3000
const BIND_HOST = env.BIND_HOST || (env.TRUST_PROXY === '1' ? '127.0.0.1' : '0.0.0.0')
const LIVEKIT_ENV = ['LIVEKIT_URL', 'LIVEKIT_API_URL', 'LIVEKIT_API_KEY', 'LIVEKIT_API_SECRET']
const LIVEKIT_ENABLED = LIVEKIT_ENV.every(key => !!env[key])
if (!LIVEKIT_ENABLED && LIVEKIT_ENV.some(key => !!env[key])) {
  throw new Error('Configure LIVEKIT_URL, LIVEKIT_API_URL, LIVEKIT_API_KEY and LIVEKIT_API_SECRET together.')
}
if (LIVEKIT_ENABLED) {
  let apiUrl
  try { apiUrl = new URL(env.LIVEKIT_API_URL) } catch {
    throw new Error('LIVEKIT_API_URL must be a valid HTTP(S) URL.')
  }
  const loopbackApi = ['localhost', '127.0.0.1', '[::1]'].includes(apiUrl.hostname)
  if (!['http:', 'https:'].includes(apiUrl.protocol) ||
      env.NODE_ENV === 'production' && apiUrl.protocol !== 'https:' && !(apiUrl.protocol === 'http:' && loopbackApi)) {
    throw new Error('LIVEKIT_API_URL must use HTTPS in production; HTTP is only allowed on loopback.')
  }
}
if (LIVEKIT_ENABLED && env.NODE_ENV === 'production' &&
    (env.LIVEKIT_API_SECRET === 'REPLACE_WITH_A_RANDOM_SECRET' || env.LIVEKIT_API_SECRET.length < 32)) {
  throw new Error('LIVEKIT_API_SECRET must be a random value of at least 32 characters (openssl rand -hex 32).')
}
const MAX_PEERS = Number(env.MAX_PEERS || (LIVEKIT_ENABLED ? 100 : 12))
if (!Number.isInteger(MAX_PEERS) || MAX_PEERS < 2 || MAX_PEERS > 100) {
  throw new Error('MAX_PEERS must be an integer from 2 to 100.')
}
if (LIVEKIT_ENABLED && !/^wss:\/\//i.test(env.LIVEKIT_URL) && !/^ws:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(env.LIVEKIT_URL)) {
  throw new Error('LIVEKIT_URL must use wss:// in production; ws:// is only allowed on loopback.')
}
const MAX_ROOMS = +env.MAX_ROOMS || 200
const MAX_CONN_PER_IP = +env.MAX_CONN_PER_IP || 100
const MAX_PENDING_PER_ROOM = 50
// Local-testing switch: lets room members send audio/video over the peer-to-peer mesh when no LiveKit server is configured.
// LiveKit is the real path for classes. This is on by default only outside production (set MESH_MEMBER_MEDIA=0 to turn it off).
const MESH_MEMBER_MEDIA = env.MESH_MEMBER_MEDIA !== '0' && env.NODE_ENV !== 'production' && !LIVEKIT_ENABLED
const MEDIA_KINDS = ['microphone', 'camera', 'screenShare']
const MAX_PERMISSION_REQUESTS = 100
const MAX_PENDING_PASSWORD_CHECKS = 64
const MAX_POINTS = 100000
// The board is an extendable canvas: one page is 0..1 and members can pan around it, so coordinates may leave that square.
const BOARD_MIN = -2, BOARD_MAX = 3
// Budget per member (a text weighs more than a shape) and a cap on the number of objects per page.
const MEMBER_BOARD_WEIGHT = 15000, MAX_BOARD_OBJECTS = 1500
const ROOM_TTL_MS = 12 * 60 * 60 * 1000
const strokeWeight = stroke => stroke.shape === 'text' ? 2 + Math.ceil(String(stroke.text || '').length / 4) : stroke.pts.length
const MAX_BOARD_PAGES = 50
const JOIN_FAILURE_LIMIT = 5
const JOIN_FAILURE_WINDOW_MS = 60_000
const JOIN_LOCK_MS = 60_000
// Member media is closed by default: the host opens a switch AND allows each member individually.
const DEFAULT_ROOM_SETTINGS = Object.freeze({ chat: true, microphone: false, camera: false, screenShare: false, whiteboard: true, openJoin: false })
const BOARD_SHAPES = new Set(['line', 'arrow', 'rectangle', 'square', 'ellipse', 'triangle', 'diamond', 'cube', 'text'])
const MAX_TEXT_LENGTH = 400
// Text label / font size (fraction of board height) are optional and only valid on shapes; text objects must carry text.
const validText = (shape, text) => shape === 'text'
  ? typeof text === 'string' && text.trim().length > 0 && text.length <= MAX_TEXT_LENGTH
  : text === undefined
const validFontSize = (shape, fs) => shape === 'text'
  ? Number.isFinite(fs) && fs >= 0.01 && fs <= 0.4
  : fs === undefined
// Display names: no control or direction-override characters (they allow spoofing another person's name). ZWNJ/ZWJ stay: Persian spelling needs them.
const cleanName = name => String(name ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u200b\u200e\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g, '').replace(/\s+/g, ' ').trim().slice(0, 30)
// Optional class title chosen by the teacher (shown in the room header instead of the raw room id).
const cleanTitle = title => typeof title === 'string'
  ? title.replace(/[\u0000-\u001f\u007f-\u009f\u200b\u200e\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60)
  : ''
const cleanText = text => typeof text === 'string' ? text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '') : text
const E2EE_VERIFIER_RE = /^[A-Za-z0-9_-]{43}$/
const GRACE_MS = +env.GRACE_MS || 20000
const ACCESS_CODE = env.ACCESS_CODE || ''
const DATA_DIR = path.resolve(env.DATA_DIR || path.join(path.dirname(fileURLToPath(import.meta.url)), 'data'))
const SECURE_FILE = path.resolve(env.SECURE_FILE || path.join(DATA_DIR, 'secure'))
const ORIGINS = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean)
const TURN_URLS = (env.TURN_URLS || '').split(',').map(s => s.trim()).filter(Boolean)
// Self-hosted only: no third-party STUN/TURN is contacted unless you list it in ICE_SERVERS (or TURN_URLS + TURN_SECRET).
const BASE_ICE = env.ICE_SERVERS ? JSON.parse(env.ICE_SERVERS) : []
const DIST = path.join(path.dirname(fileURLToPath(import.meta.url)), '../client/dist')
const TLS = !!env.TLS_CERT
const auth = createAuthStore({ dataDir: DATA_DIR, secureFile: SECURE_FILE, production: env.NODE_ENV === 'production', devBypass: env.DEV_ADMIN_BYPASS === '1' })

// LiveKit is reached over its own WebSocket origin (same host through Caddy in production, a loopback port in local dev).
// Everything else stays on this origin: no third-party script, font, image or connection is allowed.
let MEDIA_ORIGIN = ''
if (LIVEKIT_ENABLED) {
  try { MEDIA_ORIGIN = new URL(env.LIVEKIT_URL).origin } catch {}
}
const CONNECT_SRC = ["'self'", MEDIA_ORIGIN].filter(Boolean).join(' ')
const SEC = {
  'Content-Security-Policy': `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self'; connect-src ${CONNECT_SRC}; worker-src 'self' blob:; manifest-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; frame-src 'none'`,
  'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(self), microphone=(self), display-capture=(self), geolocation=()',
  'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Resource-Policy': 'same-origin',
  ...((TLS || env.TRUST_PROXY === '1') && { 'Strict-Transport-Security': 'max-age=31536000' }),
}
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2', '.woff': 'font/woff' }

const cookiesFor = req => Object.fromEntries(String(req.headers.cookie || '').split(';').map(part => {
  const index = part.indexOf('=')
  return index < 0 ? ['', ''] : [part.slice(0, index).trim(), part.slice(index + 1).trim()]
}).filter(([key]) => key))
const userForRequest = req => auth.getUserFromToken(cookiesFor(req).hamneshin_session)
const jsonResponse = (res, status, data, headers = {}) => {
  res.writeHead(status, { ...SEC, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers })
  res.end(JSON.stringify(data))
}
const requestJson = req => new Promise((resolve, reject) => {
  let body = ''
  req.on('data', chunk => {
    body += chunk
    if (Buffer.byteLength(body) > 16 * 1024) {
      reject(Object.assign(new Error('Request body is too large'), { status: 413 }))
      req.destroy()
    }
  })
  req.on('end', () => {
    try {
      const parsed = JSON.parse(body || '{}')
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        reject(Object.assign(new Error('Invalid JSON body'), { status: 400 }))
        return
      }
      resolve(parsed)
    } catch {
      reject(Object.assign(new Error('Invalid JSON body'), { status: 400 }))
    }
  })
  req.on('error', reject)
})
// Login throttling counts only FAILED attempts, per (address + username), so a whole class behind one address can log in together.
const loginFailures = new Map()
const loginAttempts = new Map()
// Failed logins for one account across ALL addresses: slows down a distributed guessing attack that rotates IPs.
const loginAccounts = new Map()
const LOGIN_USER_LIMIT = 6, LOGIN_ADDRESS_LIMIT = 120, LOGIN_ACCOUNT_LIMIT = 30, LOGIN_WINDOW_MS = 60_000
const accountKey = username => String(username ?? '').trim().toLowerCase().slice(0, 64)
const loginUserKey = (ip, username) => `${ip}\0${accountKey(username)}`
const recentFailures = (map, key, now) => {
  const recent = (map.get(key) || []).filter(time => now - time < LOGIN_WINDOW_MS)
  if (recent.length) map.set(key, recent); else map.delete(key)
  return recent
}
const joinFailures = new Map()
const joinFailureKey = (ip, scope) => `${ip}\0${scope}`
const joinLocked = (ip, scope) => {
  const key = joinFailureKey(ip, scope)
  const state = joinFailures.get(key)
  if (!state) return false
  const now = Date.now()
  if (state.lockedUntil > now) return true
  if (state.windowStarted + JOIN_FAILURE_WINDOW_MS <= now) {
    joinFailures.delete(key)
    return false
  }
  return false
}
const recordJoinFailure = (ip, scope) => {
  const key = joinFailureKey(ip, scope)
  const now = Date.now()
  let state = joinFailures.get(key)
  if (!state || state.windowStarted + JOIN_FAILURE_WINDOW_MS <= now) {
    state = { windowStarted: now, failures: 0, lockedUntil: 0 }
  }
  state.failures++
  if (state.failures >= JOIN_FAILURE_LIMIT) state.lockedUntil = now + JOIN_LOCK_MS
  joinFailures.delete(key)
  joinFailures.set(key, state)
  if (joinFailures.size > 10_000) joinFailures.delete(joinFailures.keys().next().value)
  return state.lockedUntil > now
}
const handleApi = async (req, res, url) => {
  if (req.method === 'GET' && url.pathname === '/api/session') {
    return jsonResponse(res, 200, { user: userForRequest(req) })
  }
  const jsonMutation = req.method === 'POST' && [
    '/api/login', '/api/logout', '/api/auth/password', '/api/admin/teachers',
    '/api/admin/students', '/api/teacher/students', '/api/teacher/students/link',
  ].includes(url.pathname) || req.method === 'POST' && /^\/api\/(admin\/users|teacher\/students)\/[0-9a-f-]{36}\/password$/i.test(url.pathname)
  const deleteMutation = req.method === 'DELETE' &&
    /^\/api\/(admin\/teachers|admin\/students|teacher\/students)\/[0-9a-f-]{36}$/i.test(url.pathname)
  if (jsonMutation || deleteMutation) {
    if (req.headers.origin && !originOk(req.headers.origin, req)) return jsonResponse(res, 403, { error: 'درخواست از مبدأ مجاز نیست.' })
    if (req.method !== 'DELETE' && !String(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) {
      return jsonResponse(res, 415, { error: 'درخواست JSON لازم است.' })
    }
  }
  if (req.method === 'POST' && url.pathname === '/api/login') {
    const ip = ipOf(req)
    let body
    try { body = await requestJson(req) } catch (error) {
      return jsonResponse(res, error.status || 400, { error: error.message })
    }
    const now = Date.now()
    const userKey = loginUserKey(ip, body.username)
    const account = accountKey(body.username)
    if (recentFailures(loginFailures, userKey, now).length >= LOGIN_USER_LIMIT ||
        recentFailures(loginAttempts, ip, now).length >= LOGIN_ADDRESS_LIMIT ||
        recentFailures(loginAccounts, account, now).length >= LOGIN_ACCOUNT_LIMIT) {
      return jsonResponse(res, 429, { error: 'تعداد تلاش ناموفق زیاد است؛ یک دقیقه بعد دوباره تلاش کنید.' })
    }
    const user = auth.authenticate(body.username, body.password)
    if (!user) {
      loginFailures.set(userKey, [...(loginFailures.get(userKey) || []), now])
      loginAttempts.set(ip, [...(loginAttempts.get(ip) || []), now])
      loginAccounts.set(account, [...(loginAccounts.get(account) || []), now])
      for (const map of [loginFailures, loginAttempts, loginAccounts]) if (map.size > 10_000) map.delete(map.keys().next().value)
      return jsonResponse(res, 401, { error: 'نام کاربری یا گذرواژه نادرست است.' })
    }
    loginFailures.delete(userKey)
    loginAccounts.delete(account)
    const token = auth.createSession(user.id)
    const forwardedHttps = trustedProxy(req) && String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https'
    const secure = TLS || forwardedHttps ? '; Secure' : ''
    return jsonResponse(res, 200, { user }, {
      'Set-Cookie': `hamneshin_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800${secure}`,
    })
  }
  if (req.method === 'POST' && url.pathname === '/api/logout') {
    const token = cookiesFor(req).hamneshin_session
    auth.removeSession(token)
    revokeSessionSockets(token)
    const secureLogout = TLS || trustedProxy(req) && String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https' ? '; Secure' : ''
    return jsonResponse(res, 200, { ok: true }, { 'Set-Cookie': `hamneshin_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secureLogout}` })
  }
  if (req.method === 'POST' && url.pathname === '/api/auth/password') {
    const user = userForRequest(req)
    if (!user) return jsonResponse(res, 401, { error: 'برای تغییر گذرواژه وارد شوید.' })
    let body
    try { body = await requestJson(req) } catch (error) {
      return jsonResponse(res, error.status || 400, { error: error.message })
    }
    try {
      const updated = auth.setPassword(user, body.password)
      revokeUserConnections(user.id)
      const token = auth.createSession(user.id)
      const forwardedHttps = trustedProxy(req) && String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https'
      const secure = TLS || forwardedHttps ? '; Secure' : ''
      return jsonResponse(res, 200, { user: updated }, {
        'Set-Cookie': `hamneshin_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800${secure}`,
      })
    } catch (error) { return jsonResponse(res, 400, { error: error.message }) }
  }
  if (req.method === 'GET' && url.pathname === '/api/admin/teachers') {
    const user = userForRequest(req)
    if (!user || user.mustChangePassword || user.role !== 'admin') return jsonResponse(res, 403, { error: 'فقط مدیر سامانه با گذرواژهٔ تأییدشده به این بخش دسترسی دارد.' })
    return jsonResponse(res, 200, { teachers: auth.listTeachers() })
  }
  if (req.method === 'POST' && url.pathname === '/api/admin/teachers') {
    const user = userForRequest(req)
    if (!user || user.mustChangePassword || user.role !== 'admin') return jsonResponse(res, 403, { error: 'فقط مدیر سامانه با گذرواژهٔ تأییدشده می‌تواند معلم اضافه کند.' })
    let body
    try { body = await requestJson(req) } catch (error) {
      return jsonResponse(res, error.status || 400, { error: error.message })
    }
    try { return jsonResponse(res, 201, { teacher: auth.addTeacher(body) }) }
    catch (error) {
      const duplicate = error.code === 'ERR_SQLITE_CONSTRAINT_UNIQUE' || error.errcode === 2067
      return jsonResponse(res, duplicate ? 409 : 400, { error: duplicate ? 'این نام کاربری قبلاً استفاده شده است.' : error.message })
    }
  }
  const deleteTeacherMatch = req.method === 'DELETE' && url.pathname.match(/^\/api\/admin\/teachers\/([0-9a-f-]{36})$/i)
  if (deleteTeacherMatch) {
    const user = userForRequest(req)
    if (!user || user.mustChangePassword || user.role !== 'admin') return jsonResponse(res, 403, { error: 'فقط مدیر سامانه با گذرواژهٔ تأییدشده می‌تواند معلم حذف کند.' })
    const removed = auth.removeTeacher(deleteTeacherMatch[1])
    if (removed) revokeUserConnections(deleteTeacherMatch[1])
    return jsonResponse(res, removed ? 200 : 404, { ok: true })
  }
  if (req.method === 'GET' && url.pathname === '/api/students') {
    const user = userForRequest(req)
    if (!user || user.mustChangePassword || !['admin', 'teacher'].includes(user.role)) {
      return jsonResponse(res, 403, { error: 'برای دیدن فهرست دانش‌آموزان با حساب مدیر یا معلم وارد شوید.' })
    }
    return jsonResponse(res, 200, { students: auth.listStudents(user.role === 'teacher' ? user.id : undefined) })
  }
  if (req.method === 'POST' && url.pathname === '/api/admin/students') {
    const user = userForRequest(req)
    if (!user || user.mustChangePassword || user.role !== 'admin') {
      return jsonResponse(res, 403, { error: 'فقط مدیر سامانه می‌تواند حساب دانش‌آموز بسازد.' })
    }
    let body
    try { body = await requestJson(req) } catch (error) {
      return jsonResponse(res, error.status || 400, { error: error.message })
    }
    try { return jsonResponse(res, 201, { student: auth.addStudent(body) }) }
    catch (error) {
      const duplicate = error.code === 'ERR_SQLITE_CONSTRAINT_UNIQUE' || error.errcode === 2067
      return jsonResponse(res, duplicate ? 409 : 400, { error: duplicate ? 'این نام کاربری قبلاً استفاده شده است.' : error.message })
    }
  }
  if (req.method === 'POST' && url.pathname === '/api/teacher/students') {
    const user = userForRequest(req)
    if (!user || user.mustChangePassword || user.role !== 'teacher') {
      return jsonResponse(res, 403, { error: 'فقط معلم با گذرواژهٔ تأییدشده می‌تواند به فهرست دانش‌آموزان خود اضافه کند.' })
    }
    let body
    try { body = await requestJson(req) } catch (error) {
      return jsonResponse(res, error.status || 400, { error: error.message })
    }
    try { return jsonResponse(res, 201, { student: auth.addStudent({ ...body, teacherIds: [user.id] }) }) }
    catch (error) {
      const duplicate = error.code === 'ERR_SQLITE_CONSTRAINT_UNIQUE' || error.errcode === 2067
      return jsonResponse(res, duplicate ? 409 : 400, { error: duplicate ? 'این نام کاربری قبلاً استفاده شده است.' : error.message })
    }
  }
  // A teacher adds an existing student account to their own list
  if (req.method === 'POST' && url.pathname === '/api/teacher/students/link') {
    const user = userForRequest(req)
    if (!user || user.mustChangePassword || user.role !== 'teacher') return jsonResponse(res, 403, { error: 'فقط معلم می‌تواند دانش‌آموز موجود را به فهرست خودش اضافه کند.' })
    let body
    try { body = await requestJson(req) } catch (error) { return jsonResponse(res, error.status || 400, { error: error.message }) }
    try {
      const student = auth.linkStudentToTeacher(user.id, body.username)
      return student ? jsonResponse(res, 200, { student }) : jsonResponse(res, 404, { error: 'دانش‌آموزی با این نام کاربری پیدا نشد.' })
    } catch (error) { return jsonResponse(res, 400, { error: error.message }) }
  }
  // Temporary password: the administrator for any teacher/student, a teacher for a student on their own list
  const resetMatch = req.method === 'POST' && url.pathname.match(/^\/api\/(admin\/users|teacher\/students)\/([0-9a-f-]{36})\/password$/i)
  if (resetMatch) {
    const user = userForRequest(req)
    const asAdmin = resetMatch[1].toLowerCase() === 'admin/users'
    if (!user || user.mustChangePassword || user.role !== (asAdmin ? 'admin' : 'teacher')) {
      return jsonResponse(res, 403, { error: asAdmin ? 'فقط مدیر سامانه می‌تواند گذرواژهٔ موقت بدهد.' : 'فقط معلم می‌تواند برای دانش‌آموزان خودش گذرواژهٔ موقت بدهد.' })
    }
    const targetId = resetMatch[2]
    if (!asAdmin && !auth.isStudentAssignedToTeacher(targetId, user.id)) return jsonResponse(res, 404, { error: 'این دانش‌آموز در فهرست شما نیست.' })
    let body
    try { body = await requestJson(req) } catch (error) { return jsonResponse(res, error.status || 400, { error: error.message }) }
    try {
      if (!auth.resetPassword(targetId, body.password)) return jsonResponse(res, 404, { error: 'حساب پیدا نشد.' })
      revokeUserConnections(targetId)
      return jsonResponse(res, 200, { ok: true })
    } catch (error) { return jsonResponse(res, 400, { error: error.message }) }
  }
  const deleteStudentMatch = req.method === 'DELETE' && url.pathname.match(/^\/api\/admin\/students\/([0-9a-f-]{36})$/i)
  if (deleteStudentMatch) {
    const user = userForRequest(req)
    if (!user || user.mustChangePassword || user.role !== 'admin') {
      return jsonResponse(res, 403, { error: 'فقط مدیر سامانه می‌تواند حساب دانش‌آموز را حذف کند.' })
    }
    const removed = auth.removeStudent(deleteStudentMatch[1])
    if (removed) revokeUserConnections(deleteStudentMatch[1])
    return jsonResponse(res, removed ? 200 : 404, { ok: true })
  }
  const removeRosterStudentMatch = req.method === 'DELETE' && url.pathname.match(/^\/api\/teacher\/students\/([0-9a-f-]{36})$/i)
  if (removeRosterStudentMatch) {
    const user = userForRequest(req)
    if (!user || user.mustChangePassword || user.role !== 'teacher') {
      return jsonResponse(res, 403, { error: 'فقط معلم می‌تواند دانش‌آموز را از فهرست خودش حذف کند.' })
    }
    return jsonResponse(res, auth.removeStudentFromTeacher(user.id, removeRosterStudentMatch[1]) ? 200 : 404, { ok: true })
  }
  if (req.method === 'GET' && url.pathname === '/api/meetings') {
    const user = userForRequest(req)
    if (!user || user.mustChangePassword || !['admin', 'teacher'].includes(user.role)) {
      return jsonResponse(res, 403, { error: 'گزارش کلاس‌ها فقط برای مدیر و معلم در دسترس است.' })
    }
    return jsonResponse(res, 200, { meetings: auth.listMeetings(user) })
  }
  if (req.method === 'GET' && url.pathname === '/api/student/attendance') {
    const user = userForRequest(req)
    if (!user || user.mustChangePassword || user.role !== 'student') {
      return jsonResponse(res, 403, { error: 'گزارش حضور و غیاب فقط برای حساب دانش‌آموزی تأییدشده در دسترس است.' })
    }
    return jsonResponse(res, 200, { meetings: auth.listStudentAttendance(user) })
  }
  return jsonResponse(res, 404, { error: 'مسیر پیدا نشد.' })
}

const handler = async (req, res) => {
  if (req.url.length > 2000) return res.writeHead(414, SEC).end()
  if (req.url.startsWith('/api/')) {
    let url
    try { url = new URL(req.url, `http://${req.headers.host || 'localhost'}`) } catch {
      return jsonResponse(res, 400, { error: 'درخواست نامعتبر است.' })
    }
    return handleApi(req, res, url).catch(error => {
      console.error('API request failed:', error)
      if (!res.headersSent) jsonResponse(res, 500, { error: 'خطای داخلی سرور.' })
      else res.destroy()
    })
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405, SEC).end()
  if (req.url === '/healthz') return res.writeHead(200, SEC).end('ok')
  if (req.url === '/readyz') {
    try {
      if (livekit) await livekit.listRooms()
      return res.writeHead(200, { ...SEC, 'Content-Type': 'application/json' }).end(JSON.stringify({ ok: true, media: LIVEKIT_ENABLED ? 'livekit-sfu' : 'peer-mesh', maxPeers: MAX_PEERS }))
    } catch (error) {
      console.error('Readiness check failed:', error)
      return res.writeHead(503, SEC).end('media service unavailable')
    }
  }
  let p
  try { p = path.join(DIST, path.normalize(decodeURIComponent(req.url.split('?')[0]))) } catch { return res.writeHead(400, SEC).end() }
  if (p.includes('\0') || !p.startsWith(DIST + path.sep) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) {
    // Missing files with an extension (an old hashed bundle, a .map, an image) are real 404s; only app routes fall back to the page.
    if (path.extname(req.url.split('?')[0]) && !req.url.split('?')[0].endsWith('.html')) return res.writeHead(404, SEC).end('Not found')
    p = path.join(DIST, 'index.html')
  }
  if (!fs.existsSync(p)) return res.writeHead(404, SEC).end('Client not built. Run: cd client && npm run build')
  const stat = fs.statSync(p)
  if (stat.isDirectory()) return res.writeHead(404, SEC).end('Not found')
  const ext = path.extname(p)
  const headers = { ...SEC, 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': p.includes(`${path.sep}assets${path.sep}`) ? 'public, max-age=31536000, immutable' : 'no-cache', ETag: `"${stat.size.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"` }
  const compressible = /^(text\/|application\/(javascript|json|xml)|image\/svg)/.test(headers['Content-Type'])
  if (compressible) headers.Vary = 'Accept-Encoding'
  if (req.headers['if-none-match'] === headers.ETag) return res.writeHead(304, headers).end()
  let entry = staticCache.get(p)
  if (!entry || entry.mtimeMs !== stat.mtimeMs || entry.size !== stat.size) {
    const raw = fs.readFileSync(p)
    const gz = compressible && raw.length > 1024 ? zlib.gzipSync(raw, { level: 6 }) : null
    entry = { mtimeMs: stat.mtimeMs, size: stat.size, raw, gz }
    staticCache.set(p, entry)
    if (staticCache.size > 200) staticCache.delete(staticCache.keys().next().value)
  }
  const useGzip = !!entry.gz && /\bgzip\b/.test(String(req.headers['accept-encoding'] || ''))
  headers['Content-Length'] = useGzip ? entry.gz.length : entry.raw.length
  if (useGzip) headers['Content-Encoding'] = 'gzip'
  res.writeHead(200, headers)
  req.method === 'HEAD' ? res.end() : res.end(useGzip ? entry.gz : entry.raw)
}
const server = TLS ? https.createServer({ cert: fs.readFileSync(env.TLS_CERT), key: fs.readFileSync(env.TLS_KEY) }, handler) : http.createServer(handler)
server.keepAliveTimeout = 65000; server.headersTimeout = 66000; server.requestTimeout = 70000

const loopbackAddress = address => address === '::1' || address === '127.0.0.1' || address?.startsWith('::ffff:127.')
const trustedProxy = req => env.TRUST_PROXY === '1' && loopbackAddress(req.socket.remoteAddress)
const ipOf = req => (trustedProxy(req) ? String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() : '') || req.socket.remoteAddress
const ipCount = new Map()
const originOk = (origin, req) => {
  if (ORIGINS.length) return typeof origin === 'string' && ORIGINS.includes(origin)
  if (!origin) return true
  try { return new URL(origin).host === req.headers.host } catch { return false }
}
const staticCache = new Map()
const wss = new WebSocketServer({
  server, path: '/ws', maxPayload: 64 * 1024,
  // SDP answers, ICE lists and board edits are verbose JSON; compressing large frames cuts signalling bandwidth.
  perMessageDeflate: { threshold: 1024, clientNoContextTakeover: false, serverNoContextTakeover: false },
  verifyClient: ({ origin, req }, done) => {
    if (!originOk(origin, req)) return done(false, 403, 'Forbidden origin')
    if ((ipCount.get(ipOf(req)) || 0) >= MAX_CONN_PER_IP) return done(false, 429, 'Too many connections')
    done(true)
  },
})

const rooms = new Map()
const livekit = LIVEKIT_ENABLED ? new RoomServiceClient(env.LIVEKIT_API_URL, env.LIVEKIT_API_KEY, env.LIVEKIT_API_SECRET) : null
const cookieValue = (req, name) => String(req.headers.cookie || '').split(';').map(part => part.trim())
  .find(part => part.startsWith(`${name}=`))?.slice(name.length + 1)
const ROOM_RE = /^[A-Za-z0-9_-]{1,40}$/
const COLOR_RE = /^(fg|erase|#[0-9a-fA-F]{6})$/
const digest = s => crypto.createHash('sha256').update(String(s ?? '')).digest()
const safeEq = (a, b) => crypto.timingSafeEqual(digest(a), digest(b))
const send = (ws, m) => ws?.readyState === 1 && ws.send(JSON.stringify(m))
const bcast = (room, m, except) => room.peers.forEach(p => p.id !== except && send(p.ws, m))
const userForPeer = peer => {
  if (!peer.userId) return null
  const user = auth.getUserFromSessionHash(peer.sessionHash)
  return user?.id === peer.userId && user.role === peer.role ? user : null
}
const peerIsModerator = peer => {
  const user = userForPeer(peer)
  return !!user && ['admin', 'teacher'].includes(user.role) && !user.mustChangePassword
}
const canManageRoom = (room, peer) => peer.id === room.host && (!peer.userId || peerIsModerator(peer))
// A member's own setting wins over the room-wide default: true = exception granted, false = blocked, null = follow the room.
const hasMediaPermission = (room, peer, kind) => canManageRoom(room, peer) || (peer.permissions?.[kind] ?? room.settings[kind]) === true
const canSendMedia = (room, peer) => canManageRoom(room, peer) || (MESH_MEMBER_MEDIA && MEDIA_KINDS.some(kind => hasMediaPermission(room, peer, kind)))
const closeRoomIfEmpty = room => {
  if (room.peers.size || room.admitting || rooms.get(room.key) !== room) return
  auth.closeMeeting(room.meetingId)
  room.pendingRequests.forEach(request => send(request.ws, { t: 'join_result', status: 'host_left' }))
  room.pendingRequests.clear()
  rooms.delete(room.key)
}
/* ---------- rooms survive a server restart ----------
 * The board, chat, settings, password and block list of every running room are saved (DATA_DIR/rooms.json) a few seconds
 * apart and on a clean shutdown. After a restart the saved rooms sleep for ROOM_TTL_MS; the teacher who owns a room (or an
 * administrator) wakes it by re-entering, and everyone gets the board and chat back. Attendance starts a new meeting. */
const SNAPSHOT_FILE = path.join(DATA_DIR, 'rooms.json')
const dormantRooms = new Map()
const roomSnapshot = room => ({
  key: room.key, ownerId: room.ownerId, ownerName: room.ownerName, title: room.title || '', e2eeVerifier: room.e2eeVerifier,
  passwordSalt: room.passwordSalt ? room.passwordSalt.toString('base64') : null,
  passwordHash: room.passwordHash ? room.passwordHash.toString('base64') : null,
  settings: room.settings, chat: room.chat, boards: room.boards, boardPage: room.boardPage, removed: [...room.removed],
})
const roomFromSnapshot = snap => {
  const boards = Array.isArray(snap.boards) && snap.boards.length ? snap.boards : [[]]
  const room = {
    key: snap.key, peers: new Map(), admitting: 0, boards, boardPage: Math.min(Math.max(0, snap.boardPage | 0), boards.length - 1),
    pagePoints: [], points: 0, chat: Array.isArray(snap.chat) ? snap.chat.slice(-200) : [], host: null,
    passwordSalt: snap.passwordSalt ? Buffer.from(snap.passwordSalt, 'base64') : null,
    passwordHash: snap.passwordHash ? Buffer.from(snap.passwordHash, 'base64') : null,
    pendingRequests: new Map(), permissionRequests: new Map(), removed: new Set(Array.isArray(snap.removed) ? snap.removed : []),
    weights: new Map(), restoredAt: 0, e2eeVerifier: snap.e2eeVerifier ?? null, title: cleanTitle(snap.title),
    ownerId: snap.ownerId, ownerName: snap.ownerName, settings: { ...DEFAULT_ROOM_SETTINGS, ...(snap.settings || {}) },
  }
  for (const page of boards) {
    let weight = 0
    for (const stroke of page) {
      const w = strokeWeight(stroke)
      weight += w
      room.weights.set(stroke.ownerId, (room.weights.get(stroke.ownerId) || 0) + w)
    }
    room.pagePoints.push(weight)
    room.points += weight
  }
  return room
}
const reviveDormantRoom = async key => {
  const snap = dormantRooms.get(key)
  if (!snap) return rooms.get(key) || null
  if (livekit) {
    try { await livekit.createRoom({ name: key, maxParticipants: MAX_PEERS + 2, emptyTimeout: 300, departureTimeout: 20 }) }
    catch (error) { console.error('LiveKit room revival failed:', error); return null }
  }
  if (rooms.has(key)) return rooms.get(key)
  dormantRooms.delete(key)
  const room = roomFromSnapshot(snap)
  const meeting = auth.createMeeting({ roomKey: key, owner: { id: snap.ownerId, name: snap.ownerName, role: 'teacher' } })
  room.meetingId = meeting.id
  room.startedAt = meeting.startedAt
  room.restoredAt = Date.now()
  rooms.set(key, room)
  return room
}
let lastSnapshotDigest = '', lastSnapshotWrite = 0
const saveRooms = (force = false) => {
  try {
    const now = Date.now()
    const live = [...rooms.values()].filter(room => room.peers.size || room.admitting).map(roomSnapshot)
    const digest = JSON.stringify({ version: 1, rooms: [...live, ...dormantRooms.values()] })
    if (!force && digest === lastSnapshotDigest && now - lastSnapshotWrite < 60_000) return
    const stamped = JSON.stringify({ version: 1, rooms: [...live.map(snap => ({ ...snap, lastSeen: now })), ...dormantRooms.values()] })
    const temporary = `${SNAPSHOT_FILE}.tmp`
    fs.writeFileSync(temporary, stamped, { mode: 0o600 })
    fs.renameSync(temporary, SNAPSHOT_FILE)
    lastSnapshotDigest = digest
    lastSnapshotWrite = now
  } catch (error) { console.error('Could not save room snapshot:', error.message) }
}
try {
  const saved = JSON.parse(fs.readFileSync(SNAPSHOT_FILE, 'utf8'))
  for (const snap of Array.isArray(saved.rooms) ? saved.rooms : []) {
    if (snap && typeof snap.key === 'string' && typeof snap.ownerId === 'string' && Date.now() - (snap.lastSeen || 0) < ROOM_TTL_MS) dormantRooms.set(snap.key, snap)
  }
} catch { /* first run, or no snapshot */ }
setInterval(() => {
  for (const [key, snap] of dormantRooms) if (Date.now() - (snap.lastSeen || 0) >= ROOM_TTL_MS) dormantRooms.delete(key)
  saveRooms()
}, 5000).unref()

const dropPeer = (room, peer) => {
  clearTimeout(peer.timer)
  if (!room.peers.delete(peer.id)) return
  peer.dropped = true
  peer.ws = null
  auth.endAttendance(peer.attendanceId)
  kickFromLiveKit(room, peer.id)
  bcast(room, { t: 'leave', id: peer.id })
  for (const [requestId, request] of [...room.permissionRequests]) {
    if (request.peerId !== peer.id) continue
    room.permissionRequests.delete(requestId)
    send(room.peers.get(room.host)?.ws, { t: 'permission_request_resolved', requestId })
  }
  if (room.host === peer.id) {
    room.host = [...room.peers.values()].find(p => p.ws && peerIsModerator(p))?.id ?? null
    bcast(room, { t: 'host', id: room.host })
    // People waiting at the door are told the host is away; their requests stay queued for the teacher's return.
    if (!room.host) room.pendingRequests.forEach(request => send(request.ws, { t: 'join_result', status: 'host_away' }))
    const host = room.peers.get(room.host)
    if (host) {
      host.permissions = { microphone: true, camera: true, screenShare: true }
      if (host.mediaReady) {
        updateLiveKitPermissions(room, host).then(() => {
          send(host.ws, { t: 'participant_permissions', permissions: host.permissions })
        }).catch(err => {
          console.error('LiveKit promoted-host permission update failed:', err)
        })
      } else send(host.ws, { t: 'participant_permissions', permissions: host.permissions })
      room.pendingRequests.forEach((request, requestId) => send(host.ws, { t: 'admission_request', requestId, name: request.name, at: request.at }))
      room.permissionRequests.forEach(request => send(host.ws, { t: 'permission_request', ...request }))
    }
    if (!LIVEKIT_ENABLED) bcast(room, { t: 'media_reset' })
  }
  closeRoomIfEmpty(room)
}
const closeRevokedSocket = ws => {
  for (const room of rooms.values()) {
    const peer = [...room.peers.values()].find(candidate => candidate.ws === ws)
    if (!peer) continue
    peer.ws = null
    dropPeer(room, peer)
    break
  }
  if (ws.readyState < 2) ws.close(4006, 'auth_revoked')
}
const revokeConnections = matches => {
  const closed = new Set()
  for (const room of [...rooms.values()]) {
    for (const peer of [...room.peers.values()]) {
      if (!matches(peer)) continue
      const ws = peer.ws
      if (ws) closed.add(ws)
      peer.ws = null
      dropPeer(room, peer)
      if (ws && ws.readyState < 2) ws.close(4006, 'auth_revoked')
    }
  }
  for (const ws of wss.clients) {
    if (matches(ws) && !closed.has(ws) && ws.readyState < 2) ws.close(4006, 'auth_revoked')
  }
}
const revokeSessionSockets = token => {
  if (typeof token !== 'string') return
  const sessionHash = digest(token).toString('hex')
  revokeConnections(connection => connection.sessionHash === sessionHash)
}
const revokeUserConnections = userId => {
  revokeConnections(connection => connection.userId === userId)
}
const iceFor = id => {
  if (!TURN_URLS.length || !env.TURN_SECRET) return BASE_ICE
  const username = `${Math.floor(Date.now() / 1000) + 3600}:${id}`
  return [...BASE_ICE, { urls: TURN_URLS, username, credential: crypto.createHmac('sha1', env.TURN_SECRET).update(username).digest('base64') }]
}
const allowedSources = (room, peer) => {
  const sources = []
  if (hasMediaPermission(room, peer, 'microphone')) sources.push(TrackSource.MICROPHONE)
  if (hasMediaPermission(room, peer, 'camera')) sources.push(TrackSource.CAMERA)
  if (hasMediaPermission(room, peer, 'screenShare')) sources.push(TrackSource.SCREEN_SHARE, TrackSource.SCREEN_SHARE_AUDIO)
  return sources
}
const livekitToken = async (room, peer) => {
  if (!livekit) return null
  const token = new AccessToken(env.LIVEKIT_API_KEY, env.LIVEKIT_API_SECRET, {
    identity: peer.id, name: peer.name, ttl: '8h',
  })
  token.addGrant({
      roomJoin: true, room: room.key, canPublish: false, canPublishSources: [],
      canSubscribe: true, canPublishData: false,
  })
  return token.toJwt()
}
const updateLiveKitPermissions = async (room, peer) => {
  if (!livekit) return
  const sources = allowedSources(room, peer)
  await livekit.updateParticipant(room.key, peer.id, {
    permission: {
      canPublish: sources.length > 0, canSubscribe: true, canPublishData: false,
      canPublishSources: sources,
    },
  })
}
// Applies LiveKit permissions to many peers without letting one missing/slow participant block the rest.
// Returns the ids that could not be updated; they are re-synced when they send media_ready again.
const syncLiveKitPermissions = async (room, peers) => {
  if (!livekit) return []
  const targets = [...peers].filter(p => p.mediaReady)
  const results = await Promise.allSettled(targets.map(p => updateLiveKitPermissions(room, p)))
  const failed = []
  results.forEach((result, index) => {
    if (result.status === 'fulfilled') return
    failed.push(targets[index].id)
    console.error(`LiveKit permission sync failed for ${targets[index].id}:`, result.reason?.message || result.reason)
  })
  return failed
}
// Removes a participant from the SFU so a dropped/revoked account stops receiving media immediately.
const kickFromLiveKit = (room, peerId) => {
  if (!livekit) return
  livekit.removeParticipant(room.key, peerId, { revokeTokenTs: BigInt(Math.floor(Date.now() / 1000)) }).catch(error => {
    if (!/not.?found|does not exist/i.test(String(error?.message || error))) console.error('LiveKit participant removal failed:', error)
  })
}
// Requests that became pointless (the host opened the room, or granted the access another way) leave the host's list.
const resolveSatisfiedRequests = (room, hostSocket) => {
  for (const [requestId, request] of [...room.permissionRequests]) {
    const target = room.peers.get(request.peerId)
    if (target && !hasMediaPermission(room, target, request.kind)) continue
    room.permissionRequests.delete(requestId)
    if (target) delete target.permissionRequests?.[request.kind]
    send(hostSocket, { t: 'permission_request_resolved', requestId })
  }
}
const applyMemberPermissions = (room, actor, target, permissions) => {
  target.permissions = { microphone: permissions.microphone, camera: permissions.camera, screenShare: permissions.screenShare }
  if (!hasMediaPermission(room, target, 'microphone')) target.micOn = false
  if (!hasMediaPermission(room, target, 'camera')) target.camOn = false
  if (!hasMediaPermission(room, target, 'screenShare') && target.sid) {
    target.sid = null
    bcast(room, { t: 'share', id: target.id, on: false, sid: null }, target.id)
  }
  for (const [requestId, request] of [...room.permissionRequests]) {
    if (request.peerId !== target.id || !hasMediaPermission(room, target, request.kind)) continue
    room.permissionRequests.delete(requestId)
    delete target.permissionRequests?.[request.kind]
    send(actor.ws, { t: 'permission_request_resolved', requestId })
  }
  send(target.ws, { t: 'participant_permissions', permissions: target.permissions })
  bcast(room, { t: 'participant_permissions', targetId: target.id, permissions: target.permissions }, target.id)
  bcast(room, { t: 'media', id: target.id, micOn: target.micOn, camOn: target.camOn }, target.id)
  syncLiveKitPermissions(room, [target]).then(failed => {
    if (failed.length) send(actor.ws, { t: 'media_warning', status: 'permission_sync_failed', count: failed.length })
  })
}
const welcome = async (room, peer, resumed, hostSeat = false) => {
  const host = hostSeat || canManageRoom(room, peer)
  const message = {
    t: 'welcome', id: peer.id, token: peer.token, resumed, ice: iceFor(peer.id), title: room.title || '',
    board: room.boards[room.boardPage], boardPage: room.boardPage, boardPageCount: room.boards.length, chat: room.chat,
    host, settings: room.settings, permissions: peer.permissions,
    mediaMode: LIVEKIT_ENABLED ? 'livekit-sfu' : 'peer-mesh', meshMemberMedia: MESH_MEMBER_MEDIA,
    e2eeRequired: LIVEKIT_ENABLED, restored: !!room.restoredAt && Date.now() - room.restoredAt < 120000,
    peers: [...room.peers.values()].filter(p => p !== peer).map(p => ({
      id: p.id, name: p.name, hand: p.hand, sid: p.sid, micOn: p.micOn, camOn: p.camOn, permissions: p.permissions, joinedAt: p.joinedAt,
    })),
    requests: host ? [...room.pendingRequests].map(([requestId, request]) => ({ requestId, name: request.name, at: request.at })) : [],
    permissionRequests: host ? [...room.permissionRequests.values()] : [],
  }
  if (LIVEKIT_ENABLED) {
    message.mediaUrl = env.LIVEKIT_URL
    message.mediaToken = await livekitToken(room, peer)
  }
  return send(peer.ws, message)
}
const str = (v, max) => typeof v === 'string' && v.length <= max
const sdpHasOutboundMedia = sdp => {
  let sessionDirection = 'sendrecv'
  let mediaKind = ''
  let mediaDirection = null
  const sectionSendsMedia = () =>
    ['audio', 'video'].includes(mediaKind) && ['sendrecv', 'sendonly'].includes(mediaDirection ?? sessionDirection)
  for (const line of sdp.split(/\r?\n/)) {
    if (line.startsWith('m=')) {
      if (sectionSendsMedia()) return true
      mediaKind = line.slice(2).trim().split(/\s+/, 1)[0].toLowerCase()
      mediaDirection = null
    } else {
      const direction = line.match(/^a=(sendrecv|sendonly|recvonly|inactive)$/)?.[1]
      if (direction) {
        if (mediaKind) mediaDirection = direction
        else sessionDirection = direction
      }
    }
  }
  return sectionSendsMedia()
}

let n = 0
let pendingPasswordChecks = 0
wss.on('connection', (ws, req) => {
  const ip = ipOf(req)
  const sessionToken = cookieValue(req, 'hamneshin_session')
  let wsUser = auth.getUserFromToken(sessionToken)
  const socketIp = req.socket.remoteAddress || ''
  const loopback = env.TRUST_PROXY !== '1' && loopbackAddress(socketIp)
  const forwardedHttps = trustedProxy(req) && String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https'
  const secureTransport = TLS || forwardedHttps || loopback
  ipCount.set(ip, (ipCount.get(ip) || 0) + 1)
  let room, peer, tokens = 300, strikes = 0, last = Date.now()
  ws.userId = wsUser?.id ?? null
  ws.sessionHash = sessionToken ? digest(sessionToken).toString('hex') : null
  ws.joining = false
  ws.requestId = null
  ws.alive = true
  ws.on('pong', () => (ws.alive = true))
  ws.on('error', () => {})

  const seatLimitFor = target => MAX_PEERS + (wsUser && (wsUser.id === target.ownerId || wsUser.role === 'admin') ? 2 : 0)
  const admit = async (targetRoom, name) => {
    if (ws.readyState !== 1) return
    ws.requestId = null
    if (targetRoom.peers.size + targetRoom.admitting >= seatLimitFor(targetRoom)) return send(ws, { t: 'join_result', status: 'full' })
    targetRoom.admitting++
    let previousHost = null
    let claimedHost = false
    try {
      room = targetRoom
      // A teacher who refreshed the page, or a second login of the same student, replaces the older connection.
      for (const old of [...room.peers.values()]) {
        if (!wsUser || old.userId !== wsUser.id || !(!old.ws || wsUser.role === 'student')) continue
        const oldSocket = old.ws
        old.ws = null
        dropPeer(room, old)
        if (oldSocket && oldSocket.readyState < 2) oldSocket.close(4007, 'replaced')
      }
      room.removed.delete(wsUser?.id)
      const currentHost = room.host ? room.peers.get(room.host) : null
      const reclaim = !!currentHost && wsUser?.id === room.ownerId && currentHost.userId !== wsUser.id && ['admin', 'teacher'].includes(wsUser.role)
      const isHost = (!room.host || reclaim) && ['admin', 'teacher'].includes(wsUser?.role)
      peer = {
        id: 'u' + ++n, name, ws, hand: false, sid: null, micOn: false, camOn: false, mediaReady: false, dropped: false,
        userId: wsUser?.id ?? null, role: wsUser?.role ?? null,
        sessionHash: ws.sessionHash,
        permissions: isHost ? { microphone: true, camera: true, screenShare: true } : { microphone: null, camera: null, screenShare: null }, permissionRequests: {}, lastPermissionRequestAt: {}, token: crypto.randomBytes(16).toString('hex'),
        joinedAt: Date.now(),
      }
      if (isHost) { previousHost = room.host; room.host = peer.id; claimedHost = true }
      const releaseSeat = () => {
        if (claimedHost && room.host === peer.id) room.host = previousHost
        peer = null
        room = null
      }
      if (LIVEKIT_ENABLED) {
        try { await welcome(room, peer, false, isHost) }
        catch (err) {
          console.error('LiveKit token issuance failed:', err)
          releaseSeat()
          return send(ws, { t: 'join_result', status: 'media_unavailable' })
        }
      }
      if (ws.readyState !== 1) { releaseSeat(); return }
      if (room.peers.size >= seatLimitFor(room)) { releaseSeat(); return send(ws, { t: 'join_result', status: 'full' }) }
      peer.attendanceId = auth.startAttendance({ meetingId: targetRoom.meetingId, peerId: peer.id, userId: peer.userId, name })
      room.peers.set(peer.id, peer)
      if (!LIVEKIT_ENABLED) welcome(room, peer, false, isHost)
      bcast(room, { t: 'join', id: peer.id, name, joinedAt: peer.joinedAt }, peer.id)
      if (isHost && room.peers.size > 1) bcast(room, { t: 'host', id: room.host }, peer.id)
      if (reclaim) applyMemberPermissions(room, peer, currentHost, { microphone: null, camera: null, screenShare: null })   // whoever held the seat becomes a member again
    } finally {
      targetRoom.admitting--
      closeRoomIfEmpty(targetRoom)
    }
  }

  ws.on('message', (raw, isBinary) => {
    ws.alive = true
    const now = Date.now()
    tokens = Math.min(300, tokens + ((now - last) / 1000) * 150); last = now
    if (tokens >= 60) strikes = 0
    if (isBinary || tokens < 0) { if (++strikes > 600) ws.close(4003, 'rate'); return }
    let m
    try { m = JSON.parse(raw) } catch { return }
    if (!m || typeof m !== 'object' || typeof m.t !== 'string') return
    // ICE bursts and whiteboard point chunks are chatty by nature; weight them so control messages
    // (media, permissions, chat) are never dropped behind a renegotiation or a fast pen stroke.
    tokens -= m.t === 'sig' ? 0.1 : m.t === 'pt' ? 0.25 : 1

    if (m.t === 'join') {
      if (peer || ws.joining || room) return
      wsUser = auth.getUserFromSessionHash(ws.sessionHash)
      if ((ws.sessionHash || ws.userId) && !wsUser) return closeRevokedSocket(ws)
      ws.userId = wsUser?.id ?? null
      if (typeof m.room !== 'string' || !ROOM_RE.test(m.room)) return ws.close(4004, 'room')
      if (!wsUser) return send(ws, { t: 'join_result', status: 'login_required' })
      if (wsUser?.mustChangePassword) return send(ws, { t: 'join_result', status: 'password_change_required' })
      if (m.create === true && (!wsUser || !auth.getUserById(wsUser.id))) return send(ws, { t: 'join_result', status: 'login_required' })
      if (m.create === true && !['admin', 'teacher'].includes(wsUser.role)) return send(ws, { t: 'join_result', status: 'role_required' })
      if ((ACCESS_CODE || LIVEKIT_ENABLED || m.create === true || typeof m.password === 'string' && m.password.length > 0) && !secureTransport) {
        return send(ws, { t: 'join_result', status: 'secure_required' })
      }
      if (ACCESS_CODE && joinLocked(ip, 'access-code')) return ws.close(4003, 'rate')
      if (ACCESS_CODE && !safeEq(m.code, ACCESS_CODE)) {
        const locked = recordJoinFailure(ip, 'access-code')
        return ws.close(locked ? 4003 : 4001, locked ? 'rate' : 'code')
      }
      if (ACCESS_CODE) joinFailures.delete(joinFailureKey(ip, 'access-code'))
      const sleeping = dormantRooms.get(m.room)
      if (!rooms.has(m.room) && sleeping && !m.create && (wsUser.id === sleeping.ownerId || wsUser.role === 'admin')) {
        ws.joining = true
        return reviveDormantRoom(m.room).then(revived => {
          ws.joining = false
          if (revived && ws.readyState === 1) ws.emit('message', raw, false)
          else send(ws, { t: 'join_result', status: 'media_unavailable' })
        })
      }
      const targetRoom = rooms.get(m.room)
      if (LIVEKIT_ENABLED && targetRoom && (!E2EE_VERIFIER_RE.test(m.e2eeVerifier || '') || !safeEq(m.e2eeVerifier, targetRoom.e2eeVerifier))) {
        return send(ws, { t: 'join_result', status: 'e2ee_key_required' })
      }
      const rs = m.resume
      const ghost = targetRoom && rs && typeof rs.id === 'string' && targetRoom.peers.get(rs.id)
      const resumeUser = auth.getUserFromSessionHash(ws.sessionHash)
      const sameAccount = ghost?.userId
        ? resumeUser?.id === ghost.userId && resumeUser.role === ghost.role
        : !resumeUser
      if (ghost && sameAccount && typeof rs.token === 'string' && safeEq(rs.token, ghost.token)) {
        clearTimeout(ghost.timer)
        const old = ghost.ws; ghost.ws = ws; peer = ghost; room = targetRoom
        peer.sessionHash = ws.sessionHash
        if (!room.host && peerIsModerator(peer)) room.host = peer.id
        if (old && old !== ws) old.terminate()
        return welcome(room, peer, true).catch(err => {
          console.error('LiveKit resume token issuance failed:', err)
          send(ws, { t: 'join_result', status: 'media_unavailable' })
        })
      }
      const name = cleanName(wsUser.name) || 'Guest'
      ws.requestName = name
      if (m.create === true) {
        if (targetRoom) return send(ws, { t: 'join_result', status: 'room_exists' })
        if (rooms.size >= MAX_ROOMS) return send(ws, { t: 'join_result', status: 'full' })
        if (LIVEKIT_ENABLED && !E2EE_VERIFIER_RE.test(m.e2eeVerifier || '')) return send(ws, { t: 'join_result', status: 'e2ee_key_required' })
        // A room password is optional: without one, everyone who is not on the teacher's roster waits in the admission queue.
        const wantsPassword = typeof m.password === 'string' && m.password.length > 0
        if (m.password !== undefined && m.password !== null && typeof m.password !== 'string') return send(ws, { t: 'join_result', status: 'weak_password' })
        if (wantsPassword && (m.password.length < 8 || m.password.length > 128)) return send(ws, { t: 'join_result', status: 'weak_password' })
        if (wantsPassword && pendingPasswordChecks >= MAX_PENDING_PASSWORD_CHECKS) return send(ws, { t: 'join_result', status: 'busy' })
        ws.joining = true
        const salt = wantsPassword ? crypto.randomBytes(16) : null
        if (wantsPassword) pendingPasswordChecks++
        const hashPassword = callback => wantsPassword ? crypto.scrypt(m.password, salt, 32, callback) : callback(null, null)
        return hashPassword(async (err, passwordHash) => {
          if (wantsPassword) pendingPasswordChecks--
          ws.joining = false
          if (err) { ws.close(1011, 'password'); return }
          if (ws.readyState !== 1) return
          const sleeping = dormantRooms.get(m.room)
          if (sleeping && !rooms.has(m.room)) {
            if (sleeping.ownerId !== wsUser.id) return send(ws, { t: 'join_result', status: 'room_exists' })
            // A sleeping class keeps its original invite key; a different key would lock out everyone who has the old link.
            if (LIVEKIT_ENABLED && (!E2EE_VERIFIER_RE.test(m.e2eeVerifier || '') || !safeEq(m.e2eeVerifier, sleeping.e2eeVerifier))) {
              return send(ws, { t: 'join_result', status: 'e2ee_key_required' })
            }
            const revived = await reviveDormantRoom(m.room)
            if (!revived) return send(ws, { t: 'join_result', status: 'media_unavailable' })
            return admit(revived, name)
          }
          if (rooms.has(m.room)) return send(ws, { t: 'join_result', status: 'room_exists' })
          if (rooms.size >= MAX_ROOMS) return send(ws, { t: 'join_result', status: 'full' })
          const created = {
            key: m.room, peers: new Map(), admitting: 0, boards: [[]], boardPage: 0, pagePoints: [0], points: 0, chat: [], host: null,
            passwordSalt: salt, passwordHash, pendingRequests: new Map(), permissionRequests: new Map(), removed: new Set(), weights: new Map(), restoredAt: 0,
            e2eeVerifier: LIVEKIT_ENABLED ? m.e2eeVerifier : null,
            ownerId: wsUser.id, ownerName: wsUser.name, title: cleanTitle(m.title),
            settings: { ...DEFAULT_ROOM_SETTINGS },
          }
          if (livekit) {
            // The owner and administrators get two extra seats in the app, so the SFU room must allow them too.
            try { await livekit.createRoom({ name: m.room, maxParticipants: MAX_PEERS + 2, emptyTimeout: 300, departureTimeout: 20 }) }
            catch (createError) {
              console.error('LiveKit room creation failed:', createError)
              return send(ws, { t: 'join_result', status: 'media_unavailable' })
            }
          }
          if (rooms.has(m.room)) return send(ws, { t: 'join_result', status: 'room_exists' })   // another create won while the SFU room was being made
          const meeting = auth.createMeeting({ roomKey: m.room, owner: wsUser })
          created.meetingId = meeting.id
          created.startedAt = meeting.startedAt
          rooms.set(m.room, created)
          await admit(created, name)
          if (!created.peers.size) {
            auth.closeMeeting(created.meetingId)
            rooms.delete(m.room)
            if (livekit) {
              try { await livekit.deleteRoom(m.room) }
              catch (cleanupError) { console.error('Empty LiveKit room cleanup failed:', cleanupError) }
            }
          }
        })
      }
      if (!targetRoom) return send(ws, { t: 'join_result', status: 'not_found', dormant: dormantRooms.has(m.room) })
      room = targetRoom
      if (room.peers.size >= seatLimitFor(room)) {
        send(ws, { t: 'join_result', status: 'full' })
        return ws.close(4002, 'full')
      }
      // The teacher who created the class (and administrators) never wait in the queue, so a refresh or a dropped connection cannot lock them out.
      if (wsUser.id === room.ownerId || wsUser.role === 'admin') return admit(room, name)
      // A person the host removed has to ask again, even if they are on the roster or know the password.
      if (room.removed.has(wsUser.id)) return send(ws, { t: 'join_result', status: 'approval_required' })
      if (wsUser?.role === 'student') {
        if (auth.isStudentAssignedToTeacher(wsUser.id, room.ownerId)) return admit(room, name)
        return send(ws, { t: 'join_result', status: 'approval_required' })
      }
      const continueJoin = async allowed => {
        ws.joining = false
        if (ws.readyState !== 1) return
        if (rooms.get(room.key) !== room) return send(ws, { t: 'join_result', status: 'host_left' })
        const passwordScope = `room-password:${room.key}`
        if (allowed || room.settings.openJoin) {
          joinFailures.delete(joinFailureKey(ip, passwordScope))
          return admit(room, name)
        }
        const locked = recordJoinFailure(ip, passwordScope)
        if (locked) return ws.close(4003, 'rate')
        send(ws, { t: 'join_result', status: m.password ? 'wrong_password' : 'approval_required' })
      }
      if (room.settings.openJoin) return admit(room, name)
      if (!room.passwordHash || !str(m.password, 128) || !m.password.length) return send(ws, { t: 'join_result', status: 'approval_required' })
      const passwordScope = `room-password:${room.key}`
      if (joinLocked(ip, passwordScope)) return ws.close(4003, 'rate')
      if (pendingPasswordChecks >= MAX_PENDING_PASSWORD_CHECKS) return send(ws, { t: 'join_result', status: 'busy' })
      ws.joining = true
      pendingPasswordChecks++
      return crypto.scrypt(m.password, room.passwordSalt, 32, async (err, candidate) => {
        pendingPasswordChecks--
        if (err) { ws.joining = false; ws.close(1011, 'password'); return }
        await continueJoin(crypto.timingSafeEqual(candidate, room.passwordHash))
      })
    }
    if (m.t === 'request' && room && !peer && !ws.joining) {
      if (ws.requestId) return
      if (room.pendingRequests.size >= MAX_PENDING_PER_ROOM) return send(ws, { t: 'join_result', status: 'requests_full' })
      const requestId = crypto.randomUUID()
      const name = String(ws.requestName ?? '').trim().slice(0, 30) || 'Guest'
      const pending = { ws, name, at: Date.now(), admit: () => admit(room, name) }
      room.pendingRequests.set(requestId, pending)
      ws.requestId = requestId
      send(ws, { t: 'join_result', status: 'request_sent' })
      const host = room.peers.get(room.host)
      if (host?.ws && peerIsModerator(host)) send(host.ws, { t: 'admission_request', requestId, name, at: pending.at })
      else if (!room.host) send(ws, { t: 'join_result', status: 'host_away' })
      return
    }
    if (!peer || peer.dropped) return

    switch (m.t) {
      case 'ping': send(ws, { t: 'pong' }); break
      case 'bye': { const byeWs = peer.ws || ws; dropPeer(room, peer); if (byeWs && byeWs.readyState < 2) byeWs.close(1000); break }
      case 'sig': {
        const to = str(m.to, 20) && room.peers.get(m.to), d = m.data
        if (!to || !d || typeof d !== 'object') break
        if (LIVEKIT_ENABLED) {
          send(ws, { t: 'media_warning', status: 'peer_mesh_media_blocked' })
          break
        }
        if (d.desc && (d.desc.type === 'offer' || d.desc.type === 'answer') && str(d.desc.sdp, 30000)) {
          if (!canSendMedia(room, peer) && sdpHasOutboundMedia(d.desc.sdp)) {
            send(ws, { t: 'media_warning', status: 'peer_mesh_media_blocked' })
            break
          }
          send(to.ws, { t: 'sig', from: peer.id, data: { desc: { type: d.desc.type, sdp: d.desc.sdp } } })
        }
        else if (d.cand && str(d.cand.candidate, 2000)) send(to.ws, { t: 'sig', from: peer.id, data: { cand: { candidate: d.cand.candidate, sdpMid: d.cand.sdpMid ?? null, sdpMLineIndex: d.cand.sdpMLineIndex ?? null } } })
        break
      }
      case 'chat': {
        if (!room.settings.chat && !canManageRoom(room, peer)) break
        if (!str(m.text, 1000) || !m.text.trim()) break
        const text = cleanText(m.text)
        if (!text.trim()) break
        const c = { id: peer.id, name: peer.name, text, ts: Date.now() }
        room.chat = [...room.chat, c].slice(-200)
        bcast(room, { t: 'chat', c })
        break
      }
      case 'pt': {
        const host = canManageRoom(room, peer)
        if (!room.settings.whiteboard && !host) break
        const ok = str(m.id, 64) && typeof m.c === 'string' && COLOR_RE.test(m.c) && Number.isFinite(m.w) && Array.isArray(m.pts) && m.pts.length >= 1 && m.pts.length <= 64 &&
          (m.shape === undefined || BOARD_SHAPES.has(m.shape) && m.pts.length === 2) &&
          validText(m.shape, m.text) && validFontSize(m.shape, m.fs) &&
          m.pts.every(p => Array.isArray(p) && p.length === 2 && p.every(v => Number.isFinite(v) && v >= BOARD_MIN && v <= BOARD_MAX))
        const weight = m.shape === 'text' && typeof m.text === 'string' ? 2 + Math.ceil(m.text.length / 4) : Array.isArray(m.pts) ? m.pts.length : 0
        if (!ok || room.points + weight > MAX_POINTS) break
        const w = Math.min(12, Math.max(1, Math.round(m.w)))
        const board = room.boards[room.boardPage]
        let s = board.findLast(x => x.id === m.id)
        if (s && (s.ownerId !== peer.id || s.shape !== undefined || m.shape !== undefined)) break
        if (!host && (room.weights.get(peer.id) || 0) + weight > MEMBER_BOARD_WEIGHT) break
        if (!s && board.length >= MAX_BOARD_OBJECTS) break
        if (!s) {
          const rotation = m.shape && Number.isFinite(m.rotation) && Math.abs(m.rotation) <= 180 ? Math.round(m.rotation) : 0
          s = { id: m.id, c: m.c, w, shape: m.shape, rotation, ownerId: peer.id, pts: [] }
          if (m.shape === 'text') { s.text = cleanText(m.text).slice(0, MAX_TEXT_LENGTH); s.fs = m.fs }
          board.push(s)
        }
        s.pts.push(...m.pts); room.points += weight; room.pagePoints[room.boardPage] += weight; room.weights.set(peer.id, (room.weights.get(peer.id) || 0) + weight)
        bcast(room, { t: 'pt', id: m.id, c: s.c, w: s.w, shape: s.shape, rotation: s.rotation, text: s.text, fs: s.fs, ownerId: s.ownerId, pts: m.pts }, peer.id)
        break
      }
      case 'board_page': {
        const host = canManageRoom(room, peer)
        if (!host) break   // the board page is shared by everyone, so only the host turns it
        let page = room.boardPage
        if (m.action === 'add') {
          if (!host || room.boards.length >= MAX_BOARD_PAGES) break
          page = room.boards.length
          room.boards.push([])
          room.pagePoints.push(0)
        } else if (m.action === 'previous') page = Math.max(0, page - 1)
        else if (m.action === 'next') page = Math.min(room.boards.length - 1, page + 1)
        else break
        room.boardPage = page
        bcast(room, { t: 'board_page', page, pageCount: room.boards.length, board: room.boards[page] })
        break
      }
      case 'clear': {
        if (!canManageRoom(room, peer)) break
        for (const cleared of room.boards[room.boardPage]) room.weights.set(cleared.ownerId, Math.max(0, (room.weights.get(cleared.ownerId) || 0) - strokeWeight(cleared)))
        room.points -= room.pagePoints[room.boardPage]
        room.pagePoints[room.boardPage] = 0
        room.boards[room.boardPage] = []
        bcast(room, { t: 'clear', page: room.boardPage }, peer.id)
        break
      }
      case 'board_edit': {
        const host = canManageRoom(room, peer)
        if ((!room.settings.whiteboard && !host) || !str(m.id, 64) || !['update', 'delete', 'reorder'].includes(m.action)) break
        const board = room.boards[room.boardPage]
        // Shapes/text can be updated, reordered and deleted; pen strokes can only be deleted (undo / select-delete by their owner or the host).
        const index = board.findIndex(stroke => stroke.id === m.id && (m.action === 'delete' || stroke.shape))
        if (index < 0) break
        const current = board[index]
        if (!host && current.ownerId !== peer.id) break
        if (m.action === 'delete') {
          const [removed] = board.splice(index, 1)
          const removedWeight = strokeWeight(removed)
          room.points -= removedWeight
          room.pagePoints[room.boardPage] -= removedWeight
          room.weights.set(removed.ownerId, Math.max(0, (room.weights.get(removed.ownerId) || 0) - removedWeight))
          bcast(room, { t: 'board_edit', action: 'delete', id: m.id, page: room.boardPage }, peer.id)
          break
        }
        if (m.action === 'reorder') {
          const shapes = board.filter(stroke => stroke.shape)
          const layerIndex = shapes.findIndex(stroke => stroke.id === m.id)
          const targetIndex = Math.max(0, Math.min(shapes.length - 1, layerIndex + (m.delta === 1 ? 1 : m.delta === -1 ? -1 : 0)))
          if (targetIndex === layerIndex || ![-1, 1].includes(m.delta)) break
          const targetId = shapes[targetIndex].id
          const [moving] = board.splice(index, 1)
          const insertAt = board.findIndex(stroke => stroke.id === targetId) + (m.delta === 1 ? 1 : 0)
          board.splice(insertAt, 0, moving)
          bcast(room, { t: 'board_edit', action: 'reorder', id: m.id, delta: m.delta, page: room.boardPage }, peer.id)
          break
        }
        const stroke = m.stroke
        const valid = stroke && stroke.id === m.id && BOARD_SHAPES.has(stroke.shape) &&
          typeof stroke.c === 'string' && COLOR_RE.test(stroke.c) && Number.isFinite(stroke.w) &&
          Number.isFinite(stroke.rotation) && Math.abs(stroke.rotation) <= 180 &&
          Array.isArray(stroke.pts) && stroke.pts.length === 2 &&
          validText(stroke.shape, stroke.text) && validFontSize(stroke.shape, stroke.fs) &&
          stroke.pts.every(p => Array.isArray(p) && p.length === 2 && p.every(v => Number.isFinite(v) && v >= BOARD_MIN && v <= BOARD_MAX))
        if (!valid) break
        const updated = {
          id: m.id, c: stroke.c, w: Math.min(12, Math.max(1, Math.round(stroke.w))),
          shape: stroke.shape, rotation: Math.round(stroke.rotation), ownerId: current.ownerId, pts: stroke.pts,
        }
        if (stroke.shape === 'text') { updated.text = cleanText(stroke.text).slice(0, MAX_TEXT_LENGTH); updated.fs = stroke.fs }
        const weightChange = strokeWeight(updated) - strokeWeight(current)   // editing a text can make it heavier
        if (weightChange > 0 && (room.points + weightChange > MAX_POINTS || !host && (room.weights.get(current.ownerId) || 0) + weightChange > MEMBER_BOARD_WEIGHT)) break
        room.points += weightChange; room.pagePoints[room.boardPage] += weightChange
        room.weights.set(current.ownerId, Math.max(0, (room.weights.get(current.ownerId) || 0) + weightChange))
        board[index] = updated
        bcast(room, { t: 'board_edit', action: 'update', stroke: updated, page: room.boardPage }, peer.id)
        break
      }
      case 'hand': peer.hand = !!m.on; bcast(room, { t: 'hand', id: peer.id, on: peer.hand }, peer.id); break
      case 'share':
        if (m.on && !LIVEKIT_ENABLED && !canSendMedia(room, peer)) {
          send(ws, { t: 'media_warning', status: 'peer_mesh_media_blocked' })
          break
        }
        if (m.on && !hasMediaPermission(room, peer, 'screenShare')) break
        if (m.on && [...room.peers.values()].some(p => p.id !== peer.id && p.sid)) { send(ws, { t: 'media_warning', status: 'share_busy' }); break }
        peer.sid = m.on && str(m.sid, 100) ? m.sid : null
        bcast(room, { t: 'share', id: peer.id, on: !!peer.sid, sid: peer.sid }, peer.id); break
      case 'media': {
        if (!LIVEKIT_ENABLED && !canSendMedia(room, peer)) {
          peer.micOn = false
          peer.camOn = false
          if (m.mic || m.cam) send(ws, { t: 'media_warning', status: 'peer_mesh_media_blocked' })
          bcast(room, { t: 'media', id: peer.id, micOn: false, camOn: false }, peer.id)
          if (m.mic || m.cam) send(ws, { t: 'media_state', micOn: false, camOn: false })
          break
        }
        peer.micOn = hasMediaPermission(room, peer, 'microphone') && !!m.mic
        peer.camOn = hasMediaPermission(room, peer, 'camera') && !!m.cam
        bcast(room, { t: 'media', id: peer.id, micOn: peer.micOn, camOn: peer.camOn }, peer.id)
        // the sender learns the authoritative state whenever its request was not fully honoured
        if (peer.micOn !== !!m.mic || peer.camOn !== !!m.cam) send(ws, { t: 'media_state', micOn: peer.micOn, camOn: peer.camOn })
        break
      }
      case 'media_ready':
        if (!livekit) break
        updateLiveKitPermissions(room, peer).then(() => {
          peer.mediaReady = true
          send(ws, { t: 'media_ready_ack', allowed: true })
        }).catch(err => {
          console.error('LiveKit participant permission setup failed:', err)
          send(ws, { t: 'media_ready_ack', allowed: false })
        })
        break
      case 'settings': {
        if (!canManageRoom(room, peer) || !m.settings || typeof m.settings !== 'object') break
        const keys = ['chat', 'microphone', 'camera', 'screenShare', 'whiteboard', 'openJoin']
        if (!keys.every(k => typeof m.settings[k] === 'boolean')) break
        const previous = room.settings
        room.settings = Object.fromEntries(keys.map(k => [k, m.settings[k]]))
        // Closing a room-wide media gate is a hard "mute all": every individual grant for that kind is revoked too,
        // so nobody can keep talking or showing video behind the host's back. Explicit blocks (false) stay blocked.
        const revoked = new Map()
        for (const kind of MEDIA_KINDS) {
          if (!(previous[kind] === true && room.settings[kind] === false)) continue
          for (const p of room.peers.values()) {
            if (canManageRoom(room, p) || p.permissions?.[kind] !== true) continue
            p.permissions = { ...p.permissions, [kind]: null }
            revoked.set(p.id, p)
          }
        }
        // Chat / whiteboard / entry switches are plain signaling state: never make them wait for the SFU.
        bcast(room, { t: 'settings', host: room.host, settings: room.settings })
        if (livekit) {
          syncLiveKitPermissions(room, room.peers.values()).then(failed => {
            if (failed.length) send(peer.ws, { t: 'media_warning', status: 'permission_sync_failed', count: failed.length })
          })
        }
        if (room.settings.openJoin) {
          const waiting = [...room.pendingRequests.entries()]
          room.pendingRequests.clear()
          waiting.forEach(([requestId, request]) => {
            send(ws, { t: 'admission_resolved', requestId })
            request.admit()
          })
        }
        resolveSatisfiedRequests(room, ws)
        for (const p of room.peers.values()) {
          if (canManageRoom(room, p)) continue
          if (!hasMediaPermission(room, p, 'screenShare') && p.sid) { p.sid = null; bcast(room, { t: 'share', id: p.id, on: false, sid: null }, p.id) }
          const micWas = p.micOn, camWas = p.camOn
          if (!hasMediaPermission(room, p, 'microphone')) p.micOn = false
          if (!hasMediaPermission(room, p, 'camera')) p.camOn = false
          if (p.micOn !== micWas || p.camOn !== camWas) bcast(room, { t: 'media', id: p.id, micOn: p.micOn, camOn: p.camOn }, p.id)
          if (revoked.has(p.id)) {
            send(p.ws, { t: 'participant_permissions', permissions: p.permissions })
            bcast(room, { t: 'participant_permissions', targetId: p.id, permissions: p.permissions }, p.id)
          }
        }
        if (!livekit) bcast(room, { t: 'media_reset' })
        break
      }
      case 'participant_permissions': {
        if (!canManageRoom(room, peer) || !str(m.targetId, 20) || !m.permissions || typeof m.permissions !== 'object') break
        const target = room.peers.get(m.targetId)
        // true = allowed as an exception, false = blocked, null = follow the room-wide default
        if (!target || target === peer || !MEDIA_KINDS.every(kind => typeof m.permissions[kind] === 'boolean' || m.permissions[kind] === null)) break
        applyMemberPermissions(room, peer, target, m.permissions)
        break
      }
      case 'permission_request': {
        const kind = m.kind
        if (!MEDIA_KINDS.includes(kind) || canManageRoom(room, peer) || hasMediaPermission(room, peer, kind)) break
        if (peer.permissionRequests[kind] || Date.now() - (peer.lastPermissionRequestAt[kind] ?? 0) < 2000) { send(ws, { t: 'permission_request_sent', kind }); break }
        if (room.permissionRequests.size >= MAX_PERMISSION_REQUESTS) break
        peer.lastPermissionRequestAt[kind] = Date.now()
        const requestId = crypto.randomUUID()
        const request = { requestId, peerId: peer.id, name: peer.name, kind, at: Date.now() }
        room.permissionRequests.set(requestId, request)
        peer.permissionRequests[kind] = requestId
        send(ws, { t: 'permission_request_sent', kind })
        const hostPeer = room.peers.get(room.host)
        if (hostPeer?.ws && canManageRoom(room, hostPeer)) send(hostPeer.ws, { t: 'permission_request', ...request })
        break
      }
      case 'permission_decision': {
        if (!canManageRoom(room, peer) || !str(m.requestId, 64) || typeof m.allow !== 'boolean') break
        const request = room.permissionRequests.get(m.requestId)
        if (!request) break
        room.permissionRequests.delete(m.requestId)
        const target = room.peers.get(request.peerId)
        send(ws, { t: 'permission_request_resolved', requestId: request.requestId })
        if (!target) break
        delete target.permissionRequests[request.kind]
        if (m.allow) applyMemberPermissions(room, peer, target, { ...target.permissions, [request.kind]: true })
        send(target.ws, { t: 'permission_request_result', kind: request.kind, allowed: m.allow })
        break
      }
      case 'remove_peer': {
        if (!canManageRoom(room, peer) || !str(m.targetId, 20) || m.targetId === peer.id) break
        const target = room.peers.get(m.targetId)
        if (!target) break
        if (target.userId) room.removed.add(target.userId)
        const targetWs = target.ws
        // The seat is released right away; dropPeer also asks LiveKit to remove the participant (a missing SFU participant never blocks a kick).
        dropPeer(room, target)
        if (targetWs && targetWs.readyState < 2) targetWs.close(4005, 'removed')
        break
      }
      case 'admission_decision': {
        if (!canManageRoom(room, peer) || !str(m.requestId, 64) || typeof m.allow !== 'boolean') break
        const pending = room.pendingRequests.get(m.requestId)
        if (!pending) break
        room.pendingRequests.delete(m.requestId)
        send(pending.ws, { t: 'admission_decision', allowed: m.allow })
        if (m.allow) pending.admit()
        else pending.ws.requestId = null
        send(ws, { t: 'admission_resolved', requestId: m.requestId })
        break
      }
    }
  })

  ws.on('close', () => {
    const remaining = (ipCount.get(ip) || 1) - 1
    if (remaining > 0) ipCount.set(ip, remaining)
    else ipCount.delete(ip)
    if (room && ws.requestId) {
      room.pendingRequests.delete(ws.requestId)
      const host = room.peers.get(room.host)
      if (host?.ws) send(host.ws, { t: 'admission_cancelled', requestId: ws.requestId })
    }
    if (!peer || peer.ws !== ws) return
    peer.ws = null
    peer.timer = setTimeout(() => dropPeer(room, peer), GRACE_MS)
  })
})

const heartbeat = setInterval(() => wss.clients.forEach(ws => {
  if ((ws.sessionHash || ws.userId) && !auth.getUserFromSessionHash(ws.sessionHash)) {
    closeRevokedSocket(ws)
    return
  }
  if (!ws.alive) return ws.terminate()
  ws.alive = false
  ws.ping()
}), 15000)
// Expired sessions are removed hourly so the table cannot grow without bound on a long-running server.
setInterval(() => { try { auth.pruneSessions() } catch (error) { console.error('Session cleanup failed:', error.message) } }, 60 * 60 * 1000).unref()
let shuttingDown = false
const shutdown = signal => {
  if (shuttingDown) return
  shuttingDown = true
  console.log(`${signal} received: saving rooms, then closing connections`)
  // Drop the IPC channel first: exiting while libuv is closing it trips an assertion on Windows.
  if (process.connected) { try { process.disconnect() } catch { /* already gone */ } }
  saveRooms(true)
  for (const room of rooms.values()) {
    for (const peer of room.peers.values()) auth.endAttendance(peer.attendanceId)
    auth.closeMeeting(room.meetingId)
  }
  clearInterval(heartbeat)
  for (const ws of wss.clients) ws.close(1001, 'server_restart')
  wss.close()
  // Let the event loop drain on its own (exit code 0); the unref'd fallback only fires if something refuses to close.
  server.close(() => { process.exitCode = 0 })
  setTimeout(() => process.exit(0), 3000).unref()
}
for (const signal of ['SIGTERM', 'SIGINT']) process.once(signal, () => shutdown(signal))
// Windows cannot deliver SIGTERM to a child process; a parent that started this server with an IPC channel
// (the test-suite, a process manager) can ask for the same clean shutdown by sending "shutdown".
if (typeof process.send === 'function') process.on('message', message => { if (message === 'shutdown' || message?.type === 'shutdown') shutdown('IPC') })
server.listen(PORT, BIND_HOST, () => console.log(`Meeting server on ${BIND_HOST}:${PORT}${TLS ? ' (TLS)' : ''}`))
