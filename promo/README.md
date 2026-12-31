# Hamneshin promo video

Persian promo film for Hamneshin — the self-hosted, Persian-first online classroom for schools.

- **`hamneshin-promo.mp4`** — 1920×1080, 30 fps, H.264 + AAC stereo, 2:11.65, music-only soundtrack
- **`poster.png`** — closing brand frame (1920×1080)

The film is built with Remotion from real screenshots of the running app. Its narration appears as on-screen subtitles (41 cues) over the app footage, motion graphics and an original 124 BPM dance-pop track synthesized for the video.

## What the film covers

1. **Brand hook** — your school's online class, fully on your own server; no cloud service, no per-user fees.
2. **Competitive comparison** — Skyroom is a cloud service and BigBlueButton is heavy and resource-hungry; Hamneshin is lightweight and low-consumption on your own server.
3. **Roles & panels** — teacher creates a class with an optional password and invite link; admin, teacher and student panels; class reports and attendance.
4. **Host controls** — admission queue, per-participant microphone/camera/screen-share permissions, and room-wide master switches that revoke every exception.
5. **Media** — LiveKit SFU on your own server, lightweight and low-consumption, up to 100 participants; media E2EE key lives only in the invite link and never reaches the server.
6. **Whiteboard** — smooth pen, 9 shapes, Persian/English text, real undo/redo, up to 50 pages and PNG export.
7. **Menus & mobile** — command palette with Persian search, single-letter shortcuts on a Persian layout, floating panels and full mobile experience.
8. **Security** — scrypt password hashes, protected sessions, forced first-login password change, rate limits, CSP/CORP headers and E2EE media.
9. **Deployment** — one-command Docker Compose stack (LiveKit, Redis, Caddy with automatic HTTPS, the app), IP-only and Windows trial modes; lightweight and low-consumption.
10. **Quality & close** — 444 automated checks passing, CI integration, and the closing comparison: lighter than BigBlueButton, freer than Skyroom.

## Accuracy notes

- Comparisons are qualitative and grounded in the product's actual architecture: Node.js (512 MB heap cap, 768 MB container cap), LiveKit SFU, Redis, Caddy and SQLite; media flows through the SFU, not Node; Apache-2.0 open source; 100-participant room cap. No benchmark numbers are claimed for competitors.
- Product facts match the repository documentation: 444 automated checks, 100-participant room cap, E2EE key in the `#e2ee` link fragment, self-hosted LiveKit, scrypt hashes, forced password change, rate limits and one-command deployment.
