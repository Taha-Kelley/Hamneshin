# Hamneshin Architecture

This document describes the project's internals for anyone who wants to maintain or extend it: layers, modules, data flows, storage, security and tests. For everyday use see [USER_GUIDE.md](USER_GUIDE.md) and for deployment see [DEPLOYMENT.md](DEPLOYMENT.md).

## 1. Overview and goals

Hamneshin is a **self-hosted** online classroom with a **Persian, right-to-left** interface. Design goals:

- **No third-party runtime services**: fonts and scripts are local; LiveKit advertises the server's own public address (`node_ip`) and external STUN/TURN is only used if you configure it yourself.
- **One framework-free Node.js server**: only `ws` and `livekit-server-sdk`; SQLite through the built-in `node:sqlite` module.
- **A single static client bundle**: the compiled React 19 output in `client/dist`, served by the server with gzip/ETag; UI patches in `client-src/build.py` are applied to the readable bundle.
- **Testability**: every user-facing or protocol behaviour has an automated test; in tests LiveKit is simulated with a stub SDK and the browser with fake audio/video devices.

## 2. Layer map

```mermaid
flowchart TB
    subgraph Browser["Browser (client/dist)"]
        UI["React 19 + Base UI + Lucide<br/>helpers.js: __HnPanel, __HnPalette, __HnTileMenu, __HnStatus, __HnGrid, __HnAskHost"]
        WB["wb.jsx: whiteboard (canvas 2D)"]
        LKC["livekit-client SDK<br/>(E2EE, WebRTC)"]
    end
    subgraph Server["Node.js server (server/)"]
        HTTP["HTTP: static files + /api/*<br/>gzip, ETag/304, CSP/CORP"]
        WS["WebSocket /ws<br/>rooms, admission, permissions, chat, board"]
        AUTH["auth.js: SQLite<br/>users, sessions, meetings, attendance, teacher_students"]
        SNAP["rooms.json: room snapshots"]
        LKAPI["livekit-server-sdk: tokens and permissions"]
    end
    SFU["LiveKit SFU (self-hosted) + Redis"]
    UI --> HTTP
    UI --> WS
    UI --> LKC
    LKC <-->|"WebRTC / E2EE"| SFU
    HTTP --> AUTH
    WS --> AUTH
    WS --> SNAP
    WS --> LKAPI
    LKAPI --> SFU
    Caddy["Caddy: automatic HTTPS"] -.-> HTTP
    Caddy -.-> SFU
```

## 3. Module reference

### Server

| File | Responsibility |
| --- | --- |
| `server/server.js` (≈1,350 lines) | HTTP/HTTPS server, static serving with cache/gzip/ETag, `/api/*` routes (login, logout, password change, teacher/student management, reports, attendance), WebSocket server `/ws` (rooms, admission, media, permissions, chat, board, snapshots), rate limiting, security headers, clean shutdown |
| `server/auth.js` (≈420 lines) | `createAuthStore`: SQLite (`node:sqlite`), scrypt hashing, sessions, roles, teacher–student rosters, meetings and attendance, admin bootstrap credential, schema migration |

### Client (readable source in `client-src/`)

| File | Responsibility |
| --- | --- |
| `app.readable.js` (≈10,260 lines) | Readable bundle of the React app (landing page, panel, room, chat, panels) that `build.py` patches and minifies with esbuild |
| `helpers.js` (≈400 lines) | Injected components: `__HnGrid` (tile layout), `__HnQueue` (waiting queue/access requests), `__HnAskHost` and the `__hnAskConfirm`/`__hnAskText` modals, `__HnAudioSink`, `__HnStatus` (status popover), `__HnPanel` (floating panel with drag/resize/position memory), `__HnPalette` (command palette and `?` help), `__HnFloatingMenu`/`__HnTileMenu` (context menu), `__HnChatText` (safe linkification) |
| `wb.jsx` (≈1,080 lines) | The complete whiteboard: canvas drawing, shapes, text, select/edit, undo/redo, pages, pan/zoom canvas, PNG export, keyboard-friendly shape menu, `window.__wbState` for tests |
| `hamneshin-extra.css` (≈735 lines) | Light/dark colour tokens, sign-in page and lobby, room header and dock, tiles, floating panels, palette, menus, board, modals, phone layout, `prefers-reduced-motion`/`prefers-contrast` |
| `build.py` (≈375 lines) | Numbered patches on the bundle + building `wb.jsx` + writing hashed files into `client/dist/assets` + updating `index.html` (font preload, meta tags) |
| `client/dist/` | Ready-to-serve output: `index.html`, `index-*.js`, `index-*.css`, `hamneshin-extra-*.css`, fonts, LiveKit chunks |

### Tests (`server/test/`)

