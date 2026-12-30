import WebSocket from 'ws'

// test fixtures for room/account passwords (not real credentials)
const TEST_PW = 'load-test-password'

const HOST = process.env.HOST || 'localhost:3001'
const ROOM = `load100_${Date.now().toString(36)}`
const waitFor = async (predicate, timeout = 20000) => {
  const end = Date.now() + timeout
  while (Date.now() < end) {
    if (predicate()) return true
    await new Promise(resolve => setTimeout(resolve, 10))
  }
  return predicate()
}
const join = (name, create = false) => new Promise((resolve, reject) => {
  const ws = new WebSocket(`ws://${HOST}/ws`)
  ws.messages = []
  ws.on('message', data => ws.messages.push(JSON.parse(data)))
  ws.once('error', reject)
  ws.once('open', async () => {
    ws.send(JSON.stringify({
      t: 'join', room: ROOM, name, create,
      ...(create ? { password: TEST_PW } : {}),
    }))
    if (await waitFor(() => ws.messages.some(message => message.t === 'welcome' || message.t === 'join_result'))) {
      const welcome = ws.messages.find(message => message.t === 'welcome')
      if (welcome) resolve(ws)
      else reject(new Error(`${name} denied: ${JSON.stringify(ws.messages.find(message => message.t === 'join_result'))}`))
    } else reject(new Error(`${name} timed out waiting for admission`))
  })
})

const peers = []
try {
  peers.push(await join('load-host', true))
  peers[0].send(JSON.stringify({ t: 'settings', settings: { chat: true, microphone: true, camera: true, screenShare: true, whiteboard: true, openJoin: true } }))
  if (!await waitFor(() => peers[0].messages.some(message => message.t === 'settings' && message.settings.openJoin))) {
    throw new Error('host could not enable open admission')
  }
  const guests = await Promise.all(Array.from({ length: 99 }, (_, i) => join(`load-${i + 1}`)))
  peers.push(...guests)
  const correctCount = peers.length === 100 && peers.every(ws => ws.messages.some(message => message.t === 'welcome'))
  console.log(`${correctCount ? 'PASS' : 'FAIL'} 100 simultaneous signaling participants admitted`)
  if (!correctCount) process.exitCode = 1
} catch (error) {
  console.error(`FAIL 100-participant signaling test: ${error.message}`)
  process.exitCode = 1
} finally {
  peers.forEach(ws => { if (ws.readyState === WebSocket.OPEN) ws.close() })
}
