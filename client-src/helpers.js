let __hnMeshMedia = false;
const __hnCan = (settings, perms, kind) => !!(perms && perms[kind] != null ? perms[kind] : settings && settings[kind]);
const __hnLabel = (settings, perms, kind) => __hnCan(settings, perms, kind) ? (perms && perms[kind] === true && !(settings && settings[kind]) ? "مجاز (استثنا)" : "مجاز") : "مسدود";
const __hnPerm = (settings, perms, kind) => __hnCan(settings, perms, kind) ? (perms && perms[kind] === true && !(settings && settings[kind]) ? "exception" : "allowed") : "blocked";
const __hnAccessNames = { microphone: "میکروفون", camera: "دوربین", screenShare: "اشتراک صفحه" };
// Remote audio for the peer-mesh mode (LiveKit attaches its own audio elements). One element per unique audio track,
// so a student whose camera is off can still be heard, and the board / screen-share view never cuts the sound.
function __HnAudioEl({ stream }) {
  const ref = j.useRef(null);
  j.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (el.srcObject !== stream) el.srcObject = stream;
    const p = el.play && el.play();
    if (p && p.catch) p.catch(() => {});
  }, [stream]);
  return r.jsx("audio", { ref, autoPlay: true, playsInline: true });
}
function __HnAudioSink({ peers, selfId }) {
  const seen = new Set(), list = [];
  for (const [id, p] of Object.entries(peers || {})) {
    if (id === selfId || !p || !Array.isArray(p.streams)) continue;
    for (const s of p.streams) {
      if (!s) continue;
      const tracks = s.getAudioTracks().filter((t) => t.readyState === "live");
      if (!tracks.length) continue;
      const key = tracks.map((t) => t.id).join(",");
      if (seen.has(key)) continue;
      seen.add(key);
      list.push([id + ":" + key, s]);
    }
  }
  return r.jsx("div", { className: "hn-audio-sink", "aria-hidden": "true", children: list.map(([key, s]) => r.jsx(__HnAudioEl, { stream: s }, key)) });
}
function __HnGrid({ items }) {
  const ref = j.useRef(null);
  const [box, setBox] = j.useState({ w: 0, h: 0 });
  j.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      setBox((b) => Math.abs(b.w - rect.width) < 1 && Math.abs(b.h - rect.height) < 1 ? b : { w: rect.width, h: rect.height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const n = items.length, gap = 12;
  const aspect = box.w >= box.h * 0.9 ? 16 / 9 : 4 / 3;
  let best = 0;
  for (let cols = 1; cols <= Math.max(1, n); cols++) {
    const rows = Math.ceil(n / cols);
    const w2 = Math.min((box.w - gap * (cols - 1)) / cols, (box.h - gap * (rows - 1)) / rows * aspect);
    if (w2 > best) best = w2;
  }
  if (n === 1) best = Math.min(best, box.h * aspect, 960);
  if (n === 2) best = Math.min(best, box.h * aspect, 760);
  const w = Math.max(0, Math.floor(best)), h = Math.floor(w / aspect);
  return r.jsx("div", { ref, className: "hn-grid", children: box.w && w > 40 ? items.map((item) => r.jsx("div", { className: "hn-cell", style: { width: w, height: h }, children: item.node }, item.key)) : null });
}
function __HnQueue({ requests, busy, onDecide, access, onAccess }) {
  const [now, setNow] = j.useState(Date.now());
  j.useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(t);
  }, []);
  const fa = (n) => Number(n).toLocaleString("fa-IR");
  const ago = (at) => {
    if (!at) return "";
    const m = Math.floor((now - at) / 60000);
    return m < 1 ? "هم‌اکنون" : `${fa(m)} دقیقه پیش`;
  };
  const waiting = requests.filter((q) => !busy.includes(q.requestId));
  return r.jsxs("section", { className: "hn-queue", "aria-label": "صف انتظار و درخواست‌ها", children: [
    r.jsxs("div", { className: "hn-queue-head", children: [
      r.jsxs("strong", { children: ["صف انتظار ورود ", r.jsxs("span", { children: ["(", fa(requests.length), ")"] })] }),
      waiting.length > 1 && r.jsx("button", { type: "button", className: "hn-queue-all", onClick: () => waiting.forEach((q) => onDecide(q.requestId, true)), children: "پذیرفتن همه" })
    ] }),
    requests.length === 0
      ? r.jsx("p", { className: "hn-queue-empty", children: "کسی در صف انتظار نیست. هر کس که در فهرست شما نباشد، اینجا منتظر تأیید شما می‌ماند." })
      : r.jsx("ol", { className: "hn-queue-list", children: requests.map((q, i) => {
          const b = busy.includes(q.requestId);
          return r.jsxs("li", { className: "hn-queue-item", children: [
            r.jsx("span", { className: "hn-queue-pos", children: fa(i + 1) }),
            r.jsxs("div", { className: "hn-queue-who", children: [r.jsx("b", { title: q.name, children: q.name }), r.jsx("small", { children: ago(q.at) })] }),
            r.jsx("button", { type: "button", className: "hn-queue-btn is-ok", disabled: b, onClick: () => onDecide(q.requestId, true), children: b ? "…" : "پذیرفتن" }),
            r.jsx("button", { type: "button", className: "hn-queue-btn", disabled: b, onClick: () => onDecide(q.requestId, false), children: "رد" })
          ] }, q.requestId);
        }) }),
    access.length > 0 && r.jsxs("div", { className: "hn-access", children: [
      r.jsxs("strong", { className: "hn-access-title", children: ["درخواست دسترسی ", r.jsxs("span", { children: ["(", fa(access.length), ")"] })] }),
      r.jsx("ul", { className: "hn-queue-list", children: access.map((q) => r.jsxs("li", { className: "hn-queue-item", children: [
        r.jsxs("div", { className: "hn-queue-who", children: [r.jsx("b", { title: q.name, children: q.name }), r.jsxs("small", { children: ["می‌خواهد ", __hnAccessNames[q.kind] || q.kind, " را روشن کند · ", ago(q.at)] })] }),
        r.jsx("button", { type: "button", className: "hn-queue-btn is-ok", onClick: () => onAccess(q.requestId, true), children: "اجازه" }),
        r.jsx("button", { type: "button", className: "hn-queue-btn", onClick: () => onAccess(q.requestId, false), children: "رد" })
      ] }, q.requestId)) })
    ] })
  ] });
}

