# Changelog

All notable changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and this project adheres to [Semantic Versioning](https://semver.org/).

Detailed Persian release notes for the earlier rounds live in
[docs/CHANGES-v3.fa.md](docs/CHANGES-v3.fa.md) and [docs/CHANGES-v4.fa.md](docs/CHANGES-v4.fa.md).

## [1.0.0] - 2026-12-30

First public release: the full self-hosted classroom application, deployment
bundle, test suite and documentation.

### Added

- **Roles and accounts**: admin, teacher and student accounts stored in SQLite
  (`node:sqlite`), scrypt password hashing, HttpOnly session cookies, forced
  first-login password change, teacher rosters, attendance reports and class
  reports.
- **Rooms**: class title, optional room password, optional server-wide access
  code, roster-based admission plus host approval queue, invite link carrying
  the client-side E2EE media key, 12-hour room snapshots (`rooms.json`) that a
  host can revive after a restart.
- **Media**: LiveKit SFU in production (up to 100 participants per room,
  configurable) with self-hosted address discovery (no third-party STUN),
  server-side permission sync and E2EE key verification; a direct peer-mesh
  mode for local development only.
- **Host controls**: per-participant permissions (microphone, camera, screen
  share, chat, whiteboard) and global master switches that mute everyone and
  revoke all individual exceptions; hand raise; per-member block list.
- **Whiteboard**: smooth pen, shapes (line, arrow, rectangle, square, ellipse,
  triangle, diamond, cube), text, select/move/resize/rotate, eraser, real
  undo/redo history, pan and zoom, up to 50 pages, PNG export, per-owner edit
  rules and a view-only mode for students.
- **Chat**: per-room chat gated by the host, safe clickable `http(s)` links
  (`noopener noreferrer nofollow`), unread counter on the dock button.
- **Smart floating UI**: command palette (`Ctrl/Cmd+K`) with 12 Persian-search
  commands, single-key shortcuts (`M V S H B C P G L R T Q`) bound to physical
  key codes, `?` shortcuts sheet, draggable/resizable room panels that remember
  their place in `localStorage`, participant context menu (copy name, block
  mic/camera, remove), anchored status popover, keyboard-friendly shape menu,
  full-width mobile sheets, reduced-motion and high-contrast support.
- **Server delivery**: in-memory static cache, gzip compression, ETag/304
  revalidation with `Vary: Accept-Encoding`, `perMessageDeflate` for
  signalling frames, HTTP timeouts tuned for proxies, CSP/CORP security headers,
  per-socket token-bucket rate limiting with message weights, login and room
  join throttling.
- **Deployment**: Docker Compose stack (app, LiveKit, Redis, Caddy with
  automatic HTTPS), IP-only and self-signed variants, `.env.example`,
  `secure.example`, Windows trial guide.
- **Tests**: 378 checks in the main suite (including 66 real-browser checks for
  the floating menus and 107 for the whiteboard) plus 66 checks in the legacy
  port-3001 suite — 444 passing checks in total.
- **Docs**: Persian README, user guide, architecture notes, deployment guides
  (Persian and English), security policy, contributing guide, screenshots.

### Security

- No third-party runtime services: fonts, scripts, STUN and TURN defaults are
  all self-hosted.
- Strict validation of signalling, whiteboard strokes, chat text and display
  names; direction-override and control characters are stripped from names.
- Sessions are revoked on password change, logout, account deletion and admin
  bootstrap credential rotation; live sockets are closed on in-app changes.

### Fixed

- Palette `Escape` now closes the palette even when focus is outside the search
  field.
- Keyboard resizing of floating panels persists the new size (previously the
  stale DOM rectangle was saved).
- Context menus measure with `offsetWidth/offsetHeight` so the entrance
  animation no longer skews edge flipping, and the first item is focused only
  after the menu becomes visible.
- Whiteboard shape menu `Escape` reliably returns focus to its trigger button.
- Palette list no longer collapses to zero height.
- Lobby room-password field uses `autocomplete="off"` so password managers do
  not treat it as a new account password.

[1.0.0]: https://github.com/Taha-Kelley/Hamneshin/releases/tag/v1.0.0
