# How to Set Up Hamneshin on a Linux Server

This guide covers the ready-to-deploy `Hamneshin` package. It includes the compiled browser app, the Node.js signaling/authentication service, LiveKit SFU, Redis, and Caddy HTTPS configuration. Participants use a web browser; they do not need to install a client.

> **Capacity note:** LiveKit is configured for up to 100 participants per room. This is a configured limit, not a guarantee that a particular server or network can handle 100 simultaneous audio/video publishers. Test on the target hardware and monitor network egress, CPU, and memory before relying on that capacity.

## 1. Requirements

- A 64-bit Linux server. Ubuntu 22.04/24.04 or another Docker-supported distribution is suitable.
- Docker Engine and the Docker Compose plugin (`docker compose`, not the legacy `docker-compose` command).
- A public static IPv4 address and a DNS name whose `A` record points to that address. If the domain has an `AAAA` record, it must point to a working IPv6 address on this server.
- Inbound firewall access to the ports listed in [Network ports](#3-network-ports).
- Outbound DNS and HTTPS access so Docker can pull images, the application image can install its locked Node dependencies, and Caddy can obtain/renew certificates.
- SSH access to the server and permission to run Docker commands with `sudo` or as a member of the Docker group.

The Docker image contains Node.js 22 and installs the server dependencies. You do not need to install Node.js or build the frontend on the Linux host.

## 2. What is in this package?

The ZIP is the contents of the `Hamneshin` deployment directory. It is intentionally a deployment bundle, not the original TypeScript/React development source tree.

| Path | Purpose |
|---|---|
| `DEPLOYMENT.en.md` | This English installation, configuration, and operations guide. |
| `DEPLOYMENT.fa.md` | Persian deployment and operations notes. |
| `.env.example` | Safe template for the domain, the server's public IP (`PUBLIC_IP`, advertised by LiveKit so no external STUN server is contacted), LiveKit credentials, optional site-wide access code, and optional self-hosted ICE/TURN settings. Copy it to `.env`; do not edit the template as the live configuration. |
| `secure.example` | JSON template for the first administrator account. Copy it to `data/secure` and replace the example values before starting the production service. |
| `docker-compose.yml` | Starts Redis, LiveKit, the Hamneshin app, and Caddy. It sets host networking, service limits, ports, persistent volumes, and the health check. |
| `Dockerfile` | Builds the production app image using Node.js 22, installs the locked server dependencies, and copies in the compiled web app. |
| `Caddyfile` | Configures automatic HTTPS and routes web/WebSocket traffic to the app and LiveKit signaling traffic to LiveKit. |
| `data/` | Initially contains only an empty placeholder. At runtime it stores the SQLite database and the hashed administrator credential file. Keep this directory private and backed up. |
| `server/server.js` | HTTP and WebSocket service: serves the compiled app, authenticates API requests, handles rooms/admission/chat/whiteboard/host controls, revokes active sockets when sessions or accounts are revoked, and issues LiveKit credentials and permissions. |
| `server/auth.js` | SQLite schema and authentication storage: administrator/teacher/student accounts, scrypt password hashes, current-session validation, meeting records, and attendance durations plus student-specific attended/absent reports. |
| `server/package.json` | Names the server package, declares its runtime dependencies, and defines its start command. |
| `server/package-lock.json` | Pins the server dependency tree for repeatable `npm ci` installs inside the image. |
| `server/test/auth-flow.mjs` | Exercises account/session flows, including live WebSocket revocation after password changes, logout, teacher deletion, and rejection of revoked-session resume attempts. |
| `server/test/auth-production.mjs` | Starts a production-mode app with temporary credentials and checks authentication/bootstrap behavior, including session revocation after admin credential rotation. |
| `server/test/auth-store.mjs` | Tests the SQLite auth store, password hashing, credential-file conversion, persisted meeting/attendance records, and student attendance privacy/filtering. |
| `server/test/auth-migration.mjs` | Checks migration of existing authentication databases to the current role and roster schema. |
| `server/test/chaos.mjs` | Runs a browser-based network-chaos/reconnect scenario through a local TCP proxy; it needs the separate dependencies in `server/test/package.json`. |
| `server/test/class-permissions-30.mjs` | Joins 30 student clients and checks mesh-mode receive-only enforcement, teacher grants/revocation, secure signaling, teacher controls remaining usable while student controls are restricted, and attendance reporting. |
| `server/test/e2ee-admission.mjs` | Uses a mocked LiveKit API to test encrypted-invite admission, student media revocation, and teacher publishing remaining enabled under student restrictions. |
| `server/test/load-100.mjs` | Opens 100 simultaneous signaling participants in a local test room. It does not publish or measure real audio/video media. |
| `server/test/proxy-security.mjs` | Checks WebSocket origin handling for a configured reverse-proxy deployment. |
| `server/test/security.mjs` | Uses real administrator/teacher/student accounts against a local test server: cookie sessions, room passwords, admission queue, per-role capacity, host-only controls and the access-code throttle. Needs `ADMIN_PASSWORD` (see the header of the file). |
| `server/test/hardening.mjs` | 21 server-hardening checks: class-title cleaning/truncation, dropped/removed peers cannot post, chat sanitisation, clean IPC shutdown, dormant rooms and owner revive, non-object JSON rejection, CSP/CORP headers, per-account and per-IP login throttling, and LiveKit mode against a stub API (empty ICE list, `maxParticipants`, removal without the SFU, different E2EE key). |
| `server/test/ui-e2e.mjs` | Real-browser end-to-end run (Chrome + puppeteer-core): account setup, forced password change, teacher panel, class creation with a title, student join, chat, microphone request/approval, whiteboard drawing, admission queue, in-app remove confirmation, ended-session overlay and zero page errors. Screenshots go to `SHOT_DIR`; needs `cd server/test && npm i`. |
| `server/test/room-resilience.mjs` | Reconnect, resume, host hand-over and room persistence checks. |
| `server/test/master-mute.mjs` | 28 protocol checks for the host's room-wide switches: closing the microphone/camera/screen-share gate revokes every member exception (hard mute-all), the host stays immune, members can request access again, explicit blocks survive, chat/board gates hold, and control messages survive a burst of 400 ICE candidates plus 200 pen messages. |
| `server/test/ui-deep.mjs` | 107 real-browser checks (Chrome + puppeteer-core, fake media devices): whiteboard draw/shape/move/resize/rotate/text/eraser/undo-redo/pan/zoom/pages/clear/PNG export/view-only, camera and microphone with per-member revocation, room-wide master switches, chat gate, rapid button presses and zero page/console errors. |
| `server/test/round2.mjs`, `bugfixes.mjs`, `login-and-permissions.mjs`, `board-and-queue.mjs` | Regression suites for earlier fixes: permissions, queue, board validation, login flows and clean shutdown. |
| `server/test/stress-500.mjs` | Sends 500 adversarial protocol cases to a running test server and checks its responses. |
| `server/test/stress-1000.mjs` | Starts an isolated local server and runs 1,000 adversarial WebSocket checks across input validation and host-only controls. |
| `server/test/student-rosters.mjs` | Tests student account creation, teacher rosters, classroom admission, host restrictions, and authenticated student attendance access. |
| `server/test/package.json` | Declares optional Puppeteer/Chromium dependencies used by the browser-based chaos test. |
| `client-src/` | Client build pipeline: readable app bundle, new whiteboard (`wb.jsx`), helpers (including in-app dialogs), the redesigned stylesheet (`hamneshin-extra.css`) and `build.py`. Rebuild with `cd client-src && python3 build.py` (needs `esbuild`). |
| `client/dist/index.html` | Browser app entry point. |
| `client/dist/assets/index-*.js` | Compiled frontend application bundle. The hash in the filename changes on each build. |
| `client/dist/assets/index-*.css` | Compiled app styles. The hash in the filename changes on each build. |
| `client/dist/assets/livekit-client.esm-*.js` | Browser LiveKit SDK used for SFU media. |
| `client/dist/assets/livekit-client.e2ee.worker-*.js` | Browser worker used by LiveKit's media-encryption feature. |
| `client/dist/assets/*.woff`, `*.woff2` | Bundled Geist and Vazirmatn fonts, including the Persian UI font. |

Do not rename or manually edit hashed files in `client/dist/assets`; `index.html` refers to their generated names. To change application source, use the full development project and rebuild the frontend before creating a new deployment bundle.

The ZIP does **not** contain a live `.env`, database, administrator password, API secret, or existing `data/secure`. Create those on the server. Never copy a development database or real credentials into a public/shared archive.

## 3. Network ports

The Compose file uses Linux host networking. Open the following **inbound** ports in both the server firewall and, if applicable, the cloud/provider firewall:

| Protocol and port | Purpose |
|---|---|
| TCP `80` | HTTP and Caddy certificate validation/redirects. |
| TCP `443` | HTTPS website, secure WebSockets, and proxied LiveKit signaling. |
| TCP `7881` | LiveKit WebRTC TCP fallback for networks that restrict UDP. |
| UDP `3478` | LiveKit TURN/UDP relay. |
| UDP `50000-60000` | LiveKit WebRTC media traffic. |

For UFW, for example:

```sh
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 7881/tcp
sudo ufw allow 3478/udp
sudo ufw allow 50000:60000/udp
sudo ufw status
```

Adapt these rules to your firewall provider. Do **not** expose TCP `3000` (the app), TCP `7880` (the LiveKit API), or TCP `6379` (Redis) to the public internet. The app/API and Redis are intended to remain local to the host.

## 4. Copy and extract the ZIP

From the computer where you downloaded the archive, copy it to the server:

```sh
scp Hamneshin-linux-deployment.zip YOUR_SSH_USER@YOUR_SERVER_IP:/tmp/
```

In Windows PowerShell, the local filename may be written as `.\Hamneshin-linux-deployment.zip`.

Connect to the server and extract the archive into a dedicated directory:

```sh
ssh YOUR_SSH_USER@YOUR_SERVER_IP
sudo mkdir -p /opt/hamneshin
sudo unzip /tmp/Hamneshin-linux-deployment.zip -d /opt/hamneshin
sudo chown -R "$(id -un):$(id -gn)" /opt/hamneshin
cd /opt/hamneshin
```

The archive contains the contents of the deployment folder directly, so `docker-compose.yml`, `Dockerfile`, and `.env.example` should be in `/opt/hamneshin`.

If `unzip` is missing, install it with your distribution's package manager (for example, `sudo apt install unzip` on Ubuntu).

## 5. Configure the domain and LiveKit secret

Create a private live environment file:

```sh
cp .env.example .env
nano .env
```

Set the domain and replace the LiveKit values. Generate a strong secret on the server:

```sh
openssl rand -hex 32
```

Example shape (use your own domain and generated secret):

```dotenv
DOMAIN=meet.example.org
PUBLIC_IP=203.0.113.10
LIVEKIT_API_KEY=hamneshin_livekit
LIVEKIT_API_SECRET=PASTE_THE_GENERATED_HEX_VALUE_HERE
ACCESS_CODE=
```

- `DOMAIN` must exactly match the public DNS name users will open.
- `PUBLIC_IP` is the static public IP of the server (the address the domain's `A` record points to). LiveKit advertises it directly to browsers (`node_ip`), so no external STUN server such as Google's is ever contacted. Leave it empty only for a LAN-only test; `LIVEKIT_USE_EXTERNAL_IP=true` is available if LiveKit must detect a NAT address itself.
- Optional `ICE_SERVERS`, `TURN_URLS` and `TURN_SECRET` configure self-hosted ICE/TURN for the local peer-mesh mode. They are empty by default and the app never falls back to a third-party server.
- `LIVEKIT_API_KEY` is an identifier used by both LiveKit and the app. You may keep a unique value such as the example above or choose another identifier.
- `LIVEKIT_API_SECRET` is sensitive. Use the generated value and do not share it.
- `ACCESS_CODE` is optional. Leave it empty unless you want an additional server-wide code required for room connections. If enabled, share it separately with intended participants.

Save the file, then restrict access:

```sh
chmod 600 .env
```

The Compose file supplies the matching HTTPS origin and LiveKit URLs from `DOMAIN`; do not put `http://` or a path in the `DOMAIN` value.

## 6. Create the first administrator account

Create the runtime credential file from the template:

```sh
mkdir -p data
cp secure.example data/secure
nano data/secure
```

Replace the example username, display name, and `CHANGE_ME` password. For example:

```json
{
  "username": "school-admin",
  "name": "School Administrator",
  "password": "PASTE_A_UNIQUE_PASSWORD_HERE"
}
```

Generate a strong initial password with:

```sh
openssl rand -hex 24
```

The username must be 3–32 characters and contain only English letters, numbers, periods, underscores, or hyphens. The password must be at least 12 characters. Keep the JSON valid: use straight double quotes, do not add comments or trailing commas, and replace `CHANGE_ME` (it is deliberately invalid for production).

Protect the credentials:

```sh
chmod 700 data
chmod 600 data/secure
```

On its first production startup, Hamneshin creates the SQLite database and replaces the plaintext `password` in `data/secure` with a salted scrypt hash. The admin password is not generated automatically: you choose it in this file. Store it in a password manager and provide it only to the administrator. Back up the resulting hashed `data/secure` file together with the database; do not publish either.

## 7. Start the services and verify readiness

Run these commands from `/opt/hamneshin`:

```sh
sudo docker compose up -d --build
sudo docker compose ps
sudo docker compose logs --tail=100 app livekit caddy
```

Check the HTTPS endpoint:

```sh
curl -fsS https://YOUR_DOMAIN/healthz
curl -fsS https://YOUR_DOMAIN/readyz
```

`/healthz` should return `ok`. `/readyz` should return JSON with `"ok":true`, `"media":"livekit-sfu"`, and `"maxPeers":100`. This confirms the configured SFU mode is active; it does not prove that the server can sustain 100 simultaneous video streams.

Caddy obtains and renews the HTTPS certificate automatically. The domain must resolve to this server and inbound TCP `80` and `443` must reach it. If startup or certificate issuance fails, inspect the service logs and the troubleshooting table below.

## 8. Sign in as administrator

1. Open `https://YOUR_DOMAIN` in a current desktop or mobile browser.
2. Select **ورود مدیر / معلم** (“Admin / teacher sign in”).
3. Enter the `username` and password you placed in `data/secure`.
4. The **پنل مدیر** (“Admin panel”) button opens the management panel.
5. Use **تغییر گذرواژه** (“Change password”) to set a new password if needed. New passwords must be at least 12 characters.

The panel is part of the website; there is no separate `/admin` URL. The administrator manages teacher accounts and can see meeting/attendance reports for all teachers.

## 9. Add teachers and give them their first password

1. In the administrator panel, open **معلم‌ها** (“Teachers”).
2. Enter the teacher's username, display name, and an initial password of at least 12 characters. The **ساخت گذرواژه** button can generate one for you.
3. Create the account. The initial password is shown for copying at that time; provide it to the teacher privately, not in a public meeting chat.
4. The teacher returns to the main page, selects **ورود مدیر / معلم**, and signs in with that username and initial password.
5. At first sign-in, the teacher must choose a new password of at least 12 characters before continuing.

Teachers can change their own passwords from the panel. If a teacher loses access to the initial password, the administrator can remove that teacher account and create it again. Removing a teacher does not erase historical meeting records; reports retain the recorded teacher name.

## 10. Create a class/meeting and invite participants

In this app, a “class” is a hosted meeting room; there is no separate calendar or scheduled-class system.

1. Sign in with an administrator or teacher account. Room creation is restricted to these accounts.
2. Return to the main page and choose **ساخت اتاق** (“Create room”).
3. Enter your display name and a room password of at least 8 characters. This is separate from your admin/teacher account password.
4. Select **ساخت اتاق و ورود** (“Create room and join”). The app creates a room ID, joins you as its host, and provides an invitation link.
5. Share the **complete invitation link** and, when required, the room password with intended participants using a private channel.
6. Participants open the link in a browser, enter a display name, and provide the room password if they have it. If the room is closed, they can request entry; the host accepts or denies each request from the participants panel. If the host enables open entry, participants can join without a room password or host approval.

The room password and the initial teacher/admin password are different credentials. Do not reuse the administrator password as a room password.

## 11. Host controls and reports

The room's host controls include:

- Room-wide switches for member chat, microphone publishing, camera publishing, screen sharing, whiteboard access, and open entry.
- A participant list where the host can accept/deny pending entry requests, remove participants, and individually allow/block a participant's microphone, camera, or screen sharing.
- Local self-controls for microphone, camera, screen sharing, chat, and whiteboard.

New rooms start with open entry disabled. A host can change room-wide and participant permissions during the session. These room settings and the live chat/whiteboard contents are in-memory session state; they are not durable settings stored for a future room.

The management panel's class/meeting report shows meeting history and participant attendance durations. Teachers see their own meetings; administrators can see meetings across teachers.

## 12. Encryption and invitation-link privacy

On the configured LiveKit SFU path, audio, camera, and screen-share tracks use LiveKit E2EE. The app generates the media key in the browser and puts it in the invitation link's URL fragment (`#e2ee=...`). URL fragments are not sent in normal HTTP requests, and the server stores only a verifier needed to check that the joining browser has the matching key.

Anyone who receives the complete invitation link can obtain that media key, so treat the link as a secret and share it only with intended participants. Chat, whiteboard, names, signaling, and moderation data are protected in transit by HTTPS/WSS but are **not** application-layer E2EE; the server can read them. If the app falls back to peer-mesh mode, WebRTC transport encryption is used, but the app's LiveKit E2EE layer is not active.

## 13. Persistence, backups, and stopping

The host-mounted `data/` directory contains the SQLite database, teacher/admin accounts, meeting history, attendance records, and the hashed administrator credential file. Redis and Caddy also use Docker-managed named volumes. Live room state, including chat, whiteboard contents, and room settings, is temporary and is lost when the app restarts or the room ends.

To make a consistent backup of the app database and credential files, stop the app first:

```sh
cd /opt/hamneshin
sudo docker compose stop app
sudo mkdir -p /var/backups/hamneshin
sudo tar -czf "/var/backups/hamneshin/backup-$(date +%Y%m%d-%H%M%S).tar.gz" .env data
sudo docker compose start app
```

Keep backups encrypted and access-controlled. To stop the stack without deleting persistent data:

```sh
sudo docker compose down
```

`docker compose down` preserves the host `data/` directory and named volumes. Avoid `docker compose down -v` unless you intentionally want to delete the Redis and Caddy named volumes (including cached certificates). The host `data/` bind-mounted directory is separate and is not removed by that command.

For updates, back up `.env` and `data/` first. Replace application files from the new deployment bundle, but preserve the existing `.env` and `data/` directory, then rebuild:

```sh
sudo docker compose up -d --build
```

Do not overwrite a live `data/secure` or SQLite database with the archive's example files.

## 14. Troubleshooting

| Symptom | What to check |
|---|---|
| App container exits immediately and reports a missing secure file | Create `data/secure` from `secure.example`, choose a valid username and a password of at least 12 characters, then run `sudo docker compose up -d`. |
| Error says the initial admin password is too short | Replace the `CHANGE_ME` example in `data/secure`; it must not remain unchanged. |
| Website does not load or HTTPS certificate is unavailable | Check that `DOMAIN` is correct, DNS resolves to this server, TCP `80/443` are reachable, and no other service is occupying these ports. Inspect `sudo docker compose logs caddy`. |
| `/readyz` reports `peer-mesh` or a lower participant limit | Check `.env` has non-empty `LIVEKIT_API_KEY` and `LIVEKIT_API_SECRET`, then rebuild/restart with `sudo docker compose up -d --build`. Production media should report `livekit-sfu`. |
| Participants connect but audio/video is missing or unstable | Check provider and host firewall rules for UDP `3478` and `50000-60000`, confirm the server's public IP is advertised/reachable, and inspect `sudo docker compose logs livekit`. UDP-blocked networks may use TCP `7881`, but some restrictive networks may need additional TURN/TLS infrastructure. |
| `docker compose` cannot find the configuration | Run the command from `/opt/hamneshin`, where `docker-compose.yml` is located. |
| Port binding fails | Another process is using TCP `80/443`, TCP `7881`, UDP `3478`, or part of UDP `50000-60000`; stop/reconfigure the conflicting service or choose a deployment plan that provides the required ports. |

Useful live diagnostics:

```sh
sudo docker compose ps
sudo docker compose logs -f app livekit caddy
curl -fsS https://YOUR_DOMAIN/readyz
```

## 15. Capacity and resource planning

The Compose file sets a 512 MiB Node.js heap and a 768 MiB container memory limit for the signaling/authentication app. Redis is capped at 256 MiB. Media packets are handled by LiveKit, not by the Node.js app, so those limits do not describe the total RAM or network required by the SFU.

Actual capacity depends on the number of people publishing cameras/screens, video quality and bitrate, subscribed video layers, CPU, network egress, and participant connectivity. Monitor the Linux host and LiveKit under representative load. The included `server/test/load-100.mjs` is a signaling-connection test; it is **not** a 100-person audio/video throughput benchmark. Do not advertise a tested 100-stream capacity until it has been measured on the production server and network.

## 16. Included regression tests

These are development checks, not production load guarantees. On a test machine with Node.js 22 installed, run `cd server && npm ci && node test/stress-1000.mjs` to start an isolated local server and exercise 1,000 adversarial WebSocket cases. `node test/class-permissions-30.mjs` separately verifies teacher account creation, 30 student clients, receive-only enforcement in peer-mesh mode, and that disabling participant features does not disable the teacher host. `node test/auth-production.mjs` checks that changing the bootstrap admin credentials revokes old sessions while an unchanged credential file preserves sessions across restart. `node test/hardening.mjs` covers the security headers, throttling, dormant-room and LiveKit-stub hardening checks, and `node test/ui-e2e.mjs` drives a real Chrome through the teacher and student flows (install `server/test` dependencies and set `CHROME_PATH` if Chrome is not in the default location). `node test/auth-store.mjs` and `node test/student-rosters.mjs` cover student attendance history, absence status, and access controls. In peer-mesh mode, only the room host can publish media; configure LiveKit/SFU for teacher-controlled student microphone, camera, and screen sharing. For `node test/auth-flow.mjs`, start a development server on port 3001 without `ACCESS_CODE`, then run the test from another terminal with `HOST=localhost:3001`; it checks that password changes, logout, and account deletion revoke active WebSockets and prevent stale-session resume. Do not point these scripts at a production deployment or real user database.