| File | Coverage |
| --- | --- |
| `auth-store`, `auth-migration`, `auth-production` | Account storage, schema migration, production rules |
| `login-and-permissions`, `student-rosters`, `class-permissions-30` | Sign-in, roles, rosters, 30-student class permissions |
| `board-and-queue`, `master-mute`, `bugfixes`, `round2`, `e2ee-admission`, `room-resilience`, `hardening` | Board and queue, hard mute-all, regression bugs, E2EE, connection resilience, hardening |
| `livekit-permissions-stub` | Permission sync with LiveKit through a stub SDK (`stubs/livekit-server-sdk`) |
| `stress-1000`, `stress-500`, `load-100` | 1,000 invalid/unauthorized inputs, 500 connections, 100 connections |
| `ui-e2e`, `ui-deep`, `ui-menus` | Real browser (puppeteer-core + Chrome): full user journey, board and media, smart floating menus |
| `security`, `auth-flow`, `proxy-security` | Legacy suite on port 3001 (needs a separate server) |
| `chaos.mjs` | Network-chaos test with `@sparticuz/chromium` (Linux only, outside `run-all.sh`) |

`run-all.sh` runs the main suites; `run-legacy.sh` runs the port-3001 legacy suite.

## 4. Main flows

### Sign-in and sessions

1. `POST /api/login` with username and password → scrypt check in `auth.js` → session created in the `sessions` table and the `hamneshin_session` cookie (`HttpOnly; SameSite=Lax`).
2. `GET /api/session` returns the current user; if `mustChangePassword` is set the client shows the change-password dialog.
3. `POST /api/auth/password` changes the password, revokes earlier sessions, closes that user's WebSocket connections and creates a fresh session.
4. Management routes (`/api/admin/*`, `/api/teacher/*`) check the role and `mustChangePassword` on every request.

### Creating a room and admission

1. The teacher sends a WebSocket `join` message with `create: true`, name, class title and optional password; the server creates the room, registers the host and sends `welcome` (member IDs, settings, permissions, board state).
2. A student joins with `join` and the room ID/link:
   - on that teacher's roster for the same room → direct entry;
   - otherwise → `join_result` with status `approval_required` and an `admission_request` sent to the host; the host accepts or denies with `admission_decision` and the waiting student is told through `admission_resolved`.
3. Capacity (`MAX_PEERS`), room limit (`MAX_ROOMS`), per-IP connection limit and failed-login throttling are enforced at this stage.

### Media and permissions

1. The server keeps `permissions` (microphone, camera, screen share, chat, board) and room settings for each member.
2. A member asks to turn on microphone/camera/screen share with `permission_request` → the host sees `permission_request` with details → answers with `permission_decision` → the server sends `participant_permissions`, `permission_request_result` and, with LiveKit, syncs the SFU permissions.
3. In LiveKit mode the server uses `livekit-server-sdk` to issue a short-lived token with `roomJoin`/`canPublish`/`canSubscribe` and the allowed sources, and updates token/permissions when permissions change (`media_reset`/`media_state` to sync the client).
4. In development `peer-mesh` mode (no LiveKit and `NODE_ENV != production`), SDP/ICE signalling is relayed between members through the `sig` message; a negotiation watchdog rebuilds stuck connections.

### Whiteboard

- Messages: `pt` (add line/shape/text), `board_edit` (move/resize/rotate/text/reorder/delete), `clear` and `board_page` (pages).
- The server validates: shape type from an allow-list, coordinates inside the extended canvas (`-2..3`), text length ≤ 400, stroke width `0.01..0.4`, per-page object limit (`1500`) and per-member budget; shape ownership is checked for edit/delete and the host has authority over everything.
- The client keeps undo/redo locally (up to 150 steps) and renders it in `wb.jsx`.

### Chat and snapshots

- After checking the `settings.chat` gate, length and control-character cleaning, a `chat` message is broadcast to all members.
- Room changes (board, chat, settings, password, block list) are written to `DATA_DIR/rooms.json` with a short delay (atomic write through a temporary file and `rename`). After a restart the host who owns the room revives it by signing in again; rooms have a 12-hour TTL.

## 5. Storage and data

```text
data/
├── auth.sqlite     # users, sessions, meetings, attendance, teacher_students
├── auth.sqlite-wal # WAL being written (while running)
├── secure          # admin bootstrap credential (scrypt hash after first run)
└── rooms.json      # snapshot of running rooms (12-hour TTL)
```

- SQLite tables: `users` (role, password hash, `must_change_password`), `sessions` (hashed token, expiry), `meetings` (room, owner, title, start time), `attendance` (each member's join/leave), `teacher_students` (each teacher's class roster).
- `data/` is not in git and must stay private; back it up only while the app is stopped.

## 6. Concurrency and timing

- Everything runs on the Node event loop; there are no separate worker threads. Heavy work (scrypt hashing at sign-in) is asynchronous.
- Each socket has a **token bucket** (300 tokens, refill 150 per second) with different message weights: `sig` 0.1, `pt` 0.25 and everything else 1; the connection is closed only after 600 dropped messages.
- A periodic heartbeat closes unresponsive sockets; expired-session pruning runs every hour.
- The reconnect grace period (`GRACE_MS`, default 20 seconds) keeps a member's seat after a short disconnect.
- The server shuts down cleanly on `SIGTERM`/`SIGINT` or the IPC `shutdown` message and writes the snapshot.

## 7. Security and privacy

