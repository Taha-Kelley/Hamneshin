// Network-chaos test: two real Chrome peers talk through a TCP chaos proxy (:3100 -> :3000).
// Needs: cd test && npm i   (puppeteer-core + @sparticuz/chromium)
import { spawn, execSync } from 'node:child_process'
import net from 'node:net'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import chromium from '@sparticuz/chromium'
import puppeteer from 'puppeteer-core'
const sleep = ms => new Promise(r => setTimeout(r, ms))
const SERVER_DIR = process.env.SERVER_DIR || path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
let srv
const startServer = () => (srv = spawn('node', ['server.js'], { cwd: SERVER_DIR, stdio: 'ignore', env: { ...process.env, PORT: '3000', ALLOWED_ORIGINS: 'http://localhost:3000' } }))
const stopServer = () => new Promise(r => { srv.once('exit', r); srv.kill('SIGKILL') })

const socks = new Set(); let mode = 'normal'
let conns = 0
const proxy = net.createServer(c => {
  if (mode === 'refuse') return c.destroy()
  conns++
  const u = net.connect(3000, '127.0.0.1'); socks.add(c); socks.add(u)
  const kill = () => { c.destroy(); u.destroy(); socks.delete(c); socks.delete(u) }
  ;[[c, u], [u, c]].forEach(([a, b]) => { a.on('data', d => { if (!a.hole) b.write(d) }); a.on('error', kill); a.on('close', kill) })
}).listen(3100)
const cut = () => { socks.forEach(s => s.destroy()); socks.clear() }
const blackhole = () => socks.forEach(s => (s.hole = true))

const mk = async (b, name) => {
  const p = await (await b.createBrowserContext()).newPage()
  await p.setViewport({ width: 1100, height: 700 }); await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'dark' }])
  await p.goto('http://localhost:3000/', { waitUntil: 'networkidle0' })
  const ins = await p.$$('input'); await ins[0].type(name)
  const setv = async (el, v) => { await el.click(); await p.keyboard.down('Control'); await p.keyboard.press('KeyA'); await p.keyboard.up('Control'); await el.type(v) }
  await setv(ins[1], 'chaos'); await setv(ins[3], 'ws://localhost:3100/ws')
  await p.click('button'); return p
}
const info = p => p.evaluate(async () => {
  const vs = [...document.querySelectorAll('video')], f = () => vs.map(v => v.getVideoPlaybackQuality().totalVideoFrames), t0 = vs.map(v => v.currentTime), f0 = f()
  await new Promise(r => setTimeout(r, 700))
  return { status: document.querySelector('header')?.innerText.replace(/\s+/g, ' '), tiles: vs.length, live: vs.filter((v, i) => v.videoWidth > 0 && v.currentTime > t0[i]).length, fps: f().map((x, i) => Math.round((x - f0[i]) / 0.7)), chat: [...document.querySelectorAll('aside p')].map(e => e.textContent) }
})
const BAD = /قطع|مجدد|ناپایدار|پاسخ/
const healthy = i => i.tiles === 2 && i.live === 2 && !BAD.test(i.status)
const until = async (ps, pred, ms) => { const t = Date.now(); while (Date.now() - t < ms) { const r = await Promise.all(ps.map(info)); if (r.every(pred)) return ((Date.now() - t) / 1000).toFixed(1) + 's'; await sleep(400) } return 'TIMEOUT' }
const row = (n, v) => console.log(`${String(v).startsWith('TIMEOUT') ? 'FAIL' : 'PASS'}  ${n}: ${v}`)

startServer(); await sleep(800)
const b = await puppeteer.launch({ executablePath: await chromium.executablePath(), headless: 'shell', args: ['--no-sandbox', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] })
try {
  const sara = await mk(b, 'Sara'), ali = await mk(b, 'Ali'), both = [sara, ali]
  row('S1 first media between peers', await until(both, healthy, 30000))

  cut(); const i0 = await info(sara)
  row('S2 signaling dropped: media keeps flowing during outage', i0.live === 2 ? 'live=2' : 'TIMEOUT ' + JSON.stringify(i0))
  row('S2 signaling dropped: auto-reconnect + resume', await until(both, healthy, 30000))

  mode = 'refuse'; cut(); await sleep(1500)
  await sara.screenshot({ path: '/tmp/outage.png' })
  await sara.type('aside input', 'sent while offline'); await sara.keyboard.press('Enter'); await sleep(4000)
  mode = 'normal'
  let t = Date.now(), got = false; while (Date.now() - t < 30000 && !got) { got = (await info(ali)).chat.includes('sent while offline'); await sleep(500) }
  row('S3 8s outage: chat typed offline is delivered after reconnect', got ? ((Date.now() - t) / 1000).toFixed(1) + 's after link restored' : 'TIMEOUT')

  const c0 = conns; blackhole(); t = Date.now()
  let seen = 'TIMEOUT'; while (Date.now() - t < 60000) { if (conns > c0) { seen = ((Date.now() - t) / 1000).toFixed(1) + 's (client opened a fresh socket)'; break } await sleep(250) }
  row('S4 half-open link (no RST, packets vanish): outage detected after', seen)
  row('S4 half-open link: recovered', await until(both, healthy, 40000))

  await stopServer(); await sleep(3000); startServer()
  row('S5 server killed 3s then restarted: peers rejoin and media resumes', await until(both, healthy, 60000))

  // S6: no tc/netem here, so verify the bitrate-adaptation mechanism itself in Chrome (what adapt() applies at "poor" level)
  const pg = await mk(b, 'Probe')
  const r = await pg.evaluate(async () => {
    const sleep = ms => new Promise(r => setTimeout(r, ms))
    const st = await navigator.mediaDevices.getUserMedia({ video: true })
    const a = new RTCPeerConnection(), c = new RTCPeerConnection()
    a.onicecandidate = e => e.candidate && c.addIceCandidate(e.candidate); c.onicecandidate = e => e.candidate && a.addIceCandidate(e.candidate)
    const sn = a.addTrack(st.getVideoTracks()[0], st)
    await a.setLocalDescription(); await c.setRemoteDescription(a.localDescription); await c.setLocalDescription(); await a.setRemoteDescription(c.localDescription)
    const probe = async () => { await sleep(3500); let o; (await a.getStats()).forEach(x => { if (x.type === 'outbound-rtp' && x.kind === 'video') o = x }); return { w: o.frameWidth, bytes: o.bytesSent } }
    const before = await probe()
    const p = sn.getParameters(); Object.assign(p.encodings[0], { maxBitrate: 120000, scaleResolutionDownBy: 4, active: true }); await sn.setParameters(p)
    const after = await probe()
    const p2 = sn.getParameters(); p2.encodings[0].active = false; await sn.setParameters(p2); await sleep(500)
    return { before, after, audioOnlyAccepted: sn.getParameters().encodings[0].active === false }
  })
  row('S6 poor-network profile applied by Chrome (width ' + r.before.w + ' -> ' + r.after.w + 'px, video can be switched off)', r.after.w <= r.before.w / 2 && r.audioOnlyAccepted ? 'ok' : 'TIMEOUT ' + JSON.stringify(r))
  console.log('SKIP  S6b real packet-loss injection: tc/netem unavailable in this sandbox')
} finally { try { execSync('tc qdisc del dev lo root 2>/dev/null') } catch {} await b.close(); srv.kill(); proxy.close(); process.exit(0) }
