#!/usr/bin/env python3
"""Applies the Hamneshin client patches to the (re-printed) compiled bundle and writes new hashed assets into dist/.
Run:  python3 build.py   (needs esbuild; no network)"""
import hashlib, os, re, subprocess, sys, shutil

WORK = os.path.dirname(os.path.abspath(__file__))
DIST = os.environ.get('DIST', os.path.join(WORK, '..', 'client', 'dist'))
ESBUILD = os.environ.get('ESBUILD') or shutil.which('esbuild') or 'esbuild'   # npm i -g esbuild   (or: ESBUILD="npx esbuild")
ESBUILD_CMD = [ESBUILD] if os.path.isfile(ESBUILD) else ESBUILD.split()   # a full path may contain spaces

src = open(os.path.join(WORK, 'app.readable.js'), encoding='utf8').read()
wb_tmp = os.path.join(WORK, '.wb.out.js')
subprocess.run(ESBUILD_CMD + [os.path.join(WORK, 'wb.jsx'), '--jsx=transform', '--jsx-factory=__h', '--jsx-fragment=__Frag',
                                  '--target=es2020', '--charset=utf8', '--log-level=warning', f'--outfile={wb_tmp}'], check=True)
wb = open(wb_tmp, encoding='utf8').read()
os.remove(wb_tmp)


def replace_once(old, new, label):
    global src
    n = src.count(old)
    if n != 1:
        sys.exit(f'PATCH FAILED ({label}): expected 1 match, found {n}')
    src = src.replace(old, new)


# ---------------------------------------------------------------- 1. new whiteboard replaces qi / Gg / yb
start = src.index('function qi(c, f, m) {')
end = src.index('const sf = { chat: true')
src = src[:start] + '/* ---- Hamneshin whiteboard (wb.jsx) ---- */\n' + wb + '\n' + src[end:]

# ---------------------------------------------------------------- 2. new helper components (grid + waiting queue)
helpers = open(os.path.join(WORK, 'helpers.js'), encoding='utf8').read()
replace_once('function pr({ stream: c, name: f, muted: m, hand: o, contain: p, cameraOn: T, className: _ }) {',
             helpers + 'function pr({ stream: c, name: f, muted: m, hand: o, contain: p, cameraOn: T, className: _, id: _tid }) {', 'helpers')

# ---------------------------------------------------------------- 3. whiteboard stays visible when drawing is closed (view-only)
replace_once(', !ye.whiteboard && d.host !== M.current && pt("grid");', ';', 'no forced exit from board')
replace_once('disabled: !ft.whiteboard && !Fe, "aria-pressed": et === "board", onClick: () => {',
             '"aria-pressed": et === "board", onClick: () => {', 'header board tab enabled')
replace_once('disabled: !ft.whiteboard && !Fe, "aria-label": "تخته سفید", "aria-pressed": et === "board", title: !ft.whiteboard && !Fe ? "تخته توسط میزبان بسته شده است" : "تخته سفید",',
             '"aria-label": "تخته سفید", "aria-pressed": et === "board", title: !ft.whiteboard && !Fe ? "تخته (فقط مشاهده)" : "تخته سفید",', 'footer board button enabled')
replace_once('["whiteboard", "تخته‌ی سفید", "ویرایش تخته برای همه"]',
             '["whiteboard", "نوشتن اعضا روی تخته", "اگر خاموش باشد همه تخته را می‌بینند، ولی فقط شما می‌نویسید"]', 'whiteboard switch label')

# ---------------------------------------------------------------- 4. board layout: big stage + small participant strip beside it
replace_once('et === "board" && r.jsxs("div", { className: "flex min-h-0 flex-1 flex-col gap-3 md:flex-row", children: [r.jsx("div", { className: "flex min-h-0 min-w-0 flex-1 justify-center overflow-auto rounded-2xl bg-card p-2 shadow-sm sm:p-3", children: r.jsx(yb, { strokes: k, rev: Ge, active: Fe || ft.whiteboard, page: De, pageCount: V, canAddPage: Fe, onPageChange: Na,',
             'et === "board" && r.jsxs("div", { className: "hn-present", children: [r.jsx("div", { className: "hn-board-host", children: r.jsx(yb, { strokes: k, rev: Ge, active: Fe || ft.whiteboard, page: De, pageCount: V, canAddPage: Fe, selfId: M.current, onPageChange: Na,', 'board container')
replace_once('r.jsx("aside", { className: "flex max-h-24 w-full shrink-0 gap-2 overflow-x-auto md:max-h-none md:w-44 md:flex-col md:overflow-y-auto md:overflow-x-hidden", children: ct.slice(0, qu ? 4 : 6).map((d) => r.jsx(pr, { ...d, className: "aspect-video w-28 shrink-0 md:h-auto md:w-full" }, d.id)) })',
             'r.jsx("aside", { className: "hn-strip", "aria-label": "شرکت‌کنندگان", children: ct.slice(0, qu ? 4 : 8).map((d) => r.jsx(pr, { ...d, className: "hn-strip-tile" }, d.id)) })', 'board side strip')

# screen share: same layout (stage + side strip)
replace_once('la ? r.jsxs(r.Fragment, { children: [r.jsx(pr, { stream: la, name: za, contain: true, cameraOn: true, muted: true, className: "share-stage min-h-0 flex-1" }), r.jsx("div", { className: "flex h-20 shrink-0 gap-2 overflow-x-auto sm:h-28", children: ct.slice(0, 12).map((d) => r.jsx(pr, { ...d, className: "aspect-video h-full shrink-0" }, d.id)) })] })',
             'la ? r.jsxs("div", { className: "hn-present", children: [r.jsx("div", { className: "hn-stage", children: r.jsx(pr, { stream: la, name: za, contain: true, cameraOn: true, muted: true, className: "share-stage min-h-0 flex-1" }) }), r.jsx("aside", { className: "hn-strip", "aria-label": "شرکت‌کنندگان", children: ct.slice(0, qu ? 4 : 8).map((d) => r.jsx(pr, { ...d, className: "hn-strip-tile" }, d.id)) })] })', 'share layout')

# normal grid: 16:9 tiles that are never stretched, centred
replace_once('r.jsx("div", { className: "grid min-h-0 flex-1 gap-3", style: { gridTemplateColumns: `repeat(${Ki}, minmax(0,1fr))`, gridAutoRows: "minmax(0,1fr)" }, children: Ji.map((d) => r.jsx(pr, { ...d }, d.id)) })',
             'r.jsx(__HnGrid, { items: Ji.map((d) => ({ key: d.id, node: r.jsx(pr, { ...d, className: "size-full" }) })) })', 'participant grid')

# compact header card while the board or a shared screen is the focus
replace_once('className: "flex shrink-0 flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card/80 px-3 py-2.5 shadow-sm sm:px-4", children: [r.jsxs("div", { className: "min-w-0", children: [r.jsx("span", { className: "text-[11px] font-medium text-primary"',
             'className: "flex shrink-0 flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card/80 px-3 py-2.5 shadow-sm sm:px-4" + (et === "board" || la ? " hn-compact" : ""), children: [r.jsxs("div", { className: "min-w-0", children: [r.jsx("span", { className: "text-[11px] font-medium text-primary"', 'compact header')
replace_once('این اتاق بسته است. برای ورود، گذرواژه را وارد کنید یا از میزبان اجازه بگیرید.', 'این اتاق بسته است. اگر در فهرست میزبان نیستید، درخواست ورود بدهید و منتظر تأیید او بمانید (یا گذرواژه را در صفحهٔ ورود بنویسید).', 'approval wording')

