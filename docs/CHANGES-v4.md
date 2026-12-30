# Hamneshin — Version 4: interface redesign, security hardening and removal of external-server dependencies

This document summarises the changes, analyses and tests of this round. Everything below has been applied to the bundle itself; the tests were run with Node 22 on Windows and in a real Chrome browser. The untested items are listed honestly at the end.

## 1) Zero dependency on external servers

Previously the server in peer-mesh mode used Google's STUN (`stun:stun.l.google.com:19302`) by default and LiveKit discovered its public address through STUN too. Both were removed:

- `server/server.js`: the default ICE list is empty and is only read from `ICE_SERVERS` (JSON); there is no third-party address in the code.
- `docker-compose.yml`: LiveKit is configured with `node_ip: ${PUBLIC_IP}` and `use_external_ip: ${LIVEKIT_USE_EXTERNAL_IP:-false}` so it takes the public address directly from `.env` and does not need STUN. The variables `ICE_SERVERS`, `TURN_URLS` and `TURN_SECRET` are also passed to the app container so you can introduce your own internal TURN/ICE if needed (empty by default).
- `.env.example` was rewritten: `PUBLIC_IP` was added and TURN/ICE examples are optional and commented out.
- On the client side there is no external resource: fonts (Vazirmatn, Geist Mono), the LiveKit SDK, icons, CSS and JS are all served by the server itself and the `favicon` is inline SVG (`data:`) in `index.html`. The `Content-Security-Policy` header also allows no domain other than the server itself (and its own LiveKit origin when enabled).

Result: in LiveKit mode no outbound request is made to external STUN/TURN/CDN/fonts; in peer-mesh mode too, if `ICE_SERVERS` is empty there is no external ICE server involved (direct connection on the same network/internet with NAT traversal without STUN; for strict networks you can configure your own internal TURN).

## 2) Server security and stability (`server/server.js`, `server/auth.js`)