// Side strip while presenting: me first, raised hands next, then everybody else (the strip scrolls; capped so very large rooms stay light).
const __hnStrip = (all, compact) => {
  const [me, ...rest] = all;
  const ordered = [...rest.filter((p) => p.hand), ...rest.filter((p) => !p.hand)];
  return [me, ...ordered].filter(Boolean).slice(0, compact ? 12 : 30);
};

// Raised hands come right after "me" everywhere (the grid pages too), so the teacher never has to look for them.
const __hnHandsFirst = (list) => {
  const [me, ...rest] = list;
  return [me, ...rest.filter((p) => p.hand), ...rest.filter((p) => !p.hand)];
};
// Shown when the server ended this connection for good (replaced by another login, removed by the host, revoked session).
function __HnEnded({ message }) {
  return r.jsx("div", { className: "hn-ended", role: "alertdialog", "aria-modal": "true", "aria-label": "پایان نشست", children: r.jsxs("div", { className: "hn-ended-card", children: [
    r.jsx("strong", { children: "این نشست پایان یافت" }),
    r.jsx("p", { children: message }),
    r.jsx("button", { type: "button", onClick: () => { try { sessionStorage.removeItem("hn-resume"); } catch {} location.href = location.pathname; }, children: "بازگشت به صفحهٔ اصلی" })
  ] }) });
}
// In-app confirm / prompt dialogs (replaces the browser's native confirm()/prompt() boxes).
let __hnAsk = null;
function __HnAskHost() {
  const [q, setQ] = j.useState(null);
  const [value, setValue] = j.useState("");
  j.useEffect(() => { __hnAsk = (opts) => { setValue(opts.value || ""); setQ(opts); }; return () => { __hnAsk = null; }; }, []);
  if (!q) return null;
  const close = (result) => { setQ(null); q.resolve(result); };
  const submit = (e) => { e.preventDefault(); if (q.input && q.required && !value.trim()) return; close(q.input ? value : true); };
  return r.jsx("div", { className: "hn-modal", role: "dialog", "aria-modal": "true", "aria-label": q.title, onMouseDown: (e) => { e.target === e.currentTarget && close(q.input ? null : false); }, children: r.jsxs("form", { className: "hn-modal-card", onSubmit: submit, children: [
    r.jsx("strong", { className: "hn-modal-title", children: q.title }),
    q.message && r.jsx("p", { className: "hn-modal-text", children: q.message }),
    q.input && r.jsx("input", { className: "hn-modal-input", autoFocus: true, dir: q.dir || "ltr", value, onChange: (e) => setValue(e.target.value), placeholder: q.placeholder || "", minLength: q.minLength, maxLength: q.maxLength, required: !!q.required, "aria-label": q.title }),
    r.jsxs("div", { className: "hn-modal-actions", children: [
      r.jsx("button", { type: "button", className: "hn-modal-btn", onClick: () => close(q.input ? null : false), children: q.cancel || "انصراف" }),
      r.jsx("button", { type: "submit", className: "hn-modal-btn is-primary" + (q.danger ? " is-danger" : ""), disabled: q.input && q.required && !value.trim(), children: q.confirm || "تأیید" }),
    ] }),
  ] }) });
}
const __hnAskConfirm = (message, opts = {}) => new Promise((resolve) => {
  if (!__hnAsk) { resolve(window.confirm(message)); return; }
  __hnAsk({ title: opts.title || "تأیید", message, confirm: opts.confirm || "تأیید", cancel: opts.cancel || "انصراف", danger: !!opts.danger, resolve: (v) => resolve(!!v) });
});
const __hnAskText = (message, opts = {}) => new Promise((resolve) => {
  if (!__hnAsk) { resolve(window.prompt(message)); return; }
  __hnAsk({ title: opts.title || "ورود مقدار", message, input: true, value: opts.value || "", placeholder: opts.placeholder || "", dir: opts.dir || "ltr", minLength: opts.minLength, maxLength: opts.maxLength, required: opts.required !== false, confirm: opts.confirm || "تأیید", cancel: "انصراف", resolve: (v) => resolve(v === null ? null : v) });
});