# my own id must never become a participant tile (it showed up as a phantom "…" person after host setting changes)
replace_once('Ht = (d, H) => le((B) => {', 'Ht = (d, H) => d === M.current ? void 0 : le((B) => {', 'no phantom self participant')

# ---------------------------------------------------------------- 5. waiting queue in the people panel (+ badge on the button)
replace_once('mt === "people" ? r.jsx("ul", { className: "space-y-2 overflow-y-auto p-3 text-sm", children: ct.map(',
             'mt === "people" ? r.jsxs("div", { className: "hn-people", children: [Fe && r.jsx(__HnQueue, { requests: an, busy: Yi, onDecide: Zi }), r.jsx("ul", { className: "space-y-2 overflow-y-auto p-3 text-sm", children: ct.map(', 'queue open')
replace_once('}) }) : r.jsxs("div", { className: "space-y-2 overflow-y-auto p-3", children: [!Fe',
             '}) })] }) : r.jsxs("div", { className: "space-y-2 overflow-y-auto p-3", children: [!Fe', 'queue close')
replace_once('title: "افراد", onClick: () => Sl(mt === "people" ? null : "people"), children: [r.jsx(Er, { className: "size-5" }), r.jsx("span", { children: "افراد" })] })',
             'title: "افراد", onClick: () => Sl(mt === "people" ? null : "people"), children: [r.jsx(Er, { className: "size-5" }), r.jsx("span", { children: "افراد" }), Fe && an.length > 0 && r.jsx("b", { className: "hn-badge", "aria-label": `${an.length} نفر در صف انتظار`, children: an.length })] })', 'people badge')
replace_once('[...ye, { requestId: d.requestId, name: d.name }]', '[...ye, { requestId: d.requestId, name: d.name, at: d.at }]', 'queue timestamps')

# ---------------------------------------------------------------- 6. text/owner fields travel with incoming board objects
replace_once('H || k.current.push(H = { id: d.id, c: d.c, w: d.w, pts: [], shape: d.shape, rotation: d.rotation ?? 0 }), H.pts.push(...d.pts), _e();',
             'H || k.current.push(H = { id: d.id, c: d.c, w: d.w, pts: [], shape: d.shape, rotation: d.rotation ?? 0, text: d.text, fs: d.fs, ownerId: d.ownerId }), H.pts.push(...d.pts), _e();', 'incoming strokes keep text/owner')

# ---------------------------------------------------------------- 7. room password is optional
replace_once('if (P === "create" && ve.password.length < 8) return Y("برای ساخت اتاق، گذرواژه‌ای با حداقل ۸ نویسه انتخاب کنید.");',
             'if (P === "create" && ve.password.length > 0 && ve.password.length < 8) return Y("گذرواژهٔ اتاق باید دست‌کم ۸ نویسه باشد؛ یا آن را خالی بگذارید.");', 'optional password check')
replace_once('P === "create" ? "گذرواژهٔ اتاق" : "گذرواژه (در صورت داشتن)"', 'P === "create" ? "گذرواژهٔ اتاق (اختیاری)" : "گذرواژه (در صورت داشتن)"', 'password label')
replace_once('placeholder: P === "create" ? "حداقل ۸ نویسه" :', 'placeholder: P === "create" ? "خالی بگذارید تا ورود فقط با فهرست شما یا تأیید شما باشد" :', 'password placeholder')

# ---------------------------------------------------------------- 8. permissions: exceptions apply, members can ask, login is required
def sub_n(pattern, repl, expected, label):
    global src
    src, n = re.subn(pattern, repl, src)
    if n != expected:
        sys.exit(f'PATCH FAILED ({label}): expected {expected} matches, found {n}')

replace_once('Hn = { microphone: false, camera: false, screenShare: false }', 'Hn = { microphone: null, camera: null, screenShare: null }', 'default member permissions follow the room')
sub_n(r'(\b\w+(?:\.current)?)\.(microphone|camera|screenShare) && Y\.current\.\2\b', r'__hnCan(\1, Y.current, "\2")', 6, 'room+member permission')
sub_n(r'\(!ne\.current\.(\w+) \|\| !Y\.current\.\1 \|\| !oe\.current\.\1\)', r'(!__hnCan(ne.current, Y.current, "\1") || !oe.current.\1)', 2, 'publish gate (3 terms)')
sub_n(r'\(!ne\.current\.(\w+) \|\| !Y\.current\.\1\)', r'!__hnCan(ne.current, Y.current, "\1")', 2, 'publish gate (2 terms)')
sub_n(r'!st && !ye\.(microphone|camera|screenShare) &&', r'!st && !__hnCan(ye, Y.current, "\1") &&', 3, 'settings change')
replace_once('ye.microphone || (oe.current.microphone = false', '__hnCan(ne.current, ye, "microphone") || (oe.current.microphone = false', 'own permission change (mic)')
replace_once('ye.camera || (oe.current.camera = false', '__hnCan(ne.current, ye, "camera") || (oe.current.camera = false', 'own permission change (camera)')
replace_once('!ye.screenShare && ee.current && Ta()', '!__hnCan(ne.current, ye, "screenShare") && ee.current && Ta()', 'own permission change (share)')

# members' buttons are no longer disabled: pressing a blocked one sends a request to the teacher instead
sub_n(r'disabled: !Fe && \(!ft\.(\w+) \|\| !pa\.\1\), ', '', 3, 'enabled media buttons')
sub_n(r'\(!ft\.(\w+) \|\| !pa\.\1\)', r'!__hnCan(ft, pa, "\1")', 6, 'room+member permission (buttons)')
for kind, label in (('microphone', 'میکروفون'), ('camera', 'دوربین'), ('screenShare', 'اشتراک صفحه')):
    replace_once(f'{label} فقط با اجازهٔ میزبان فعال می‌شود', f'{label} بسته است؛ برای درخواست اجازه از معلم بزنید', f'blocked title {kind}')
    replace_once(f'if (!Fe && !__hnCan(ft, pa, "{kind}")) return;' if kind != 'screenShare' else 'if (!(!Fe && !__hnCan(ft, pa, "screenShare"))) {',
                 (f'if (!Fe && !__hnCan(ft, pa, "{kind}")) return Ie({{ t: "permission_request", kind: "{kind}" }}), void 0;' if kind != 'screenShare'
                  else 'if (!Fe && !__hnCan(ft, pa, "screenShare")) Ie({ t: "permission_request", kind: "screenShare" });\n    if (!(!Fe && !__hnCan(ft, pa, "screenShare"))) {'),
                 f'ask for {kind}')

# the host's per-person switch: clicking flips what the person can do right now (an exception works even if the room switch is off)
replace_once('const B = qe[d], U = { ...(B == null ? void 0 : B.permissions) ?? Hn, [H]: !((B == null ? void 0 : B.permissions) ?? Hn)[H] };',
             'const B = qe[d], __cur = (B == null ? void 0 : B.permissions) ?? Hn, U = { ...__cur, [H]: !__hnCan(ft, __cur, H) };', 'host toggles a member')
start = src.index('Fe && d.id !== "me" && r.jsxs("div", { className: "mt-2 flex justify-end gap-1"')
end = src.index('}, d.id);', start)
seg = src[start:end]
seg, n1 = re.subn(r'B\.(microphone|camera) \? "مجاز" : "مسدود"', r'__hnLabel(ft, B, "\1")', seg)
seg, n2 = re.subn(r'B\.(microphone|camera|screenShare) \?', r'__hnCan(ft, B, "\1") ?', seg)
if (n1, n2) != (2, 3):
    sys.exit(f'PATCH FAILED (people buttons): {(n1, n2)}')
