# Changes in this version (whiteboard, waiting queue, layout, password-free entry)

## 1. Whiteboard — full rewrite (`client-src/wb.jsx`)

| Problem | Status |
|---|---|
| The freehand circle was broken/polygonal | Lines are drawn with a smooth curve (midpoints + quadratic curve); closed loops (a circle, "o", "۰") close without a corner. Input precision is higher with `getCoalescedEvents` and extra points are dropped so the room's point budget is not exhausted too early. |
| Shapes (cube/triangle/rectangle) disappeared or broke and could not be resized | Every shape is selected after drawing and has handles: 8 resize handles, a rotation handle (with Shift in 15° steps), moving without changing the shape, delete (Delete), raising/lowering the layer. The cube and square have a fixed aspect ratio. A simple click creates a default shape. |
| Tools were dropdown menus | An icon bar: select, **pen**, eraser, **text**, shapes (line, arrow, rectangle, square, ellipse/circle, triangle, diamond, 3D cube), pan, colour, width, undo (Ctrl+Z). |
| Writing text | A "text" tool (Persian/English, automatic right-to-left); double-click a text to edit it; size and rotation like shapes. Text is stored on the server and for everyone, and comes back after a refresh. |
| Closing board access also closed viewing | Now only **writing** is closed. The student sees the board (with a "view only" badge), can pan/zoom and take an image. Host switch: "let members write on the board". |
| The board went black for the student / disappeared after refresh | The board is always drawn with a fixed 16:9 ratio identically on every device and comes back from the server state after a refresh (tested). |

## 2. Waiting queue for the teacher

In the "People" panel there is a **waiting queue** section: order, name, waiting time, "Accept", "Deny" and "Accept all". A red counter appears on the "People" button. The top banner remains as before.

## 3. Entry

- Creating a room **without a password** is possible (optional; if you write one it must be ≥ 8 characters).
- A student on the teacher's roster enters directly; everyone else sends an "entry request" and waits in the queue.

## 4. Google Meet-like layout

- During **screen sharing** or the **whiteboard**, the main stage is large and the people thumbnails move to a side column (on mobile: the bottom row).
- In normal mode, tiles are always 16:9 and centred; they are no longer stretched and no black empty space remains.
- The "third person …" ghost that appeared after the host changed settings is fixed: the server does not send the event to the person themselves and the client ignores it too.

## 5. Server (`server/server.js`)

`arrow` and `diamond` shapes, the `text` object (text ≤ 400 characters, valid font size), deletion of a pen stroke by its owner (for "undo"), a room-wide point cap of 100,000, optional password, queue entry time. New test: `node server/test/board-and-queue.mjs`.

## 6. "Smart board" readiness

Excalidraw (MIT license, embeddable and self-hostable) is the most suitable option; tldraw needs a license key in a real environment and is not suitable for a server without a domain. Embedding Excalidraw needs the original React source and `npm`/build, which were not in this bundle; that is why my own board was written fully offline and dependency-free. To continue, provide the React project source.

## What was tested and what was not

Testing with a real browser (Chromium) and a development-mode server (peer-mesh, no LiveKit): creating a room without a password, entry of students on/off the roster, the waiting queue, all board tools, sync with the student, view-only mode, refresh, screen sharing (desktop and mobile). The server tests `auth-store`, `auth-migration`, `auth-production`, `student-rosters`, `class-permissions-30` and `board-and-queue` passed.
**Not run:** `e2ee-admission` and `room-resilience` (they need the real `livekit-server-sdk`) and real LiveKit media; after deploying to the server, try a two-browser session with screen sharing.

---

# Update 3.1 (forced sign-in, access exceptions, permission requests, appearance)

## Forced sign-in

- Cause of "a student who is not signed in can enter": if the `data/secure` file was missing, the server in development mode made **every visitor without a cookie an administrator** (bypassing sign-in). Now this mode is only active with `DEV_ADMIN_BYPASS=1` (for automated tests). A normal local run creates an `admin` account with a random password on first start and prints it only that once.
- Server: `join` without sign-in → `login_required`; revoked session → close with code 4006. Client: before signing in or creating a room, the sign-in dialog opens.
- The old development account (`dev-admin`) is disabled in the database.

