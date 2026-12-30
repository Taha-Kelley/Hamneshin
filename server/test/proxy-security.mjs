import WebSocket from 'ws'

const HOST = process.env.HOST || 'localhost:3001'
const ALLOWED_ORIGIN = process.env.TEST_ALLOWED_ORIGIN || 'https://meet.example.com'

const connect = origin => new Promise((resolve, reject) => {
  const ws = new WebSocket(`ws://${HOST}/ws`, origin ? { headers: { Origin: origin } } : {})
  ws.once('open', () => { ws.close(); resolve(true) })
  ws.once('error', error => reject(error))
})
const rejects = async (label, origin) => {
  try {
    await connect(origin)
    console.error(`FAIL ${label}: connection unexpectedly accepted`)
    return false
  } catch (error) {
    const passed = /403/.test(error.message)
    console.log(`${passed ? 'PASS' : 'FAIL'} ${label}${passed ? '' : `: ${error.message}`}`)
    return passed
  }
}

let failures = 0
if (!await rejects('configured proxy rejects requests without Origin')) failures++
if (!await rejects('configured proxy rejects unlisted Origin', 'https://attacker.example')) failures++
try {
  await connect(ALLOWED_ORIGIN)
  console.log('PASS configured proxy accepts exact allowed Origin')
} catch (error) {
  console.error(`FAIL configured proxy accepts exact allowed Origin: ${error.message}`)
  failures++
}
process.exit(failures ? 1 : 0)