src = src[:start] + seg + src[end:]
replace_once('"درگاه کلی؛ هر عضو جداگانه هم باید در «افراد» مجاز شود"', '"خاموش = بستن برای همه (استثناها هم لغو می‌شوند)؛ روشن = اجازهٔ پیش‌فرض برای اعضا"', 'room switch hint') if src.count('"درگاه کلی؛ هر عضو جداگانه هم باید در «افراد» مجاز شود"') == 1 else sub_n(r'درگاه کلی؛ هر عضو جداگانه هم باید در «افراد» مجاز شود', 'خاموش = بستن برای همه (استثناها هم لغو می‌شوند)؛ روشن = اجازهٔ پیش‌فرض برای اعضا', 3, 'room switch hints')

# access requests: state, messages, host list
replace_once('[Yi, Xt] = j.useState([]),', '[Yi, Xt] = j.useState([]), [__prq, __setPrq] = j.useState([]),', 'request state')
replace_once('Hu(d.requests ?? []), Xt([]);', 'Hu(d.requests ?? []), __setPrq(d.permissionRequests ?? []), Xt([]), d.restored && (St("کلاس بعد از راه‌اندازی دوبارهٔ سرور بازیابی شد؛ تخته، گفتگو و تنظیمات سر جایشان هستند."), setTimeout(() => St((__m) => __m.startsWith("کلاس بعد از راه") ? "" : __m), 9000));', 'requests on welcome')
replace_once('case "participant_permissions": {', r"""case "permission_request":
        __setPrq((ye) => ye.some((st) => st.requestId === d.requestId) ? ye : [...ye, d]);
        St(`${d.name} می‌خواهد ${__hnAccessNames[d.kind] || d.kind} را روشن کند؛ در «افراد» ببینید.`), setTimeout(() => St((__m) => __m.startsWith(d.name + " می‌خواهد") ? "" : __m), 7000);
        break;
      case "permission_request_resolved":
        __setPrq((ye) => ye.filter((st) => st.requestId !== d.requestId));
        break;
      case "permission_request_sent":
        St("درخواست برای معلم ارسال شد؛ منتظر تأیید بمانید."), setTimeout(() => St((__m) => __m.startsWith("درخواست برای معلم") ? "" : __m), 6000);
        break;
      case "permission_request_result":
        St(d.allowed ? "معلم اجازه داد؛ حالا می‌توانید روشن کنید." : "معلم درخواست شما را نپذیرفت."), setTimeout(() => St((__m) => __m.startsWith("معلم ") ? "" : __m), 6000);
        break;
      case "participant_permissions": {""", 'request messages')
replace_once('r.jsx(__HnQueue, { requests: an, busy: Yi, onDecide: Zi })',
             'r.jsx(__HnQueue, { requests: an, busy: Yi, onDecide: Zi, access: __prq, onAccess: (__id, __ok) => (Ie({ t: "permission_decision", requestId: __id, allow: __ok }), __setPrq((__q) => __q.filter((__x) => __x.requestId !== __id))) })', 'queue props')
replace_once('Fe && an.length > 0 && r.jsx("b", { className: "hn-badge", "aria-label": `${an.length} نفر در صف انتظار`, children: an.length })',
             'Fe && an.length + __prq.length > 0 && r.jsx("b", { className: "hn-badge", "aria-label": `${an.length + __prq.length} مورد در انتظار`, children: an.length + __prq.length })', 'badge counts requests')

# optional peer-to-peer media for members (local testing only; the server decides, production always uses LiveKit)
replace_once('Ln = () => W.current === "peer-mesh" && J.current', 'Ln = () => W.current === "peer-mesh" && (J.current || __hnMeshMedia)', 'mesh sender')
sub_n(r'if \(W\.current === "peer-mesh" && !J\.current\)', 'if (W.current === "peer-mesh" && !J.current && !__hnMeshMedia)', 4, 'mesh gates')
replace_once('W.current = d.mediaMode === "livekit-sfu" ? "livekit-sfu" : "peer-mesh",', 'W.current = d.mediaMode === "livekit-sfu" ? "livekit-sfu" : "peer-mesh", __hnMeshMedia = !!d.meshMemberMedia,', 'mesh flag')
replace_once('W.current === "peer-mesh" && !J.current && St(wu)', 'W.current === "peer-mesh" && !J.current && !__hnMeshMedia && St(wu)', 'mesh notice')

# login is required before joining or creating
replace_once('const lt = async () => {\n    if (Y(""), P === "create"', 'const lt = async () => {\n    if (Y(""), !o) {\n      Y("برای ورود به اتاق یا ساخت آن، ابتدا وارد حساب کاربری خود شوید."), X(true);\n      return;\n    }\n    if (P === "create"', 'lobby requires login')
replace_once('login_required: "ورود مدیر یا معلم لازم است"', 'login_required: "برای ورود یا ساخت اتاق، ابتدا وارد حساب کاربری خود شوید"', 'login_required text')

# ---------------------------------------------------------------- 9. chat messages as bubbles
replace_once('className: "flex-1 space-y-3 overflow-y-auto p-3 text-sm", children: [Bu.map((d, H) => r.jsxs("div", { children: [r.jsx("span", { className: "font-semibold", children: d.id === M.current ? "شما" : d.name }), " ", r.jsx("span", { className: "text-xs text-muted-foreground", children: new Date(d.ts).toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" }) }), r.jsx("p", { className: "break-words", children: d.text })] }, H)), r.jsx("div", { ref: me })] })',
             'className: "hn-chat-log flex-1 overflow-y-auto p-3 text-sm", children: [Bu.length === 0 && r.jsx("p", { className: "hn-chat-empty", children: "هنوز پیامی نیست. اولین پیام را بفرستید." }), Bu.map((d, H) => { const __mine = d.id === M.current, __prev = Bu[H - 1], __same = !!__prev && __prev.id === d.id && d.ts - __prev.ts < 120000; return r.jsxs("div", { className: "hn-msg" + (__mine ? " is-mine" : "") + (__same ? " is-grouped" : ""), children: [!__same && r.jsxs("div", { className: "hn-msg-meta", children: [r.jsx("b", { children: __mine ? "شما" : d.name }), r.jsx("time", { children: new Date(d.ts).toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" }) })] }), r.jsx("p", { className: "hn-bubble", dir: "auto", children: d.text })] }, H); }), r.jsx("div", { ref: me })] })', 'chat bubbles')

replace_once('اتاق جدید با گذرواژه بسازید؛ لینک دعوت پس از ورود آماده است.', 'اتاق جدید بسازید؛ گذرواژه اختیاری است و لینک دعوت بعد از ورود آماده می‌شود.', 'lobby subtitle')
# ---------------------------------------------------------------- 10. bug-fix round: statuses, resume, strips, share
# the waiting dialog keeps showing "waiting" when the host is only away
replace_once('request_sent: "تا زمانی که میزبان درخواست شما را بررسی کند، همین‌جا بمانید.",', 'request_sent: "تا زمانی که میزبان درخواست شما را بررسی کند، همین‌جا بمانید.", host_away: "میزبان فعلاً در اتاق نیست؛ درخواست شما در صف می‌ماند و با بازگشت او بررسی می‌شود.",', 'host_away text')
replace_once('request_sent: "درخواست ارسال شد",', 'request_sent: "درخواست ارسال شد", host_away: "میزبان در اتاق نیست",', 'host_away title')
replace_once('Ol === "request_sent" && r.jsx(se, { className: "flex-1", variant: "secondary", disabled: true, children: "در انتظار میزبان…" })', '(Ol === "request_sent" || Ol === "host_away") && r.jsx(se, { className: "flex-1", variant: "secondary", disabled: true, children: "در انتظار میزبان…" })', 'waiting button')
replace_once('4006: "نشست ورود باطل شد؛ دوباره وارد شوید" }', '4006: "نشست ورود باطل شد؛ دوباره وارد شوید", 4007: "این حساب در دستگاه یا تب دیگری وارد جلسه شد" }', 'replaced-login close code')

