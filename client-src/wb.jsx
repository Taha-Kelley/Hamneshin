/* Hamneshin whiteboard — replaces the old `yb` component inside the compiled bundle.
 * Standalone: only needs React (`j`) from the bundle. All styling lives in hamneshin-extra-*.css (.wb-*).
 *
 * Protocol (unchanged, plus text objects):
 *   stroke = { id, c: 'fg' | 'erase' | '#rrggbb', w, pts: [[x,y],...] (0..1), shape?, rotation?, ownerId?, text?, fs? }
 *   shapes keep two points (opposite corners of the UNROTATED box, or the two ends of a line) + rotation in degrees.
 */
const __h = j.createElement
const __Frag = j.Fragment

const WB_ASPECT = 16 / 9
// The board is an extendable canvas. One page is 0..1 (x) by 0..1 (y); members can pan and write anywhere in -2..3.
const WB_MIN = -2, WB_MAX = 3
const WB_ZOOM_MIN = 0.25, WB_ZOOM_MAX = 4
const WB_PALETTE = [
  ['fg', 'رنگ پیش‌فرض'], ['#c91508', 'قرمز'], ['#c97c08', 'نارنجی'], ['#f5c400', 'زرد'], ['#12b560', 'سبز'], ['#086cc9', 'آبی'], ['#c9085c', 'صورتی'],
]
const WB_PEN_SIZES = [2, 4, 7, 11]
const WB_TEXT_SIZES = [0.03, 0.05, 0.08, 0.12]
const WB_SHAPES = [
  ['line', 'خط'], ['arrow', 'پیکان'], ['rectangle', 'مستطیل'], ['square', 'مربع'],
  ['ellipse', 'بیضی / دایره'], ['triangle', 'مثلث'], ['diamond', 'لوزی'], ['cube', 'مکعب سه‌بعدی'],
]
const WB_LINEAR = new Set(['line', 'arrow'])
const WB_LOCKED_RATIO = new Set(['square', 'cube'])
const WB_DARK_BG = '#111827'
const WB_LIGHT_BG = '#ffffff'
const WB_FONT = 'Vazirmatn, Tahoma, "Segoe UI", sans-serif'
const WB_EXPORT_W = 3840
const WB_EXPORT_H = 2160

/* ---------- icons (24x24 stroke icons) ---------- */
const WB_ICONS = {
  select: ['M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z'],
  pen: ['M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z', 'm15 5 4 4'],
  eraser: ['m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21', 'M22 21H7', 'm5 11 9 9'],
  text: ['M12 4v16', 'M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2', 'M9 20h6'],
  line: ['M5 19 19 5'],
  arrow: ['M5 19 19 5', 'M9 5h10v10'],
  rectangle: ['M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z'],
  square: ['M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z'],
  ellipse: ['M12 5c5 0 9 3 9 7s-4 7-9 7-9-3-9-7 4-7 9-7z'],
  triangle: ['M12 4 21.5 20h-19z'],
  diamond: ['M12 2.5 21.5 12 12 21.5 2.5 12z'],
  cube: ['M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z', 'm3.3 7 8.7 5 8.7-5', 'M12 22V12'],
  pan: ['M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2', 'M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2', 'M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8', 'M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15'],
  undo: ['M9 14 4 9l5-5', 'M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11'],
  redo: ['m15 14 5-5-5-5', 'M20 9H9.5A5.5 5.5 0 0 0 4 14.5 5.5 5.5 0 0 0 9.5 20H13'],
  trash: ['M3 6h18', 'M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6', 'M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2', 'M10 11v6', 'M14 11v6'],
  download: ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'm7 10 5 5 5-5', 'M12 15V3'],
  plus: ['M5 12h14', 'M12 5v14'],
  minus: ['M5 12h14'],
  next: ['m9 18 6-6-6-6'],
  prev: ['m15 18-6-6 6-6'],
  up: ['m17 11-5-5-5 5', 'm17 18-5-5-5 5'],
  down: ['m7 6 5 5 5-5', 'm7 13 5 5 5-5'],
  moon: ['M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z'],
  sun: ['M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M12 2v2', 'M12 20v2', 'm4.93 4.93 1.41 1.41', 'm17.66 17.66 1.41 1.41', 'M2 12h2', 'M20 12h2', 'm6.34 17.66-1.41 1.41', 'm19.07 4.93-1.41 1.41'],
  eye: ['M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  chevron: ['m6 9 6 6 6-6'],
}
function WbIcon({ name, size = 20 }) {
  return __h('svg', {
    viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor', strokeWidth: 2,
    strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true', focusable: 'false',
  }, (WB_ICONS[name] || []).map((d, i) => __h('path', { d, key: i })))
}

/* ---------- geometry ---------- */
const wbRtl = text => /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/.test(text || '')
let wbMeasureCtx = null
const wbMeasure = () => wbMeasureCtx || (wbMeasureCtx = document.createElement('canvas').getContext('2d'))
const wbClamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
const wbRound = v => Math.round(v * 1e5) / 1e5

function wbWrap(ctx, paragraph, maxWidth) {
  if (!paragraph) return ['']
  const lines = []
  let line = ''
  const pushWord = word => {
    // a single word wider than the box is split by characters
    if (ctx.measureText(word).width <= maxWidth) { line = word; return }
    let chunk = ''
    for (const ch of [...word]) {
      if (chunk && ctx.measureText(chunk + ch).width > maxWidth) { lines.push(chunk); chunk = ch } else chunk += ch
    }
    line = chunk
  }
  for (const word of paragraph.split(' ')) {
    const test = line ? `${line} ${word}` : word
    if (!line) pushWord(word)
    else if (ctx.measureText(test).width > maxWidth) { lines.push(line); line = ''; pushWord(word) }
    else line = test
  }
  lines.push(line)
  return lines
}
function wbTextLayout(s, W, H) {
  const ctx = wbMeasure()
  const size = Math.max(6, (s.fs || 0.05) * H)
  ctx.font = `600 ${size}px ${WB_FONT}`
  const maxWidth = Math.max(size * 3, W * 0.6)
  const lines = String(s.text || '').split('\n').flatMap(paragraph => wbWrap(ctx, paragraph, maxWidth))
  const lineHeight = size * 1.55
  let width = 0
  for (const line of lines) width = Math.max(width, ctx.measureText(line || ' ').width)
  return { size, lines, lineHeight, width, height: lineHeight * lines.length, rtl: wbRtl(s.text) }
}

// Box of an object in board pixels: center, size, rotation (radians).
function wbBox(s, W, H) {
  if (s.shape === 'text') {
    const t = wbTextLayout(s, W, H)
    const x = s.pts[0][0] * W, y = s.pts[0][1] * H
    return { cx: x + t.width / 2, cy: y + t.height / 2, w: t.width, h: t.height, rot: (s.rotation || 0) * Math.PI / 180, text: t }
  }
  const a = s.pts[0], b = s.pts[s.pts.length - 1]
  const x0 = a[0] * W, y0 = a[1] * H, x1 = b[0] * W, y1 = b[1] * H
  let w = Math.abs(x1 - x0), h = Math.abs(y1 - y0)
  if (s.shape === 'square') w = h = Math.max(w, h)
  return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w, h, rot: (s.rotation || 0) * Math.PI / 180, x0, y0, x1, y1 }
}
const wbToLocal = (box, px, py) => {
  const dx = px - box.cx, dy = py - box.cy, c = Math.cos(box.rot), s = Math.sin(box.rot)
  return [dx * c + dy * s, -dx * s + dy * c]
}
const wbToWorld = (box, lx, ly) => {
  const c = Math.cos(box.rot), s = Math.sin(box.rot)
  return [box.cx + lx * c - ly * s, box.cy + lx * s + ly * c]
}

const WB_HANDLE_DIRS = { nw: [-1, -1], n: [0, -1], ne: [1, -1], e: [1, 0], se: [1, 1], s: [0, 1], sw: [-1, 1], w: [-1, 0] }
function wbHandles(s, W, H) {
  if (WB_LINEAR.has(s.shape)) {
    return [
      { id: 'p0', x: s.pts[0][0] * W, y: s.pts[0][1] * H },
      { id: 'p1', x: s.pts[1][0] * W, y: s.pts[1][1] * H },
    ]
  }
  const box = wbBox(s, W, H)
  const pad = 4
  const hw = box.w / 2 + pad, hh = box.h / 2 + pad
  const keep = s.shape === 'text' || WB_LOCKED_RATIO.has(s.shape)
  const list = []
  for (const [id, [sx, sy]] of Object.entries(WB_HANDLE_DIRS)) {
    if (keep && (sx === 0 || sy === 0)) continue
    const [x, y] = wbToWorld(box, sx * hw, sy * hh)
    list.push({ id, x, y })
  }
  const [rx, ry] = wbToWorld(box, 0, -hh - 28)
  list.push({ id: 'rot', x: rx, y: ry })
  return list
}

