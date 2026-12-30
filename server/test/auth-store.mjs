import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createAuthStore } from '../auth.js'

const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hamneshin-auth-'))
const secureFile = path.join(dataDir, 'secure')
const username = `admin-${crypto.randomBytes(6).toString('hex')}`
const password = crypto.randomBytes(24).toString('base64url')
let auth

try {
  fs.writeFileSync(secureFile, JSON.stringify({ username, name: 'مدیر آزمایش', password }), { mode: 0o600 })
  auth = createAuthStore({ dataDir, secureFile, production: true })
  const converted = JSON.parse(fs.readFileSync(secureFile, 'utf8'))
  assert.equal(converted.password, undefined, 'plaintext bootstrap password must be removed')
  assert.equal(converted.algorithm, 'scrypt', 'bootstrap file must store the hash algorithm')
  assert.equal(auth.authenticate(username, password)?.role, 'admin', 'initial admin password should authenticate')
  const changedAdminPassword = crypto.randomBytes(24).toString('base64url')
  auth.setPassword(auth.authenticate(username, password), changedAdminPassword)
  assert.equal(auth.authenticate(username, password), null, 'admin password change should invalidate the old password')
  assert.equal(auth.authenticate(username, changedAdminPassword)?.role, 'admin')

  const teacherPassword = crypto.randomBytes(24).toString('base64url')
  const teacherUsername = `teacher-${crypto.randomBytes(4).toString('hex')}`
  const teacher = auth.addTeacher({ username: teacherUsername, name: 'معلم', password: teacherPassword })
  assert.equal(teacher.mustChangePassword, true)
  assert.equal(auth.authenticate(teacher.username, teacherPassword)?.role, 'teacher')
  assert.throws(() => auth.addTeacher({ username: teacherUsername, name: 'تکراری', password: teacherPassword }), error => error.errcode === 2067)
  assert.equal(auth.setPassword(teacher, crypto.randomBytes(24).toString('base64url')).mustChangePassword, false)
  const secondTeacher = auth.addTeacher({
    username: `teacher-${crypto.randomBytes(4).toString('hex')}`,
    name: 'معلم دوم',
    password: crypto.randomBytes(24).toString('base64url'),
  })
  const studentPassword = crypto.randomBytes(24).toString('base64url')
  const student = auth.addStudent({
    username: `student-${crypto.randomBytes(4).toString('hex')}`,
    name: 'دانش‌آموز',
    password: studentPassword,
    teacherIds: [teacher.id, secondTeacher.id],
  })
  assert.equal(student.mustChangePassword, true, 'new students must change their initial password')
  assert.equal(auth.authenticate(student.username, studentPassword)?.role, 'student')
  assert.equal(auth.isStudentAssignedToTeacher(student.id, teacher.id), true)
  assert.equal(auth.listStudents(teacher.id).some(item => item.id === student.id), true)
  assert.deepEqual(auth.listStudents().find(item => item.id === student.id)?.teacherIds.sort(), [teacher.id, secondTeacher.id].sort())
  assert.equal(auth.removeStudentFromTeacher(teacher.id, student.id), true)
  assert.equal(auth.isStudentAssignedToTeacher(student.id, teacher.id), false)
  assert.equal(auth.isStudentAssignedToTeacher(student.id, secondTeacher.id), true)

  const meeting = auth.createMeeting({ roomKey: `room-${crypto.randomBytes(4).toString('hex')}`, owner: auth.authenticate(username, changedAdminPassword) })
  const attendanceId = auth.startAttendance({ meetingId: meeting.id, peerId: 'peer-1', userId: null, name: 'شرکت‌کننده' })
  auth.endAttendance(attendanceId)
  auth.closeMeeting(meeting.id)
  const attendedMeeting = auth.createMeeting({ roomKey: `class-${crypto.randomBytes(4).toString('hex')}`, owner: secondTeacher })
  const studentAttendanceId = auth.startAttendance({ meetingId: attendedMeeting.id, peerId: 'student-peer', userId: student.id, name: student.name })
  auth.endAttendance(studentAttendanceId)
  auth.closeMeeting(attendedMeeting.id)
  const absentMeeting = auth.createMeeting({ roomKey: `class-${crypto.randomBytes(4).toString('hex')}`, owner: secondTeacher })
  auth.closeMeeting(absentMeeting.id)
  const unassignedMeeting = auth.createMeeting({ roomKey: `class-${crypto.randomBytes(4).toString('hex')}`, owner: teacher })
  auth.closeMeeting(unassignedMeeting.id)
  const attendanceReport = auth.listStudentAttendance(auth.authenticate(student.username, studentPassword))
  assert.equal(attendanceReport.find(item => item.id === attendedMeeting.id)?.attended, true, 'student report should mark joined classes as attended')
  assert.equal(attendanceReport.find(item => item.id === absentMeeting.id)?.attended, false, 'student report should include missed classes by assigned teachers')
  assert.equal(attendanceReport.some(item => item.id === unassignedMeeting.id), false, 'student report must not expose unassigned teachers’ classes')

  auth.db.close()
  auth = createAuthStore({ dataDir, secureFile, production: true })
  assert.equal(auth.authenticate(username, password), null)
  assert.equal(auth.authenticate(username, changedAdminPassword)?.role, 'admin', 'hashed secure file must bootstrap across restarts')
  const storedMeeting = auth.listMeetings(auth.authenticate(username, changedAdminPassword)).find(item => item.id === meeting.id)
  assert.equal(storedMeeting.id, meeting.id)
  assert.equal(storedMeeting.participants.length, 1)
  assert.ok(storedMeeting.participants[0].leftAt)
  assert.equal(storedMeeting.endedAt !== null, true)
  auth.db.close()
  console.log('PASS  secure bootstrap, teacher credentials, attendance persistence, and restart recovery')
} finally {
  try { auth?.db.close() } catch {}
  fs.rmSync(dataDir, { recursive: true, force: true })
}