# one screen share at a time
replace_once('d.status === "peer_mesh_media_blocked" && St(wu),', 'd.status === "peer_mesh_media_blocked" && St(wu), d.status === "share_busy" && (St("کس دیگری در حال اشتراک صفحه است؛ بعد از پایان او دوباره تلاش کنید."), setTimeout(() => St((__m) => __m.startsWith("کس دیگری") ? "" : __m), 6000)),', 'share busy message')

# a page refresh resumes the same seat (the token survives in this tab's session storage)
replace_once('ve.current = { id: d.id, token: d.token },', 've.current = { id: d.id, token: d.token }, (() => { try { sessionStorage.setItem("hn-resume", JSON.stringify({ room: f, id: d.id, token: d.token })); } catch {} })(),', 'remember seat')
replace_once('const d = new WebSocket(c);\n    D.current = d, d.onopen = () => {', 'if (!ve.current) try { const __r = JSON.parse(sessionStorage.getItem("hn-resume") || "null"); if (__r && __r.room === f && __r.id && __r.token) ve.current = { id: __r.id, token: __r.token }; } catch {}\n    const d = new WebSocket(c);\n    D.current = d, d.onopen = () => {', 'restore seat')

# presenting strips list everybody (hands first, the rest scrolls) instead of cutting at 8
sub_n(r'ct\.slice\(0, qu \? 4 : 8\)\.map\(\(d\) => r\.jsx\(pr, \{ \.\.\.d, className: "hn-strip-tile" \}, d\.id\)\)', '__hnStrip(ct, qu).map((d) => r.jsx(pr, { ...d, className: "hn-strip-tile" }, d.id))', 2, 'strip lists everybody')

# ---------------------------------------------------------------- 11. brand colours
replace_once('COL = { ok: "#10b981", warn: "#f59e0b", bad: "#ef4444" }', 'COL = { get ok() { return document.documentElement.classList.contains("dark") ? "#12b560" : "#0a8f4a"; }, get warn() { return document.documentElement.classList.contains("dark") ? "#f5c400" : "#a07a00"; }, bad: "#c91508" }', 'status icon colours')
replace_once('const ce = [{ value: "cyan", label: "فیروزه‌ای", className: "bg-cyan-600" }, { value: "violet", label: "بنفش", className: "bg-violet-600" }, { value: "emerald", label: "سبز", className: "bg-emerald-600" }, { value: "rose", label: "صورتی", className: "bg-rose-600" }, { value: "amber", label: "کهربایی", className: "bg-amber-600" }, { value: "blue", label: "آبی", className: "bg-blue-600" }];',
             'const ce = [{ value: "cyan", label: "آبی", className: "hn-sw-blue" }, { value: "rose", label: "قرمز", className: "hn-sw-red" }, { value: "amber", label: "زرد", className: "hn-sw-yellow" }, { value: "violet", label: "صورتی", className: "hn-sw-pink" }, { value: "emerald", label: "نارنجی", className: "hn-sw-orange" }];', 'accent picker')

# signed-in people always appear under their account name (the typed name is ignored by the server anyway)
replace_once('const L = (o == null ? void 0 : o.role) === "student" ? o.name : ve.name.trim();', 'const L = o ? o.name : ve.name.trim();', 'account name for everybody')

# the people buttons carry their state (allowed / exception / blocked) so each gets its own tone
start = src.index('Fe && d.id !== "me" && r.jsxs("div", { className: "mt-2 flex justify-end gap-1"')
end = src.index('}, d.id);', start)
seg, n = re.subn(r'variant: __hnCan\(ft, B, "(\w+)"\) \?', r'"data-perm": __hnPerm(ft, B, "\1"), variant: __hnCan(ft, B, "\1") ?', src[start:end])
if n != 3:
    sys.exit(f'PATCH FAILED (data-perm): {n}')
src = src[:start] + seg + src[end:]

# ---------------------------------------------------------------- 12. round 2 bug fixes (client)
# raised hands first in the grid as well
replace_once('ct = [{ id: "me", name: "شما", stream: w, muted: true, hand: Ae, cameraOn: xe }, ...dn.map(', 'ct = __hnHandsFirst([{ id: "me", name: "شما", stream: w, muted: true, hand: Ae, cameraOn: xe }, ...dn.map(', 'hands first (1)')
replace_once('cameraOn: d.camOn }))], Ki = Math.min(', 'cameraOn: d.camOn }))]), Ki = Math.min(', 'hands first (2)')
# the host is told when somebody raises a hand (even while looking at the board)
replace_once('Ht(d.id, () => ({ hand: d.on }));', 'Ht(d.id, (__u) => (d.on && J.current && (St(`✋ ${__u.name} دست بالا برد`), setTimeout(() => St((__m) => __m.startsWith("✋") ? "" : __m), 6000)), { hand: d.on }));', 'hand notice for the host')
# a connection that ended for good says so (replaced login, removed, revoked) instead of leaving a frozen room
replace_once('[__prq, __setPrq] = j.useState([]),', '[__prq, __setPrq] = j.useState([]), [__ended, __setEnded] = j.useState(""),', 'ended state')
replace_once('be.current = true, St(pb[H.code] ?? "اتصال رد شد"),', 'be.current = true, St(pb[H.code] ?? "اتصال رد شد"), [4005, 4006, 4007].includes(H.code) && __setEnded(pb[H.code]),', 'ended on close')
replace_once('return r.jsxs("div", { className: "meet-app flex h-svh flex-col bg-background text-foreground", children: [', 'return r.jsxs("div", { className: "meet-app flex h-svh flex-col bg-background text-foreground", children: [__ended && r.jsx(__HnEnded, { message: __ended }), ', 'ended overlay')
# panel: temporary password buttons and linking an existing student
PANEL_HELPERS = """  }, __hnSetPw = async (C, isTeacher) => {
    const pw = prompt(`گذرواژهٔ موقت برای «${C.name}» را بنویسید (دست‌کم ۱۲ نویسه). او در ورود بعدی باید گذرواژهٔ خودش را انتخاب کند:`);
    if (pw === null) return;
    ne(""), oe("");
    try {
      await ea(c.role === "admin" ? `/api/admin/users/${C.id}/password` : `/api/teacher/students/${C.id}/password`, { method: "POST", body: JSON.stringify({ password: pw }) });
      (isTeacher ? A : D)((De) => De.map((v) => v.id === C.id ? { ...v, mustChangePassword: true } : v)), oe(`گذرواژهٔ موقت «${C.name}» تنظیم شد؛ آن را به خودش بدهید.`);
    } catch (err) {
      ne(err instanceof Error ? err.message : "تنظیم گذرواژه ناموفق بود.");
    }
  }, __hnLink = async (username) => {
    ne(""), oe("");
    try {
      const res = await ea("/api/teacher/students/link", { method: "POST", body: JSON.stringify({ username }) });
      D((De) => De.some((v) => v.id === res.student.id) ? De : [...De, res.student].sort((v, V) => v.name.localeCompare(V.name, "fa"))), oe(`«${res.student.name}» به فهرست شما اضافه شد.`);
      return true;
    } catch (err) {
      ne(err instanceof Error ? err.message : "افزودن دانش‌آموز ناموفق بود.");
      return false;
    }
  }, te = async (C) => {
    C.preventDefault();
    try {
      await o(be)"""