// Keep part of the canvas on screen however far somebody pans.
function wbClampPan(x, y, W, H, vp) {
  return {
    x: wbClamp(x, vp.w * 0.15 - WB_MAX * W, vp.w * 0.85 - WB_MIN * W),
    y: wbClamp(y, vp.h * 0.15 - WB_MAX * H, vp.h * 0.85 - WB_MIN * H),
  }
}
// Page frame and a faint dot grid, so the page is recognisable and moving the board is visible.
function wbDrawGuides(ctx, ox, oy, W, H, vp, dark) {
  ctx.save()
  const dot = dark ? 'rgba(255,255,255,0.13)' : 'rgba(15,23,42,0.14)'
  let step = W / 20
  while (step < 18) step *= 2
  ctx.fillStyle = dot
  const x0 = Math.floor(-ox / step), x1 = Math.ceil((vp.w - ox) / step), y0 = Math.floor(-oy / step), y1 = Math.ceil((vp.h - oy) / step)
  if ((x1 - x0) * (y1 - y0) < 20000) for (let i = x0; i <= x1; i++) for (let k = y0; k <= y1; k++) ctx.fillRect(ox + i * step - 0.75, oy + k * step - 0.75, 1.5, 1.5)
  ctx.setLineDash([7, 6]); ctx.lineWidth = 1.25
  ctx.strokeStyle = dark ? 'rgba(255,255,255,0.28)' : 'rgba(15,23,42,0.28)'
  ctx.strokeRect(ox, oy, W, H)
  ctx.restore()
}
function wbDistToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy
  const t = len2 ? wbClamp(((px - ax) * dx + (py - ay) * dy) / len2, 0, 1) : 0
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy))
}
function wbHit(s, px, py, W, H, tolerance) {
  if (!s.shape) return false
  if (WB_LINEAR.has(s.shape)) {
    return wbDistToSegment(px, py, s.pts[0][0] * W, s.pts[0][1] * H, s.pts[1][0] * W, s.pts[1][1] * H) <= tolerance + 4
  }
  const box = wbBox(s, W, H), [lx, ly] = wbToLocal(box, px, py)
  return Math.abs(lx) <= box.w / 2 + tolerance && Math.abs(ly) <= box.h / 2 + tolerance
}

// Hit test along the OUTLINE of a shape (used by the eraser, so scribbling inside a big rectangle does not delete it).
function wbHitOutline(s, px, py, W, H, tolerance) {
  if (!s.shape) return false
  if (WB_LINEAR.has(s.shape)) return wbDistToSegment(px, py, s.pts[0][0] * W, s.pts[0][1] * H, s.pts[1][0] * W, s.pts[1][1] * H) <= tolerance
  const box = wbBox(s, W, H), [lx, ly] = wbToLocal(box, px, py), hw = box.w / 2, hh = box.h / 2
  if (s.shape === 'text') return Math.abs(lx) <= hw + tolerance && Math.abs(ly) <= hh + tolerance
  if (s.shape === 'ellipse') {
    const a = Math.max(hw, 1), b = Math.max(hh, 1)
    return Math.abs(Math.hypot(lx / a, ly / b) - 1) * Math.min(a, b) <= tolerance
  }
  const polygon = s.shape === 'triangle' ? [[0, -hh], [hw, hh], [-hw, hh]]
    : s.shape === 'diamond' ? [[0, -hh], [hw, 0], [0, hh], [-hw, 0]]
    : [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]]
  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i], b = polygon[(i + 1) % polygon.length]
    if (wbDistToSegment(lx, ly, a[0], a[1], b[0], b[1]) <= tolerance) return true
  }
  return false
}

/* ---------- drawing ---------- */
// One pass of a [1 2 1]/4 moving average: rounds off the corners of a sparsely sampled stroke (fast pen movement).
function wbBlur(p, closed) {
  const n = p.length
  return p.map((pt, i) => {
    if (!closed && (i === 0 || i === n - 1)) return pt
    const a = p[(i - 1 + n) % n], c = p[(i + 1) % n]
    return [(a[0] + 2 * pt[0] + c[0]) / 4, (a[1] + 2 * pt[1] + c[1]) / 4]
  })
}
function wbDrawFreehand(ctx, s, W, H, lw) {
  const raw = s.pts.map(([x, y]) => [x * W, y * H])
  let p = [raw[0]]
  for (let i = 1; i < raw.length; i++) {
    const last = p[p.length - 1]
    if (Math.hypot(raw[i][0] - last[0], raw[i][1] - last[1]) > 0.35) p.push(raw[i])
  }
  if (p.length < 2) {
    ctx.beginPath(); ctx.arc(p[0][0], p[0][1], lw / 2, 0, Math.PI * 2); ctx.fill()
    return
  }
  // Hand-drawn loops (circles, "o", "0") whose end meets the start are smoothed as a closed curve, so there is no corner at the join.
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity, pathLen = 0
  for (let i = 0; i < p.length; i++) {
    minX = Math.min(minX, p[i][0]); maxX = Math.max(maxX, p[i][0]); minY = Math.min(minY, p[i][1]); maxY = Math.max(maxY, p[i][1])
    if (i) pathLen += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])
  }
  const diag = Math.hypot(maxX - minX, maxY - minY)
  const gap = Math.hypot(p[p.length - 1][0] - p[0][0], p[p.length - 1][1] - p[0][1])
  const spacing = pathLen / Math.max(1, p.length - 1)
  const passes = p.length < 4 ? 0 : spacing > 7 ? 3 : spacing > 3.5 ? 2 : 1   // sparser samples need more rounding
  if (p.length >= 8 && diag > 18 && gap < diag * 0.1 && pathLen > diag * 2) {
    let q = p.slice(0, gap < 1.5 ? -1 : undefined)
    for (let k = 0; k < passes; k++) q = wbBlur(q, true)
    const n = q.length
    ctx.beginPath()
    ctx.moveTo((q[n - 1][0] + q[0][0]) / 2, (q[n - 1][1] + q[0][1]) / 2)
    for (let i = 0; i < n; i++) {
      const next = q[(i + 1) % n]
      ctx.quadraticCurveTo(q[i][0], q[i][1], (q[i][0] + next[0]) / 2, (q[i][1] + next[1]) / 2)
    }
    ctx.closePath()
    ctx.stroke()
    return
  }
  for (let k = 0; k < passes; k++) p = wbBlur(p, false)
  ctx.beginPath()
  ctx.moveTo(p[0][0], p[0][1])
  if (p.length === 2) ctx.lineTo(p[1][0], p[1][1])
  else {
    // Quadratic curves through segment midpoints: C1-smooth, so circles and handwriting stay round even with sparse samples.
    for (let i = 1; i < p.length - 1; i++) {
      ctx.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2)
    }
    ctx.lineTo(p[p.length - 1][0], p[p.length - 1][1])
  }
  ctx.stroke()
}

