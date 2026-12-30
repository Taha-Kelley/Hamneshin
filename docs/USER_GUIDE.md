# Hamneshin User Guide

This guide shows how administrators, teachers and students use Hamneshin: from account creation and class setup to the whiteboard, chat, shortcuts and floating panels. For installation and deployment see [DEPLOYMENT.md](DEPLOYMENT.md); for a Windows trial run see [WINDOWS.md](WINDOWS.md).

The application interface is Persian (right-to-left). Button and menu labels are quoted in Persian with an English translation in parentheses, e.g. **ساخت اتاق** ("Create room").

## Quick start

- **On a real server**: after `docker compose up -d --build`, open `https://YOUR_DOMAIN` in a browser.
- **Local trial**: in the `server` folder run `BIND_HOST=127.0.0.1 PORT=3000 node server.js` and open `http://localhost:3000`. The first run prints the username `admin` and a temporary password **once** in the terminal.

Microphone, camera and screen sharing only work over HTTPS or `localhost`.

## Roles and sign-in

There are three roles: **administrator** (مدیر سامانه), **teacher** (معلم) and **student** (دانش‌آموز).

1. On the landing page select **ورود کاربران** ("User sign-in") and fill in the **ورود به حساب کاربری** ("Sign in to your account") form with your username and password.
2. A new account must replace its initial password at first sign-in: the **تغییر گذرواژهٔ اولیه** ("Change initial password") dialog opens; the new password must be at least 12 characters. Press **ذخیرهٔ گذرواژه** ("Save password").
3. You then land in your panel: the administrator sees **پنل هم‌نشین** (Hamneshin panel: teachers and students, class reports, attendance), the teacher sees the teacher panel, and a student goes straight to **ورود به کلاس** ("Join class").

Notes:

- The administrator can create teachers and students, generate temporary passwords and reset passwords in the panel; deliver the initial password to each person privately and securely.
- A teacher can add a student to their own class roster or remove one from it.
- Changing a password, logging out or removing a user revokes that account's earlier sessions.

## Creating a class and joining it

### Teacher: creating a room

1. In the panel press **ساخت / ورود به کلاس** ("Create / join class") to open the create-class page (or use the **ساخت اتاق** ("Create room") tab on the landing page directly).
2. Enter **نام شما** ("Your name"). **نام کلاس (اختیاری)** ("Class name (optional)") is shown in the room header and invite link (up to 60 characters). Fill **گذرواژهٔ اتاق (اختیاری)** ("Room password (optional)") if the class should be password-protected.
3. Press **ساخت اتاق و ورود** ("Create room and join"). The room is created and you are its host.
4. The **کپی لینک دعوت** ("Copy invite link") button in the room header copies the full link. It includes the end-to-end media encryption key (`#e2ee=...`); share it only with intended participants.

### Student: joining through a link

1. On the sign-in page put the invite link or room ID in the **لینک دعوت یا شناسه** ("Invite link or ID") field, fill **گذرواژهٔ اتاق** ("Room password") only if the host gave you one, and press **ادامه** ("Continue").
2. If you are a student on that teacher's roster you enter the room directly. Otherwise you see **ورود به تأیید نیاز دارد** ("Joining needs approval"); press **درخواست ورود از میزبان** ("Request entry from the host") and wait while **در انتظار میزبان…** ("Waiting for the host…") is shown. (Teacher accounts can join with the room password, or directly when the host turns on **ورود آزاد**, "open entry".)
3. The host sees the request in the **درخواست‌های ورود به جلسه** ("Session entry requests") banner (or in the people panel) and presses **پذیرفتن** ("Accept") or **رد** ("Deny").

## The meeting room

- **Header**: class name, participant count and a "host" marker, the **کپی لینک دعوت** button, network and security status buttons (each opens a popover), the command-palette button and, when there is a new message or event, a status pill.
- **Stage**: participant tiles in a 16:9 grid or the whiteboard. Students whose camera is off show the first letter of their name.
- **Bottom dock**: **میکروفون** (microphone), **دوربین** (camera), **ارائه** (present / screen share), **تخته** (board), **بالابردن دست** (raise hand), **گفتگو** (chat), **افراد** (people), **مدیریت** (host settings, host only) and **خروج** (leave). Red badges on a button mean that device is closed or blocked.

### Allowing microphone, camera and screen sharing

- Member microphone, camera and screen sharing start **closed**: the host first has to turn on the matching room-wide switch in **مدیریت** ("Manage") and then allow each member individually in **افراد** ("People").
- When a student presses a closed microphone or camera button, the request goes to the host (**درخواست برای معلم ارسال شد**, "Request sent to the teacher"). The host answers in the **درخواست دسترسی** ("Access requests") section of the people panel with **اجازه** ("Allow") or **رد** ("Deny"). After approval the student sees **معلم اجازه داد** ("The teacher allowed it").
- Turning off the room-wide **میکروفون اعضا** (member microphone), **دوربین اعضا** (member camera) or **اشتراک‌گذاری صفحه** (screen sharing) switch is a hard mute-all: every individual exception of that kind is revoked and no student can turn it on until the switch is turned back on. The host is always exempt.
- **بالابردن دست** ("Raise hand") only tells the host that a student raised their hand (✋ next to the name).

### People panel (floating)

- **صف انتظار و درخواست‌ها** ("Waiting queue and requests"): entry requests with **پذیرفتن**/**رد** and media access requests with **اجازه**/**رد**.
- Member list: for each member buttons to allow or block their devices (**مجاز کردن میکروفون** / **مسدود کردن میکروفون**, "allow/block microphone"; the same for camera and screen sharing); for the host a **حذف عضو** ("Remove member") button with an in-app confirmation dialog. A removed member sees the "session ended" overlay.