replace_once('  }, te = async (C) => {\n    C.preventDefault();\n    try {\n      await o(be)', PANEL_HELPERS, 'panel helper functions')
replace_once('r.jsx(se, { type: "button", variant: "destructive", size: "icon-sm", "aria-label": `حذف ${C.name}`, title: "حذف معلم",', 'r.jsx(se, { type: "button", variant: "outline", size: "sm", "aria-label": `گذرواژهٔ موقت ${C.name}`, title: "گذرواژهٔ موقت", onClick: () => void __hnSetPw(C, true), children: "گذرواژهٔ موقت" }), r.jsx(se, { type: "button", variant: "destructive", size: "icon-sm", "aria-label": `حذف ${C.name}`, title: "حذف معلم",', 'teacher temp password button')
replace_once('r.jsx(se, { type: "button", variant: "destructive", size: "icon-sm", "aria-label": `${c.role === "admin" ? "حذف حساب" : "حذف از فهرست"} ${C.name}`,', 'r.jsx(se, { type: "button", variant: "outline", size: "sm", "aria-label": `گذرواژهٔ موقت ${C.name}`, title: "گذرواژهٔ موقت", onClick: () => void __hnSetPw(C, false), children: "گذرواژهٔ موقت" }), r.jsx(se, { type: "button", variant: "destructive", size: "icon-sm", "aria-label": `${c.role === "admin" ? "حذف حساب" : "حذف از فهرست"} ${C.name}`,', 'student temp password button')
replace_once('r.jsxs("form", { className: "grid gap-3", onSubmit: ce, children: [', 'c.role === "teacher" && r.jsx(__HnLinkStudent, { onLink: __hnLink }), r.jsxs("form", { className: "grid gap-3", onSubmit: ce, children: [', 'link existing student form')

# ---------------------------------------------------------------- 12c. authoritative media state + race-free media reports
replace_once("      case \"media\":\n        Ht(d.id, () => ({ micOn: !!d.micOn, camOn: !!d.camOn }));\n        break;", "      case \"media_state\": {\n        if (!d.micOn && oe.current.microphone) { oe.current.microphone = false; (Z.current)?.getAudioTracks().forEach((__t) => __t.enabled = false); $e(false); (K.current)?.localParticipant.getTrackPublication(Vt.Microphone)?.mute(); }\n        if (!d.camOn && oe.current.camera) { oe.current.camera = false; (Z.current)?.getVideoTracks().forEach((__t) => __t.enabled = false); Ce(false); (K.current)?.localParticipant.getTrackPublication(Vt.Camera)?.mute(); }\n        break;\n      }\n      case \"media\":\n        Ht(d.id, () => ({ micOn: !!d.micOn, camOn: !!d.camOn }));\n        break;", "media_state handler")
replace_once("Ie({ t: \"media\", mic: d, cam: xe });", "Ie({ t: \"media\", mic: oe.current.microphone, cam: oe.current.camera });", "mic toggle reports the ref state")
replace_once("Ie({ t: \"media\", mic: je, cam: d });", "Ie({ t: \"media\", mic: oe.current.microphone, cam: oe.current.camera });", "camera toggle reports the ref state")

# ---------------------------------------------------------------- 13. design refresh (class title, dormant room, minimal markup)
# lobby: optional class title field + calmer copy
replace_once('password: "", code: "", server: localStorage.getItem("server")', 'password: "", code: "", title: "", server: localStorage.getItem("server")', 'lobby title state')
replace_once('placeholder: "مثلاً نازنین", className: "h-11 bg-background" })] }), P === "join" && r.jsxs("label"',
             'placeholder: "مثلاً نازنین", className: "h-11 bg-background" })] }), P === "create" && r.jsxs("label", { className: "grid gap-2 text-sm font-medium", children: ["نام کلاس (اختیاری)", r.jsx(il, { value: ve.title, onChange: Re("title"), maxLength: 60, placeholder: "مثلاً ریاضی پایهٔ نهم", className: "h-11 bg-background" })] }), P === "join" && r.jsxs("label"', 'lobby title field')
replace_once('"فضایی برای گفت‌وگو"', '"کلاس آنلاین، ساده و امن"', 'hero chip')
replace_once('"اتاقی بساز، با لینک وارد شو و گفتگو، تصویر و تخته را با کنترل میزبان در یک فضا داشته باش."', '"کلاس بساز، لینک را بفرست و گفتگو، تصویر و تخته را یک‌جا داشته باش؛ کنترل دست میزبان است."', 'hero copy')
replace_once('P === "create" ? "ساخت اتاق امن" : "ورود به اتاق"', 'P === "create" ? "ساخت کلاس" : "ورود به کلاس"', 'lobby heading')
replace_once('P === "create" ? "اتاق جدید بسازید؛ گذرواژه اختیاری است و لینک دعوت بعد از ورود آماده می‌شود." : "لینک دعوت یا شناسهٔ اتاق را وارد کنید."',
             'P === "create" ? "نام کلاس را بنویسید و وارد شوید؛ لینک دعوت پس از ورود آماده می‌شود." : "لینک دعوت یا شناسهٔ اتاق را وارد کنید."', 'lobby subtitle')

# room: optional title, friendly waiting screen for a sleeping class (server: join_result { status: "not_found", dormant: true })
replace_once('function bb({ server: c, room: f, name: m, code: o, password: p, create: T, e2eeKey: _, e2eeVerifier: A, onLeave: X }) {',
             'function bb({ server: c, room: f, name: m, code: o, password: p, create: T, e2eeKey: _, e2eeVerifier: A, onLeave: X, title: __titleIn }) {', 'room title prop')
replace_once('[__prq, __setPrq] = j.useState([]), [__ended, __setEnded] = j.useState(""),',
             '[__prq, __setPrq] = j.useState([]), [__ended, __setEnded] = j.useState(""), [__title, __setTitle] = j.useState(__titleIn || ""), [__dormant, __setDormant] = j.useState(false),', 'room title state')
replace_once('Ie({ t: "join", room: f, name: m, code: o, password: p, create: T, e2eeVerifier: A, resume: ve.current });',
             'Ie({ t: "join", room: f, name: m, code: o, password: p, create: T, e2eeVerifier: A, title: __title, resume: ve.current });', 'join sends title')
replace_once('return d.addEventListener("change", H), () => d.removeEventListener("change", H);\n  }, []);',
             'return d.addEventListener("change", H), () => d.removeEventListener("change", H);\n  }, []), j.useEffect(() => { if (!__dormant) return; const __t = setInterval(() => Ie({ t: "join", room: f, name: m, code: o, password: p, create: T, e2eeVerifier: A, title: __title, resume: ve.current }), 4000); return () => clearInterval(__t); }, [__dormant]);', 'dormant retry effect')