// Teacher panel: add a student account that already exists (by username) to my own list.
function __HnLinkStudent({ onLink }) {
  const [username, setUsername] = j.useState("");
  const [busy, setBusy] = j.useState(false);
  return r.jsxs("form", { className: "hn-link", onSubmit: (e) => { e.preventDefault(); const u = username.trim(); if (!u || busy) return; setBusy(true); onLink(u).then((ok) => { if (ok) setUsername(""); }).finally(() => setBusy(false)); }, children: [
    r.jsx("strong", { children: "افزودن دانش‌آموزِ دارای حساب" }),
    r.jsx("small", { children: "اگر دانش‌آموز قبلاً حساب دارد، فقط نام کاربری‌اش را بنویسید تا به فهرست شما بیاید." }),
    r.jsxs("div", { className: "hn-link-row", children: [
      r.jsx("input", { dir: "ltr", placeholder: "نام کاربری دانش‌آموز", value: username, onChange: (e) => setUsername(e.target.value), "aria-label": "نام کاربری دانش‌آموز" }),
      r.jsx("button", { type: "submit", disabled: busy || !username.trim(), children: busy ? "…" : "افزودن" })
    ] })
  ] });
}

// ---------------------------------------------------------------------------
// Smart floating UI: draggable/resizable room panels, command palette, context menus, safe chat links.
const __hnNorm = (s) => String(s || "").replace(/[\u200c\u200e\u200f]/g, " ").replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/[أإآ]/g, "ا").replace(/[\u064b-\u0652]/g, "").toLowerCase();
const __hnClamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
const __hnMenuBox = (x, y, w, h) => {
  const pad = 8, vw = window.innerWidth, vh = window.innerHeight;
  let left = x, top = y;
  if (left + w > vw - pad) left = vw - w - pad;
  if (top + h > vh - pad) top = vh - h - pad;
  return { left: Math.max(pad, left), top: Math.max(pad, top) };
};
const __hnToggleTheme = () => {
  const dark = document.documentElement.classList.toggle("dark");
  try { localStorage.setItem("meet-theme-v2", dark ? "dark" : "light"); } catch { /* private mode */ }
  return dark;
};