function wbDraw(ctx, s, W, H, fg, bg) {
  if (!s.pts || !s.pts.length) return
  const unit = W / 1000
  const color = s.c === 'fg' ? fg : s.c === 'erase' ? bg : s.c
  const lw = Math.max(1.2, (s.w || 3) * unit * (s.c === 'erase' ? 4 : 1))
  ctx.save()
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = lw
  if (!s.shape || s.pts.length < 2) {
    wbDrawFreehand(ctx, s, W, H, lw)
    ctx.restore()
    return
  }
  if (WB_LINEAR.has(s.shape)) {
    const x0 = s.pts[0][0] * W, y0 = s.pts[0][1] * H, x1 = s.pts[1][0] * W, y1 = s.pts[1][1] * H
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke()
    if (s.shape === 'arrow') {
      const angle = Math.atan2(y1 - y0, x1 - x0), head = Math.max(12 * unit, lw * 4.5)
      ctx.beginPath()
      ctx.moveTo(x1 - head * Math.cos(angle - 0.5), y1 - head * Math.sin(angle - 0.5))
      ctx.lineTo(x1, y1)
      ctx.lineTo(x1 - head * Math.cos(angle + 0.5), y1 - head * Math.sin(angle + 0.5))
      ctx.stroke()
    }
    ctx.restore()
    return
  }
  const box = wbBox(s, W, H)
  ctx.translate(box.cx, box.cy); ctx.rotate(box.rot)
  const w = box.w, h = box.h
  if (s.shape === 'text') {
    const t = box.text
    ctx.font = `600 ${t.size}px ${WB_FONT}`
    ctx.textBaseline = 'middle'
    ctx.direction = t.rtl ? 'rtl' : 'ltr'
    ctx.textAlign = t.rtl ? 'right' : 'left'
    const x = t.rtl ? w / 2 : -w / 2
    t.lines.forEach((line, i) => ctx.fillText(line, x, -h / 2 + t.lineHeight * (i + 0.5)))
  } else if (s.shape === 'rectangle' || s.shape === 'square') {
    ctx.strokeRect(-w / 2, -h / 2, w, h)
  } else if (s.shape === 'ellipse') {
    ctx.beginPath(); ctx.ellipse(0, 0, Math.max(0.5, w / 2), Math.max(0.5, h / 2), 0, 0, Math.PI * 2); ctx.stroke()
  } else if (s.shape === 'triangle') {
    ctx.beginPath(); ctx.moveTo(0, -h / 2); ctx.lineTo(w / 2, h / 2); ctx.lineTo(-w / 2, h / 2); ctx.closePath(); ctx.stroke()
  } else if (s.shape === 'diamond') {
    ctx.beginPath(); ctx.moveTo(0, -h / 2); ctx.lineTo(w / 2, 0); ctx.lineTo(0, h / 2); ctx.lineTo(-w / 2, 0); ctx.closePath(); ctx.stroke()
  } else if (s.shape === 'cube') {
    const d = Math.min(w, h) * 0.3
    const fl = -w / 2, ft = -h / 2 + d, fr = w / 2 - d, fb = h / 2          // front face
    const bl = fl + d, bt = -h / 2, br = w / 2, bb = fb - d                  // back face
    ctx.save(); ctx.globalAlpha = 0.14
    ctx.beginPath(); ctx.moveTo(fl, ft); ctx.lineTo(bl, bt); ctx.lineTo(br, bt); ctx.lineTo(fr, ft); ctx.closePath(); ctx.fill()   // top
    ctx.beginPath(); ctx.moveTo(fr, ft); ctx.lineTo(br, bt); ctx.lineTo(br, bb); ctx.lineTo(fr, fb); ctx.closePath(); ctx.fill()   // right
    ctx.restore()
    ctx.beginPath(); ctx.rect(fl, ft, fr - fl, fb - ft); ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(fl, ft); ctx.lineTo(bl, bt); ctx.lineTo(br, bt); ctx.lineTo(br, bb); ctx.lineTo(fr, fb)
    ctx.moveTo(fr, ft); ctx.lineTo(br, bt)
    ctx.stroke()
  }
  ctx.restore()
}

function wbDrawSelection(ctx, s, W, H, dpr) {
  const accent = '#086cc9'
  ctx.save()
  ctx.lineWidth = 1.5; ctx.strokeStyle = accent; ctx.fillStyle = '#ffffff'
  if (!WB_LINEAR.has(s.shape)) {
    const box = wbBox(s, W, H), pad = 4
    ctx.save()
    ctx.translate(box.cx, box.cy); ctx.rotate(box.rot)
    ctx.setLineDash([6, 4])
    ctx.strokeRect(-box.w / 2 - pad, -box.h / 2 - pad, box.w + pad * 2, box.h + pad * 2)
    ctx.setLineDash([])
    ctx.beginPath(); ctx.moveTo(0, -box.h / 2 - pad); ctx.lineTo(0, -box.h / 2 - pad - 28); ctx.stroke()
    ctx.restore()
  }
  for (const handle of wbHandles(s, W, H)) {
    ctx.beginPath()
    if (handle.id === 'rot') { ctx.arc(handle.x, handle.y, 6.5, 0, Math.PI * 2) }
    else if (handle.id === 'p0' || handle.id === 'p1') { ctx.arc(handle.x, handle.y, 6.5, 0, Math.PI * 2) }
    else { ctx.rect(handle.x - 5, handle.y - 5, 10, 10) }
    ctx.fill(); ctx.stroke()
  }
  ctx.restore()
}