replace_once('case "join_result":\n        ba(d.status);\n        break;', 'case "join_result":\n        ba(d.status), __setDormant(!!d.dormant);\n        break;', 'dormant flag')
replace_once('M.current = d.id, $.current = d.ice, ve.current = { id: d.id, token: d.token },', '__setDormant(false), d.title && __setTitle(d.title), M.current = d.id, $.current = d.ice, ve.current = { id: d.id, token: d.token },', 'welcome clears dormant')
replace_once('r.jsx("h2", { className: "text-xl font-semibold", children: ja[Ol] ?? "ورود ناموفق بود" })', 'r.jsx("h2", { className: "text-xl font-semibold", children: __dormant ? "کلاس هنوز باز نشده" : (ja[Ol] ?? "ورود ناموفق بود") })', 'dormant heading')
replace_once('r.jsx("p", { className: "mt-2 text-sm leading-6 text-muted-foreground", children: wr[Ol] ?? "لطفاً دوباره تلاش کنید." })', 'r.jsx("p", { className: "mt-2 text-sm leading-6 text-muted-foreground", children: __dormant ? "معلم هنوز کلاس را باز نکرده است. همین‌جا منتظر بمانید؛ به‌محض باز شدن کلاس، خودکار وارد می‌شوید." : (wr[Ol] ?? "لطفاً دوباره تلاش کنید.") })', 'dormant body')
replace_once('(Ol === "request_sent" || Ol === "host_away") && r.jsx(se, { className: "flex-1", variant: "secondary", disabled: true, children: "در انتظار میزبان…" })', '(Ol === "request_sent" || Ol === "host_away" || __dormant) && r.jsx(se, { className: "flex-1", variant: "secondary", disabled: true, children: __dormant ? "در انتظار معلم…" : "در انتظار میزبان…" })', 'dormant waiting button')

# room header: class title instead of the raw room id, semantic classes for the new design
replace_once('r.jsxs("header", { className: "flex min-h-16 flex-wrap items-center gap-2 border-b bg-card/80 px-3 py-2 shadow-sm backdrop-blur sm:flex-nowrap sm:gap-3 sm:px-4", children: [',
             'r.jsxs("header", { className: "hn-header flex min-h-16 flex-wrap items-center gap-2 sm:flex-nowrap", children: [', 'header class')
replace_once('r.jsx("b", { className: "block truncate", children: f })', 'r.jsx("b", { className: "hn-title block truncate", title: f, children: __title || "کلاس آنلاین" })', 'header title')
replace_once('r.jsxs("span", { className: "text-xs text-muted-foreground", children: [ct.length, " نفر در جلسه ", Fe && "· میزبان"] })', 'r.jsxs("span", { className: "hn-subtitle text-xs text-muted-foreground", children: [ct.length, " نفر در جلسه ", Fe && "· میزبان"] })', 'header subtitle')

# after a forced password change the panel opens on its real tab instead of a blank page
replace_once("Re(\"\"), lt(false), oe(\"گذرواژه تغییر کرد.\");", "Re(\"\"), lt(false), oe(\"گذرواژه تغییر کرد.\"), p === \"password\" && T(c.role === \"student\" ? \"attendance\" : c.role === \"admin\" ? \"teachers\" : \"classes\");", 'panel tab after password change')
# in-app confirm / prompt dialogs replace the browser's native boxes (room, whiteboard, account panel)
replace_once('return r.jsxs("div", { className: "meet-app flex h-svh flex-col bg-background text-foreground", children: [__ended && r.jsx(__HnEnded, { message: __ended }), ',
             'return r.jsxs("div", { className: "meet-app flex h-svh flex-col bg-background text-foreground", children: [r.jsx(__HnAskHost, {}), __ended && r.jsx(__HnEnded, { message: __ended }), ', 'modal host in room')

# ---------------------------------------------------------------- 12b. media playback fixes (camera re-mount, mesh audio, mesh screen share)
replace_once("  j.useEffect(() => {\n    A.current && (A.current.srcObject = c ?? null);\n  }, [c]);\n  const X = !!(c != null && c.getVideoTracks().some((D) => D.readyState === \"live\")) && T !== false;", "  const X = !!(c != null && c.getVideoTracks().some((D) => D.readyState === \"live\")) && T !== false;\n  j.useEffect(() => {\n    const el = A.current;\n    if (!el) return;\n    if (el.srcObject !== (c ?? null)) el.srcObject = c ?? null;\n    if (c) { const p = el.play && el.play(); if (p && p.catch) p.catch(() => {}); }\n  }, [c, X]);", "tile video re-attaches after a camera comes back")
replace_once("r.jsx(\"video\", { ref: A, autoPlay: true, playsInline: true, muted: m,", "r.jsx(\"video\", { ref: A, autoPlay: true, playsInline: true, muted: true,", "tile video is always muted (audio goes through the sink)")
replace_once("children: [r.jsx(__HnAskHost, {}), __ended &&", "children: [r.jsx(__HnAskHost, {}), r.jsx(__HnAudioSink, { peers: qe, selfId: M.current }), __ended &&", "audio sink in room")
replace_once("Ea = Pt == null ? void 0 : Pt.streams.find((d) => d.id === Pt.sid),", "Ea = Pt == null ? void 0 : (Pt.streams.find((d) => d.id === Pt.sid) ?? (W.current === \"peer-mesh\" ? Pt.streams.filter((d) => d.getVideoTracks().some((B) => B.readyState === \"live\")).at(-1) : void 0)),", "mesh screen share stage fallback")

replace_once('return r.jsxs("main", { className: "min-h-svh bg-background p-3 text-foreground sm:p-6 lg:p-8", dir: "rtl", children: [r.jsxs("div", { className: "mx-auto max-w-6xl", children: [',
             'return r.jsxs("main", { className: "min-h-svh bg-background p-3 text-foreground sm:p-6 lg:p-8", dir: "rtl", children: [r.jsx(__HnAskHost, {}), r.jsxs("div", { className: "mx-auto max-w-6xl", children: [', 'modal host in account panel')
replace_once('confirm(`"${((H = qe[d]) == null ? void 0 : H.name) ?? "عضو"}" از جلسه خارج شود؟`) && Ie({ t: "remove_peer", targetId: d });',
             '__hnAskConfirm(`"${((H = qe[d]) == null ? void 0 : H.name) ?? "عضو"}" از جلسه خارج شود؟`, { title: "خارج کردن عضو", confirm: "خارج کردن", danger: true }).then((__ok) => { __ok && Ie({ t: "remove_peer", targetId: d }); });', 'in-app confirm: remove member')
replace_once('if (confirm(`حساب «${C.name}» حذف شود؟`)) try {', 'if (await __hnAskConfirm(`حساب «${C.name}» حذف شود؟`, { title: "حذف حساب معلم", confirm: "حذف حساب", danger: true })) try {', 'in-app confirm: delete teacher')
replace_once('if (confirm(k ? `حساب «${C.name}» و دسترسی‌های او حذف شود؟` : `«${C.name}» از فهرست کلاس شما حذف شود؟`)) try {', 'if (await __hnAskConfirm(k ? `حساب «${C.name}» و دسترسی‌های او حذف شود؟` : `«${C.name}» از فهرست کلاس شما حذف شود؟`, { title: k ? "حذف حساب دانش‌آموز" : "حذف از فهرست کلاس", confirm: k ? "حذف حساب" : "حذف از فهرست", danger: true })) try {', 'in-app confirm: delete student')
replace_once('const pw = prompt(`گذرواژهٔ موقت برای «${C.name}» را بنویسید (دست‌کم ۱۲ نویسه). او در ورود بعدی باید گذرواژهٔ خودش را انتخاب کند:`);',
             'const pw = await __hnAskText(`گذرواژهٔ موقت برای «${C.name}» را بنویسید (دست‌کم ۱۲ نویسه). او در ورود بعدی باید گذرواژهٔ خودش را انتخاب کند:`, { title: "گذرواژهٔ موقت", placeholder: "حداقل ۱۲ نویسه", minLength: 12, confirm: "تنظیم گذرواژه" });', 'in-app prompt: temporary password')

# a teacher whose temporary password is not changed yet must not call the roster/report APIs (they answer 403 until the password is chosen)
replace_once('if (!(c.role === "student" && c.mustChangePassword)) {', 'if (!c.mustChangePassword) {', 'panel waits for the password change')