- **Authentication**: scrypt with salt, constant-time comparison, HttpOnly/SameSite=Lax cookie, session revocation on password change/logout/user removal/admin credential rotation.
- **Authorization**: every `/api/*` route checks the role; every WebSocket message checks room/member ownership and permissions; the host is never restricted by the global switches.
- **Input validation**: JSON objects only, message size limit (64KB), names cleaned of control and direction characters, allow-lists for shapes and types, length limits for text/title/chat.
- **Headers**: CSP (`default-src 'self'`), `X-Content-Type-Options`, `Referrer-Policy`, `Cross-Origin-Resource-Policy: same-origin`, appropriate `Cache-Control` (immutable assets, no-cache HTML), HSTS when TLS or `TRUST_PROXY=1` is active.
- **Rate limiting**: login and room join (failed attempts throttled per IP+account, plus a per-account cap), per-socket token bucket, per-IP connection limit.
- **E2EE**: the key lives in the link fragment (`#e2ee=...`) and never reaches the server; LiveKit only receives a permission token.
- **No telemetry**: neither the server nor the client makes any outbound request to a third-party service (except Let's Encrypt through Caddy for the HTTPS certificate).

## 8. Errors and messages

- The API answers with JSON `{ error: "Persian message" }` and the appropriate status code; the client shows that message in the error bar/toast.
- WebSocket `join_result` messages use specific statuses (`approval_required`, `wrong_password`, `request_sent`, `denied`, `not_found`, `full`, `requests_full`, `host_left`, `room_exists`, `weak_password`, `busy`, `secure_required`, `e2ee_key_required`, `login_required`, `role_required`, `password_change_required`, `media_unavailable`) that the client maps to Persian text.
- Unexpected server errors are logged to the console and do not close connections; the client shows "اتصال قطع شد؛ در حال اتصال مجدد…" ("Connection lost; reconnecting…") and reconnects automatically.

## 9. UI architecture

- **Room shell**: header (`.hn-header`), stage (tile grid or board/screen share), floating bottom dock, panels beside the stage.
- **Injected components in `helpers.js`** with the `__Hn`/`__hn` prefix are injected into the bundle by `build.py` so new features can be added without touching the original React structure:
  - `__HnPanel`: floating panel (`position: fixed`) with header dragging, corner resizing, position saved in `localStorage` (`hn-panel-<name>`), double-click reset, keyboard resizing and `Esc` to close.
  - `__HnPalette`: command palette (`Ctrl/Cmd+K`) with Persian normalisation, keyboard navigation and `?` help.
  - `__HnFloatingMenu`/`__HnTileMenu`: floating context menu with viewport edge flipping and keyboard navigation.
  - `__HnStatus`: network/security status popover anchored under its button.
  - `__HnChatText`: safe message linkification.
- **Theme**: CSS tokens in `hamneshin-extra.css` (`.dark` class on `<html>`), stored in `localStorage` under `meet-theme-v2`.
- **Board (`wb.jsx`)**: a standalone component with canvas 2D; object state in `strokes.current` and undo/redo history; `window.__wbState` for tests.

## 10. Configuration

The full list of variables and defaults is in the [Configuration](../README.md#configuration) section of the README. Architecture notes:

- The four LiveKit variables must be set together; in `production` the API URL must be HTTPS (or loopback) and the secret at least 32 characters.
- `MAX_PEERS` defaults to 100 with LiveKit and 12 without it.
- `DEV_ADMIN_BYPASS=1` and `MESH_MEMBER_MEDIA` are for development/tests only.

## 11. Extension points

- **New palette command**: in `build.py` (section 16) extend the palette's `items` array (id, label, group, key, run) and add the button's `aria-keyshortcuts` if needed; then run `python3 build.py`.
- **New WebSocket message**: in `server/server.js` add the message type in the `ws.on('message')` path with validation, and handle it in `app.readable.js` (or a `build.py` patch); write a protocol test in `server/test/`.
- **New test**: create a `server/test/<name>.mjs` file following the `ok(...)`/`PASS`/`FAIL` pattern and add it to `test/run-all.sh` and CI.
- **UI change**: in `client-src` add a patch in `build.py` (with `replace_once` and a label), write the CSS in `hamneshin-extra.css`, build, and refresh the `docs/screenshots/` images.

## 12. Verification status and limitations

Tested (30 December 2026, Windows 11, Node 24.13.1, stable Chrome with fake audio/video devices):

- Full suite on this exact tree: 378 checks in the main suite (including 66 `ui-menus` checks, 107 `ui-deep` checks, 31 `ui-e2e` checks) + 66 checks in the legacy suite = **444 PASS, zero FAIL**.
- `stress-1000`: 1000/1000 invalid/unauthorized inputs.
- Deployment-bundle `smoke` test: gzip (JavaScript 430,580 bytes → 132,844 bytes), ETag/304 and raw-version serving.

Not tested:

- Real LiveKit with real audio and E2EE on a Linux server; the tests only cover the stub SDK and Chrome's fake devices.
- Running Docker/Caddy/TLS on a real Linux server and the `chaos.mjs` test.
- Simultaneous calls from several real devices on different networks and a 100-stream media capacity measurement.