## Permissions and "exceptions"

- Previously each person's access only took effect when the room-wide switch was also on (AND), so an "exception" had no effect.
- Now each person has three states: **exception (allowed)**, **blocked**, or **follow room setting** (default). An individual decision is always stronger than the global setting. The "People" buttons show the real state ("allowed (exception)" / "blocked").

## Permission requests

When a student's microphone, camera or screen sharing is closed and they press the button, "nothing happens" no longer occurs: the request goes to the teacher (an "access requests" section in the "People" panel + a counter on the button + a notification). The teacher presses "Allow" or "Deny" and the result is announced to the student. An allow creates an exception for that person.

## Media (trial)

Without LiveKit, member media was completely closed; that is why student microphone/camera did not turn on at all in a local run and no message about permission appeared. Now (outside production only) a direct connection is open for members too so everything can be tried. A real test with a browser and fake devices: the student's audio reached the teacher, the teacher's video and the student's video reached the other side (received bytes and decoded frames confirmed). **LiveKit media is still untested.**

## Appearance

Minimal glass theme: floating control bar, video tiles with soft shadows and an avatar halo, a gentle background, a livelier accent colour (the app's colour themes still work), and **chat with message bubbles** (your own messages coloured on the right, others grey on the left, consecutive messages grouped, time under the name).

## Tests

New: `server/test/login-and-permissions.mjs`. Changed for the new model: `class-permissions-30`, `student-rosters`. The files `client-src/helpers.js` and `wb.jsx` are the source of the new client parts.

---

# Update 3.2 — fixing all audit bugs + brand colours

## Fixed bugs (each with a test in `server/test/bugfixes.mjs` or the browser test)

| # | Bug | Fix |
|---|---|---|
| 1 | A teacher pressing F5 or after a long disconnect was left out of their own room | The server admits the room owner and administrators directly; the same teacher's old connection is replaced; after a refresh the "seat" continues with the token stored in the same tab |
| 2 | A limit of 10 sign-ins per minute per IP | Only **failed** attempts are counted and per (IP + username) (6 times); the total cap of failures per IP: 120. A whole class signing in at the same time has no problem. Connection cap per IP: 20 → 100 |
| 3 | A student changed the board page for everyone | Flipping pages and adding a page are host-only (buttons disabled for others) |
| 4 | A removed student came straight back | A removed person (even if on the roster or knowing the password) has to request again and the host has to accept |
| 5 | One account twice in the room at the same time | A student's second sign-in closes the previous connection with the message "signed in on another device or tab" |
| 6 | In presentation/board mode only 8 people were visible | The side column shows everyone (raised hands first; cap 30 people, 12 on mobile) and scrolls |
| 7 | Entry requests stayed unanswered without a host | Waiters get the message "the host is not in the room; your request is kept" and when the teacher returns the queue is handed to them |
| 8 | The LiveKit token was only 2 hours | 8 hours |
| 10 | Fake names / direction characters | The name always comes from the account, and control and direction characters are removed (the Persian ZWNJ stays) |
| 11 | Board: long text, "undo", eraser, mobile | Long text wraps and stays inside the board; "undo" works from the board itself (also after a refresh); the eraser deletes a shape/text whose edge it crosses; two-finger zoom |
| 12 | Two simultaneous screen shares | While someone is sharing, the other gets the message "someone else is sharing" |
| 13 | Technical items | The logout cookie has `Secure`; a missing file under `/assets` returns 404; clean shutdown on SIGTERM; Google STUN is only the default in production |
| 14 | Room creation race | A simultaneous creation with the same ID is rejected (`room_exists`) |

**Board performance measurement:** with 75,000 points (500 strokes) each repaint takes about 19 ms; fine for a normal class.

## Brand colours and appearance

Red `#c91508` (leave, block, delete) · blue `#086cc9` (primary/active/accept/your own bubble) · yellow `#c9b908` (warnings) · pink `#c9085c` (counters, screen sharing) · orange `#c97c08` (raised hand). These colours are also the app's colour themes and appear in the board pen colours. The focus ring, cards and frames were aligned in shadcn style.

## What did not change

- The Dockerfile still runs as root: without Docker to test, changing the user could make the `data` folder unwritable and break the whole deployment. If you want, add `USER node` together with `chown -R 1000:1000 data` on your own server after testing.
- Real LiveKit media is untested. The new `livekit-permissions-stub.mjs` test checks the permission logic and server calls with a **fake** SDK, not LiveKit itself.

## Tests

`node server/test/bugfixes.mjs` · `login-and-permissions.mjs` · `board-and-queue.mjs` · `livekit-permissions-stub.mjs` · `class-permissions-30.mjs` · `student-rosters.mjs` · `auth-*.mjs`.

---

# Update 3.3 — livelier yellow, green for "good" states, colour tones

- Brand yellow `#c9b908` → **`#f5c400`** (livelier and more readable on dark backgrounds).
- **Green `#12b560`** for good states: healthy Wi-Fi/shield icon, microphone and camera on, the "allowed" button in "People", the save-image and add-page buttons in the board.
- Four tones were created for each brand colour (`soft` background, `line` border, `glow` text on dark, `deep` hover/pressed) and used here: "allowed / allowed (exception) / blocked" in "People" (green / yellow / red), the waiting-queue card (blue) and the access request (pink), chat bubbles, the board toolbar (orange undo, red delete, pink layers, green save) and button hover states.
- The board got a green too (seven pen colours: default, red, orange, yellow, green, blue, pink).

---

# Update 3.4 — extendable canvas, class persistence, second-round bug fixes

## Board: the hand (pan) tool really moves the board

- The board is now an **extendable canvas**: the main page is marked with a dashed frame and faint dots, and you can also write below, above, left and right of it (stored range: 2 pages in each direction).
- The hand tool moves the board by dragging (even at 100%, where there was nothing to scroll before). The same is done by: the mouse wheel (Shift = horizontal), Space + drag in any tool, the middle mouse button, and two fingers on mobile.
- Ctrl + mouse wheel, the + and − buttons, and two fingers zoom (25% to 400%); clicking the percentage returns the view to the main page. The image export captures the page and everything written around it.

## Second-round bugs

| Bug | Fix |
|---|---|
| A server restart in the middle of class wiped the board/chat/settings | Room state is saved every few seconds and on shutdown in `data/rooms.json`; the teacher who owns the room (or an administrator) who returns revives the room with the board, chat, password, removed list and settings (up to 12 hours) and sees the message "class restored" |
| Light theme: yellow/pink/red text was faint and unreadable, a black halo around frames | Text tones are darker in the light theme; status icons change with the theme; the frame halo was removed; a plain colour fallback is provided for browsers without `color-mix` |
| The room owner became just a member after an administrator | The owner takes the host role back on return |
| A stale access request stayed in the list | When the room setting opens access, it is removed from the teacher's list |
| The number of board objects had no cap | Per-member budget (15,000 units; text heavier than a shape), cap of 1500 objects per page |
| The board was too small on mobile | The participant column is hidden on mobile while the board is open, the toolbars are single-line and scrollable; the canvas width went from ≈236 to ≈366 pixels |
| Raised hands were not visible in the grid | Raised hands come after "you" and the teacher gets the notification "✋ <name> raised a hand" |
| The thirteenth person (even the teacher's second device) was rejected | The owner and administrators have 2 extra seats |
| The first tab of a second sign-in stayed stale | A "this session ended" screen with a return button |
| Password reset and adding an existing student were missing | The administrator gives a "temporary password" for any teacher/student and a teacher for their own students (it must be changed at next sign-in); a teacher can add an existing account to their own roster by username |

New test: `server/test/round2.mjs`.