// Floating menu opened at a point: flips inside the viewport, closes on outside click / Escape / resize / blur,
// and is fully keyboard navigable (Arrow keys, Home, End, Enter, Space, Escape).
function __HnFloatingMenu({ x, y, items, onClose, label }) {
  const ref = j.useRef(null);
  const [active, setActive] = j.useState(0);
  const [pos, setPos] = j.useState({ left: x, top: y, ready: false });
  j.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setPos({ ...__hnMenuBox(x, y, el.offsetWidth, el.offsetHeight), ready: true });
  }, [x, y]);
  j.useEffect(() => {
    if (!pos.ready) return;
    const el = ref.current;
    const first = el && el.querySelector('[role="menuitem"]:not([disabled])');
    first && first.focus({ preventScroll: true });
  }, [pos.ready]);
  j.useEffect(() => {
    const down = (e) => { ref.current && !ref.current.contains(e.target) && onClose(); };
    const key = (e) => { if (e.key === "Escape") { e.stopPropagation(); onClose(); } };
    const close = () => onClose();
    document.addEventListener("pointerdown", down, true);
    document.addEventListener("keydown", key);
    window.addEventListener("resize", close);
    window.addEventListener("blur", close);
    return () => { document.removeEventListener("pointerdown", down, true); document.removeEventListener("keydown", key); window.removeEventListener("resize", close); window.removeEventListener("blur", close); };
  }, [onClose]);
  const run = (i) => { const it = items[i]; if (!it || it.disabled) return; onClose(); try { it.run && it.run(); } catch (err) { console.warn(err); } };
  const onKeyDown = (e) => {
    const n = items.length;
    if (!n) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => (a + 1) % n); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => (a - 1 + n) % n); }
    else if (e.key === "Home") { e.preventDefault(); setActive(0); }
    else if (e.key === "End") { e.preventDefault(); setActive(n - 1); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); run(active); }
  };
  return r.jsx("div", { ref, className: "hn-menu", role: "menu", "aria-label": label || "منو", style: { left: pos.left, top: pos.top, visibility: pos.ready ? "visible" : "hidden" }, onKeyDown, onContextMenu: (e) => e.preventDefault(), children: items.map((it, i) => r.jsxs("button", { type: "button", role: "menuitem", className: "hn-menu-item" + (it.danger ? " is-danger" : "") + (i === active ? " is-active" : ""), disabled: !!it.disabled, onMouseEnter: () => setActive(i), onClick: () => run(i), children: [r.jsx("span", { className: "hn-menu-label", children: it.label }), it.hint && r.jsx("kbd", { className: "hn-kbd", children: it.hint })] }, it.id || i)) });
}

// Right-click / long-press menu for participant tiles (dispatched by the tile component as a window event).
function __HnTileMenu({ host, peers, selfId, onBlock, onRemove, notify }) {
  const [menu, setMenu] = j.useState(null);
  j.useEffect(() => {
    const open = (e) => {
      const d = e.detail || {};
      if (!d.id || d.id === "me" || d.id === selfId) return;
      const p = (peers || {})[d.id] || {};
      const perm = (k) => (p.permissions ? p.permissions[k] : null);
      const items = [{ id: "copy", label: "کپی نام", run: () => { try { navigator.clipboard && navigator.clipboard.writeText(d.name || ""); } catch { /* clipboard blocked */ } notify && notify(`نام «${d.name || ""}» کپی شد`); } }];
      if (host) {
        items.push({ id: "mic", label: perm("microphone") === false ? "مجاز کردن میکروفون" : "مسدود کردن میکروفون", run: () => onBlock && onBlock(d.id, "microphone") });
        items.push({ id: "cam", label: perm("camera") === false ? "مجاز کردن دوربین" : "مسدود کردن دوربین", run: () => onBlock && onBlock(d.id, "camera") });
        items.push({ id: "remove", label: "خارج کردن از جلسه", danger: true, run: () => onRemove && onRemove(d.id) });
      }
      setMenu({ x: d.x, y: d.y, items, name: d.name });
    };
    window.addEventListener("hn-tile-menu", open);
    return () => window.removeEventListener("hn-tile-menu", open);
  }, [host, peers, selfId, onBlock, onRemove, notify]);
  if (!menu) return null;
  return r.jsx(__HnFloatingMenu, { x: menu.x, y: menu.y, items: menu.items, label: `گزینه‌های ${menu.name || "شرکت‌کننده"}`, onClose: () => setMenu(null) });
}