- **Stricter CSP**: `connect-src 'self'` instead of a free `ws: wss:` (plus the server's own LiveKit origin), `worker-src 'self' blob:`, `form-action 'self'`, `frame-src 'none'`; the new `Cross-Origin-Resource-Policy: same-origin` header; and `Strict-Transport-Security` when TLS or `TRUST_PROXY=1` is active.
- **Account-level login throttling**: in addition to the existing limits (6 attempts per minute per IP+username and 120 requests per minute per IP), a cap of 30 failed attempts per minute per account across all addresses is enforced so a distributed attack from several IPs cannot guess one account either.
- **Rejecting non-object bodies**: `requestJson` rejects any non-object JSON (array, number, `null`) with 400.
- **Messages after leaving/removal**: `dropPeer` sets `peer.dropped = true` and `peer.ws = null` in addition to closing the connection; the message handler ignores any message from a removed or exited peer. The `bye` message keeps the socket before `dropPeer` so the goodbye reply is sent correctly.
- **Removal independent of the SFU**: `remove_peer` removes the member on the server at that moment and closes their socket with code 4005, and removal from LiveKit happens asynchronously without affecting the result; an SFU failure or slowdown no longer blocks removal (test: SFU returning a 500 error).
- **Safe admission (`admit`)**: the host seat is claimed with `claimedHost`/`previousHost` and a `releaseSeat()` function restores the exact previous state on error (for example a LiveKit token issuance failure); `welcome` carries an explicit `hostSeat` flag and `peer.dropped` starts as `false`.
- **LiveKit capacity**: the SFU room is created/revived with `maxParticipants = MAX_PEERS + 2` so the two extra admin/teacher seats (per `seatLimitFor`) are accepted inside LiveKit too.
- **Input cleaning**: chat messages pass through `cleanText` (removing control characters) and the class title is cleaned with `cleanTitle` and limited to 60 characters (removing control and bidirectional characters). The title is preserved in room creation, snapshots, restore from disk and `welcome`.
- **Dormant rooms**: a student who enters a dormant room before the host gets `join_result {status:'not_found', dormant:true}` (instead of a vague error) and the host/admin wakes that room with the correct E2EE key. A dormant room does not wake with a different E2EE key (`e2ee_key_required`) and a media issuance error during revival returns `media_unavailable`.
- **Clean shutdown via IPC**: the server accepts a `shutdown` message from the parent process (container/test), calls `process.disconnect()`, stops the heartbeat timer, closes `wss` and `server` and exits with code 0 (with a 3-second fallback timer). This also gives clean shutdown on Windows, where SIGTERM cannot be caught.
- **Session pruning**: `auth.pruneSessions()` runs hourly to collect expired sessions in SQLite.

## 3) Client and interface

- **Full appearance redesign** (`client-src/hamneshin-extra.css`, about 700 lines):
  - Fresh colour tokens for dark and light themes, accent themes (default blue, purple, green, orange, pink) with matching text colours.
  - A glassy, minimal sign-in/lobby page: a two-column card with an introduction section, "Create room / Join room" tabs, clean fields, a full-width primary button, feature chips and a closing note.
  - Room: a new header with a logo, class title and subtitle ("2 people in the session · host"), a copy-invite-link button, network/security status indicators, a floating control dock with gentle semantic tints (red leave, soft red muted microphone/camera, distinct active state for board and presentation), video tiles with soft borders and a centred avatar, glass side panels, chat bubbles, the waiting queue, the entry-requests banner, a whiteboard with a glass toolbar, and a phone layout (icon-only dock, full-width panel).
  - The control dock fits on a phone without horizontal scrolling (all 8 or 9 buttons including "Leave" are visible within 390 pixels) and labels are only shown on larger displays.
  - Respects `prefers-reduced-motion` and `@supports not (color: mix)` for older browsers.
- **In-app modals**: `__HnAskHost` / `__hnAskConfirm` / `__hnAskText` in `helpers.js` replaced the browser's native `confirm()` and `prompt()`: removing a member, deleting a teacher, deleting a student, temporary password and clearing the board. If the modal host is not installed it falls back to the previous behaviour.
- **Class name**: an optional "class name" field in the create/join form (for example "Grade 9 math") shown in the room header and page title; the server cleans it and limits it to 60 characters.
- **Real panel bug fixes**:
  - A teacher/admin who signed in with a temporary password and changed it in the panel was left with an empty page (the internal tab stayed on `"password"`). Now the panel opens on its real tab.
  - Until the temporary password is changed, the panel no longer calls `/api/students` and `/api/meetings` (two 403 errors removed from the console).
- **Dormant-room experience**: the student sees "the class is not open yet" and automatically retries every 4 seconds until the host opens the class.
- **Browser details**: the title "هم‌نشین — کلاس آنلاین" ("Hamneshin — online class"), `theme-color` for light/dark and an inline favicon.
- **Build**: `build.py` handles an `esbuild` path containing spaces correctly and applies the new patch sections (modals, class title, panel bug fix, metadata) to the bundle. Final output: `index-43db40dc.js` and `hamneshin-extra-122cd100.css`.

## 4) Tests and real results

New tests:

- **`server/test/hardening.mjs`** (21 checks, all PASS): title cleaning and truncation, members receiving the title, rejection of messages after leaving/removal, chat cleaning, clean IPC shutdown, dormant room and revival with title and board, rejection of non-object JSON with 400, CSP/CORP headers, the 6-attempt limit per IP+user and the global account limit, and LiveKit mode with a stub API (empty ICE, `maxParticipants=6`, removal with a broken SFU, clean shutdown, rejection of a different E2EE key for a dormant room).
- **`server/test/security.mjs`** (rewritten, 44 checks PASS): with real admin/teacher/student accounts, room password, admission queue, capacity limit and access-code throttle; it no longer uses the unauthenticated development path.
- **`server/test/ui-e2e.mjs`** (31 checks PASS in real Chrome with puppeteer-core): creating teacher/student, signing in with a temporary password and the forced change, the teacher panel, creating a class with a name and showing it in the header, the invite link, a roster student joining, two-way chat, microphone request and host approval (with fake devices), the host turning the microphone on/off, two-way whiteboard with a real canvas change, the admission queue for a stranger student, accepting entry, the removal confirmation modal, the "this session ended" screen and **zero page/console errors**. Screenshots go to `SHOT_DIR`.

Existing tests that were fixed/strengthened:

- `e2ee-admission.mjs` and `room-resilience.mjs`: independent development environment and temporary data folder, correct capacity expectation with the two extra seats of the development admin, and proto3 permission checks (`false` fields are omitted).
- `bugfixes.mjs` and `round2.mjs`: clean IPC shutdown on Windows instead of SIGTERM.
- `stress-500.mjs` and `stress-1000.mjs`: invalid board coordinates fixed from `1.01+` to `3.01+` (the allowed canvas range is −2 to 3).

Full-suite result (after the last server and client changes — the final run after fixing the message rate-limiter bug):

| Test | Result |
|---|---|
| auth-store / auth-migration / auth-production | PASS |
| board-and-queue | 15 PASS |
| class-permissions-30 | 14 PASS |
| livekit-permissions-stub | 9 PASS |
| master-mute (new) | 28 PASS |
| login-and-permissions | 21 PASS |
| student-rosters | PASS |
| round2 | 23 PASS |
| bugfixes | 23 PASS |
| e2ee-admission | 10 PASS |
| room-resilience | 6 PASS |
| hardening | 21 PASS |
| stress-1000 | 1000/1000 |
| ui-e2e (real Chrome) | 31 PASS, zero errors |
| ui-deep (real Chrome, new) | 107 PASS, zero errors |
| legacy: auth-flow | 18 PASS |
| legacy: security | 44 PASS |
| legacy: proxy-security | 3 PASS |
| legacy: load-100 | PASS |
| legacy: stress-500 | 500/500 |

## 5) Changed files

- Server: `server/server.js`, `server/auth.js`
- Deployment: `docker-compose.yml`, `.env.example`
- Client: `client-src/hamneshin-extra.css`, `client-src/helpers.js`, `client-src/wb.jsx`, `client-src/build.py`, fresh output in `client/dist/`
- Tests: `server/test/hardening.mjs` (new), `server/test/ui-e2e.mjs` (new), `server/test/master-mute.mjs` (new), `server/test/ui-deep.mjs` (new), `server/test/livekit-permissions-stub.mjs`, `server/test/security.mjs` (rewritten), `e2ee-admission.mjs`, `room-resilience.mjs`, `bugfixes.mjs`, `round2.mjs`, `stress-500.mjs`, `stress-1000.mjs`
- Documentation: `docs/DEPLOYMENT.md`, `docs/WINDOWS.md`, `docs/IP-ONLY.md`, `client-src/README.md`, this file

## 6) What was not tested (honestly)

- **Real LiveKit**: the real media path (audio/video/E2EE) has not been tested with a real LiveKit server; only its API with a stub server and peer-mesh mode with Chrome's fake devices were checked. Take a test call on the target server before a real class.
- **Docker/Caddy/TLS**: Docker and Caddy were not run in this environment; the changes to `docker-compose.yml` and `.env.example` were checked structurally but not tested on a real Linux server.
- **`chaos.mjs`**: needs `@sparticuz/chromium` (Linux-only) and was not run on Windows.
- **Several real browsers/devices**: the browser tests (ui-e2e and ui-deep) ran in one Chrome on one device with fake audio/video devices; a simultaneous call from several real devices on different networks has not been tested yet. The Persian guide text and phone layout were checked visually but not tested with a real user.
- **100 simultaneous videos capacity**: the 100 and 1000 connection tests are signalling only; media capacity must be measured on the target server.

## 7) Second review round: hard mute-all, complete whiteboard and signalling stability

### Server (`server/server.js`)

- **The "member microphone" switch is a real, hard mute-all**: closing any of the room-wide microphone, camera or screen-share switches (changing `true` to `false`) revokes every individual `true` exception of that kind (resets it to `null`), sends `participant_permissions` to the member and the host, announces the `media` state with the microphone/camera off, syncs LiveKit permissions (SFU sources are emptied) and in mesh mode sends `media_reset`. Explicit blocks (`false`) stay untouched and the host is never restricted. Result: when the switch is off no student can talk, even if they had an exception before; they must send a fresh request to be allowed again.
- **Always answering permission requests**: if a microphone/camera/screen request is already queued (or repeated within 2 seconds), the server sends `permission_request_sent` again so the user gets feedback and duplicate requests do not pile up in the host's queue.
- **Authoritative media state (`media_state`)**: if the server rejects or corrects a `media` request, it sends the final `micOn/camOn` state back to the sender so the buttons match reality.
- **Shape rotation validation**: the `rotation` value in `pt` must be a finite number within ±180 degrees; otherwise it becomes zero.
- **Fixing a real message-rate-limiter bug (the main cause of several scattered errors)**: each socket's token bucket (300 tokens, refill 150 per second) counted all messages equally. A WebRTC renegotiation produces dozens of ICE candidates and fast pen drawing sends `pt` messages; as a result the bucket emptied and control messages (`media`, `permission_request`, `chat`, SDP answers) were silently dropped — the same thing that sometimes kept a student's video/audio from reaching the host or left a permission request unanswered. Now messages have different weights (`sig` 0.1, `pt` 0.25, everything else 1), the strike counter resets when the bucket recovers, and the connection is closed only after 600 dropped messages. The flood test (3,000 `ping`s) still closes the connection with code 4003.

### Client (`client-src/`)

- **Whiteboard** (`wb.jsx`):
  - Real local undo/redo history: adding, editing (move, resize, rotate, text), deleting, erasing with the eraser, reordering and clearing the page; up to 150 steps, the redo history is cleared on any new action and reset when changing pages. A "redo" button was added next to "undo" and both start disabled.
  - Erasing with the eraser is recorded in history, and emptying a shape's text becomes a delete.
  - Read-only `window.__wbState` tool for tests, without changing behaviour.
- **Audio and video in mesh mode** (`helpers.js`, `build.py`):
  - Peer-mesh mode had no audio element at all for other members' voices; now `__HnAudioSink` mounts in the room and plays each peer's audio (the video tile is always muted so audio is not played twice).
  - The tile video reconnects when the camera comes back and `play()` is called; the screen-share stage in mesh returns to the last live video stream.
- **Media button sync**: the `media_state` message corrects the local state; the microphone and camera buttons send the real state (`ref`) instead of a stale React state (fixing the race between consecutive clicks).
- **Mobile**: the board toolbar wraps instead of scrolling horizontally and all tools are reachable within 390 pixels.
- **Host-switch help text**: "off = close for everyone (exceptions are revoked too); on = default permission for members".

### New tests this round

- **`server/test/master-mute.mjs`** (28 checks PASS): the room-wide switches as a protocol — host immunity, revoking exceptions by closing the switch, not being able to turn it back on behind a closed switch, a fresh request after mute-all being received by the host, explicit blocks surviving, approved screen sharing, chat and board gates, and control messages getting through a flood of 400 ICE candidates and 200 pen messages.
- **`server/test/ui-deep.mjs`** (107 checks PASS in real Chrome): draw, shape, move, resize, rotate, text, eraser, undo/redo, canvas pan and zoom, pages, clear page, PNG export, view-only mode for students, camera and microphone with fake devices, revoking exceptions, room-wide switches, chat gate, rapid button presses and zero page/console errors.
- **`server/test/livekit-permissions-stub.mjs`** (9 checks PASS): two new checks with the stub SDK — closing the camera switch empties the SFU sources and closing the microphone switch revokes the exception in the SFU too.

## 8) Mesh connection stability: negotiation watchdog

In development `peer-mesh` mode, if after resetting connections (host settings change) two peers both make an offer at the same time and one gets stuck in `have-local-offer`, the connection previously stayed without video/audio until a manual reconnect. Now each peer connection has a watchdog: if it stays in `have-local-offer` or `failed` for more than about 3 seconds, the connection is closed and rebuilt and negotiation restarts. This change is client-only and was applied on the previous design (which was restored).

## 9) Round three: smart floating menus, delivery optimisation and the real list of improvements

### a) Smart menus, panels and shortcuts (`client-src/helpers.js`, `build.py`, `wb.jsx`, `hamneshin-extra.css`)

- **Command palette (`Ctrl/Cmd+K` or the palette button in the header)**: 12 grouped commands (media, view, panels, session, appearance) with Persian search that treats "ی/ي", "ک/ك", "آ/أ/إ/ا", diacritics and ZWNJ/direction marks as equal; navigation with `↑/↓/Home/End`, run with `Enter`, close with `Esc` (even when focus is outside the search field), close with an outside click, a "no command found" message and a key-hints bar.
- **Key help (`?`)**: a sheet with all shortcuts and `Ctrl+K` that closes with `Esc`, the × button or an outside click.
- **Single-key shortcuts**: `M` microphone, `V` camera, `S` screen share, `H` hand, `B` board, `C` chat, `P` people, `G` host settings, `L` copy invite link, `R` refresh connection, `T` toggle theme, `Q` leave — bound to the physical key position (`e.code`) so they work on a Persian keyboard layout too; disabled while typing in `input/textarea/select/contenteditable`, while holding `Ctrl/Meta/Alt`, and while a modal is open. Dock buttons have `aria-keyshortcuts` and the palette button has `aria-label`/`aria-keyshortcuts="Control+K"`.
- **Floating room panels (chat, people, host settings)**: `position: fixed` above the stage with rounded corners, shadow and an entrance animation. Moving by dragging the header (without interfering with buttons/inputs; grab cursor and text-selection lock with the `hn-dragging` class), resizing from the bottom corner, saving each panel's place in `localStorage` (`hn-panel-<name>`), double-click on the header to reset, keyboard resizing on the focusable grip (arrow keys 16px, with `Shift` 48px) that saves the correct value, staying inside the viewport while dragging/resizing/window resize, taking focus on open and closing with `Esc`. Below 768px width the panel becomes a full-width sheet between the header and the dock and dragging/resizing is disabled.
- **Participant tile context menu (right-click)**: for the host "copy name", "block/unblock microphone", "block/unblock camera" and "remove from session" (danger colour); for a student only "copy name". Near screen edges the menu flips inside the viewport (measured with `offsetWidth/offsetHeight` so the entrance animation does not skew the size), the first item takes focus after it becomes visible, it works with arrow keys/`Home/End/Enter/Space/Esc` and closes on an outside click/resize/blur. Right-clicking your own tile does not open the menu. "Copy name" shows its message in the room status bar (`role="status" aria-live="polite"`).
- **Network/security status popover**: instead of the middle of the screen, it sits right under the status button and stays inside the viewport; on mobile it is centred.
- **Chat**: `http/https` links become clickable (`target="_blank"` and `rel="noopener noreferrer nofollow"`); trailing punctuation such as a period stays outside the link and `javascript:` is never linked. New messages while the chat panel is closed create an unread counter on the chat button (`aria-label` "N new messages") that resets to zero when the chat is opened (button, shortcut or palette).
- **Whiteboard shape menu**: if there is no room below the button it opens above the toolbar (`is-up`) and flips near the horizontal edge (`is-flip`); it has `role="menu"`, `aria-haspopup="menu"` and `aria-expanded`; the first shape takes focus; arrow keys/`Home/End` move and `Esc` closes the menu and returns focus to the "shapes" button (the listener runs in the capture phase so it executes before React closes the menu). A `:focus-visible` ring was also added.
- **Interface details**: `preload` of the Vazirmatn Arabic 400 font (`.woff2`) for a faster first paint, `<meta name="color-scheme" content="dark light">`, `<meta name="description">`, and hints for the lobby inputs: name (`autocomplete="name"`, `enterkeyhint="next"`, `spellcheck="false"`), room link/ID (`inputmode="url"`, `autocomplete="off"`, `spellcheck="false"`, `enterkeyhint="next"`), class title (`autocomplete="off"`, `spellcheck="false"`), access code (`autocomplete="off"`, `spellcheck="false"`) and room password (`autocomplete="off"` on create and `current-password` on join; deliberately not `new-password` so the browser's password manager does not mistake it for an account password).
- **Accessibility and motion**: `prefers-reduced-motion` turns off panel/palette/menu animations and `prefers-contrast: more` strengthens the borders of buttons, active items and messages.

### b) Delivery and compression (`server/server.js`)

- **In-memory static file cache** validated by `mtime` and size (no disk read on every request; at most 200 entries).
- **gzip compression** (level 6) for text/JS/JSON/SVG files larger than 1 kilobyte with the correct `Content-Length` of the compressed body.
- **ETag and 304 revalidation**: `304 Not Modified` on `If-None-Match`; a `Vary: Accept-Encoding` header on compressible responses (including 304); if the browser does not want gzip the raw version is served with the correct length.
- **WebSocket compression**: `perMessageDeflate` with a 1024-byte threshold to shrink signalling frames (SDP, ICE, board messages).
- **Server timeouts**: `keepAliveTimeout = 65s`, `headersTimeout = 66s`, `requestTimeout = 70s` (proxy-friendly and more resilient against slow/half-open sockets).

### c) Tests and real results of this round

- **`server/test/ui-menus.mjs` (new) — 66 checks PASS in real Chrome**: font preload and meta tags; lobby input hints; palette (`Ctrl+K`, 12 commands, list height, field focus, "تخته" filter, normalisation of "ميكروفون" with Arabic yeh, empty state, run with `Enter`, close with `Esc`, open with the header button); `?` and the key guide; `aria-keyshortcuts`; the `C` shortcut and being disabled while typing; floating panel (fixed, drag 180×70, clamping at two corners, double-click reset, mouse resize 70×50, saved in `localStorage`, keyboard resize 16/48, place remembered after reopening, close with `Esc`); context menu (opens at the click point, 4 host options with a danger option, focus on the first item, `ArrowDown/End/Home`, flipping at the screen corner, running "copy name" with a status-bar message, not opening on your own tile, restricted student menu); safe linking (`href`, `target`, `rel`, two links in one message, `javascript:` not linked, trailing period outside the link); unread badge (1, 2, cleared by opening the chat, teacher seeing linked messages); status popover under the button with `aria-expanded`; shape menu (inside the viewport, first focus, `ArrowDown/End/Home`, `Esc` and focus return); full-width mobile sheet with a hidden handle; zero page/console errors.
- **`ui-e2e.mjs` — 31 PASS** and **`ui-deep.mjs` — 107 PASS** on this same final build (`index-5820ac35.js` and `hamneshin-extra-321ecd15.css`).
- **Full suite (`run-all.sh` + `run-legacy.sh`)**: 378 checks in the main suite (including ui-menus) + 66 checks in the legacy suite = **444 checks PASS, zero FAIL**.
- **`smoke-zip.mjs`** was extended: in addition to healthz/asset/CSP/CORP/font, it checks gzip compression with `Vary`, ETag revalidation with 304, and raw-version serving without gzip.
- **Real bugs the new tests caught and that were fixed**: the palette not closing with `Esc` when focus was outside the search field; saving the old height during keyboard resizing of the panel; measuring the menu during the scale animation and focusing an item that was still `visibility: hidden` (causing the menu to overflow the screen edge and keys not to work); React closing the shape menu before the `Esc` listener ran, so focus did not return; and the palette list collapsing to zero height because of `flex-basis: 0` (caught from the image review). Also the room password's `autocomplete="new-password"` in the lobby conflicted with the forced password-change dialog and was changed to `off`.

### d) The real list of improvements this round (42 items traceable in code and tests)

1. Command palette with `Ctrl/Cmd+K` and 12 grouped commands.
2. Normalised Persian/Arabic search (ی/ي، ک/ك، hamza, diacritics, ZWNJ).
3. Palette keyboard navigation (`↑↓/Home/End/Enter/Esc`) and close on outside click.
4. Palette closes with `Esc` even when focus is outside the field.
5. Empty message and key-hints bar in the palette.
6. Palette button in the header with `aria-label`/`title`/`aria-keyshortcuts`.
7. Shortcut key guide with `?` and closing with `Esc/×/click`.
8. 12 single-key shortcuts based on physical key position (work on a Persian layout).
9. Shortcuts disabled while typing, with `Ctrl/Meta/Alt`, and under a modal.
10. `aria-keyshortcuts` on dock buttons.
11. Floating `position: fixed` panels above the stage with shadow/radius/animation.
12. Panel dragging by the header (pointer events, ignoring buttons/inputs).
13. `hn-dragging` class for the grab cursor and text-selection lock.
14. Resizing from the corner grip with min/max clamping.
15. Saving each panel's place in `localStorage`.
16. Resetting a panel by double-clicking the header.
17. Keyboard resizing on a focusable grip (16px / 48px with Shift) with correct saving.
18. Keeping the panel inside the viewport (drag, resize, window resize) and closing with `Esc`.
19. Panel takes focus when it opens.
20. Full-width sheet mode for panels on mobile with dragging/resizing disabled.
21. Visual drag-handle marker (`⋮⋮` and grab cursor).
22. Tile context menu: copy name for everyone.
23. Tile context menu: block/unblock microphone and camera for the host.
24. Tile context menu: remove from session with danger styling.
25. Restricted student menu (no management actions).
26. Smart menu flipping inside the viewport with animation-resistant measuring.
27. Full menu keyboard support (`↑↓/Home/End/Enter/Space/Esc`) and focus on the first item.
28. Closing the menu on outside click/resize/blur; not opening on your own tile.
29. "Copied" message in the status bar with `aria-live`.
30. Status popover anchored under the status button and inside the viewport.
31. Safe `http/https` linking with `target=_blank` and `rel="noopener noreferrer nofollow"`.
32. Trailing punctuation kept outside the link and `javascript:` not linked.
33. Unread-message badge on the chat button with `aria-label`.
34. Badge reset to zero when opening the chat (button/shortcut/palette).
35. `autocomplete/inputmode/enterkeyhint/spellcheck` hints for lobby inputs.
36. Vazirmatn font `preload` and `color-scheme` and `description` meta tags.
37. Smart placement of the board shape menu (`is-up`/`is-flip`).
38. Keyboard and ARIA for the shape menu with focus returning to the button and a `focus-visible` ring.
39. Respect for `prefers-reduced-motion` and `prefers-contrast: more`.
40. In-memory static cache + level-6 gzip + ETag/304 + `Vary` + raw-version serving.
41. WebSocket `perMessageDeflate` + 65/66/70-second server timeouts.
42. New `ui-menus.mjs` test (66 checks), extended `smoke-zip.mjs` and adding `ui-menus` to `run-all.sh`.

### e) About the "500-item" request — honestly

Producing 500 real, separate, professional and tested improvements in one round is not possible, and I will not write a made-up list. What was done is 42 concrete items in this round, each with a trace in the code and tests, plus dozens of items from earlier rounds (sections 1 to 8 of this file) and now 444 automated checks passing on the final build. To get further improvements, this is the real, prioritised roadmap:

- **Media and real server**: real LiveKit test with audio/video/E2EE on a Linux server; running Docker/Caddy/TLS and `chaos.mjs` on Linux; measuring real 100-stream capacity.
- **Accessibility**: running axe-core in the tests, a focus trap and `aria-activedescendant` in the palette, announcing panel changes to screen readers, a full RTL/LTR and high-contrast theme review.
- **Menus**: long-press context menu on mobile, snapping panels to edges, preset panel layouts and "reset all", shortcut customisation with conflict detection.
- **Chat**: editing/deleting messages, replying to a message, an unread divider, a jump-to-latest button, persisted class chat history.
- **Whiteboard**: ruler and smart snapping, grouping and layers, SVG/PDF export, collaborative presence cursors, per-page undo/redo persistence.
- **Performance**: pre-built brotli in the build, HTTP/2 with Caddy, code splitting and lazy-loading the SDK, a bundle-size budget.
- **Security**: two-factor sign-in (TOTP) for admins/teachers, a session list with revocation, Trusted Types and stricter CSP, E2EE key rotation and key-fingerprint display.
- **Reliability and monitoring**: structured JSON logs with a request ID, a protected `/metrics` endpoint, connection draining on shutdown, a load test with a real browser and visual regression snapshots.