# page metadata (title, theme colour, inline favicon — no external file or CDN)
FAVICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='18' fill='%231a6fe0'/%3E%3Cpath d='M23 23h12a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H23a5 5 0 0 1-5-5v-8a5 5 0 0 1 5-5zm21 8 8-5v12l-8-5z' fill='%23fff'/%3E%3C/svg%3E"

# ---------------------------------------------------------------- 15. mesh self-healing: rebuild a peer connection that stays stuck mid-negotiation
replace_once('g.current.set(d, U), (Ee = Z.current) == null || Ee.getTracks().forEach((ge) => {',
             'g.current.set(d, U), (() => { let __stuck = 0; U.wd = setInterval(() => { if (g.current.get(d) !== U) { clearInterval(U.wd); return; } if (B.signalingState === "have-local-offer" || B.connectionState === "failed") { if (++__stuck >= 2) { clearInterval(U.wd); g.current.delete(d); try { B.close(); } catch {} if (W.current === "peer-mesh" && q.current.includes(d)) Sa(d); } } else __stuck = 0; }, 1500); })(), (Ee = Z.current) == null || Ee.getTracks().forEach((ge) => {', 'mesh negotiation watchdog')

# ---------------------------------------------------------------- 16. smart floating menus: command palette, draggable panels, context menu, shortcuts
replace_once('mt && r.jsxs("aside", { className: "meeting-panel z-20 flex w-72 shrink-0 flex-col border-s bg-card/95 shadow-xl backdrop-blur-md md:relative md:z-auto md:shadow-none", children: [r.jsxs("div", { className: "flex items-center justify-between border-b px-4 py-3", children: [',
             'mt && r.jsx(__HnPanel, { panel: mt, onClose: () => Sl(null), children: [r.jsxs("div", { className: "hn-panel-head flex items-center justify-between border-b px-4 py-3", children: [', 'floating panel wrapper')
replace_once('[mt, Sl] = j.useState(null),', '[mt, Sl] = j.useState(null), [__unread, __setUnread] = j.useState(0), __mtRef = j.useRef(null),', 'unread state')
replace_once('  const Ie = j.useCallback((d) => {', '  __mtRef.current = mt;\n  const Ie = j.useCallback((d) => {', 'panel ref sync')
replace_once('case "chat":\n        nn((ye) => [...ye, d.c]);\n        break;', 'case "chat":\n        nn((ye) => [...ye, d.c]), __mtRef.current !== "chat" && d.c && d.c.id !== M.current && __setUnread((__u) => __u + 1);\n        break;', 'unread counter')
replace_once('onClick: () => Sl(mt === "chat" ? null : "chat"), children: [r.jsx(p1, { className: "size-5" }), r.jsx("span", { children: "گفتگو" })] })',
             'onClick: () => { __setUnread(0); Sl(mt === "chat" ? null : "chat"); }, children: [r.jsx(p1, { className: "size-5" }), r.jsx("span", { children: "گفتگو" }), __unread > 0 && mt !== "chat" && r.jsx("span", { className: "hn-badge", "aria-label": `${__unread} پیام تازه`, children: __unread })] })', 'chat unread badge')
replace_once('r.jsx("p", { className: "hn-bubble", dir: "auto", children: d.text })', 'r.jsx(__HnChatText, { text: d.text })', 'chat linkify')
replace_once('r.jsx(__HnStatus, { wsUp: __wsUp, rtt: __rtt, lk: __lk, lq: __lq, mode: W.current, e2ee: xa, busy: __busy, level: te, onRefresh: __refresh })',
             'r.jsx(__HnStatus, { wsUp: __wsUp, rtt: __rtt, lk: __lk, lq: __lq, mode: W.current, e2ee: xa, busy: __busy, level: te, onRefresh: __refresh }), r.jsxs("button", { type: "button", className: "hn-btn hn-palette-btn", "aria-label": "فرمان‌های جلسه (Ctrl+K)", "aria-keyshortcuts": "Control+K", title: "فرمان‌های جلسه (Ctrl+K)", onClick: () => window.dispatchEvent(new Event("hn-palette")), children: [r.jsxs("svg", { viewBox: "0 0 24 24", width: 18, height: 18, fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [r.jsx("path", { d: "M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3" })] }), r.jsx("span", { className: "sr-only", children: "فرمان‌ها" })] }),', 'palette trigger')
replace_once('children: [r.jsx(__HnAskHost, {}), r.jsx(__HnAudioSink, { peers: qe, selfId: M.current }), __ended &&',
             'children: [r.jsx(__HnAskHost, {}), r.jsx(__HnPalette, { items: [{ id: "mic", label: je ? "خاموش‌کردن میکروفون" : "روشن‌کردن میکروفون", group: "رسانه", key: "m", disabled: !Fe && (!ft.microphone || !pa.microphone), run: Lu }, { id: "cam", label: xe ? "خاموش‌کردن دوربین" : "روشن‌کردن دوربین", group: "رسانه", key: "v", disabled: !Fe && (!ft.camera || !pa.camera), run: Vu }, { id: "share", label: ze ? "توقف اشتراک صفحه" : "اشتراک صفحه", group: "رسانه", key: "s", disabled: !Fe && (!ft.screenShare || !pa.screenShare), run: Rl }, { id: "hand", label: Ae ? "پایین‌آوردن دست" : "بالابردن دست", group: "رسانه", key: "h", run: ki }, { id: "board", label: et === "board" ? "نمای شرکت‌کنندگان" : "تختهٔ سفید", group: "نما", key: "b", disabled: !ft.whiteboard && !Fe, run: Qi }, { id: "chat", label: "گفتگو", group: "پنل‌ها", key: "c", run: () => { __setUnread(0); Sl(mt === "chat" ? null : "chat"); } }, { id: "people", label: "افراد", group: "پنل‌ها", key: "p", run: () => Sl(mt === "people" ? null : "people") }, { id: "settings", label: "تنظیمات میزبان", group: "پنل‌ها", key: "g", disabled: !Fe, run: () => Sl(mt === "settings" ? null : "settings") }, { id: "invite", label: "کپی لینک دعوت", group: "جلسه", key: "l", run: Qn }, { id: "refresh", label: "تازه‌سازی اتصال", group: "جلسه", key: "r", run: __refresh }, { id: "theme", label: "تغییر تم روشن/تیره", group: "ظاهر", key: "t", run: () => { __hnToggleTheme(); } }, { id: "leave", label: "خروج از جلسه", group: "جلسه", key: "q", danger: true, run: X }] }), r.jsx(__HnTileMenu, { host: Fe, peers: qe, selfId: M.current, onBlock: kn, onRemove: fn, notify: (__m) => { St(__m); setTimeout(() => St((__x) => __x === __m ? "" : __x), 2500); } }), r.jsx(__HnAudioSink, { peers: qe, selfId: M.current }), __ended &&', 'palette and tile menu')