/* ---------- component ---------- */
function yb({ strokes, rev, active, page, pageCount, canAddPage, selfId, onPt, onEdit, onDelete, onLayerOrder, onClear, onPageChange }) {
  const canvasRef = j.useRef(null)
  const viewportRef = j.useRef(null)
  const rootRef = j.useRef(null)
  const frameRef = j.useRef(0)
  const opRef = j.useRef(null)          // current pointer operation
  const draftRef = j.useRef(null)       // object being created / edited (not yet committed)
  const hoverRef = j.useRef(null)
  const stackRef = j.useRef([])         // (kept for older code paths; undo now reads the board itself)
  const historyRef = j.useRef([])       // local undo stack: own operations on this page
  const futureRef = j.useRef([])        // local redo stack
  const [, setHistRev] = j.useState(0)
  const pointersRef = j.useRef(new Map())   // active pointers: two fingers = pinch zoom
  const dprRef = j.useRef(1)
  const [, bump] = j.useState(0)
  const redraw = j.useCallback(() => bump(v => (v + 1) % 1e9), [])

  const [tool, setTool] = j.useState('pen')                 // select | pen | eraser | text | shape | pan
  const [shape, setShape] = j.useState('rectangle')
  const [color, setColor] = j.useState('fg')
  const [sizeIndex, setSizeIndex] = j.useState(1)
  const [dark, setDark] = j.useState(false)
  const [zoom, setZoom] = j.useState(1)
  const [pan, setPan] = j.useState(null)                    // origin of the page in screen px (null = page centred)
  const [vp, setVp] = j.useState({ w: 0, h: 0 })              // size of the drawing area
  const spaceRef = j.useRef(false)                           // Space held = move the board
  const viewRef = j.useRef({})
  const [selId, setSelId] = j.useState(null)
  const [shapeMenu, setShapeMenu] = j.useState(false)
  const shapeMenuRef = j.useRef(null)
  const shapeBtnRef = j.useRef(null)
  const [fit, setFit] = j.useState({ w: 0, h: 0 })
  const [editor, setEditor] = j.useState(null)              // { x, y, id?, text, fs, c }
  const [busy, setBusy] = j.useState(false)
  const [error, setError] = j.useState('')
  const editorRef = j.useRef(null)            // mirror of `editor` (guards against double commit)
  const editorOpenedAt = j.useRef(0)
  j.useEffect(() => {
    if (!shapeMenu) return
    const menu = shapeMenuRef.current, btn = shapeBtnRef.current
    if (menu) {
      menu.classList.remove('is-up', 'is-flip')
      const r = menu.getBoundingClientRect()
      if (r.bottom > window.innerHeight - 8) menu.classList.add('is-up')
      if (r.left < 8) menu.classList.add('is-flip')
      const first = menu.querySelector('.wb-menu-item')
      first && first.focus({ preventScroll: true })
    }
    const onKey = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); setShapeMenu(false); btn && btn.focus(); return }
      const keys = ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End']
      if (!keys.includes(e.key) || !menu) return
      const items = [...menu.querySelectorAll('.wb-menu-item')]
      if (!items.length) return
      e.preventDefault()
      const i = items.indexOf(document.activeElement)
      let n = i
      if (e.key === 'Home') n = 0
      else if (e.key === 'End') n = items.length - 1
      else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = (i + 1 + items.length) % items.length
      else n = (i - 1 + items.length) % items.length
      items[n].focus()
    }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  }, [shapeMenu])
  const textareaRef = j.useRef(null)

  editorRef.current = editor
  const isHost = !!canAddPage
  const canEdit = s => !!s && !!s.shape && (isHost || (!!s.ownerId && s.ownerId === selfId))
  const list = strokes.current
  const selected = selId ? list.find(s => s.id === selId) : null
  const bg = dark ? WB_DARK_BG : WB_LIGHT_BG
  const fg = dark ? '#ffffff' : '#0f172a'
  const stageW = Math.max(1, Math.round(fit.w * zoom)), stageH = Math.max(1, Math.round(fit.h * zoom))
  const origin = wbClampPan(pan ? pan.x : (vp.w - stageW) / 2, pan ? pan.y : (vp.h - stageH) / 2, stageW, stageH, vp)
  const ox = origin.x, oy = origin.y
  viewRef.current = { zoom, ox, oy, fit, vp }
  const zoomTo = (next, ax, ay) => {
    const v = viewRef.current
    const z1 = wbClamp(Math.round(next * 100) / 100, WB_ZOOM_MIN, WB_ZOOM_MAX)
    if (z1 === v.zoom) return
    const cx = ax === undefined ? v.vp.w / 2 : ax, cy = ay === undefined ? v.vp.h / 2 : ay, k = z1 / v.zoom
    setPan(wbClampPan(cx - (cx - v.ox) * k, cy - (cy - v.oy) * k, v.fit.w * z1, v.fit.h * z1, v.vp))
    setZoom(z1)
  }
  const resetView = () => { setZoom(1); setPan(null) }

  /* viewport size → largest 16:9 stage that fits */
  j.useEffect(() => {
    const el = viewportRef.current
    if (!el) return
    const measure = () => {
      const r = el.getBoundingClientRect()
      const vw = Math.floor(r.width), vh = Math.floor(r.height)
      setVp(prev => (prev.w === vw && prev.h === vh ? prev : { w: vw, h: vh }))
      const availW = Math.max(0, vw - 16), availH = Math.max(0, vh - 16)
      const w = Math.floor(Math.min(availW, availH * WB_ASPECT))
      setFit(prev => (prev.w === w ? prev : { w, h: Math.floor(w / WB_ASPECT) }))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  j.useEffect(() => {
    const el = viewportRef.current
    if (!el) return
    const onWheelNative = e => {
      e.preventDefault()
      const v = viewRef.current, rect = el.getBoundingClientRect()
      if (e.ctrlKey || e.metaKey) { zoomTo(v.zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1), e.clientX - rect.left, e.clientY - rect.top); return }
      const dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX, dy = e.shiftKey && !e.deltaX ? 0 : e.deltaY
      setPan(wbClampPan(v.ox - dx, v.oy - dy, v.fit.w * v.zoom, v.fit.h * v.zoom, v.vp))
    }
    el.addEventListener('wheel', onWheelNative, { passive: false })
    return () => el.removeEventListener('wheel', onWheelNative)
  }, [])

  /* make sure the Persian font is ready before measuring/drawing text */
  j.useEffect(() => {
    try { document.fonts && document.fonts.load(`600 32px Vazirmatn`, 'آبپ abc').then(redraw).catch(() => {}) } catch { /* ignore */ }
  }, [redraw])

  /* render */
  const paint = j.useCallback(() => {
    frameRef.current = 0
    const canvas = canvasRef.current
    if (!canvas || !stageW || !stageH || !vp.w || !vp.h) return
    const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 4096 / Math.max(vp.w, vp.h)))
    dprRef.current = dpr
    const pw = Math.round(vp.w * dpr), ph = Math.round(vp.h * dpr)
    if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph }
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = dark ? '#0b1220' : '#eef0f3'; ctx.fillRect(0, 0, vp.w, vp.h)      // outside the first page
    ctx.fillStyle = bg; ctx.fillRect(ox, oy, stageW, stageH)                          // the first page
    wbDrawGuides(ctx, ox, oy, stageW, stageH, vp, dark)
    ctx.setTransform(dpr, 0, 0, dpr, ox * dpr, oy * dpr)
    const draft = draftRef.current
    const all = draft && !list.some(s => s.id === draft.id) ? [...list, draft] : draft ? list.map(s => (s.id === draft.id ? draft : s)) : list
    const t0 = performance.now()
    for (const s of all) wbDraw(ctx, s, stageW, stageH, fg, bg)
    window.__wbPaintMs = performance.now() - t0   // read by the performance probe
    window.__wbView = { ox, oy, zoom, stageW, stageH }
    window.__wbState = { tool, selId, page, active, strokes: list }   // read-only probe for tests and debugging
    const target = draft && draft.shape ? draft : selected
    if (active && tool === 'select' && target && target.shape && canEdit(target)) wbDrawSelection(ctx, target, stageW, stageH, dpr)
    if (draft && draft.shape && opRef.current && opRef.current.kind === 'create' && !WB_LINEAR.has(draft.shape)) {
      // live size guide while drawing is intentionally minimal: the shape itself is the feedback
    }
  }, [stageW, stageH, vp, ox, oy, dark, bg, fg, list, selected, active, tool, isHost, selfId])
  j.useEffect(() => {
    if (frameRef.current) cancelAnimationFrame(frameRef.current)
    frameRef.current = requestAnimationFrame(paint)
    return () => { if (frameRef.current) { cancelAnimationFrame(frameRef.current); frameRef.current = 0 } }
  })

  j.useEffect(() => {
    if (!editor) return
    const t = setTimeout(() => { const el = textareaRef.current; if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length) } }, 0)
    return () => clearTimeout(t)
  }, [!!editor, editor && editor.id])

  /* page change / view-only: reset transient state */
  j.useEffect(() => { stackRef.current = []; setSelId(null); draftRef.current = null; opRef.current = null; setEditor(null); setPan(null); historyRef.current = []; futureRef.current = []; setHistRev(v => v + 1) }, [page])
  j.useEffect(() => {
    if (!active) { setTool('pan'); setSelId(null); setEditor(null); draftRef.current = null; opRef.current = null }
    else setTool(t => (t === 'pan' ? 'pen' : t))
  }, [active])
  j.useEffect(() => { if (selId && !list.some(s => s.id === selId)) setSelId(null) })

  /* helpers */
  const point = e => {
    const rect = canvasRef.current.getBoundingClientRect()
    return [wbClamp((e.clientX - rect.left - ox) / stageW, WB_MIN, WB_MAX), wbClamp((e.clientY - rect.top - oy) / stageH, WB_MIN, WB_MAX)]
  }
  const sizeOf = () => (tool === 'text' || (selected && selected.shape === 'text') ? WB_TEXT_SIZES[sizeIndex] : WB_PEN_SIZES[sizeIndex])
  const newId = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`)
  const snap = o => JSON.parse(JSON.stringify(o));
  const pushHistory = op => {
    historyRef.current.push(op);
    if (historyRef.current.length > 150) historyRef.current.shift();
    futureRef.current = [];
    setHistRev(v => v + 1);
  };
  const runUndo = op => {
    if (op.kind === 'add') { onDelete(op.obj.id); if (selId === op.obj.id) setSelId(null); }
    else if (op.kind === 'edit') onEdit(snap(op.before));
    else if (op.kind === 'delete') { onPt(snap(op.obj)); setSelection(op.obj.id); }
    else if (op.kind === 'erase') { onDelete(op.id); for (const o of op.objs) onPt(snap(o)); }
    else if (op.kind === 'reorder') onLayerOrder(op.id, -op.delta);
    else if (op.kind === 'clear') for (const o of op.objs) onPt(snap(o));
  };
  const runRedo = op => {
    if (op.kind === 'add') { onPt(snap(op.obj)); setSelection(op.obj.id); }
    else if (op.kind === 'edit') onEdit(snap(op.after));
    else if (op.kind === 'delete') { onDelete(op.obj.id); if (selId === op.obj.id) setSelId(null); }
    else if (op.kind === 'erase') { for (const o of op.objs) onDelete(o.id); onPt(snap(op.stroke)); }
    else if (op.kind === 'reorder') onLayerOrder(op.id, op.delta);
    else if (op.kind === 'clear') onClear();
  };
  const setSelection = id => { setSelId(id) }
  const fixedCursor = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const hover = hoverRef.current
    let cursor = 'default'
    if (tool === 'pan' || spaceRef.current) cursor = opRef.current && opRef.current.kind === 'pan' ? 'grabbing' : 'grab'
    else if (!active) cursor = 'default'
    else if (tool === 'select') cursor = hover === 'rot' ? 'crosshair' : hover === 'move' ? 'move' : hover ? (/^(n|s)$/.test(hover) ? 'ns-resize' : /^(e|w)$/.test(hover) ? 'ew-resize' : /^(nw|se)$/.test(hover) ? 'nwse-resize' : /^(ne|sw)$/.test(hover) ? 'nesw-resize' : 'pointer') : 'default'
    else if (tool === 'text') cursor = 'text'
    else cursor = 'crosshair'
    canvas.style.cursor = cursor
  }
  j.useEffect(fixedCursor)

  const handleAt = (s, x, y) => {
    const W = stageW, H = stageH
    const reach = (window.matchMedia && matchMedia('(pointer: coarse)').matches) ? 20 : 12
    for (const hd of wbHandles(s, W, H)) if (Math.hypot(x * W - hd.x, y * H - hd.y) <= reach) return hd.id
    return null
  }
  const topObjectAt = (x, y) => {
    const W = stageW, H = stageH
    for (let i = list.length - 1; i >= 0; i--) if (canEdit(list[i]) && wbHit(list[i], x * W, y * H, W, H, 6)) return list[i]
    return null
  }

  /* shape construction while dragging */
  const buildShape = (start, current, kind, constrain) => {
    const W = stageW, H = stageH
    let [ex, ey] = current
    const sx = start[0], sy = start[1]
    let dx = (ex - sx) * W, dy = (ey - sy) * H
    if (WB_LINEAR.has(kind)) {
      if (constrain) {
        const len = Math.hypot(dx, dy), ang = Math.round(Math.atan2(dy, dx) / (Math.PI / 12)) * (Math.PI / 12)
        dx = len * Math.cos(ang); dy = len * Math.sin(ang)
      }
    } else if (constrain || WB_LOCKED_RATIO.has(kind)) {
      let side = Math.max(Math.abs(dx), Math.abs(dy))
      const sxDir = dx >= 0 ? 1 : -1, syDir = dy >= 0 ? 1 : -1
      side = Math.min(side, sxDir > 0 ? (WB_MAX - sx) * W : (sx - WB_MIN) * W, syDir > 0 ? (WB_MAX - sy) * H : (sy - WB_MIN) * H)
      dx = sxDir * side; dy = syDir * side
    }
    ex = wbClamp(sx + dx / W, WB_MIN, WB_MAX); ey = wbClamp(sy + dy / H, WB_MIN, WB_MAX)
    return [[wbRound(sx), wbRound(sy)], [wbRound(ex), wbRound(ey)]]
  }
  const baseObject = (id, kind, pts) => ({
    id, c: color, w: WB_PEN_SIZES[sizeIndex], pts, shape: kind, rotation: 0, ownerId: selfId,
  })

  /* resize / rotate / move edit helpers (work on a copy of the original object) */
  const applyMove = (orig, dx, dy) => {
    const xs = orig.pts.map(p => p[0]), ys = orig.pts.map(p => p[1])
    const mdx = wbClamp(dx, WB_MIN - Math.min(...xs), WB_MAX - Math.max(...xs)), mdy = wbClamp(dy, WB_MIN - Math.min(...ys), WB_MAX - Math.max(...ys))
    return { ...orig, pts: orig.pts.map(([x, y]) => [wbRound(x + mdx), wbRound(y + mdy)]) }
  }
  const applyHandle = (orig, handle, x, y, constrain) => {
    const W = stageW, H = stageH
    if (WB_LINEAR.has(orig.shape)) {
      let nx = x, ny = y
      const other = handle === 'p0' ? orig.pts[1] : orig.pts[0]
      if (constrain) {
        const dx = (x - other[0]) * W, dy = (y - other[1]) * H, len = Math.hypot(dx, dy)
        const ang = Math.round(Math.atan2(dy, dx) / (Math.PI / 12)) * (Math.PI / 12)
        nx = wbClamp(other[0] + len * Math.cos(ang) / W, WB_MIN, WB_MAX); ny = wbClamp(other[1] + len * Math.sin(ang) / H, WB_MIN, WB_MAX)
      }
      const moved = [wbRound(nx), wbRound(ny)]
      return { ...orig, pts: handle === 'p0' ? [moved, orig.pts[1]] : [orig.pts[0], moved] }
    }
    const box = wbBox(orig, W, H)
    if (handle === 'rot') {
      let deg = Math.atan2(y * H - box.cy, x * W - box.cx) * 180 / Math.PI + 90
      if (constrain || Math.abs(deg - Math.round(deg / 15) * 15) < 3) deg = Math.round(deg / 15) * 15
      deg = ((deg + 540) % 360) - 180
      return { ...orig, rotation: Math.round(deg) }
    }
    const [sx, sy] = WB_HANDLE_DIRS[handle]
    const [lx, ly] = wbToLocal(box, x * W, y * H)
    const hw = box.w / 2, hh = box.h / 2
    if (orig.shape === 'text') {
      const oppLocal = [-sx * hw, -sy * hh]
      const grabbed = Math.hypot(sx * hw - oppLocal[0], sy * hh - oppLocal[1]) || 1
      const factor = wbClamp(Math.hypot(lx - oppLocal[0], ly - oppLocal[1]) / grabbed, 0.2, 8)
      const fs = wbClamp((orig.fs || 0.05) * factor, 0.015, 0.4)
      const probe = { ...orig, fs }, t = wbTextLayout(probe, W, H)
      const oppWorld = wbToWorld(box, oppLocal[0], oppLocal[1])
      const rotated = { cx: 0, cy: 0, rot: box.rot }
      const [ox, oy] = wbToWorld(rotated, sx * t.width / 2, sy * t.height / 2)
      const cx = oppWorld[0] + ox, cy = oppWorld[1] + oy
      const left = wbClamp((cx - t.width / 2) / W, WB_MIN, WB_MAX), top = wbClamp((cy - t.height / 2) / H, WB_MIN, WB_MAX)
      return { ...orig, fs: wbRound(fs), pts: [[wbRound(left), wbRound(top)], [wbRound(wbClamp(left + t.width / W, WB_MIN, WB_MAX)), wbRound(wbClamp(top + t.height / H, WB_MIN, WB_MAX))]] }
    }
    // box shapes: opposite corner/edge stays fixed, grabbed handle follows the pointer (in the shape's own rotated frame)
    let minX = -hw, maxX = hw, minY = -hh, maxY = hh
    if (sx > 0) maxX = lx; else if (sx < 0) minX = lx
    if (sy > 0) maxY = ly; else if (sy < 0) minY = ly
    let nw = Math.abs(maxX - minX), nh = Math.abs(maxY - minY)
    if (constrain || WB_LOCKED_RATIO.has(orig.shape)) {
      const side = Math.max(nw, nh)
      if (sx !== 0) { const dir = sx; if (dir > 0) { minX = -hw; maxX = -hw + side } else { maxX = hw; minX = hw - side } }
      if (sy !== 0) { const dir = sy; if (dir > 0) { minY = -hh; maxY = -hh + side } else { maxY = hh; minY = hh - side } }
      nw = nh = side
    }
    nw = Math.max(nw, 6); nh = Math.max(nh, 6)
    const cxl = sx === 0 ? 0 : (minX + maxX) / 2, cyl = sy === 0 ? 0 : (minY + maxY) / 2
    const [cx, cy] = wbToWorld(box, cxl, cyl)
    const x0 = wbClamp((cx - nw / 2) / W, WB_MIN, WB_MAX), x1 = wbClamp((cx + nw / 2) / W, WB_MIN, WB_MAX)
    const y0 = wbClamp((cy - nh / 2) / H, WB_MIN, WB_MAX), y1 = wbClamp((cy + nh / 2) / H, WB_MIN, WB_MAX)
    return { ...orig, pts: [[wbRound(x0), wbRound(y0)], [wbRound(x1), wbRound(y1)]] }
  }

  /* pointer handling */
  const onPointerDown = e => {
    if (e.button !== undefined && e.button !== 0 && e.button !== 1) return
    pointersRef.current.set(e.pointerId, [e.clientX, e.clientY])
    if (pointersRef.current.size === 2) {
      // second finger: stop whatever the first one was doing and switch to pinch zoom (+ moving the board with both fingers)
      const [a, b] = [...pointersRef.current.values()], rect = canvasRef.current.getBoundingClientRect()
      opRef.current = { kind: 'pinch', dist: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, zoom, ox, oy, midX: (a[0] + b[0]) / 2 - rect.left, midY: (a[1] + b[1]) / 2 - rect.top }
      draftRef.current = null
      e.currentTarget.setPointerCapture(e.pointerId)
      return
    }
    if (tool === 'pan' || e.button === 1 || spaceRef.current) {
      e.preventDefault()
      opRef.current = { kind: 'pan', x: e.clientX, y: e.clientY, ox, oy }
      e.currentTarget.setPointerCapture(e.pointerId); fixedCursor()
      return
    }
    if (!active) return
    if (editor) commitText()
    const p = point(e)
    e.currentTarget.setPointerCapture(e.pointerId)
    if (tool === 'select') {
      if (selected && canEdit(selected)) {
        const handle = handleAt(selected, p[0], p[1])
        if (handle) {
          opRef.current = { kind: 'handle', handle, orig: JSON.parse(JSON.stringify(selected)) }
          draftRef.current = selected
          return
        }
      }
      const hit = topObjectAt(p[0], p[1])
      if (hit) {
        setSelection(hit.id)
        opRef.current = { kind: 'move', start: p, orig: JSON.parse(JSON.stringify(hit)), moved: false }
        draftRef.current = hit
        if (e.detail === 2 && hit.shape === 'text') { opRef.current = null; draftRef.current = null; openEditor(hit) }
      } else { setSelection(null); opRef.current = null; draftRef.current = null }
      redraw()
      return
    }
    if (tool === 'text') {
      const hit = topObjectAt(p[0], p[1])
      if (hit && hit.shape === 'text') { setSelection(hit.id); openEditor(hit); return }
      e.preventDefault()   // keep focus for the text box that is about to appear
      editorOpenedAt.current = Date.now()
      setEditor({ x: p[0], y: p[1], text: '', fs: WB_TEXT_SIZES[sizeIndex], c: color })
      return
    }
    if (tool === 'pen' || tool === 'eraser') {
      const id = newId()
      const c = tool === 'eraser' ? 'erase' : color
      const w = WB_PEN_SIZES[sizeIndex]
      const rect0 = canvasRef.current.getBoundingClientRect()
      opRef.current = { kind: 'stroke', id, c, w, last: [e.clientX - rect0.left, e.clientY - rect0.top] }
      onPt({ id, c, w, pts: [p, p], ownerId: selfId })
      stackRef.current.push(id)
      redraw()
      return
    }
    if (tool === 'shape') {
      const id = newId()
      opRef.current = { kind: 'create', start: p, id }
      draftRef.current = baseObject(id, shape, [p, p])
      redraw()
    }
  }

  const onPointerMove = e => {
    if (pointersRef.current.has(e.pointerId)) pointersRef.current.set(e.pointerId, [e.clientX, e.clientY])
    const op = opRef.current
    if (op && op.kind === 'pinch') {
      if (pointersRef.current.size >= 2) {
        const [a, b] = [...pointersRef.current.values()], rect = canvasRef.current.getBoundingClientRect()
        const z1 = wbClamp(Math.round(op.zoom * (Math.hypot(a[0] - b[0], a[1] - b[1]) / op.dist) * 100) / 100, WB_ZOOM_MIN, WB_ZOOM_MAX), k = z1 / op.zoom
        const mx = (a[0] + b[0]) / 2 - rect.left, my = (a[1] + b[1]) / 2 - rect.top
        setZoom(z1)
        setPan(wbClampPan(mx - (op.midX - op.ox) * k, my - (op.midY - op.oy) * k, fit.w * z1, fit.h * z1, vp))
      }
      return
    }
    if (!op) {
      if (active && tool === 'select') {
        const p = point(e)
        let hover = null
        if (selected && canEdit(selected)) hover = handleAt(selected, p[0], p[1])
        if (!hover && topObjectAt(p[0], p[1])) hover = 'move'
        if (hover !== hoverRef.current) { hoverRef.current = hover; fixedCursor() }
      }
      return
    }
    if (op.kind === 'pan') {
      setPan(wbClampPan(op.ox + e.clientX - op.x, op.oy + e.clientY - op.y, stageW, stageH, vp))
      return
    }
    if (op.kind === 'stroke') {
      const events = e.nativeEvent && e.nativeEvent.getCoalescedEvents ? e.nativeEvent.getCoalescedEvents() : []
      const sources = events.length ? events : [e.nativeEvent || e]
      const rect = canvasRef.current.getBoundingClientRect()
      const pts = []
      for (const ev of sources) {
        const px = ev.clientX - rect.left, py = ev.clientY - rect.top
        if (Math.hypot(px - op.last[0], py - op.last[1]) < 2.5) continue   // thin out samples: smooth curves need far fewer points
        op.last = [px, py]
        pts.push([wbRound(wbClamp((px - ox) / stageW, WB_MIN, WB_MAX)), wbRound(wbClamp((py - oy) / stageH, WB_MIN, WB_MAX))])
      }
      if (pts.length) {
        if (op.c === 'erase') {
          const W = stageW, H = stageH, reach = Math.max(8, op.w * (W / 1000) * 2.2)
          op.deleted = op.deleted || new Set()
          for (const [x, y] of pts) {
            for (let i = list.length - 1; i >= 0; i--) {
              const target = list[i]
              if (op.deleted.has(target.id) || !canEdit(target) || !wbHitOutline(target, x * W, y * H, W, H, reach)) continue
              op.deleted.add(target.id); (op.deletedObjs || (op.deletedObjs = [])).push(snap(target)); onDelete(target.id)
            }
          }
        }
        onPt({ id: op.id, c: op.c, w: op.w, pts, ownerId: selfId }); redraw()
      }
      return
    }
    const p = point(e)
    const constrain = !!e.shiftKey
    if (op.kind === 'create') draftRef.current = { ...draftRef.current, pts: buildShape(op.start, p, shape, constrain) }
    else if (op.kind === 'move') {
      op.moved = true
      draftRef.current = applyMove(op.orig, p[0] - op.start[0], p[1] - op.start[1])
    } else if (op.kind === 'handle') draftRef.current = applyHandle(op.orig, op.handle, p[0], p[1], constrain)
    redraw()
  }

  const finish = e => {
    if (e) pointersRef.current.delete(e.pointerId)
    const op = opRef.current
    opRef.current = null
    try { e && e.currentTarget.releasePointerCapture(e.pointerId) } catch { /* already released */ }
    if (!op) return
    if (op.kind === 'pan') { fixedCursor(); return }
    if (op.kind === 'pinch') { redraw(); return }
    if (op.kind === 'stroke') {
      if (e) {
        const rect = canvasRef.current.getBoundingClientRect()
        const px = e.clientX - rect.left, py = e.clientY - rect.top
        if (Math.hypot(px - op.last[0], py - op.last[1]) >= 0.8) onPt({ id: op.id, c: op.c, w: op.w, pts: [[wbRound(wbClamp((px - ox) / stageW, WB_MIN, WB_MAX)), wbRound(wbClamp((py - oy) / stageH, WB_MIN, WB_MAX))]], ownerId: selfId })
      }
      const drawn = list.find(s => s.id === op.id)
      if (op.c === 'erase') { if (drawn && op.deletedObjs && op.deletedObjs.length) pushHistory({ kind: 'erase', id: op.id, stroke: snap(drawn), objs: op.deletedObjs }) }
      else if (drawn) pushHistory({ kind: 'add', obj: snap(drawn) })
      redraw(); return
    }
    const draft = draftRef.current
    draftRef.current = null
    if (!draft) { redraw(); return }
    if (op.kind === 'create') {
      let pts = draft.pts
      const dx = Math.abs(pts[1][0] - pts[0][0]) * stageW, dy = Math.abs(pts[1][1] - pts[0][1]) * stageH
      if (dx < 4 && dy < 4) {
        // a tap creates a default-sized shape centred on the tap
        const [sx, sy] = op.start, hw = 70 / stageW, hh = 50 / stageH
        pts = WB_LINEAR.has(draft.shape)
          ? [[wbClamp(sx - hw, WB_MIN, WB_MAX), sy], [wbClamp(sx + hw, WB_MIN, WB_MAX), sy]]
          : WB_LOCKED_RATIO.has(draft.shape)
            ? [[wbClamp(sx - 60 / stageW, WB_MIN, WB_MAX), wbClamp(sy - 60 / stageH, WB_MIN, WB_MAX)], [wbClamp(sx + 60 / stageW, WB_MIN, WB_MAX), wbClamp(sy + 60 / stageH, WB_MIN, WB_MAX)]]
            : [[wbClamp(sx - hw, WB_MIN, WB_MAX), wbClamp(sy - hh, WB_MIN, WB_MAX)], [wbClamp(sx + hw, WB_MIN, WB_MAX), wbClamp(sy + hh, WB_MIN, WB_MAX)]]
        pts = pts.map(([x, y]) => [wbRound(x), wbRound(y)])
      }
      const created = { ...draft, pts }
      onPt(created)
      pushHistory({ kind: 'add', obj: snap(created) })
      stackRef.current.push(created.id)
      setSelection(created.id)
      setTool('select')
    } else if (JSON.stringify(draft.pts) !== JSON.stringify(op.orig.pts) || draft.rotation !== op.orig.rotation || draft.fs !== op.orig.fs) {
      onEdit(draft)
      pushHistory({ kind: 'edit', before: snap(op.orig), after: snap(draft) })
    }
    redraw()
  }
  const onPointerCancel = e => { if (e) pointersRef.current.delete(e.pointerId); opRef.current = null; draftRef.current = null; redraw() }

  /* text editing */
  function openEditor(obj) {
    editorOpenedAt.current = Date.now()
    setEditor({ x: obj.pts[0][0], y: obj.pts[0][1], id: obj.id, text: obj.text || '', fs: obj.fs || 0.05, c: obj.c })
  }
  function commitText() {
    const ed = editorRef.current
    if (!ed) return
    editorRef.current = null
    setEditor(null)
    const text = String(ed.text || '').replace(/\s+$/g, '').slice(0, 400)
    if (!text.trim()) { const cur = ed.id ? list.find(s => s.id === ed.id) : null; if (cur && canEdit(cur)) { pushHistory({ kind: 'delete', obj: snap(cur) }); onDelete(ed.id) } return }
    const t = wbTextLayout({ text, fs: ed.fs }, stageW, stageH)
    // keep the whole text inside the board
    const x = wbClamp(ed.x, WB_MIN, Math.max(WB_MIN, WB_MAX - t.width / stageW - 0.004)), y = wbClamp(ed.y, WB_MIN, Math.max(WB_MIN, WB_MAX - t.height / stageH - 0.004))
    const pts = [[wbRound(x), wbRound(y)], [wbRound(wbClamp(x + t.width / stageW, WB_MIN, WB_MAX)), wbRound(wbClamp(y + t.height / stageH, WB_MIN, WB_MAX))]]
    if (ed.id) {
      const current = list.find(s => s.id === ed.id)
      if (current) { const updated = { ...current, text, fs: ed.fs, pts }; onEdit(updated); pushHistory({ kind: 'edit', before: snap(current), after: snap(updated) }) }
    } else {
      const id = newId()
      const created = { id, c: ed.c, w: 3, shape: 'text', text, fs: ed.fs, rotation: 0, ownerId: selfId, pts }
      onPt(created)
      pushHistory({ kind: 'add', obj: snap(created) })
      stackRef.current.push(id)
      setSelection(id); setTool('select')
    }
  }

  /* actions */
  const undo = () => {
    const op = historyRef.current.pop()
    if (!op) return
    futureRef.current.push(op)
    runUndo(op)
    redraw(); setHistRev(v => v + 1)
  }
  const redo = () => {
    const op = futureRef.current.pop()
    if (!op) return
    historyRef.current.push(op)
    runRedo(op)
    redraw(); setHistRev(v => v + 1)
  }
  const removeSelected = () => { if (selected && canEdit(selected)) { pushHistory({ kind: 'delete', obj: snap(selected) }); onDelete(selected.id); setSelId(null) } }
  const changeColor = value => {
    setColor(value)
    if (selected && canEdit(selected) && tool === 'select') { const next = { ...selected, c: value }; onEdit(next); pushHistory({ kind: 'edit', before: snap(selected), after: snap(next) }) }
  }
  const changeSize = index => {
    setSizeIndex(index)
    if (selected && canEdit(selected) && tool === 'select') {
      let next
      if (selected.shape === 'text') {
        const fs = WB_TEXT_SIZES[index], t = wbTextLayout({ ...selected, fs }, stageW, stageH)
        next = { ...selected, fs, pts: [selected.pts[0], [wbRound(wbClamp(selected.pts[0][0] + t.width / stageW, WB_MIN, WB_MAX)), wbRound(wbClamp(selected.pts[0][1] + t.height / stageH, WB_MIN, WB_MAX))]] }
      } else next = { ...selected, w: WB_PEN_SIZES[index] }
      onEdit(next); pushHistory({ kind: 'edit', before: snap(selected), after: snap(next) })
    }
  }
  const onKeyUp = e => { if (e.key === ' ') { spaceRef.current = false; fixedCursor() } }
  const onKeyDown = e => {
    if (editor || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return
    if (e.key === ' ') { e.preventDefault(); spaceRef.current = true; fixedCursor(); return }
    const key = e.key.toLowerCase()
    if ((e.ctrlKey || e.metaKey) && key === 'z') { if (active) { e.preventDefault(); e.shiftKey ? redo() : undo() }; return }
    if ((e.ctrlKey || e.metaKey) && key === 'y') { if (active) { e.preventDefault(); redo() }; return }
    if (!active) return
    if (key === 'delete' || key === 'backspace') { if (selected) { e.preventDefault(); removeSelected() } }
    else if (key === 'escape') { setSelId(null); setShapeMenu(false) }
    else if (key === 'v') setTool('select')
    else if (key === 'p') setTool('pen')
    else if (key === 'e') setTool('eraser')
    else if (key === 't') setTool('text')
  }
  const exportImage = async () => {
    setBusy(true); setError('')
    try {
      // the first page plus everything written around it
      let bx0 = 0, by0 = 0, bx1 = 1, by1 = 1
      for (const s of list) {
        if (s.c === 'erase') continue
        const px = s.pts.map(p => p[0]), py = s.pts.map(p => p[1])
        bx0 = Math.min(bx0, ...px); bx1 = Math.max(bx1, ...px); by0 = Math.min(by0, ...py); by1 = Math.max(by1, ...py)
        if (s.shape === 'text') {
          const t = wbTextLayout(s, WB_EXPORT_W, WB_EXPORT_H)
          bx1 = Math.max(bx1, s.pts[0][0] + t.width / WB_EXPORT_W); by1 = Math.max(by1, s.pts[0][1] + t.height / WB_EXPORT_H)
        }
      }
      const margin = bx0 < 0 || by0 < 0 || bx1 > 1 || by1 > 1 ? 0.03 : 0
      bx0 -= margin; by0 -= margin; bx1 += margin; by1 += margin
      const unitsW = bx1 - bx0, unitsH = by1 - by0
      const PW = Math.min(WB_EXPORT_W / unitsW, WB_EXPORT_H * WB_ASPECT / unitsH), PH = PW / WB_ASPECT
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(unitsW * PW); canvas.height = Math.round(unitsH * PH)
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('Canvas 2D context is unavailable')
      ctx.fillStyle = bg; ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.translate(-bx0 * PW, -by0 * PH)
      for (const s of list) wbDraw(ctx, s, PW, PH, fg, bg)
      const blob = await new Promise((resolve, reject) => canvas.toBlob(b => (b ? resolve(b) : reject(new Error('PNG export failed'))), 'image/png'))
      const url = URL.createObjectURL(blob), a = document.createElement('a')
      a.href = url; a.download = `whiteboard-page-${page + 1}.png`
      document.body.appendChild(a); a.click(); a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (err) {
      console.error('Whiteboard image export failed:', err)
      setError('خروجی تصویر ساخته نشد؛ دوباره تلاش کنید.')
    } finally { setBusy(false) }
  }

  /* ---------- toolbar ---------- */
  const Btn = ({ icon, label, on, disabled, onClick, text }) => __h('button', {
    type: 'button', className: 'wb-btn' + (on ? ' is-active' : ''), title: label, 'aria-label': label,
    'aria-pressed': on === undefined ? undefined : !!on, disabled, onClick,
  }, __h(WbIcon, { name: icon }), text ? __h('span', { className: 'wb-btn-text' }, text) : null)
  const group = (key, ...children) => __h('div', { className: 'wb-group', role: 'group', key }, ...children)

  const shapeLabel = (WB_SHAPES.find(([id]) => id === shape) || WB_SHAPES[2])[1]
  const drawTools = active && __h(__Frag, null,
    group('tools',
      Btn({ icon: 'select', label: 'انتخاب و ویرایش (V)', on: tool === 'select', onClick: () => { setTool('select'); setShapeMenu(false) } }),
      Btn({ icon: 'pen', label: 'قلم (P)', on: tool === 'pen', onClick: () => { setTool('pen'); setSelId(null); setShapeMenu(false) } }),
      Btn({ icon: 'eraser', label: 'پاک‌کن (E)', on: tool === 'eraser', onClick: () => { setTool('eraser'); setSelId(null); setShapeMenu(false) } }),
      Btn({ icon: 'text', label: 'نوشتن متن (T)', on: tool === 'text', onClick: () => { setTool('text'); setSelId(null); setShapeMenu(false) } }),
      __h('div', { className: 'wb-menu-anchor' },
        __h('button', {
          ref: shapeBtnRef,
          type: 'button', className: 'wb-btn wb-btn-wide' + (tool === 'shape' ? ' is-active' : ''), title: `شکل‌ها: ${shapeLabel}`,
          'aria-label': 'شکل‌ها', 'aria-haspopup': 'menu', 'aria-expanded': shapeMenu,
          onClick: () => { setShapeMenu(v => !v) },
        }, __h(WbIcon, { name: shape }), __h(WbIcon, { name: 'chevron', size: 12 })),
        shapeMenu && __h(__Frag, null,
          __h('div', { className: 'wb-backdrop', onClick: () => setShapeMenu(false) }),
          __h('div', { className: 'wb-menu', role: 'menu', 'aria-label': 'شکل‌ها', ref: shapeMenuRef },
            WB_SHAPES.map(([id, label]) => __h('button', {
              key: id, type: 'button', role: 'menuitem', className: 'wb-menu-item' + (shape === id && tool === 'shape' ? ' is-active' : ''),
              onClick: () => { setShape(id); setTool('shape'); setSelId(null); setShapeMenu(false) },
            }, __h(WbIcon, { name: id }), __h('span', null, label)))))),
      Btn({ icon: 'pan', label: 'جابه‌جایی تخته (کشیدن)', on: tool === 'pan', onClick: () => { setTool('pan'); setShapeMenu(false) } }),
    ),
    group('colors',
      WB_PALETTE.map(([value, label]) => __h('button', {
        key: value, type: 'button', title: label, 'aria-label': label, 'aria-pressed': color === value,
        className: 'wb-swatch' + (color === value ? ' is-active' : ''),
        style: { background: value === 'fg' ? (dark ? '#ffffff' : '#0f172a') : value },
        onClick: () => changeColor(value),
      }))),
    group('sizes',
      WB_PEN_SIZES.map((size, index) => __h('button', {
        key: size, type: 'button', title: index === 0 ? 'نازک' : index === 1 ? 'متوسط' : index === 2 ? 'ضخیم' : 'خیلی ضخیم',
        'aria-label': `اندازه ${index + 1}`, 'aria-pressed': sizeIndex === index,
        className: 'wb-size' + (sizeIndex === index ? ' is-active' : ''), onClick: () => changeSize(index),
      }, __h('i', { style: { width: 4 + index * 3, height: 4 + index * 3 } })))),
    group('edit',
      Btn({ icon: 'undo', label: 'برگرداندن (Ctrl+Z)', disabled: !historyRef.current.length, onClick: undo }),
      Btn({ icon: 'redo', label: 'ازنو (Ctrl+Shift+Z)', disabled: !futureRef.current.length, onClick: redo }),
      selected && canEdit(selected) && Btn({ icon: 'up', label: 'آوردن به روی', onClick: () => { pushHistory({ kind: 'reorder', id: selected.id, delta: 1 }); onLayerOrder(selected.id, 1) } }),
      selected && canEdit(selected) && Btn({ icon: 'down', label: 'بردن به زیر', onClick: () => { pushHistory({ kind: 'reorder', id: selected.id, delta: -1 }); onLayerOrder(selected.id, -1) } }),
      selected && canEdit(selected) && Btn({ icon: 'trash', label: 'حذف شکل انتخاب‌شده (Delete)', onClick: removeSelected }),
    ),
  )
  const viewOnly = !active && __h('div', { className: 'wb-badge', role: 'status' },
    __h(WbIcon, { name: 'eye', size: 16 }), __h('span', null, 'فقط مشاهده — میزبان نوشتن روی تخته را بسته است'))

  const pager = __h('div', { className: 'wb-group', role: 'group', 'aria-label': 'صفحه‌های تخته' },
    Btn({ icon: 'next', label: 'صفحهٔ قبلی', disabled: page <= 0 || !isHost, onClick: () => onPageChange('previous') }),
    __h('span', { className: 'wb-page', 'aria-live': 'polite' }, `${page + 1} / ${pageCount}`),
    Btn({ icon: 'prev', label: 'صفحهٔ بعدی', disabled: page + 1 >= pageCount || !isHost, onClick: () => onPageChange('next') }),
    isHost && Btn({ icon: 'plus', label: 'افزودن صفحهٔ جدید', onClick: () => onPageChange('add') }),
  )
  const zoomGroup = __h('div', { className: 'wb-group', role: 'group', 'aria-label': 'بزرگ‌نمایی' },
    Btn({ icon: 'minus', label: 'کوچک‌نمایی', disabled: zoom <= WB_ZOOM_MIN, onClick: () => zoomTo(zoom - 0.25) }),
    __h('button', { type: 'button', className: 'wb-zoom', title: 'برگشت به صفحهٔ اصلی و اندازهٔ ۱۰۰٪', onClick: resetView }, `${Math.round(zoom * 100)}٪`.replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d])),
    Btn({ icon: 'plus', label: 'بزرگ‌نمایی', disabled: zoom >= WB_ZOOM_MAX, onClick: () => zoomTo(zoom + 0.25) }),
  )
  const misc = __h('div', { className: 'wb-group', role: 'group' },
    Btn({ icon: dark ? 'sun' : 'moon', label: dark ? 'تخته روشن' : 'تخته تیره', on: dark, onClick: () => setDark(v => !v) }),
    Btn({ icon: 'download', label: 'ذخیرهٔ این صفحه به‌صورت تصویر', disabled: busy, onClick: exportImage }),
    isHost && __h('button', {
      type: 'button', className: 'wb-clear', title: 'پاک‌کردن همهٔ این صفحه',
      onClick: async () => { if (await __hnAskConfirm('همهٔ نوشته‌ها و شکل‌های این صفحه پاک شود؟', { title: 'پاک‌کردن صفحه', confirm: 'پاک شود', danger: true })) { const objs = list.map(snap); onClear(); setSelId(null); stackRef.current = []; if (objs.length) pushHistory({ kind: 'clear', objs }) } },
    }, __h(WbIcon, { name: 'trash', size: 16 }), __h('span', null, 'پاک‌کردن صفحه')),
  )

  /* ---------- text editor overlay ---------- */
  let editorNode = null
  if (editor) {
    const px = editor.fs * stageH
    editorNode = __h('textarea', {
      key: 'editor', className: 'wb-editor', dir: 'auto', autoFocus: true, rows: 1, value: editor.text,
      placeholder: 'متن را بنویسید…', 'aria-label': 'متن تخته',
      style: {
        left: `${ox + editor.x * stageW}px`, top: `${oy + editor.y * stageH}px`, fontSize: `${px}px`, lineHeight: 1.55,
        color: editor.c === 'fg' ? fg : editor.c, maxWidth: `${Math.max(120, Math.min(stageW * 0.6, vp.w - (ox + editor.x * stageW) - 8))}px`,
      },
      onChange: e => { const el = e.target; setEditor(ed => ({ ...ed, text: el.value })); el.style.height = 'auto'; el.style.height = `${el.scrollHeight}px` },
      ref: textareaRef,
      onBlur: () => { if (Date.now() - editorOpenedAt.current > 350) commitText(); else if (textareaRef.current) textareaRef.current.focus() },
      onKeyDown: e => {
        e.stopPropagation()
        if (e.key === 'Escape') { setEditor(null) }
        else if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); commitText() }
      },
      onPointerDown: e => e.stopPropagation(),
    })
  }

  return __h('div', { className: 'wb-root', ref: rootRef, tabIndex: 0, onKeyDown, onKeyUp, 'data-tool': tool },
    __h('div', { className: 'wb-toolbar', role: 'toolbar', 'aria-label': 'ابزارهای تخته' },
      drawTools, viewOnly, !active && Btn({ icon: 'pan', label: 'جابه‌جایی تخته (کشیدن)', on: tool === 'pan', onClick: () => setTool('pan') })),
    error && __h('p', { role: 'alert', className: 'wb-error' }, error),
    __h('div', { className: 'wb-viewport', ref: viewportRef, dir: 'ltr' },
      __h('canvas', {
        ref: canvasRef, className: 'wb-canvas' + (dark ? ' is-dark' : ''), style: { width: vp.w, height: vp.h },
        onPointerDown, onPointerMove, onPointerUp: finish, onPointerCancel, onContextMenu: e => e.preventDefault(),
        onDoubleClick: e => {
          if (!active || tool !== 'select') return
          const p = point(e), hit = topObjectAt(p[0], p[1])
          if (hit && hit.shape === 'text') openEditor(hit)
        },
      }),
      editorNode),
    __h('div', { className: 'wb-toolbar wb-bottom', role: 'toolbar', 'aria-label': 'صفحه و بزرگ‌نمایی' }, pager, zoomGroup, misc),
  )
}