// A room panel that floats over the stage: drag by its header, resize from the corner grip, remembers its place
// per panel in localStorage, resets on double-click, moves/resizes with the keyboard, closes with Escape.
const __hnPanelClamp = (b) => {
  const vw = window.innerWidth, vh = window.innerHeight;
  const w = __hnClamp(b.w, 300, Math.max(300, vw - 16));
  const h = __hnClamp(b.h, 280, Math.max(280, vh - 16));
  return { x: __hnClamp(b.x, 8, Math.max(8, vw - w - 8)), y: __hnClamp(b.y, 8, Math.max(8, vh - h - 8)), w, h };
};
function __HnPanel({ panel, onClose, children }) {
  const ref = j.useRef(null);
  const [vw, setVw] = j.useState(() => window.innerWidth);
  const [box, setBox] = j.useState(null);
  const mobile = vw <= 767;
  const title = panel === "chat" ? "گفتگوی جلسه" : panel === "people" ? "افراد" : "تنظیمات میزبان";
  const persistBox = (b) => { try { localStorage.setItem("hn-panel-" + panel, JSON.stringify({ x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.w), h: Math.round(b.h) })); } catch { /* private mode */ } };
  const persist = () => { const el = ref.current; if (!el) return; const r = el.getBoundingClientRect(); persistBox({ x: r.left, y: r.top, w: r.width, h: r.height }); };
  j.useEffect(() => {
    const onResize = () => { setVw(window.innerWidth); setBox((b) => (b ? __hnPanelClamp(b) : b)); };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  j.useEffect(() => {
    let stored = null;
    try { stored = JSON.parse(localStorage.getItem("hn-panel-" + panel) || "null"); } catch { /* ignore */ }
    setBox(stored && Number.isFinite(stored.x) && Number.isFinite(stored.y) && Number.isFinite(stored.w) && Number.isFinite(stored.h) ? __hnPanelClamp(stored) : null);
    const el = ref.current;
    if (el && !el.contains(document.activeElement)) el.focus({ preventScroll: true });
  }, [panel]);
  const startDrag = (e) => {
    if (mobile || e.button !== 0) return;
    const el = ref.current;
    if (!el || !e.target.closest(".hn-panel-head") || e.target.closest("button, input, textarea, select, a, [role=switch]")) return;
    const r = el.getBoundingClientRect();
    const start = { px: e.clientX, py: e.clientY, x: r.left, y: r.top, w: r.width, h: r.height };
    const move = (ev) => { ev.preventDefault(); setBox(__hnPanelClamp({ x: start.x + ev.clientX - start.px, y: start.y + ev.clientY - start.py, w: start.w, h: start.h })); };
    const up = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); document.body.classList.remove("hn-dragging"); persist(); };
    document.body.classList.add("hn-dragging");
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    e.preventDefault();
  };
  const startResize = (e) => {
    if (mobile) return;
    e.preventDefault(); e.stopPropagation();
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const start = { px: e.clientX, py: e.clientY, x: r.left, y: r.top, w: r.width, h: r.height };
    const move = (ev) => { setBox(__hnPanelClamp({ x: start.x, y: start.y, w: start.w + ev.clientX - start.px, h: start.h + ev.clientY - start.py })); };
    const up = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); persist(); };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };
  const resizeKeys = (e) => {
    const step = e.shiftKey ? 48 : 16;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const b = { x: r.left, y: r.top, w: r.width, h: r.height };
    if (e.key === "ArrowRight") b.w += step;
    else if (e.key === "ArrowLeft") b.w -= step;
    else if (e.key === "ArrowDown") b.h += step;
    else if (e.key === "ArrowUp") b.h -= step;
    else return;
    e.preventDefault();
    const nb = __hnPanelClamp(b);
    setBox(nb);
    persistBox(nb);
  };
  const reset = (e) => { if (e.target.closest("button, input")) return; setBox(null); try { localStorage.removeItem("hn-panel-" + panel); } catch { /* ignore */ } };
  const onKeyDown = (e) => { if (e.key === "Escape" && onClose) { e.stopPropagation(); onClose(); } };
  const style = !mobile && box ? { left: box.x, top: box.y, right: "auto", width: box.w, height: box.h } : undefined;
  return r.jsxs("aside", { ref, className: "meeting-panel hn-float", style, tabIndex: -1, role: "dialog", "aria-label": title, onPointerDown: startDrag, onDoubleClick: reset, onKeyDown, children: [children, r.jsx("span", { className: "hn-resize", role: "separator", "aria-label": "تغییر اندازهٔ پنل (کلیدهای جهت‌دار)", tabIndex: 0, onPointerDown: startResize, onKeyDown: resizeKeys })] });
}