replace_once('"aria-label": je ? "خاموش‌کردن میکروفون" : "روشن‌کردن میکروفون",', '"aria-label": je ? "خاموش‌کردن میکروفون" : "روشن‌کردن میکروفون", "aria-keyshortcuts": "M",', 'shortcut mic')
replace_once('"aria-label": xe ? "خاموش‌کردن دوربین" : "روشن‌کردن دوربین",', '"aria-label": xe ? "خاموش‌کردن دوربین" : "روشن‌کردن دوربین", "aria-keyshortcuts": "V",', 'shortcut cam')
replace_once('"aria-label": ze ? "توقف اشتراک صفحه" : "اشتراک صفحه",', '"aria-label": ze ? "توقف اشتراک صفحه" : "اشتراک صفحه", "aria-keyshortcuts": "S",', 'shortcut share')
replace_once('"aria-label": "تخته سفید", "aria-pressed": et === "board",', '"aria-label": "تخته سفید", "aria-keyshortcuts": "B", "aria-pressed": et === "board",', 'shortcut board')
replace_once('"aria-label": Ae ? "پایین‌آوردن دست" : "بالابردن دست",', '"aria-label": Ae ? "پایین‌آوردن دست" : "بالابردن دست", "aria-keyshortcuts": "H",', 'shortcut hand')
replace_once('"aria-label": "گفتگو", "aria-pressed": mt === "chat",', '"aria-label": "گفتگو", "aria-keyshortcuts": "C", "aria-pressed": mt === "chat",', 'shortcut chat')
replace_once('"aria-label": "افراد", "aria-pressed": mt === "people",', '"aria-label": "افراد", "aria-keyshortcuts": "P", "aria-pressed": mt === "people",', 'shortcut people')
replace_once('"aria-label": "تنظیمات میزبان", "aria-pressed": mt === "settings",', '"aria-label": "تنظیمات میزبان", "aria-keyshortcuts": "G", "aria-pressed": mt === "settings",', 'shortcut settings')
replace_once('"aria-label": "خروج از جلسه", title: "خروج از جلسه",', '"aria-label": "خروج از جلسه", "aria-keyshortcuts": "Q", title: "خروج از جلسه",', 'shortcut leave')
# lobby inputs: browser autofill / keyboard hints
replace_once('autoFocus: true, placeholder: "مثلاً نازنین", className: "h-11 bg-background" })', 'autoFocus: true, autoComplete: "name", spellCheck: false, enterKeyHint: "next", placeholder: "مثلاً نازنین", className: "h-11 bg-background" })', 'name input hints')
replace_once('r.jsx(il, { value: ve.room, onChange: Re("room"), placeholder: "لینک دعوت یا شناسه", dir: "ltr", className: "h-11 bg-background" })', 'r.jsx(il, { value: ve.room, onChange: Re("room"), placeholder: "لینک دعوت یا شناسه", dir: "ltr", autoComplete: "off", spellCheck: false, inputMode: "url", enterKeyHint: "next", className: "h-11 bg-background" })', 'room input hints')
replace_once('r.jsx(il, { type: "password", dir: "ltr", value: ve.password, onChange: Re("password"), placeholder: P === "create" ? "خالی بگذارید تا ورود فقط با فهرست شما یا تأیید شما باشد" : "خالی بگذارید تا درخواست ورود دهید", className: "h-11 bg-background" })', 'r.jsx(il, { type: "password", dir: "ltr", value: ve.password, onChange: Re("password"), autoComplete: P === "create" ? "off" : "current-password", placeholder: P === "create" ? "خالی بگذارید تا ورود فقط با فهرست شما یا تأیید شما باشد" : "خالی بگذارید تا درخواست ورود دهید", className: "h-11 bg-background" })', 'password autocomplete')
replace_once('r.jsx(il, { type: "password", dir: "ltr", value: ve.code, onChange: Re("code") })', 'r.jsx(il, { type: "password", dir: "ltr", value: ve.code, onChange: Re("code"), autoComplete: "off", spellCheck: false })', 'code input hints')
replace_once('r.jsx(il, { value: ve.title, onChange: Re("title"), maxLength: 60, placeholder: "مثلاً ریاضی پایهٔ نهم", className: "h-11 bg-background" })', 'r.jsx(il, { value: ve.title, onChange: Re("title"), maxLength: 60, autoComplete: "off", spellCheck: false, placeholder: "مثلاً ریاضی پایهٔ نهم", className: "h-11 bg-background" })', 'title input hints')

replace_once('return r.jsxs("div", { className: Gt("meet-tile relative min-h-0 overflow-hidden rounded-2xl", _), children: [X ?',
             'return r.jsxs("div", { className: Gt("meet-tile relative min-h-0 overflow-hidden rounded-2xl", _), onContextMenu: (__e) => { if (!_tid) return; __e.preventDefault(); window.dispatchEvent(new CustomEvent("hn-tile-menu", { detail: { id: _tid, name: f, x: __e.clientX, y: __e.clientY } })); }, children: [X ?', 'tile context menu')

# ---------------------------------------------------------------- write assets with content-hash names (the server caches /assets/* as immutable)
open(os.path.join(WORK, '.app.patched.js'), 'w', encoding='utf8').write(src)
out_tmp = os.path.join(WORK, '.app.min.js')
subprocess.run(ESBUILD_CMD + [os.path.join(WORK, '.app.patched.js'), '--format=esm', '--minify', '--target=es2022', '--charset=utf8',
                '--log-level=warning', f'--outfile={out_tmp}'], check=True)
js = open(out_tmp, 'rb').read()
js_name = 'index-' + hashlib.sha256(js).hexdigest()[:8] + '.js'
css = open(os.path.join(WORK, 'hamneshin-extra.css'), 'rb').read()
css_name = 'hamneshin-extra-' + hashlib.sha256(css).hexdigest()[:8] + '.css'

assets = os.path.join(DIST, 'assets')
for f in os.listdir(assets):
    if re.fullmatch(r'(index-[A-Za-z0-9_-]{8}\.js|hamneshin-extra-[0-9a-f]{8}\.css)', f):
        os.remove(os.path.join(assets, f))
open(os.path.join(assets, js_name), 'wb').write(js)
if not os.environ.get('KEEP_PATCHED'):
    for tmp in ('.app.patched.js', '.app.min.js'):
        os.remove(os.path.join(WORK, tmp))
open(os.path.join(assets, css_name), 'wb').write(css)

index = open(os.path.join(DIST, 'index.html'), encoding='utf8').read()
index = index.replace('<title>اتاق جلسه</title>', '<title>هم‌نشین — کلاس آنلاین</title>')
if 'rel="icon"' not in index:
    index = index.replace('</title>', '</title>\n    <meta name="theme-color" content="#0b0e15" media="(prefers-color-scheme: dark)">\n    <meta name="theme-color" content="#f4f5f7" media="(prefers-color-scheme: light)">\n    <link rel="icon" href="' + FAVICON + '">')
index = re.sub(r'src="/assets/index-[^"]+\.js"', f'src="/assets/{js_name}"', index)
index = re.sub(r'\s*<link rel="stylesheet" crossorigin href="/assets/hamneshin-extra-[^"]+\.css">', '', index)
main_css = next((f for f in os.listdir(assets) if re.fullmatch(r'index-[A-Za-z0-9_-]+[.]css', f)), None)
font_href = ''
if main_css:
    css_text = open(os.path.join(assets, main_css), encoding='utf8').read()
    m_font = re.search(r'/assets/(vazirmatn-arabic-400-normal-[A-Za-z0-9_-]+[.]woff2)', css_text)
    if m_font:
        font_href = '    <link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/' + m_font.group(1) + '">\n'
index = re.sub(r'\s*<link rel="preload" as="font"[^>]*>', '', index)
index = re.sub(r'\s*<meta name="color-scheme"[^>]*>', '', index)
index = re.sub(r'\s*<meta name="description"[^>]*>', '', index)
extra_head = font_href + '    <meta name="color-scheme" content="dark light">\n    <meta name="description" content="هم‌نشین — کلاس آنلاین با تختهٔ سفید، گفتگو، صدا و تصویر">\n'
index = index.replace('</head>', extra_head + f'    <link rel="stylesheet" crossorigin href="/assets/{css_name}">\n  </head>')
open(os.path.join(DIST, 'index.html'), 'w', encoding='utf8').write(index)
print('built', js_name, f'{len(js)//1024} KB', css_name)
