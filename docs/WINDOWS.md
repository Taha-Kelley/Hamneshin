# Trial run on Windows (no Docker, no LiveKit)

This method is only for trying the app. For a real class use Linux + Docker + LiveKit as described in [DEPLOYMENT.md](DEPLOYMENT.md).

1. Install **Node.js 22 LTS** (at least 22.13) from nodejs.org. In PowerShell: `node -v`
2. Extract the zip and run this once in PowerShell:
   ```powershell
   cd Hamneshin\server
   npm install --omit=dev
   ```
3. Start the server:
   ```powershell
   $env:BIND_HOST="127.0.0.1"
   $env:PORT="3000"
   node server.js
   ```
4. **First run:** the server creates an administrator account and prints the username and a temporary password **once** in this window (`username: admin`). Write it down; it is never shown again.
5. Browser: `http://localhost:3000` → **ورود کاربران** ("User sign-in") → sign in as admin → in the admin panel create a teacher and a few students.
6. Sign each person in from a **separate browser or InPrivate window** (cookies must be separate). The teacher creates the room and sends **کپی لینک دعوت** ("Copy invite link", the complete link including `#e2ee=...`) to the others.

## Notes

- Creating and joining a room **always requires signing in**; anyone who is not signed in cannot enter a room.
- On the create/join page you can also write a **نام کلاس (اختیاری)** ("Class name (optional)"); the same title appears in the room header and invite link (up to 60 characters).
- In this mode (without LiveKit) student microphone/camera also works for a trial through a direct connection; it is suitable for 12 people or fewer. You can turn it off with `$env:MESH_MEMBER_MEDIA="0"`. In `production` mode it is always off and LiveKit is required.
- Only open it from `localhost`; on addresses such as `192.168.x.x` without HTTPS, camera/microphone and room creation do not work (see [IP-ONLY.md](IP-ONLY.md)).
- Forgot the admin password? Stop the server and delete the `server/data` folder; the next run creates a new temporary password (accounts and history are lost).
- If you see "نشست ورود باطل شد" ("session was revoked"): the same account changed its password or was removed elsewhere, or the `data` folder was deleted. Refresh the page and sign in again.
- Automated tests (inside the `server` folder): `node test/bugfixes.mjs`, `node test/login-and-permissions.mjs`, `node test/board-and-queue.mjs`, `node test/hardening.mjs`. Real-browser test: first `cd test` and `npm i`, then `node test/ui-e2e.mjs` (the Chrome path is found automatically on Windows; otherwise set `CHROME_PATH`).
- If the teacher refreshes the page or is disconnected for a few seconds, they return to their own room automatically and stay the host; a room they do not own only opens for them (or for the administrator).
- Running-room state is saved in `server/data/rooms.json`; if the server is stopped and started again, the teacher who owns the room revives the class (with board and chat) by joining again.
