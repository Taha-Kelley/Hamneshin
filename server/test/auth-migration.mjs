import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { createAuthStore } from '../auth.js'

const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hamneshin-auth-migration-'))
const dbPath = path.join(dataDir, 'hamneshin.sqlite')
const secureFile = path.join(dataDir, 'secure')
const username = `legacy-${crypto.randomBytes(5).toString('hex')}`
const password = crypto.randomBytes(24).toString('base64url')
const salt = crypto.randomBytes(16).toString('base64url')
const passwordHash = crypto.scryptSync(password, Buffer.from(salt, 'base64url'), 64, {
  N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024,
}).toString('base64url')
let auth

try {
  const legacyDb = new DatabaseSync(dbPath)
  legacyDb.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE users (
      id TEXT PRIMARY KEY, username TEXT NOT NULL UNIQUE COLLATE NOCASE, name TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('admin', 'teacher')), salt TEXT NOT NULL,
      password_hash TEXT NOT NULL, must_change_password INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL, disabled INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE sessions (
      token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL
    );
    CREATE TABLE meetings (
      id TEXT PRIMARY KEY, room_key TEXT NOT NULL, owner_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      owner_name TEXT NOT NULL, started_at INTEGER NOT NULL, ended_at INTEGER
    );
    CREATE TABLE attendance (
      id TEXT PRIMARY KEY, meeting_id TEXT NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
      peer_id TEXT NOT NULL, user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      name TEXT NOT NULL, joined_at INTEGER NOT NULL, left_at INTEGER,
      duration_seconds INTEGER NOT NULL DEFAULT 0
    );
  `)
  legacyDb.prepare(`INSERT INTO users (id, username, name, role, salt, password_hash, created_at)
    VALUES ('legacy-admin', ?, 'مدیر قدیمی', 'admin', ?, ?, ?)`).run(username, salt, passwordHash, Date.now())
  legacyDb.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)')
    .run(crypto.randomBytes(32).toString('hex'), 'legacy-admin', Date.now() + 60_000)
  legacyDb.prepare(`INSERT INTO meetings (id, room_key, owner_id, owner_name, started_at)
    VALUES ('legacy-meeting', 'legacy-room', 'legacy-admin', 'مدیر قدیمی', ?)`).run(Date.now())
  legacyDb.prepare(`INSERT INTO attendance (id, meeting_id, peer_id, user_id, name, joined_at)
    VALUES ('legacy-attendance', 'legacy-meeting', 'legacy-peer', 'legacy-admin', 'مدیر قدیمی', ?)`).run(Date.now())
  legacyDb.close()
  fs.writeFileSync(secureFile, JSON.stringify({ username, name: 'مدیر قدیمی', password }), { mode: 0o600 })

  auth = createAuthStore({ dataDir, secureFile, production: true })
  assert.equal(auth.authenticate(username, password)?.role, 'admin')
  assert.equal(auth.db.prepare('SELECT user_id FROM sessions').get()?.user_id, undefined,
    'bootstrap credential changes must revoke pre-migration sessions')
  const [meeting] = auth.listMeetings(auth.authenticate(username, password))
  assert.equal(meeting.id, 'legacy-meeting')
  assert.equal(meeting.participants[0].name, 'مدیر قدیمی')

  const teacher = auth.addTeacher({
    username: `teacher-${crypto.randomBytes(4).toString('hex')}`,
    name: 'معلم مهاجرت',
    password: crypto.randomBytes(24).toString('base64url'),
  })
  const student = auth.addStudent({
    username: `student-${crypto.randomBytes(4).toString('hex')}`,
    name: 'دانش‌آموز مهاجرت',
    password: crypto.randomBytes(24).toString('base64url'),
    teacherIds: [teacher.id],
  })
  assert.equal(auth.isStudentAssignedToTeacher(student.id, teacher.id), true)
  assert.deepEqual(auth.db.prepare('PRAGMA foreign_key_check').all(), [])
  auth.db.close()
  auth = null
  console.log('PASS  legacy user-role migration preserves meetings/attendance, revokes rotated credentials, and supports student rosters')
} finally {
  try { auth?.db.close() } catch {}
  fs.rmSync(dataDir, { recursive: true, force: true })
}
