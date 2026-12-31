# Hamneshin

**Self-hosted, Persian-first online classroom with zero third-party runtime services.** A teacher creates a room, shares an invite link, and manages audio, video, the collaborative whiteboard and chat from the students' browsers — while accounts, attendance and all data stay on your own server.

Built with **Node.js · WebSocket · LiveKit SFU · React 19 · Caddy · Docker**, designed and developed by **[Taha-Kelley](https://github.com/Taha-Kelley)**.

[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/Node.js-22.13%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![CI](https://github.com/Taha-Kelley/Hamneshin/actions/workflows/ci.yml/badge.svg)](https://github.com/Taha-Kelley/Hamneshin/actions/workflows/ci.yml)

<table>
<tr>
<td width="50%"><img src="docs/screenshots/dark_landing.png" alt="Hamneshin landing page — dark theme"></td>
<td width="50%"><img src="docs/screenshots/light_landing.png" alt="Hamneshin landing page — light theme"></td>
</tr>
<tr>
<td align="center">Create-class page — dark theme</td>
<td align="center">Create-class page — light theme</td>
</tr>
</table>

## Why Hamneshin

- **Zero third-party runtime dependencies**: fonts (Vazirmatn and Geist Mono) and every script are bundled; LiveKit advertises your own server's public address directly, so no external STUN/TURN server (such as Google's STUN) is ever contacted.
- **Real classes over a LiveKit SFU**: up to 100 participants per room (configured limit; real capacity depends on your server and bandwidth), with optional media E2EE whose key lives in the `#e2ee=...` fragment of the invite link and is never sent to the server.
- **Full host control**: admission queue, per-teacher student rosters, individual microphone/camera/screen-share/chat/whiteboard permissions, and room-wide master switches that act as a hard mute-all and revoke every individual exception.
- **Complete whiteboard**: smooth pen, 9 shapes, Persian/English text with automatic bidi, select/move/resize/rotate, eraser, real undo/redo, pannable and zoomable canvas, up to 50 pages, PNG export and a view-only mode for students.
- **Smart floating menus**: command palette (`Ctrl/Cmd+K`) with Persian search, single-key shortcuts bound to physical key codes (they work on a Persian keyboard layout too), draggable/resizable floating panels that remember their place, a participant tile context menu, a status popover anchored to its button, and full-width mobile sheets.
- **Security and privacy**: scrypt password hashes in SQLite, HttpOnly sessions, forced first-login password change, CSP/CORP headers, message and login rate limits, session revocation on password change/logout/account removal, and strict validation of signalling, whiteboard and chat input.
- **One-command deployment**: `docker compose up -d --build` with LiveKit, Redis, Caddy (automatic HTTPS) and the app itself; IP-only and Windows trial setups are documented too.
- **444 automated checks**: 378 checks in the main suite (including 66 real-browser checks for the floating menus and 107 for the whiteboard) plus 66 checks in the legacy suite — all run and passing on this exact source tree.

## Promo video

A 2:11 Persian promo film (1080p, 30 fps, music-only soundtrack with on-screen subtitles) built with Remotion from real screenshots of the running app:

[![Hamneshin promo video](promo/poster.png)](promo/hamneshin-promo.mp4)

- **[Watch / download the promo video](promo/hamneshin-promo.mp4)** — also attached to the [v1.0.0 release](https://github.com/Taha-Kelley/Hamneshin/releases/tag/v1.0.0)
- **[Promo folder](promo/README.md)** — scene-by-scene overview, comparison framing and accuracy notes

## Interface overview

<table>
<tr>
<td width="50%"><img src="docs/screenshots/dark_room.png" alt="Meeting room — dark theme"></td>
<td width="50%"><img src="docs/screenshots/light_room.png" alt="Meeting room — light theme"></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/dark_whiteboard.png" alt="Collaborative whiteboard"></td>
<td width="50%"><img src="docs/screenshots/light_whiteboard.png" alt="Collaborative whiteboard — light theme"></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/dark_people_panel.png" alt="Floating people panel with waiting queue and access request"></td>
<td width="50%"><img src="docs/screenshots/dark_floating_chat.png" alt="Floating chat panel"></td>
</tr>
</table>

<table>
<tr>
<td width="33%"><img src="docs/screenshots/dark_command_palette.png" alt="Command palette opened with Ctrl+K"></td>
<td width="33%"><img src="docs/screenshots/dark_tile_context_menu.png" alt="Participant tile context menu"></td>
<td width="33%"><img src="docs/screenshots/dark_shape_menu.png" alt="Whiteboard shape menu"></td>
</tr>
<tr>
<td align="center">Command palette</td>
<td align="center">Tile context menu</td>
<td align="center">Keyboard-friendly shape menu</td>
</tr>
</table>

<table>
<tr>
<td width="25%"><img src="docs/screenshots/mobile_room.png" alt="Meeting room on a phone"></td>
<td width="25%"><img src="docs/screenshots/mobile_chat_sheet.png" alt="Chat sheet on a phone"></td>
<td width="25%"><img src="docs/screenshots/dark_shortcuts_help.png" alt="Keyboard shortcuts sheet"></td>
</tr>
<tr>
<td align="center">Phone layout</td>
<td align="center">Chat sheet on a phone</td>
<td align="center">Shortcuts help (`?`)</td>
</tr>
</table>

The interface is Persian and right-to-left by design; the screenshots above are real captures from the test suite.

## Architecture

```mermaid
flowchart LR
    B["Teacher / student browser<br/>(React 19 + LiveKit client)"] -- "HTTPS: pages and API<br/>WSS: signalling, chat, board" --> N["Node.js server<br/>server.js + auth.js"]
    N -- "short-lived JWT + permissions" --> L["LiveKit SFU<br/>(self-hosted)"]
    B <-- "audio and video (WebRTC / E2EE)" --> L
    L --- R["Redis<br/>(LiveKit state)"]
    N --- S[("SQLite: accounts, attendance<br/>rooms.json: room snapshots")]
    C["Caddy<br/>automatic HTTPS"] -. "reverse proxy" .-> N
    C -. "/rtc" .-> L
```

- **Node.js server** (`server/server.js`, `server/auth.js`): authentication and sessions, rooms, admission queue, media permissions, chat and whiteboard relay, room snapshots, and static file delivery with gzip/ETag.
- **LiveKit SFU**: the real audio/video path in production; the server issues and syncs tokens and permissions through the official SDK. For local development without LiveKit, a direct `peer-mesh` mode is available (never in `production`).
- **Client** (`client/dist`): the compiled React bundle served by the server; the readable bundle and its patch pipeline live in `client-src/`.

## Features

| Area | What it does |
| --- | --- |
| Accounts and roles | Admin, teacher and student; accounts are created with an initial password that must be changed at first sign-in; each teacher has a student roster |
| Admin panel | Create and manage teachers and students, class reports for all teachers, attendance |
| Teacher panel | Student roster, class reports with each student's attendance duration, password change |
| Student panel | "My attendance" (recorded sessions and absences), password change |
| Creating a room | Optional class title (up to 60 characters), optional room password, optional server-wide access code, invite link carrying the E2EE key |
| Admission | Roster students join directly; other students wait in the admission queue until the host accepts or denies them; optional room password and open-entry switch for other accounts |
| Host controls | Room-wide switches for chat, microphone, camera, screen sharing, whiteboard writing and open entry, per-member exceptions, hard mute-all semantics, member removal with an in-app confirmation dialog |
| Media | LiveKit SFU with E2EE, screen sharing, hand raise, network and security status in a popover |
| Whiteboard | Pen, 9 shapes, text, select/move/resize/rotate, eraser, real undo/redo, pan/zoom canvas, 50 pages, PNG export, view-only mode |
| Chat | Room chat gated by the host, safe `http/https` links, unread message counter |
| Menus | Command palette, single-key shortcuts, `?` help, floating panels, tile context menu, shape menu |
| Persistence | Room snapshots (board, chat, settings) with a 12-hour TTL; when the host returns, the room is revived |
| Delivery | gzip, ETag/304, in-memory static cache, `perMessageDeflate`, proxy-friendly timeouts, security headers |

## Requirements

| | Minimum | Recommended |
| --- | --- | --- |
| Class server | 64-bit Linux with Docker Engine and the Docker Compose plugin | 4 CPU cores and 8 GB RAM for small classes |
| Without Docker (trial) | Node.js **22.13** or newer (for `node:sqlite`) | Node.js 22 LTS or 24 |
| User browser | A current Chrome, Edge, Firefox or Safari | Desktop Chrome/Edge or a phone |
| Domain (real deployment) | A DNS name whose `A` record points to the server's static IP | — |

Microphone, camera and screen sharing only work over **HTTPS** or `localhost`.

## Quick start

### A) Local trial on your own machine (no Docker, no LiveKit)

```bash
cd server
npm ci --omit=dev
BIND_HOST=127.0.0.1 PORT=3000 node server.js
```

- The first run creates an administrator account and prints `username: admin` and a temporary password **once** in that terminal.
- Open `http://localhost:3000` → **ورود کاربران** (user sign-in) → sign in as admin → create a teacher and students in the panel.
- Sign each person in from a separate browser window (or InPrivate); the teacher creates a room and shares **کپی لینک دعوت** (copy invite link).
- In this mode media flows directly between browsers (`peer-mesh`); use LiveKit for a real class.

### B) Real class deployment on a Linux server (Docker + LiveKit + Caddy)

```bash
cp .env.example .env
# set DOMAIN and PUBLIC_IP, and create LIVEKIT_API_SECRET with: openssl rand -hex 32
cp secure.example data/secure      # put a random 12+ character admin password in it
chmod 700 data && chmod 600 data/secure
docker compose up -d --build
curl https://YOUR_DOMAIN/readyz    # should report "media":"livekit-sfu"
```

Full step-by-step guide (ports, firewall, IP-only mode, Windows): [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

### C) Rebuilding the client (optional)

```bash
npm i -g esbuild          # once; or ESBUILD="npx esbuild" python3 build.py
cd client-src && python3 build.py
```

`build.py` applies the UI patches to `app.readable.js` and writes new content-hashed files into `client/dist/assets`. Details: [client-src/README.md](client-src/README.md).

## Using the app

| Page | What you can do |
| --- | --- |
| Landing page | **ساخت اتاق** (create room: your name, class title, optional room password) or **ورود به اتاق** (join with an invite link/ID); **ورود کاربران** opens the sign-in form for admins, teachers and students |
| Hamneshin panel | Manage teachers/students (admin), student roster (teacher), class reports and attendance durations, "My attendance" (student), change password |
| Meeting room | Participant tiles or the whiteboard; bottom dock: microphone, camera, present, board, raise hand, chat, people, manage (host), leave |
| People panel | Admission queue, access requests, block/allow each member's microphone and camera, remove a member |
| Whiteboard | Top toolbar: select, pen, eraser, text, shapes, pan; bottom: clear page, PNG export, board theme, zoom, pages |
| Phone layout | The same dock and panels as full-width sheets; the whiteboard toolbar wraps so every tool stays reachable |

Full user guide: [docs/USER_GUIDE.md](docs/USER_GUIDE.md).

## Shortcuts and floating menus

| Key | Action | Key | Action |
| --- | --- | --- | --- |
| `Ctrl/Cmd+K` | Open the command palette | `M` | Toggle microphone |
| `?` | Shortcuts help | `V` | Toggle camera |
| `C` | Toggle chat | `S` | Start/stop screen sharing |
| `P` | Toggle people panel | `H` | Raise/lower hand |
| `G` | Host settings | `B` | Whiteboard / participant view |
| `L` | Copy invite link | `R` | Refresh connection |
| `T` | Toggle light/dark theme | `Q` | Leave the room |

- Shortcuts are bound to **physical key codes**, so they work on a Persian keyboard layout too; they are disabled while typing in inputs or while a modal is open.
- The chat, people and host-settings panels float above the stage: drag them by the header, resize from the bottom corner (or with the arrow keys on the resize grip), and each panel remembers its place in that browser. Double-click the header to reset it; `Esc` closes it.
- Right-click any participant tile: **copy name** for everyone, and for the host **block/unblock microphone**, **block/unblock camera** and **remove from session**.
- The whiteboard shape menu works with the keyboard (`↑↓/Home/End`, `Esc` returns focus to the shapes button) and flips inside the viewport near screen edges.

## Configuration

Server environment variables (in `.env` or the container environment):

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3000` | Server listen port |
| `BIND_HOST` | `0.0.0.0` (`127.0.0.1` with `TRUST_PROXY=1`) | Listen address |
| `NODE_ENV` | — | `production` enables strict rules (HTTPS, LiveKit, admin password checks) |
| `LIVEKIT_URL` | — | WebSocket URL handed to browsers; must be `wss://` in production |
| `LIVEKIT_API_URL` | — | API control URL; HTTPS (or `http://127.0.0.1`) in production |
| `LIVEKIT_API_KEY` / `LIVEKIT_API_SECRET` | — | LiveKit key and secret; all four LiveKit variables must be set together |
| `MAX_PEERS` | `100` with LiveKit, `12` without | Per-room participant limit (2–100) |
| `MAX_ROOMS` | `200` | Concurrent rooms limit |
| `MAX_CONN_PER_IP` | `100` | Concurrent connections per IP |
| `GRACE_MS` | `20000` | Reconnect grace period after a short disconnect |
| `ACCESS_CODE` | empty | Optional server-wide access code |
| `ALLOWED_ORIGINS` | empty | Comma-separated allowed origins (behind a proxy) |
| `TRUST_PROXY` | — | `1` trusts `X-Forwarded-*` from loopback |
| `TLS_CERT` / `TLS_KEY` | — | Direct HTTPS without Caddy |
| `DATA_DIR` | `server/data` | Data folder (SQLite, `secure`, `rooms.json`) |
| `SECURE_FILE` | `DATA_DIR/secure` | Admin bootstrap credential file |
| `ICE_SERVERS` | `[]` | JSON array of self-hosted ICE servers (mesh mode only) |
| `TURN_URLS` / `TURN_SECRET` | empty | Optional self-hosted TURN (mesh mode only) |
| `MESH_MEMBER_MEDIA` | off in production | In development, `0` disables direct member media |
| `DEV_ADMIN_BYPASS` | — | Development/tests only; never use in production |

`docker-compose.yml` variables (for Caddy and LiveKit): `DOMAIN`, `PUBLIC_IP`, `CADDYFILE` (default `Caddyfile`; `Caddyfile.ip` or `Caddyfile.ip-selfsigned` for IP-only mode), `TURN_ENABLED`, `LIVEKIT_USE_EXTERNAL_IP`.

## Data layout on disk

```text
Hamneshin/
├── server/                  # Node.js server (signalling, auth, static files)
│   ├── server.js
│   ├── auth.js              # SQLite, scrypt, sessions, rosters and attendance
│   ├── package.json
│   └── test/                # 24 Node test files (protocol, real browser, legacy; chaos is Linux-only)
├── client/dist/             # Compiled client (index.html + hashed assets)
├── client-src/              # Readable bundle and build.py to rebuild the client
├── docs/                    # Guides, architecture, change notes and screenshots
├── data/                    # Runtime data (not in git; only .gitkeep)
│   ├── auth.sqlite          # Accounts, rosters, attendance
│   ├── secure               # Hashed admin credential
│   └── rooms.json           # Snapshot of running rooms (12-hour TTL)
├── Dockerfile
├── docker-compose.yml       # app + livekit + redis + caddy
├── Caddyfile, Caddyfile.ip, Caddyfile.ip-selfsigned
├── .env.example
└── secure.example
```

Do not copy `data/` from another environment, and take backups only while the app is stopped.

## Security and privacy

- **Everything runs on your server**: no CDN, no online fonts, no Google STUN. The only external service is Let's Encrypt for the Caddy HTTPS certificate (not even that in self-signed mode).
- Passwords are stored with **scrypt**; sessions are `HttpOnly; SameSite=Lax` cookies and are revoked on password change, logout, account removal or admin credential rotation.
- The **E2EE key** lives only in the `#e2ee=...` fragment of the invite link and is never sent to the server; share invite links only with intended participants.
- Per-socket message rate limiting with different weights for signalling, pen strokes and control messages, login and room-join throttling, strict validation of SDP/shapes/text/names, and stripping of control and direction-override characters from names.
- Vulnerability reporting: [SECURITY.md](SECURITY.md).

## Testing and quality

```bash
cd server
bash test/run-all.sh        # protocol + real-browser + legacy suites (needs Chrome)
```

Real results on this exact source tree (30 December 2026, Windows 11, Node 24.13.1, stable Chrome with fake audio/video devices):

| Suite | Checks |
| --- | --- |
| `ui-menus.mjs` — smart floating menus in a real browser | 66 PASS |
| `ui-deep.mjs` — whiteboard, media and permissions in a real browser | 107 PASS |
| `ui-e2e.mjs` — full admin/teacher/student journey in a real browser | 31 PASS |
| Protocol tests (15 files: auth, rooms, permissions, hardening, resilience, …) | 174 PASS |
| `stress-1000.mjs` — 1,000 invalid/unauthorized protocol inputs | 1000/1000 |
| Legacy suite on port 3001 (5 files: `auth-flow`, `security`, `proxy-security`, `load-100`, `stress-500`) | 66 PASS |
| **Total** | **444 PASS, zero FAIL** |

- Tests need no private data or network access; LiveKit is simulated with a stub SDK in `server/test/stubs/`.
- **Not verified**: real LiveKit audio/video and E2EE on a Linux server, Docker/Caddy/TLS on a real server, `chaos.mjs` (Linux-only with `@sparticuz/chromium`), and simultaneous calls from multiple real devices on different networks. Take a test call on the target server before a real class.
- CI (`.github/workflows/ci.yml`) runs the same suites on `ubuntu-latest` with Node 22 and 24.

## Project structure

```text
.
├── README.md                 # This file
├── CHANGELOG.md              # Release history (Keep a Changelog)
├── CONTRIBUTING.md           # Contributing guide and test commands
├── SECURITY.md               # Security policy and vulnerability reporting
├── NOTICE, CITATION.cff      # Credits and citation metadata
├── LICENSE                   # Apache License 2.0
├── docs/
│   ├── USER_GUIDE.md         # User guide (roles, room, whiteboard, menus)
│   ├── ARCHITECTURE.md       # Architecture, modules, data flows, tests
│   ├── DEPLOYMENT.md         # Linux deployment guide
│   ├── IP-ONLY.md            # Running without a domain (static IP only)
│   ├── WINDOWS.md            # Trial run on Windows
│   ├── FIXES.md              # Operational-phase analysis and fixes
│   ├── CHANGES-v3.md         # Version 3 changes (whiteboard, queue, layout)
│   ├── CHANGES-v4.md         # Version 4 and round three (floating menus)
│   └── screenshots/          # Real interface screenshots
├── server/                   # Server and tests
├── client/                   # Compiled client
├── client-src/               # Readable source and build.py
└── .github/workflows/ci.yml  # CI
```

## Documentation

- [User guide](docs/USER_GUIDE.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Linux server deployment](docs/DEPLOYMENT.md)
- [IP-only mode](docs/IP-ONLY.md) · [Trial run on Windows](docs/WINDOWS.md)
- [Operational-phase fixes](docs/FIXES.md)
- [Version 3 changes](docs/CHANGES-v3.md) · [Version 4 and round three changes](docs/CHANGES-v4.md)
- [Client source and build.py](client-src/README.md)
- [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)

## Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| `Client not built. Run: cd client && npm run build` | `client/dist` is missing next to `server/` | Extract the complete bundle or rebuild the client with `client-src/build.py` |
| `LIVEKIT_API_SECRET must be a random value of at least 32 characters` | Default or short secret in production | Run `openssl rand -hex 32` and set the value in `.env` |
| `LIVEKIT_API_URL must use HTTPS in production` | Non-loopback control URL without HTTPS | Use `LIVEKIT_API_URL=https://...` or `http://127.0.0.1:7880` |
| Server refuses to start because of `CHANGE_ME` in `data/secure` | The example password is still in place | Put a random 12+ character password in `data/secure` |
| Microphone/camera does not work | The page is open over plain HTTP (not localhost) | Use HTTPS or `http://localhost:3000` |
| «ابتدا گذرواژهٔ اولیه را تغییر دهید» ("change the initial password first") | The account has not replaced its first password yet | Sign in with that account and complete the password change |
| «نشست ورود باطل شد» ("session was revoked") | The same account changed its password elsewhere or was removed | Refresh the page and sign in again |
| The room is empty after the teacher refreshes | The room snapshot expired (12 hours) or `data/` was wiped | Create the room again; back up `data/` |
| No audio/video in mesh mode | Firewall or restrictive network; or `MESH_MEMBER_MEDIA=0` | Configure LiveKit for real classes |

## Roadmap and limitations

- Real LiveKit audio/video and E2EE on the target server, plus a 100-stream capacity measurement (tests only cover a stub SDK and Chrome's fake media devices).
- Full Docker/Caddy/TLS deployment on a real Linux server and the `chaos.mjs` network-chaos test.
- Long-press context menu on touch devices, edge snapping for floating panels and layout presets.
- Two-factor sign-in (TOTP) for admins/teachers and a session list with revocation.
- Chat message editing/replying, an unread divider and persisted class chat history.
- Whiteboard layers/groups, SVG/PDF export and collaborative presence cursors.
- axe-core in CI, precompressed brotli assets and client code splitting.

## License and credits

- License: [Apache License 2.0](LICENSE) — Copyright 2026 Taha Kelley.
- Third-party libraries and components: [NOTICE](NOTICE).
- Citation metadata: [CITATION.cff](CITATION.cff).
