# Security Policy

## Supported versions

| Version | Supported |
| --- | --- |
| 1.x | Yes |

## Reporting a vulnerability

Do not open a public issue for security problems. Use GitHub's private
vulnerability reporting ("Report a vulnerability" under the Security tab of
the repository) or contact the maintainer through their GitHub profile
([Taha-Kelley](https://github.com/Taha-Kelley)). Include steps to reproduce,
affected versions and, if possible, a minimal proof of concept. Expect an
initial reply within a few days.

Never include real credentials, session cookies, private class links or
personal data in a report.

## Scope and data handling

- **What runs where**: the Node.js server (`server/server.js`, `server/auth.js`)
  handles authentication, room state, signalling and the whiteboard relay.
  Audio and video travel through the self-hosted LiveKit SFU (or the
  development-only peer-mesh mode). The browser app is served as static files
  from `client/dist`.
- **Accounts**: passwords are stored as scrypt hashes in SQLite
  (`data/auth.sqlite`); sessions are HttpOnly, SameSite=Lax cookies. The admin
  bootstrap file (`data/secure`) holds a hashed credential and is replaced on
  first production start.
- **Data at rest**: accounts and attendance live in `data/`; room snapshots
  (board, chat, settings) are written to `data/rooms.json` and expire with the
  room (12-hour TTL). Nothing is uploaded anywhere else.
- **No third-party runtime services**: fonts, scripts and styles are bundled;
  LiveKit is configured for self-hosted address discovery and no external STUN
  server is contacted unless you configure one yourself (`ICE_SERVERS`,
  `TURN_URLS`).
- **Media encryption**: the invite link can carry a client-side E2EE key
  (`#e2ee=...`) used by LiveKit's E2EE; the key never reaches the server. The
  key is a bearer secret for the media stream, so share invite links only with
  the intended participants.
- **Hardening in place**: CSP and CORP headers, strict origin checks, JSON and
  field validation, per-socket message rate limiting with weights, login and
  room-join throttling, session revocation on password change/logout/removal,
  and role checks on every admin/teacher endpoint.

## Deployment notes

- Run behind HTTPS (the bundled Caddy configuration does this automatically);
  microphone, camera and screen capture require a secure context.
- Keep `data/` private (`chmod 700 data`, `chmod 600 data/secure`), back it up
  only while the app is stopped, and never commit it.
- Set a strong random `LIVEKIT_API_SECRET` (32+ characters) and a real
  `ACCESS_CODE` if you use one.
- `DEV_ADMIN_BYPASS=1` and the peer-mesh mode are development-only switches;
  never enable them in production.