// Command palette (Ctrl/Cmd+K) + layout-independent single-key shortcuts + shortcuts help (?).
function __HnPalette({ items }) {
  const [open, setOpen] = j.useState(false);
  const [help, setHelp] = j.useState(false);
  const [query, setQuery] = j.useState("");
  const [active, setActive] = j.useState(0);
  const inputRef = j.useRef(null);
  const listRef = j.useRef(null);
  const itemsRef = j.useRef(items);
  itemsRef.current = items;
  const run = j.useCallback((it) => { if (!it || it.disabled) return; setOpen(false); setHelp(false); try { it.run && it.run(); } catch (err) { console.warn(err); } }, []);
  j.useEffect(() => {
    const toggle = () => setOpen((o) => !o);
    window.addEventListener("hn-palette", toggle);
    const onKey = (e) => {
      const t = e.target;
      const typing = t && t.closest && t.closest("input, textarea, select, [contenteditable=true]");
      if ((e.ctrlKey || e.metaKey) && (e.code === "KeyK" || e.key === "k" || e.key === "K")) { e.preventDefault(); setOpen((o) => !o); return; }
      if (e.key === "Escape") { if (help) { e.preventDefault(); setHelp(false); } else if (open) { e.preventDefault(); setOpen(false); } return; }
      if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "?") { e.preventDefault(); setHelp((h) => !h); return; }
      if (document.querySelector('.hn-modal, [role="dialog"][aria-modal="true"]')) return;
      const code = e.code || "";
      const hit = (itemsRef.current || []).find((it) => it.key && (it.code || ("Key" + it.key.toUpperCase())) === code);
      if (hit && !hit.disabled) { e.preventDefault(); run(hit); }
    };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("hn-palette", toggle); window.removeEventListener("keydown", onKey); };
  }, [help, open, run]);
  j.useEffect(() => { if (open) { setQuery(""); setActive(0); setTimeout(() => inputRef.current && inputRef.current.focus(), 20); } }, [open]);
  j.useEffect(() => { setActive(0); }, [query]);
  j.useEffect(() => { const el = listRef.current && listRef.current.querySelector(`[data-idx="${active}"]`); el && el.scrollIntoView({ block: "nearest" }); }, [active, open, query]);
  const norm = __hnNorm(query);
  const list = (items || []).filter((it) => !norm || __hnNorm(it.label + " " + (it.group || "") + " " + (it.keywords || "")).includes(norm));
  const onInputKey = (e) => {
    const n = list.length;
    if (e.key === "ArrowDown") { e.preventDefault(); n && setActive((a) => (a + 1) % n); }
    else if (e.key === "ArrowUp") { e.preventDefault(); n && setActive((a) => (a - 1 + n) % n); }
    else if (e.key === "Enter") { e.preventDefault(); if (list[active]) run(list[active]); }
    else if (e.key === "Escape") { e.preventDefault(); setOpen(false); }
    else if (e.key === "Home") { e.preventDefault(); setActive(0); }
    else if (e.key === "End") { e.preventDefault(); setActive(Math.max(0, n - 1)); }
  };
  if (!open && !help) return null;
  return r.jsxs(r.Fragment, { children: [
    open && r.jsx("div", { className: "hn-palette-layer", onMouseDown: (e) => { e.target === e.currentTarget && setOpen(false); }, children: r.jsxs("div", { className: "hn-palette", role: "dialog", "aria-modal": "true", "aria-label": "فرمان‌های جلسه", children: [
      r.jsxs("div", { className: "hn-palette-search", children: [
        r.jsxs("svg", { viewBox: "0 0 24 24", width: 18, height: 18, fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", "aria-hidden": "true", children: [r.jsx("circle", { cx: 11, cy: 11, r: 7 }), r.jsx("path", { d: "m20 20-3.2-3.2" })] }),
        r.jsx("input", { ref: inputRef, value: query, onChange: (e) => setQuery(e.target.value), onKeyDown: onInputKey, placeholder: "فرمانی بنویسید… (میکروفون، تخته، گفتگو، خروج)", "aria-label": "جست‌وجوی فرمان", autoComplete: "off", spellCheck: false }),
        r.jsx("kbd", { className: "hn-kbd", children: "Esc" }),
      ] }),
      r.jsx("div", { className: "hn-palette-list", role: "listbox", "aria-label": "فرمان‌ها", ref: listRef, children: list.length ? list.map((it, i) => r.jsxs("button", { type: "button", role: "option", "aria-selected": i === active, "data-idx": i, disabled: !!it.disabled, className: "hn-palette-item" + (i === active ? " is-active" : "") + (it.danger ? " is-danger" : ""), onMouseEnter: () => setActive(i), onClick: () => run(it), children: [r.jsx("span", { className: "hn-palette-label", children: it.label }), it.group && r.jsx("span", { className: "hn-palette-group", children: it.group }), it.key && r.jsx("kbd", { className: "hn-kbd", children: it.key.toUpperCase() })] }, it.id)) : r.jsx("p", { className: "hn-palette-empty", children: "فرمانی با این نام پیدا نشد." }) }),
      r.jsx("div", { className: "hn-palette-foot", children: "↑↓ انتخاب · Enter اجرا · Esc بستن · ? راهنمای کلیدها" }),
    ] }) }),
    help && r.jsx("div", { className: "hn-palette-layer", onMouseDown: (e) => { e.target === e.currentTarget && setHelp(false); }, children: r.jsxs("div", { className: "hn-palette hn-shortcuts", role: "dialog", "aria-modal": "true", "aria-label": "راهنمای کلیدهای میان‌بر", children: [
      r.jsxs("div", { className: "hn-shortcuts-head", children: [r.jsx("strong", { children: "کلیدهای میان‌بر" }), r.jsx("button", { type: "button", className: "hn-palette-close", "aria-label": "بستن راهنما", onClick: () => setHelp(false), children: "×" })] }),
      r.jsx("div", { className: "hn-shortcuts-list", children: (items || []).filter((it) => it.key).map((it) => r.jsxs("div", { className: "hn-shortcuts-row", children: [r.jsx("span", { children: it.label }), r.jsx("kbd", { className: "hn-kbd", children: it.key.toUpperCase() })] }, it.id)) }),
      r.jsxs("div", { className: "hn-shortcuts-row hn-shortcuts-extra", children: [r.jsx("span", { children: "باز کردن فرمان‌ها" }), r.jsx("kbd", { className: "hn-kbd", children: "Ctrl+K" })] }),
      r.jsx("p", { className: "hn-palette-foot", children: "کلیدها در حالت فارسی هم با جای فیزیکی کلید کار می‌کنند و هنگام تایپ در کادرها غیرفعال‌اند." }),
    ] }) }),
  ] });
}

// Chat text with safe clickable links (http/https only, new tab, noopener/noreferrer/nofollow).
function __HnChatText({ text }) {
  const s = String(text || ""), parts = [], re = /(https?:\/\/[^\s<>"']+)/g;
  let last = 0, m;
  while ((m = re.exec(s))) {
    if (m.index > last) parts.push(s.slice(last, m.index));
    const url = m[0].replace(/[.,;:!?)\]]+$/, ""), trail = m[0].slice(url.length);
    parts.push(r.jsx("a", { href: url, target: "_blank", rel: "noopener noreferrer nofollow", className: "hn-link-url", children: url }, "u" + m.index));
    if (trail) parts.push(trail);
    last = m.index + m[0].length;
  }
  if (last < s.length) parts.push(s.slice(last));
  return r.jsx("p", { className: "hn-bubble", dir: "auto", children: parts });
}
