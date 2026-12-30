# Hamneshin Analysis and Fixes Report (operational phase)

> **Historical note:** this is the operational-phase report written right after the first real deployment. Some details have since changed — for example the sign-in dialog is now **ورود کاربران** / **ورود به حساب کاربری** for all roles, the room password is optional, chat and whiteboard are on by default in new rooms, and there are more test files (see [README](../README.md), [CHANGES-v4.md](CHANGES-v4.md) and [DEPLOYMENT.md](DEPLOYMENT.md)). The behaviour described here for the whiteboard, chat, LiveKit dependency and master switches still applies.

## 1. Short answers to the questions

**Does the whiteboard fail because LiveKit is not installed?** No. The whiteboard, chat and room settings only travel over the app's own WebSocket (`/ws`). LiveKit only carries audio, video and screen sharing. In the real-browser test (host + member), even when LiveKit was completely unreachable, an ordinary member could draw on the board and the host saw the stroke.

**Does the client have to install anything?** No. The `livekit-client` library is inside the app's JavaScript files (`livekit-client.esm-*.js`). Only the **server** has to run LiveKit, and it is already in `docker-compose.yml`. Without it, student microphone/camera/screen sharing does not work (in `peer-mesh` mode only the host can publish media).

**The real root cause of the whiteboard problem (confirmed bug):** the server broadcast a settings change (board, chat, open entry, …) only *after* `updateParticipant` succeeded in LiveKit for **every** participant. If LiveKit failed for one person (their media connection was down, a phone was in the background, or LiveKit was unhealthy):
- the setting changed on the server but **nobody was told** (neither the member nor the host);
- the host saw a full-screen "media service unavailable" dialog with only a "Leave" button.

This is exactly "the board does not turn on/off for the member". It was reproduced with an automated test and fixed.

**Member microphone:** a member's access to media has two conditions: the room-wide switch **and** a separate grant for that member (in the "People" section). The problem was that the room-wide switches were **on** by default, suggesting "members have access", and the server also gave everyone `canPublishData: true` (unused and unsafe). Now:
- the microphone/camera/screen-share switches are **off** in a new room;
- `canPublishData` is always `false`;
- disabled buttons explain why they are disabled ("only enabled with the host's permission"), and the host panel text says the room-wide switch is only a "gate".

## 2. List of bugs and fixes

| # | Problem | Fix |
|---|---------|-----|
| 1 | Broadcasting settings waited for LiveKit; one error killed the whole broadcast | Broadcast immediately first, then sync LiveKit with `Promise.allSettled`; errors only log + show a non-blocking warning to the host |
| 2 | Blocking `media_unavailable` dialog for the host inside the room | Removed; replaced by a `media_warning` message and a status bar |
| 3 | Changing one member's permission had the same dependency | Same pattern |
| 4 | Every WebSocket disconnect/reconnect created a new LiveKit room and leaked the previous one (with its encryption worker) | Close the previous connection; on resume, if LiveKit is still connected, do not reconnect |
| 5 | The network-quality indicator only worked for mesh; with the SFU it was always "good" | Use the `ConnectionQualityChanged` / `ConnectionStateChanged` events |
| 6 | A removed/revoked user or expired connection stayed in LiveKit and kept receiving | `dropPeer` now also removes the participant from LiveKit |
| 7 | `canPublishData: true` for everyone | `false` |
| 8 | The LiveKit API port was open on every network card (`network_mode: host`) | `bind_addresses: [127.0.0.1]` (Caddy connects over loopback) |
| 9 | The placeholder secret `REPLACE_WITH_A_RANDOM_SECRET` was accepted | In production the server refuses to start without a secret of 32+ characters |
| 10 | Media switches defaulted to on | Off (server + client default) |

## 3. Status icons at the top of the room

Three icons next to the room title (for host and members, mobile and desktop):
1. **Network status** (green/yellow/red): connection to the meeting server + latency (ms), LiveKit state, network quality. Click for details and troubleshooting hints (for example UDP ports 50000–60000 and TCP 7881).
2. **Refresh room**: reconnect without leaving the room (WebSocket + LiveKit).
3. **Security status**: transport (HTTPS/WSS), media E2EE, and the explanation that chat and the board are not E2EE.

Closes with `Esc` or an outside click; it only uses standard buttons and Persian `aria-label`s.

## 4. What was tested and what was not

Tested: a real server in production mode with a simulated LiveKit (HTTP/Twirp); the project's existing tests (`security`, `class-permissions-30`, `student-rosters`, `auth-*`, `e2ee-admission`) are green on the new version (the defaults test in `security.mjs` was deliberately updated); the new `test/room-resilience.mjs` had 5 failures on the old version and zero on the new one; real Chromium browser with two users (desktop + mobile) in both modes.

**Not tested (check on a real server):** the live audio/video path on a real LiveKit (there was no LiveKit/internet in my environment), meaning live network-quality values and E2EE. I also could not confirm that the tag `livekit/livekit-server:v1.13.11` exists; run `docker compose pull` and, if it is not found, change to the nearest available tag.

## 5. Important note about the client code

The zip did **not** include the client source (only the compiled `client/dist`). The client fixes were therefore applied directly to the compiled bundle (`index-*.js` and `index-*.css`). If you build from source yourself, apply these in the source or they will be lost on the next build:
- in the room component: the `wsUp`, `rtt`, `lk`, `lq`, `busy` states; registering `ConnectionStateChanged/ConnectionQualityChanged` before `room.connect`;
- `welcome`: close the previous room/worker before `connectLiveKit`, and on `resumed` skip reconnecting if the connection is healthy;
- the quality function (`Xi`): if a LiveKit room exists use LiveKit quality, not mesh `getStats`;
- `media_warning` with `status: permission_sync_failed` only shows a status message;
- replace the static E2EE label above the room with the three-icon component;
- client-side `settings` default: `microphone/camera/screenShare = false`.

## 6. Operational-phase risks (unchanged, awareness only)

- **School NAT:** the wrong-password lockout is IP-based; five wrong passwords from any student can lock the whole school's entry to that room for one minute.
- **Firewall:** must be open: 80/443 TCP, 7881 TCP, 50000–60000 UDP, 3478 UDP. Networks that only allow 443 will have no media (TURN/TLS is not enabled).
- **Public IP discovery:** `use_external_ip: true` needs an external STUN server; if the server cannot reach it, set `node_ip: <public IP>` in the LiveKit configuration instead.
- **Invite link:** the E2EE key is after the `#` in the link; tools that shorten/sanitise links remove it and the member sees "the complete link is required". And for camera/microphone/E2EE the page must be HTTPS (or localhost).
- **Board page flipping:** any member who has the board open moves the shared page for everyone. According to the project's own tests this behaviour is intentional, so I did not change it; if you do not want it, restrict page flipping on the server to the host only.
- **Room title** is the UUID itself (appearance, not security).
- Back up the `data/` folder (database and `secure` file).

## 7. Updating

```bash
docker compose down
# replace the files from this bundle (keep data/ and .env)
docker compose pull && docker compose up -d --build
docker compose logs -f app livekit
```

Press `Ctrl+F5` once in the browsers. If you see `LiveKit permission sync failed for uN` in the log, it means the situation that used to lose settings has occurred and is now only logged.