### Host settings (floating)

Switches for **گفتگوی اعضا** (member chat), **میکروفون اعضا** (member microphone), **دوربین اعضا** (member camera), **اشتراک‌گذاری صفحه** (screen sharing), **نوشتن اعضا روی تخته** ("let members write on the board" — when off, everyone can still see the board but only the host can write) and **ورود آزاد** (open entry — lets teacher accounts join without waiting in the queue).

## Chat

- The **گفتگو** ("Chat") dock button or the `C` key opens the chat panel; type a message and press `Enter`.
- `http`/`https` links in messages become clickable and open in a new tab with `noopener noreferrer nofollow`; `javascript:` is never turned into a link.
- While the chat panel is closed, new messages show a counter on the chat button; opening the panel clears it.
- The host can close or reopen member chat with the **گفتگوی اعضا** switch in host settings.

## Whiteboard

The **تخته** ("Board") dock button or the `B` key opens the board view.

| Tool | What it does |
| --- | --- |
| **انتخاب** (Select) | Select a shape; drag to move, handles to resize, the rotation handle to rotate; `Delete` removes it |
| **قلم** (Pen) | Freehand drawing with smooth strokes; colour and width from the toolbar |
| **پاک‌کن** (Eraser) | Erase strokes and shapes |
| **متن** (Text) | Click the canvas and type Persian or English text; double-click a text object to edit it |
| **شکل‌ها** (Shapes) | Shape menu: line, arrow, rectangle, square, ellipse, triangle, diamond, cube and text; the menu works with the keyboard too |
| **جابه‌جایی** (Pan) | Drag the canvas to see other parts of the board |

- Bottom of the board: **پاک‌کردن صفحه** ("Clear page", with confirmation), **ذخیرهٔ این صفحه به‌صورت تصویر** ("Save this page as an image", high-quality PNG), board theme, zoom (+/−) and **صفحه‌های تخته** ("Board pages", previous/next; the host can add pages; up to 50 pages).
- **Undo/redo** in the top toolbar: up to 150 steps for adding, editing, deleting, erasing and reordering.
- **Ownership rules**: each participant edits their own shapes; the host can manage everyone's shapes. If the host turns off **نوشتن اعضا روی تخته**, students see the **فقط مشاهده** ("View only") badge.

## Shortcuts and floating menus

| Key | Action | Key | Action |
| --- | --- | --- | --- |
| `Ctrl/Cmd+K` | Command palette | `M` | Microphone |
| `?` | Shortcuts help | `V` | Camera |
| `C` | Chat | `S` | Screen sharing |
| `P` | People | `H` | Hand |
| `G` | Host settings | `B` | Board / participant view |
| `L` | Copy invite link | `R` | Refresh connection |
| `T` | Light/dark theme | `Q` | Leave the room |

- Shortcuts are bound to physical key codes (they work on a Persian keyboard layout too) and are disabled while typing in inputs or while a modal is open.
- The **command palette** opens with `Ctrl/Cmd+K` or the palette button in the header: 12 commands with Persian search; `↑↓` to move, `Enter` to run, `Esc` to close.
- **Floating panels** (chat, people, host settings): drag by the header; resize from the bottom corner (or with the arrow keys on the resize grip); each panel's place is saved in that browser; double-click the header to reset it; `Esc` closes it. On phones the panels become full-width sheets.
- **Tile menu**: right-click any participant tile: **کپی نام** ("Copy name") for everyone; for the host **مسدود کردن میکروفون/دوربین** ("Block microphone/camera") or allow again, and **خارج کردن از جلسه** ("Remove from session").
- **Shape menu**: `↑↓/Home/End` to move and `Esc` to close and return focus to the shapes button.

## The Hamneshin panel

- **Administrator**: **معلم‌ها** (Teachers: create teacher accounts, reset passwords, remove), **دانش‌آموزان** (Students), **گزارش کلاس‌ها** (Class reports), **حضور و غیاب** (Attendance), **تغییر گذرواژه** (Change password).
- **Teacher**: **دانش‌آموزان** (their own class roster), **گزارش کلاس‌ها** (class reports with each student's attendance duration), **تغییر گذرواژه**.
- **Student**: **حضور و غیاب من** ("My attendance": recorded sessions and absences), **تغییر گذرواژه**.
- The **بازخوانی** ("Refresh") button reloads reports from the server; **خروج** ("Log out") ends the session.

## Phones and small screens

- The control dock stays at the bottom and panels open as full-width sheets between the header and the dock.
- The whiteboard toolbar wraps at narrow widths so every tool stays reachable.
- Creating a room and joining through a link also work on a phone; use HTTPS for audio and video.

## Data and backups

- Accounts, rosters and attendance are stored in `data/auth.sqlite` (or `DATA_DIR`); the admin credential lives in `data/secure` and running-room snapshots in `data/rooms.json`.
- Room snapshots are valid for 12 hours; if the server restarts, the teacher who owns the room revives the class (with board and chat) by signing in again.
- Back up `data/` only while the app is stopped, and never put it in git or a public place.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| Microphone/camera is disabled | Open the page over HTTPS or `localhost`; the host must turn on the room-wide switch and allow the member |
| «ابتدا گذرواژهٔ اولیه را تغییر دهید» ("change the initial password first") | Sign in with that account and complete the password change |
| «نشست ورود باطل شد» ("session was revoked") | The same account changed its password elsewhere or was removed; refresh and sign in again |
| The entry request does not reach the host | The host must be in the room and watch the entry-requests banner or the people panel |
| Member audio is not heard | Configure LiveKit for real deployments; the trial `peer-mesh` mode is only suitable for a few participants |
| A floating panel does not move | On phones (width under 768px) panels are full-width sheets without dragging |
