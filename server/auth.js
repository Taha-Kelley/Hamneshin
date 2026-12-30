import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'

const SESSION_DAYS = 7
const USERNAME_RE = /^[a-zA-Z0-9._-]{3,32}$/
const hashToken = token => crypto.createHash('sha256').update(token).digest('hex')
const derivePassword = (password, salt) => crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }).toString('base64url')
const toUser = row => row ? ({
  id: row.id, username: row.username, name: row.name, role: row.role,
  mustChangePassword: !!row.must_change_password,
}) : null

export function createAuthStore({ dataDir, secureFile, production, devBypass = false }) {
  fs.mkdirSync(dataDir, { recursive: true, mode: 0o700 })
  try { fs.chmodSync(dataDir, 0o700) } catch (error) {
    if (production) throw new Error(`Could not secure the auth data directory: ${error.message}`)
  }
  const dbPath = path.join(dataDir, 'hamneshin.sqlite')
  const db = new DatabaseSync(dbPath)
  try { fs.chmodSync(dbPath, 0o600) } catch (error) {
    if (production) throw new Error(`Could not secure the auth database file: ${error.message}`)
  }
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL UNIQUE COLLATE NOCASE,
      name TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('admin', 'teacher', 'student')),
      salt TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      must_change_password INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL,
      disabled INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at);
    CREATE TABLE IF NOT EXISTS meetings (
      id TEXT PRIMARY KEY,
      room_key TEXT NOT NULL,
      owner_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      owner_name TEXT NOT NULL,
      started_at INTEGER NOT NULL,
      ended_at INTEGER
    );
    CREATE INDEX IF NOT EXISTS meetings_owner_started ON meetings(owner_id, started_at DESC);
    CREATE TABLE IF NOT EXISTS attendance (
      id TEXT PRIMARY KEY,
      meeting_id TEXT NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
      peer_id TEXT NOT NULL,
      user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      name TEXT NOT NULL,
      joined_at INTEGER NOT NULL,
      left_at INTEGER,
      duration_seconds INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS attendance_meeting_joined ON attendance(meeting_id, joined_at);
    CREATE TABLE IF NOT EXISTS teacher_students (
      teacher_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at INTEGER NOT NULL,
      PRIMARY KEY (teacher_id, student_id)
    );
    CREATE INDEX IF NOT EXISTS teacher_students_student ON teacher_students(student_id, teacher_id);
  `)
  const usersSchema = db.prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'users'").get()?.sql ?? ''
  if (!usersSchema.includes("'student'")) {
    db.exec('PRAGMA foreign_keys = OFF')
    try {
      db.exec('BEGIN IMMEDIATE')
      db.exec(`
        CREATE TABLE users_with_students (
          id TEXT PRIMARY KEY,
          username TEXT NOT NULL UNIQUE COLLATE NOCASE,
          name TEXT NOT NULL,
          role TEXT NOT NULL CHECK (role IN ('admin', 'teacher', 'student')),
          salt TEXT NOT NULL,
          password_hash TEXT NOT NULL,
          must_change_password INTEGER NOT NULL DEFAULT 0,
          created_at INTEGER NOT NULL,
          disabled INTEGER NOT NULL DEFAULT 0
        );
        INSERT INTO users_with_students
          (id, username, name, role, salt, password_hash, must_change_password, created_at, disabled)
          SELECT id, username, name, role, salt, password_hash, must_change_password, created_at, disabled FROM users;
        DROP TABLE users;
        ALTER TABLE users_with_students RENAME TO users;
      `)
      db.exec('COMMIT')
    } catch (error) {
      try { db.exec('ROLLBACK') } catch {}
      throw error
    } finally {
      db.exec('PRAGMA foreign_keys = ON')
    }
    if (db.prepare('PRAGMA foreign_key_check').all().length) {
      throw new Error('User role migration left invalid database references.')
    }
  }

  let devMode = false
  let bootstrapUsername = ''
  // Local runs without a secure file used to turn every logged-out visitor into an administrator. That bypass is now opt-in
  // (DEV_ADMIN_BYPASS=1, used by the automated tests); a normal local run creates a real admin account with a random one-time password.
  if (!fs.existsSync(secureFile) && !production && !devBypass) {
    const initialPassword = crypto.randomBytes(12).toString('base64url')
    fs.writeFileSync(secureFile, `${JSON.stringify({ username: 'admin', name: 'مدیر سامانه', password: initialPassword }, null, 2)}\n`, { mode: 0o600, flag: 'wx' })
    console.log(`\n=== First run: administrator account created ===\n  username: admin\n  temporary password: ${initialPassword}\n  (this is the only time it is shown; keep it safe)\n`)
  }
  if (fs.existsSync(secureFile)) {
    let credentials
    try { credentials = JSON.parse(fs.readFileSync(secureFile, 'utf8')) } catch {
      throw new Error(`The secure file is not valid JSON: ${secureFile}`)
    }
    if (!credentials || !USERNAME_RE.test(credentials.username)) {
      throw new Error('The secure file must contain a username of 3-32 letters, numbers, dots, underscores or hyphens.')
    }
    bootstrapUsername = credentials.username
    const name = typeof credentials.name === 'string' && credentials.name.trim()
      ? credentials.name.trim().slice(0, 60) : 'مدیر'
    let salt = credentials.salt
    let passwordHash = credentials.passwordHash
    if (typeof credentials.password === 'string') {
      if (credentials.password.length < 12 || credentials.password.length > 256) {
        throw new Error('Set the initial admin password in secure to at least 12 characters.')
      }
      salt = crypto.randomBytes(16).toString('base64url')
      passwordHash = derivePassword(credentials.password, Buffer.from(salt, 'base64url'))
      const replaced = { username: credentials.username, name, salt, passwordHash, algorithm: 'scrypt' }
      const tempPath = `${secureFile}.${crypto.randomUUID()}.tmp`
      fs.writeFileSync(tempPath, `${JSON.stringify(replaced, null, 2)}\n`, { mode: 0o600, flag: 'wx' })
      fs.renameSync(tempPath, secureFile)
      try { fs.chmodSync(secureFile, 0o600) } catch (error) {
        if (production) throw new Error(`Could not secure the admin credential file: ${error.message}`)
      }
      console.info('Initial admin password was hashed and the secure file was replaced.')
    }
    if (typeof salt !== 'string' || typeof passwordHash !== 'string' ||
      !/^[A-Za-z0-9_-]{20,}$/.test(salt) || !/^[A-Za-z0-9_-]{80,}$/.test(passwordHash)) {
      throw new Error('The secure file needs a password or a valid scrypt salt/passwordHash pair.')
    }
    const existing = db.prepare('SELECT id, salt, password_hash, role, disabled FROM users WHERE username = ? COLLATE NOCASE').get(credentials.username)
    if (existing) {
      if (existing.salt !== salt || existing.password_hash !== passwordHash ||
        existing.role !== 'admin' || existing.disabled !== 0) {
        db.prepare('DELETE FROM sessions WHERE user_id = ?').run(existing.id)
      }
      db.prepare('UPDATE users SET name = ?, role = ?, salt = ?, password_hash = ?, disabled = 0 WHERE id = ?')
        .run(name, 'admin', salt, passwordHash, existing.id)
    } else {
      db.prepare(`INSERT INTO users (id, username, name, role, salt, password_hash, created_at)
        VALUES (?, ?, ?, 'admin', ?, ?, ?)`)
        .run(crypto.randomUUID(), credentials.username, name, salt, passwordHash, Date.now())
    }
  } else if (production) {
    throw new Error(`Production requires the initial admin credential file at ${secureFile}. Copy secure.example to that path and set a strong password.`)
  } else {
    devMode = true
    const exists = db.prepare('SELECT id FROM users WHERE username = ?').get('developer')
    if (!exists) {
      const salt = crypto.randomBytes(16).toString('base64url')
      db.prepare(`INSERT INTO users (id, username, name, role, salt, password_hash, created_at)
        VALUES (?, 'developer', 'توسعه‌دهنده', 'admin', ?, ?, ?)`)
        .run('dev-admin', salt, derivePassword(crypto.randomBytes(32).toString('hex'), salt), Date.now())
    }
    console.warn('SECURITY WARNING: secure file is absent; local development is using its unauthenticated admin bypass.')
  }
  if (!devMode) {
    // The unauthenticated developer account must never stay usable once real credentials exist.
    db.prepare("UPDATE users SET disabled = 1 WHERE id = 'dev-admin'").run()
    db.prepare("DELETE FROM sessions WHERE user_id = 'dev-admin'").run()
  }
  db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(Date.now())
  const recoveredAt = Date.now()
  db.prepare(`UPDATE attendance SET left_at = ?, duration_seconds = MAX(0, CAST((? - joined_at) / 1000 AS INTEGER))
    WHERE left_at IS NULL`).run(recoveredAt, recoveredAt)
  db.prepare('UPDATE meetings SET ended_at = COALESCE(ended_at, ?) WHERE ended_at IS NULL').run(recoveredAt)

  const getUserById = id => toUser(db.prepare('SELECT * FROM users WHERE id = ? AND disabled = 0').get(id))
  const getUserFromSessionHash = tokenHash => {
    if (devMode && !tokenHash) return getUserById('dev-admin')
    if (typeof tokenHash !== 'string' || !/^[a-f0-9]{64}$/.test(tokenHash)) return null
    const row = db.prepare(`SELECT users.* FROM sessions
      JOIN users ON users.id = sessions.user_id
      WHERE sessions.token_hash = ? AND sessions.expires_at > ? AND users.disabled = 0`)
      .get(tokenHash, Date.now())
    return toUser(row)
  }
  const getUserFromToken = token => {
    if (devMode && !token) return getUserById('dev-admin')
    if (typeof token !== 'string' || token.length < 32 || token.length > 200) return null
    return getUserFromSessionHash(hashToken(token))
  }
  const createSession = userId => {
    const token = crypto.randomBytes(32).toString('base64url')
    db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)')
      .run(hashToken(token), userId, Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000)
    return token
  }
  const removeSession = token => {
    if (typeof token === 'string') db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token))
  }
  const pruneSessions = () => db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(Date.now()).changes
  const authenticate = (username, password) => {
    if (typeof username !== 'string' || typeof password !== 'string' || password.length > 256) return null
    const row = db.prepare('SELECT * FROM users WHERE username = ? COLLATE NOCASE AND disabled = 0').get(username.trim())
    if (!row) {
      derivePassword(password, crypto.randomBytes(16))
      return null
    }
    const candidate = derivePassword(password, Buffer.from(row.salt, 'base64url'))
    const expected = Buffer.from(row.password_hash, 'base64url')
    const actual = Buffer.from(candidate, 'base64url')
    return expected.length === actual.length && crypto.timingSafeEqual(expected, actual) ? toUser(row) : null
  }
  const addTeacher = ({ username, name, password }) => {
    if (typeof username !== 'string' || !USERNAME_RE.test(username)) throw new Error('نام کاربری باید ۳ تا ۳۲ نویسهٔ لاتین باشد.')
    if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 60) throw new Error('نام معلم باید بین ۲ تا ۶۰ نویسه باشد.')
    if (typeof password !== 'string' || password.length < 12 || password.length > 256) throw new Error('گذرواژه باید دست‌کم ۱۲ نویسه باشد.')
    const salt = crypto.randomBytes(16).toString('base64url')
    const id = crypto.randomUUID()
    db.prepare(`INSERT INTO users (id, username, name, role, salt, password_hash, must_change_password, created_at)
      VALUES (?, ?, ?, 'teacher', ?, ?, 1, ?)`)
      .run(id, username, name.trim(), salt, derivePassword(password, Buffer.from(salt, 'base64url')), Date.now())
    return getUserById(id)
  }
  const removeTeacher = id => {
    const user = db.prepare('SELECT id FROM users WHERE id = ? AND role = ?').get(id, 'teacher')
    if (!user) return false
    db.prepare('DELETE FROM users WHERE id = ?').run(id)
    return true
  }
  const listTeachers = () => db.prepare(`SELECT id, username, name, must_change_password AS mustChangePassword,
    created_at AS createdAt FROM users WHERE role = 'teacher' AND disabled = 0 ORDER BY name COLLATE NOCASE`)
    .all().map(row => ({ ...row, mustChangePassword: !!row.mustChangePassword }))
  const listStudents = teacherId => {
    const rows = teacherId
      ? db.prepare(`SELECT users.id, users.username, users.name, users.must_change_password AS mustChangePassword,
          users.created_at AS createdAt, teacher_students.teacher_id AS teacherId
          FROM users JOIN teacher_students ON teacher_students.student_id = users.id
          WHERE users.role = 'student' AND users.disabled = 0 AND teacher_students.teacher_id = ?
          ORDER BY users.name COLLATE NOCASE`).all(teacherId)
      : db.prepare(`SELECT users.id, users.username, users.name, users.must_change_password AS mustChangePassword,
          users.created_at AS createdAt, teacher_students.teacher_id AS teacherId
          FROM users LEFT JOIN teacher_students ON teacher_students.student_id = users.id
          WHERE users.role = 'student' AND users.disabled = 0
          ORDER BY users.name COLLATE NOCASE`).all()
    const students = new Map()
    for (const row of rows) {
      let student = students.get(row.id)
      if (!student) {
        student = {
          id: row.id, username: row.username, name: row.name,
          mustChangePassword: !!row.mustChangePassword, createdAt: row.createdAt, teacherIds: [],
        }
        students.set(row.id, student)
      }
      if (row.teacherId) student.teacherIds.push(row.teacherId)
    }
    return [...students.values()]
  }
  const addStudent = ({ username, name, password, teacherIds }) => {
    if (typeof username !== 'string' || !USERNAME_RE.test(username)) throw new Error('نام کاربری باید ۳ تا ۳۲ نویسهٔ لاتین باشد.')
    if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 60) throw new Error('نام دانش‌آموز باید بین ۲ تا ۶۰ نویسه باشد.')
    if (typeof password !== 'string' || password.length < 12 || password.length > 256) throw new Error('گذرواژهٔ اولیه باید دست‌کم ۱۲ نویسه باشد.')
    if (!Array.isArray(teacherIds) || !teacherIds.length || teacherIds.length > 50 ||
      teacherIds.some(id => typeof id !== 'string') || new Set(teacherIds).size !== teacherIds.length) {
      throw new Error('برای هر دانش‌آموز دست‌کم یک معلم تعیین کنید.')
    }
    const validTeachers = db.prepare(`SELECT id FROM users
      WHERE role = 'teacher' AND disabled = 0 AND id IN (${teacherIds.map(() => '?').join(',')})`)
      .all(...teacherIds).map(teacher => teacher.id)
    if (validTeachers.length !== teacherIds.length) throw new Error('فهرست معلم‌ها نامعتبر است.')
    const salt = crypto.randomBytes(16).toString('base64url')
    const id = crypto.randomUUID()
    db.exec('BEGIN IMMEDIATE')
    try {
      db.prepare(`INSERT INTO users (id, username, name, role, salt, password_hash, must_change_password, created_at)
        VALUES (?, ?, ?, 'student', ?, ?, 1, ?)`)
        .run(id, username, name.trim(), salt, derivePassword(password, Buffer.from(salt, 'base64url')), Date.now())
      const addMembership = db.prepare('INSERT INTO teacher_students (teacher_id, student_id, created_at) VALUES (?, ?, ?)')
      const createdAt = Date.now()
      teacherIds.forEach(teacherId => addMembership.run(teacherId, id, createdAt))
      db.exec('COMMIT')
    } catch (error) {
      try { db.exec('ROLLBACK') } catch {}
      throw error
    }
    return listStudents().find(student => student.id === id)
  }
  const removeStudent = id => {
    const student = db.prepare("SELECT id FROM users WHERE id = ? AND role = 'student'").get(id)
    if (!student) return false
    db.prepare('DELETE FROM users WHERE id = ?').run(id)
    return true
  }
  const removeStudentFromTeacher = (teacherId, studentId) => db.prepare(`DELETE FROM teacher_students
    WHERE teacher_id = ? AND student_id = ? AND student_id IN (SELECT id FROM users WHERE role = 'student')`)
    .run(teacherId, studentId).changes > 0
  const isStudentAssignedToTeacher = (studentId, teacherId) => !!db.prepare(`SELECT 1 FROM teacher_students
    JOIN users AS students ON students.id = teacher_students.student_id AND students.role = 'student' AND students.disabled = 0
    JOIN users AS teachers ON teachers.id = teacher_students.teacher_id AND teachers.role = 'teacher' AND teachers.disabled = 0
    WHERE teacher_students.student_id = ? AND teacher_students.teacher_id = ?`).get(studentId, teacherId)
  const setPassword = (user, password) => {
    if (typeof password !== 'string' || password.length < 12 || password.length > 256) throw new Error('گذرواژه باید دست‌کم ۱۲ نویسه باشد.')
    const salt = crypto.randomBytes(16).toString('base64url')
    const passwordHash = derivePassword(password, Buffer.from(salt, 'base64url'))
    if (user.role === 'admin' && bootstrapUsername) {
      writeSecureFile({ username: user.username, name: user.name, salt, passwordHash })
    }
    db.prepare('UPDATE users SET salt = ?, password_hash = ?, must_change_password = 0 WHERE id = ?')
      .run(salt, passwordHash, user.id)
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(user.id)
    return { ...user, mustChangePassword: false }
  }
  // A temporary password set by the administrator (any non-admin account) or by a teacher (a student on their own list).
  // The person must choose their own password at the next login; every session of that account is closed.
  const resetPassword = (userId, password) => {
    if (typeof password !== 'string' || password.length < 12 || password.length > 256) throw new Error('گذرواژهٔ موقت باید دست‌کم ۱۲ نویسه باشد.')
    const row = db.prepare("SELECT id FROM users WHERE id = ? AND role IN ('student', 'teacher') AND disabled = 0").get(userId)
    if (!row) return false
    const salt = crypto.randomBytes(16).toString('base64url')
    db.prepare('UPDATE users SET salt = ?, password_hash = ?, must_change_password = 1 WHERE id = ?')
      .run(salt, derivePassword(password, Buffer.from(salt, 'base64url')), userId)
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(userId)
    return true
  }
  // A teacher adds an EXISTING student account (by username) to their own list.
  const linkStudentToTeacher = (teacherId, username) => {
    if (typeof username !== 'string' || !USERNAME_RE.test(username.trim())) throw new Error('نام کاربری معتبر نیست.')
    const student = db.prepare("SELECT id, username, name FROM users WHERE username = ? COLLATE NOCASE AND role = 'student' AND disabled = 0").get(username.trim())
    if (!student) return null
    db.prepare('INSERT OR IGNORE INTO teacher_students (teacher_id, student_id, created_at) VALUES (?, ?, ?)').run(teacherId, student.id, Date.now())
    return student
  }
  const writeSecureFile = ({ username, name, salt, passwordHash }) => {
    if (!secureFile || !bootstrapUsername) return
    const content = { username, name, salt, passwordHash, algorithm: 'scrypt' }
    const tempPath = `${secureFile}.${crypto.randomUUID()}.tmp`
    fs.writeFileSync(tempPath, `${JSON.stringify(content, null, 2)}\n`, { mode: 0o600, flag: 'wx' })
    fs.renameSync(tempPath, secureFile)
    try { fs.chmodSync(secureFile, 0o600) } catch (error) {
      if (production) throw new Error(`Could not secure the admin credential file: ${error.message}`)
    }
  }
  const createMeeting = ({ roomKey, owner }) => {
    const id = crypto.randomUUID()
    const startedAt = Date.now()
    db.prepare('INSERT INTO meetings (id, room_key, owner_id, owner_name, started_at) VALUES (?, ?, ?, ?, ?)')
      .run(id, roomKey, owner.id, owner.name, startedAt)
    return { id, startedAt }
  }
  const closeMeeting = meetingId => {
    if (meetingId) db.prepare('UPDATE meetings SET ended_at = COALESCE(ended_at, ?) WHERE id = ?').run(Date.now(), meetingId)
  }
  const startAttendance = ({ meetingId, peerId, userId, name }) => {
    const id = crypto.randomUUID()
    db.prepare(`INSERT INTO attendance (id, meeting_id, peer_id, user_id, name, joined_at)
      VALUES (?, ?, ?, ?, ?, ?)`).run(id, meetingId, peerId, userId || null, name, Date.now())
    return id
  }
  const endAttendance = attendanceId => {
    if (!attendanceId) return
    const now = Date.now()
    db.prepare(`UPDATE attendance SET left_at = ?, duration_seconds = MAX(0, CAST((? - joined_at) / 1000 AS INTEGER))
      WHERE id = ? AND left_at IS NULL`).run(now, now, attendanceId)
  }
  const listMeetings = user => {
    const rows = user.role === 'admin'
      ? db.prepare(`SELECT meetings.*, COALESCE(users.name, meetings.owner_name) AS teacher_name FROM meetings
          LEFT JOIN users ON users.id = meetings.owner_id ORDER BY meetings.started_at DESC LIMIT 200`).all()
      : db.prepare(`SELECT meetings.*, COALESCE(users.name, meetings.owner_name) AS teacher_name FROM meetings
          LEFT JOIN users ON users.id = meetings.owner_id WHERE meetings.owner_id = ? ORDER BY meetings.started_at DESC LIMIT 200`).all(user.id)
    return rows.map(meeting => ({
      id: meeting.id, room: meeting.room_key, teacher: meeting.teacher_name,
      startedAt: meeting.started_at, endedAt: meeting.ended_at,
      participants: db.prepare(`SELECT name, joined_at AS joinedAt, left_at AS leftAt,
        CASE WHEN left_at IS NULL THEN MAX(0, CAST((? - joined_at) / 1000 AS INTEGER)) ELSE duration_seconds END AS durationSeconds
        FROM attendance WHERE meeting_id = ? ORDER BY joined_at`).all(Date.now(), meeting.id),
    }))
  }
  const listStudentAttendance = user => {
    if (user?.role !== 'student') throw new Error('Student attendance is only available to student accounts.')
    const now = Date.now()
    return db.prepare(`SELECT meetings.id, meetings.room_key AS room,
        COALESCE(teachers.name, meetings.owner_name) AS teacher,
        meetings.started_at AS startedAt, meetings.ended_at AS endedAt,
        attendance.joined_at AS joinedAt, attendance.left_at AS leftAt,
        COALESCE(attendance.duration_seconds, 0) AS durationSeconds,
        CASE WHEN attendance.meeting_id IS NULL THEN 0 ELSE 1 END AS attended
      FROM meetings
      JOIN teacher_students ON teacher_students.teacher_id = meetings.owner_id
        AND teacher_students.student_id = ?
      LEFT JOIN users AS teachers ON teachers.id = meetings.owner_id
      LEFT JOIN (
        SELECT meeting_id, MIN(joined_at) AS joined_at,
          CASE WHEN SUM(CASE WHEN left_at IS NULL THEN 1 ELSE 0 END) > 0 THEN NULL ELSE MAX(left_at) END AS left_at,
          SUM(CASE WHEN left_at IS NULL THEN MAX(0, CAST((? - joined_at) / 1000 AS INTEGER)) ELSE duration_seconds END) AS duration_seconds
        FROM attendance WHERE user_id = ? GROUP BY meeting_id
      ) AS attendance ON attendance.meeting_id = meetings.id
      ORDER BY meetings.started_at DESC LIMIT 200`).all(user.id, now, user.id)
      .map(meeting => ({ ...meeting, attended: !!meeting.attended }))
  }
  return {
    devMode, db, getUserById, getUserFromToken, getUserFromSessionHash, createSession, removeSession, pruneSessions, authenticate,
    addTeacher, removeTeacher, listTeachers, listStudents, addStudent, removeStudent,
    removeStudentFromTeacher, isStudentAssignedToTeacher, setPassword, resetPassword, linkStudentToTeacher, createMeeting, closeMeeting,
    startAttendance, endAttendance, listMeetings, listStudentAttendance,
  }
}
