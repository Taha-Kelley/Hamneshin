import WebSocket from 'ws'

// test fixtures for room/account passwords (not real credentials)
const TEST_PW = 'stress-test-password'

const HOST = process.env.HOST || 'localhost:3001'
const CODE = process.env.CODE || 's3cret'
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const connect = () => new Promise((resolve, reject) => {
  const ws = new WebSocket(`ws://${HOST}/ws`)
  ws.messages = []
  ws.pongs = 0
  ws.on('message', data => {
    const message = JSON.parse(data)
    ws.messages.push(message)
    if (message.t === 'pong') ws.pongs++
  })
  ws.once('open', () => resolve(ws))
  ws.once('error', reject)
})
const waitFor = async (predicate, timeout = 3000) => {
  const end = Date.now() + timeout
  while (Date.now() < end) {
    if (predicate()) return true
    await sleep(5)
  }
  return predicate()
}
const join = async (room, name, create = false) => {
  const ws = await connect()
  ws.send(JSON.stringify({
    t: 'join', room, name, code: CODE, create,
    password: TEST_PW,
  }))
  if (!await waitFor(() => ws.messages.some(message => message.t === 'welcome'))) {
    throw new Error(`${name} could not join ${room}: ${JSON.stringify(ws.messages)}`)
  }
  return ws
}

const room = `stress500_${Date.now().toString(36)}`
const host = await join(room, 'host', true)
const hostId = host.messages.find(message => message.t === 'welcome').id
const observer = await join(room, 'observer')
const attacker = await join(room, 'attacker')
host.messages.length = 0
observer.messages.length = 0
attacker.messages.length = 0

const cases = [
  ...Array.from({ length: 100 }, (_, i) => ({
    label: `oversized chat ${i + 1}`,
    message: { t: 'chat', text: 'x'.repeat(1001 + i) },
    event: 'chat',
  })),
  ...Array.from({ length: 100 }, (_, i) => ({
    label: `invalid whiteboard coordinate ${i + 1}`,
    message: { t: 'pt', id: `invalid-${i}`, c: '#123456', w: 2, pts: [[3.01 + i / 100, 0.5]] },
    event: 'pt',
  })),
  ...Array.from({ length: 100 }, (_, i) => ({
    label: `non-host settings change ${i + 1}`,
    message: { t: 'settings', settings: { chat: i % 2 === 0, microphone: true, camera: true, screenShare: true, whiteboard: true, openJoin: false } },
    event: 'settings',
  })),
  ...Array.from({ length: 100 }, (_, i) => ({
    label: `non-host removal attempt ${i + 1}`,
    message: { t: 'remove_peer', targetId: hostId },
    event: 'leave',
  })),
  ...Array.from({ length: 100 }, (_, i) => ({
    label: `non-host permission change ${i + 1}`,
    message: { t: 'participant_permissions', targetId: observer.messages.find(message => message.t === 'welcome')?.id, permissions: { microphone: false, camera: false, screenShare: false } },
    event: 'participant_permissions',
  })),
]

let passed = 0
const failures = []
for (const test of cases) {
  const before = attacker.pongs
  attacker.send(JSON.stringify(test.message))
  attacker.send(JSON.stringify({ t: 'ping' }))
  const pongReceived = await waitFor(() => attacker.pongs > before)
  await sleep(5)
  const leaked = observer.messages.some(message => message.t === test.event)
  const hostRemoved = host.readyState !== WebSocket.OPEN
  if (pongReceived && !leaked && !hostRemoved) passed++
  else failures.push(`${test.label}: pong=${pongReceived}, leaked=${leaked}, hostClosed=${hostRemoved}`)
  await sleep(15)
}

console.log(`${passed}/${cases.length} adversarial protocol cases passed`)
if (failures.length) console.error(failures.join('\n'))

for (const ws of [attacker, observer, host]) {
  if (ws.readyState === WebSocket.OPEN) ws.close()
}
process.exit(failures.length ? 1 : 0)
