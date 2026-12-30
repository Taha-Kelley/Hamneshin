# هم‌نشین

**کلاس آنلاین فارسی، خودمیزبان و بدون وابستگی به هیچ سرویس بیرونی.** معلم اتاق می‌سازد، لینک دعوت را می‌فرستد و صدا، تصویر، تختهٔ سفید و گفتگو را در مرورگر دانش‌آموزان مدیریت می‌کند؛ حساب‌ها، حضور و غیاب و همهٔ داده‌ها روی سرور خودتان می‌مانند.

ساخته‌شده با **Node.js · WebSocket · LiveKit SFU · React 19 · Caddy · Docker**، طراحی و توسعه توسط **[Taha-Kelley](https://github.com/Taha-Kelley)**.

[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/Node.js-22.13%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![CI](https://github.com/Taha-Kelley/Hamneshin/actions/workflows/ci.yml/badge.svg)](https://github.com/Taha-Kelley/Hamneshin/actions/workflows/ci.yml)

<table>
<tr>
<td width="50%"><img src="docs/screenshots/dark_landing.png" alt="صفحهٔ ورود هم‌نشین — تم تیره"></td>
<td width="50%"><img src="docs/screenshots/light_landing.png" alt="صفحهٔ ورود هم‌نشین — تم روشن"></td>
</tr>
<tr>
<td align="center">صفحهٔ ساخت کلاس — تم تیره</td>
<td align="center">صفحهٔ ساخت کلاس — تم روشن</td>
</tr>
</table>

## چرا هم‌نشین

- **صفر وابستگی بیرونی در زمان اجرا**: فونت‌ها (وزیرمتن و Geist Mono) و همهٔ اسکریپت‌ها داخل بستهٔ کلاینت‌اند؛ LiveKit نشانی عمومی سرور خودتان را مستقیم اعلام می‌کند و هیچ سرور STUN/TURN شخص ثالثی (مثل STUN گوگل) لازم نیست.
- **کلاس واقعی با LiveKit SFU**: تا ۱۰۰ شرکت‌کننده در هر اتاق (پیکربندی‌شده؛ ظرفیت واقعی به سرور و پهنای‌باند بستگی دارد)، همراه با E2EE رسانه با کلیدی که در بخش `#e2ee=...` لینک دعوت می‌آید و هرگز به سرور فرستاده نمی‌شود.
- **کنترل کامل دست میزبان**: صف پذیرش، فهرست دانش‌آموزان هر معلم، مجوز جداگانهٔ میکروفون/دوربین/اشتراک صفحه/گفتگو/تخته برای هر نفر، و کلیدهای سراسری که «قطع کامل» می‌کنند و همهٔ استثناهای فردی را لغو می‌کنند.
- **تختهٔ سفید کامل**: قلم نرم، ۹ شکل، متن فارسی/انگلیسی با راست‌به‌چپ خودکار، انتخاب/جابه‌جایی/تغییر اندازه/چرخش، پاک‌کن، واگرد و ازنوی واقعی، بوم قابل جابه‌جایی و بزرگ‌نمایی، تا ۵۰ صفحه، خروجی PNG و حالت فقط‌مشاهده برای دانش‌آموز.
- **منوهای هوشمند و شناور**: پالت فرمان‌ها با `Ctrl/Cmd+K` و جست‌وجوی فارسی، میانبرهای تک‌حرفی که در چیدمان فارسی هم کار می‌کنند، پنل‌های شناور قابل کشیدن و تغییر اندازه با ذخیرهٔ جا، منوی راست‌کلیک روی کاشی شرکت‌کننده، پاپاور وضعیت چسبیده به دکمهٔ خودش و شیت تمام‌عرض روی گوشی.
- **امنیت و حریم خصوصی**: گذرواژه‌ها با scrypt در SQLite، نشست HttpOnly، تغییر اجباری گذرواژه در ورود اول، هدرهای CSP/CORP، محدودیت نرخ پیام و ورود، ابطال نشست‌ها با تغییر گذرواژه/خروج/حذف حساب، و اعتبارسنجی سخت‌گیرانهٔ پیام‌ها و تخته.
- **استقرار یک‌دستوری**: `docker compose up -d --build` با LiveKit، Redis، Caddy (HTTPS خودکار) و خود برنامه؛ نسخهٔ بدون دامنه (فقط IP) و نسخهٔ آزمایشی ویندوز هم مستند شده است.
- **۴۴۴ بررسی خودکار**: ۳۷۸ بررسی در سوئیت اصلی (شامل ۶۶ بررسی مرورگر واقعی برای منوهای شناور و ۱۰۷ برای تختهٔ سفید) به‌علاوهٔ ۶۶ بررسی در سوئیت قدیمی — همه روی همین درخت سورس اجرا و پاس شده‌اند.

## نگاه کلی به رابط

<table>
<tr>
<td width="50%"><img src="docs/screenshots/dark_room.png" alt="اتاق جلسه — تم تیره"></td>
<td width="50%"><img src="docs/screenshots/light_room.png" alt="اتاق جلسه — تم روشن"></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/dark_whiteboard.png" alt="تختهٔ سفید تعاملی"></td>
<td width="50%"><img src="docs/screenshots/light_whiteboard.png" alt="تختهٔ سفید — تم روشن"></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/dark_people_panel.png" alt="پنل شناور افراد با صف انتظار و درخواست دسترسی"></td>
<td width="50%"><img src="docs/screenshots/dark_floating_chat.png" alt="پنل شناور گفتگو"></td>
</tr>
</table>

<table>
<tr>
<td width="33%"><img src="docs/screenshots/dark_command_palette.png" alt="پالت فرمان‌ها با Ctrl+K"></td>
<td width="33%"><img src="docs/screenshots/dark_tile_context_menu.png" alt="منوی زمینهٔ کاشی شرکت‌کننده"></td>
<td width="33%"><img src="docs/screenshots/dark_shape_menu.png" alt="منوی شکل‌های تختهٔ سفید"></td>
</tr>
<tr>
<td align="center">پالت فرمان‌ها</td>
<td align="center">منوی راست‌کلیک کاشی</td>
<td align="center">منوی شکل‌ها با کیبورد</td>
</tr>
</table>

<table>
<tr>
<td width="25%"><img src="docs/screenshots/mobile_room.png" alt="اتاق جلسه روی گوشی"></td>
<td width="25%"><img src="docs/screenshots/mobile_chat_sheet.png" alt="شیت گفتگو روی گوشی"></td>
<td width="25%"><img src="docs/screenshots/dark_shortcuts_help.png" alt="راهنمای کلیدهای میان‌بر"></td>
</tr>
<tr>
<td align="center">نمای گوشی</td>
<td align="center">شیت گفتگو روی گوشی</td>
<td align="center">راهنمای میانبرها (`?`)</td>
</tr>
</table>

## معماری

```mermaid
flowchart LR
    B["مرورگر معلم / دانش‌آموز<br/>(React 19 + LiveKit client)"] -- "HTTPS: صفحات و API<br/>WSS: سیگنالینگ، چت، تخته" --> N["سرور Node.js<br/>server.js + auth.js"]
    N -- "JWT کوتاه‌عمر + مجوزها" --> L["LiveKit SFU<br/>(خودمیزبان)"]
    B <-- "صدا و تصویر (WebRTC / E2EE)" --> L
    L --- R["Redis<br/>(وضعیت LiveKit)"]
    N --- S[("SQLite: حساب‌ها و حضور<br/>rooms.json: وضعیت اتاق‌ها")]
    C["Caddy<br/>HTTPS خودکار"] -. "reverse proxy" .-> N
    C -. "/rtc" .-> L
```

- **سرور Node.js** (`server/server.js`، `server/auth.js`): احراز هویت و نشست‌ها، مدیریت اتاق‌ها، صف پذیرش، مجوزهای رسانه، رلهٔ چت و تخته، ذخیرهٔ snapshot اتاق‌ها و سرو فایل‌های استاتیک با gzip/ETag.
- **LiveKit SFU**: مسیر واقعی صدا و تصویر در تولید؛ سرور با SDK رسمی توکن و مجوزها را صادر و همگام می‌کند. در حالت توسعه و بدون LiveKit، حالت `peer-mesh` مستقیم مرورگرها برای آزمایش محلی فعال است (در `production` هرگز).
- **کلاینت** (`client/dist`): بستهٔ کامپایل‌شدهٔ React که سرور سرو می‌کند؛ سورس خوانا و خط لولهٔ پچ آن در `client-src/` است.

## امکانات

| بخش | چه کاری انجام می‌دهد |
| --- | --- |
| حساب‌ها و نقش‌ها | مدیر، معلم و دانش‌آموز؛ ساخت حساب با گذرواژهٔ اولیه و تغییر اجباری در ورود اول؛ فهرست دانش‌آموزان هر معلم |
| پنل مدیر | ساخت و مدیریت معلم‌ها و دانش‌آموزان، گزارش همهٔ کلاس‌ها، حضور و غیاب |
| پنل معلم | فهرست دانش‌آموزان، گزارش کلاس‌ها و مدت حضور هر نفر، تغییر گذرواژه |
| پنل دانش‌آموز | «حضور و غیاب من» (جلسه‌های ثبت‌شده و غیبت‌ها)، تغییر گذرواژه |
| ساخت اتاق | «نام کلاس» (حداکثر ۶۰ نویسه)، گذرواژهٔ اختیاری اتاق، کد دسترسی سراسری اختیاری، لینک دعوت با کلید E2EE |
| پذیرش | ورود مستقیم اعضای فهرست معلم؛ دیگران در صف انتظار می‌مانند تا میزبان بپذیرد یا رد کند |
| کنترل میزبان | میکروفون/دوربین/اشتراک صفحه/گفتگو/تخته برای اعضا، استثنای فردی، قطع کامل سراسری، اخراج عضو با تأیید درون‌برنامه‌ای |
| رسانه | LiveKit SFU با E2EE، اشتراک صفحه، بالا بردن دست، وضعیت شبکه و امنیت در پاپاور |
| تختهٔ سفید | قلم، ۹ شکل، متن، انتخاب/جابه‌جایی/تغییر اندازه/چرخش، پاک‌کن، واگرد/ازنو، بوم، ۵۰ صفحه، خروجی PNG |
| گفتگو | چت اتاق با دروازهٔ میزبان، لینک‌های ایمن `http/https`، شمارندهٔ پیام‌های نخوانده |
| منوها | پالت فرمان‌ها، میانبرها، راهنمای `?`، پنل‌های شناور، منوی زمینهٔ کاشی، منوی شکل‌ها |
| پایداری | snapshot اتاق‌ها (تخته، چت، تنظیمات) با اعتبار ۱۲ ساعته؛ بازگشت میزبان با ورود دوباره اتاق را زنده می‌کند |
| تحویل | gzip، ETag/304، کش استاتیک، `perMessageDeflate`، مهلت‌های پروکسی، هدرهای امنیتی |

## پیش‌نیازها

| | حداقل | پیشنهادی |
| --- | --- | --- |
| سرور کلاس | لینوکس ۶۴بیتی + Docker Engine و Docker Compose Plugin | ۴ هسته CPU و ۸ گیگ RAM برای کلاس‌های کوچک |
| بدون Docker (آزمایشی) | Node.js **۲۲.۱۳** یا جدیدتر (برای `node:sqlite`) | Node.js 22 LTS یا 24 |
| مرورگر کاربر | Chrome، Edge، Firefox یا Safari جدید | Chrome/Edge دسکتاپ یا گوشی |
| دامنه (استقرار واقعی) | نام دامنه با رکورد `A` به IP ثابت سرور | — |

میکروفون، دوربین و اشتراک صفحه فقط روی **HTTPS** یا `localhost` کار می‌کنند.

## شروع سریع

### الف) اجرای آزمایشی روی سیستم خودتان (بدون Docker و LiveKit)

```bash
cd server
npm ci --omit=dev
BIND_HOST=127.0.0.1 PORT=3000 node server.js
```

- اجرای اول یک حساب مدیر می‌سازد و **یک بار** `username: admin` و گذرواژهٔ موقت را در همان پنجره چاپ می‌کند.
- مرورگر را روی `http://localhost:3000` باز کنید → **ورود کاربران** → ورود مدیر → در پنل، معلم و دانش‌آموز بسازید.
- هر نفر را در پنجرهٔ جداگانه (یا InPrivate) وارد کنید؛ معلم اتاق را می‌سازد و **کپی لینک دعوت** را می‌فرستد.
- در این حالت رسانه از مسیر مستقیم مرورگرها (`peer-mesh`) رد و بدل می‌شود؛ برای کلاس واقعی از LiveKit استفاده کنید.

### ب) استقرار واقعی کلاس روی سرور لینوکس (Docker + LiveKit + Caddy)

```bash
cp .env.example .env
# DOMAIN و PUBLIC_IP و LIVEKIT_API_KEY را تنظیم و LIVEKIT_API_SECRET را با openssl rand -hex 32 بسازید
cp secure.example data/secure      # نام کاربری و گذرواژهٔ تصادفی ۱۲+ نویسه‌ای مدیر را در آن بگذارید
chmod 700 data && chmod 600 data/secure
docker compose up -d --build
curl https://YOUR_DOMAIN/readyz    # باید "media":"livekit-sfu" را نشان دهد
```

راهنمای کامل گام‌به‌گام (پورت‌ها، فایروال، بدون دامنه، ویندوز): [docs/DEPLOYMENT.fa.md](docs/DEPLOYMENT.fa.md) و نسخهٔ انگلیسی: [docs/DEPLOYMENT.en.md](docs/DEPLOYMENT.en.md).

### ج) ساخت دوبارهٔ کلاینت (اختیاری)

```bash
npm i -g esbuild          # یک‌بار؛ یا ESBUILD="npx esbuild" python3 build.py
cd client-src && python3 build.py
```

`build.py` پچ‌های رابط را روی `app.readable.js` اعمال و فایل‌های جدید با نام هش‌دار در `client/dist/assets` می‌نویسد. جزئیات: [client-src/README.fa.md](client-src/README.fa.md).

## استفاده از برنامه

| صفحه | کارهایی که می‌توانید انجام دهید |
| --- | --- |
| صفحهٔ اصلی | **ساخت اتاق** (نام شما، نام کلاس، گذرواژهٔ اختیاری) یا **ورود به اتاق** با لینک/شناسه؛ دکمهٔ **ورود کاربران** برای مدیر، معلم و دانش‌آموز |
| پنل هم‌نشین | مدیریت معلم‌ها/دانش‌آموزان (مدیر)، فهرست دانش‌آموزان (معلم)، گزارش کلاس‌ها و مدت حضور، «حضور و غیاب من» (دانش‌آموز)، تغییر گذرواژه |
| اتاق جلسه | کاشی‌ها یا تخته؛ داک پایین: میکروفون، دوربین، ارائه، تخته، بالا بردن دست، گفتگو، افراد، مدیریت (میزبان)، خروج |
| پنل افراد | صف انتظار ورود، درخواست‌های دسترسی، مسدود/آزاد کردن میکروفون و دوربین و اخراج هر عضو |
| تختهٔ سفید | ابزارهای بالا: انتخاب، قلم، پاک‌کن، متن، شکل‌ها، جابه‌جایی؛ پایین: پاک‌کردن صفحه، خروجی PNG، تم تخته، بزرگ‌نمایی، صفحه‌ها |
| حالت گوشی | همان داک و پنل‌ها به‌صورت شیت تمام‌عرض؛ تخته با نوار ابزار شکسته‌شده در دسترس است |

راهنمای کامل کاربری: [docs/USER_GUIDE.fa.md](docs/USER_GUIDE.fa.md).

## میانبرها و منوهای شناور

| کلید | کار | کلید | کار |
| --- | --- | --- | --- |
| `Ctrl/Cmd+K` | باز کردن پالت فرمان‌ها | `M` | روشن/خاموش کردن میکروفون |
| `?` | راهنمای همهٔ میانبرها | `V` | روشن/خاموش کردن دوربین |
| `C` | باز/بسته کردن گفتگو | `S` | شروع/توقف اشتراک صفحه |
| `P` | باز/بسته کردن افراد | `H` | بالا بردن/پایین آوردن دست |
| `G` | تنظیمات میزبان | `B` | تختهٔ سفید / نمای شرکت‌کنندگان |
| `L` | کپی لینک دعوت | `R` | تازه‌سازی اتصال |
| `T` | تغییر تم روشن/تیره | `Q` | خروج از جلسه |

- کلیدها بر اساس **جای فیزیکی** کلید کار می‌کنند (در چیدمان فارسی هم درست‌اند) و هنگام تایپ در کادرها یا باز بودن مودال غیرفعال‌اند.
- پنل‌های گفتگو، افراد و تنظیمات میزبان شناورند: با سربرگ بکشید، از گوشهٔ پایین اندازه را تغییر دهید، جای هر پنل در همان مرورگر ذخیره می‌شود، دوبل‌کلیک روی سربرگ آن را به جای پیش‌فرض برمی‌گرداند و `Esc` می‌بندد. روی دستهٔ تغییر اندازه با کلیدهای جهت‌دار هم می‌توانید اندازه را عوض کنید.
- روی کاشی هر شرکت‌کننده راست‌کلیک کنید: **کپی نام** برای همه و برای میزبان **مسدود/آزاد کردن میکروفون**، **مسدود/آزاد کردن دوربین** و **خارج کردن از جلسه**.
- در تخته، منوی شکل‌ها با کیبورد کار می‌کند (`↑↓/Home/End`، `Esc` فوکوس را به دکمهٔ شکل‌ها برمی‌گرداند) و نزدیک لبه‌های صفحه به داخل صفحه می‌چرخد.

## پیکربندی

متغیرهای سرور (در `.env` یا محیط کانتینر):

| متغیر | پیش‌فرض | توضیح |
| --- | --- | --- |
| `PORT` | `3000` | پورت شنود سرور |
| `BIND_HOST` | `0.0.0.0` (با `TRUST_PROXY=1`: `127.0.0.1`) | نشانی شنود |
| `NODE_ENV` | — | `production` قواعد سخت‌گیرانه (HTTPS، LiveKit، گذرواژهٔ مدیر) را فعال می‌کند |
| `LIVEKIT_URL` | — | نشانی WebSocket که به مرورگر داده می‌شود؛ در تولید باید `wss://` باشد |
| `LIVEKIT_API_URL` | — | نشانی کنترل API؛ در تولید HTTPS یا `http://127.0.0.1` |
| `LIVEKIT_API_KEY` / `LIVEKIT_API_SECRET` | — | کلید و راز LiveKit؛ هر چهار متغیر LiveKit باید با هم تنظیم شوند |
| `MAX_PEERS` | `100` با LiveKit، `12` بدون آن | سقف شرکت‌کنندهٔ هر اتاق (۲ تا ۱۰۰) |
| `MAX_ROOMS` | `200` | سقف اتاق‌های هم‌زمان |
| `MAX_CONN_PER_IP` | `100` | سقف اتصال هم‌زمان از یک IP |
| `GRACE_MS` | `20000` | مهلت بازگشت پس از قطع کوتاه |
| `ACCESS_CODE` | خالی | کد دسترسی سراسری اختیاری |
| `ALLOWED_ORIGINS` | خالی | فهرست مبدأهای مجاز با کاما (برای پروکسی) |
| `TRUST_PROXY` | — | `1` یعنی به `X-Forwarded-*` از loopback اعتماد کن |
| `TLS_CERT` / `TLS_KEY` | — | اجرای مستقیم HTTPS بدون Caddy |
| `DATA_DIR` | `server/data` | پوشهٔ داده‌ها (SQLite، `secure`، `rooms.json`) |
| `SECURE_FILE` | `DATA_DIR/secure` | فایل اعتبارنامهٔ مدیر |
| `ICE_SERVERS` | `[]` | آرایهٔ JSON سرورهای ICE خودمیزبان (فقط حالت mesh) |
| `TURN_URLS` / `TURN_SECRET` | خالی | TURN خودمیزبان اختیاری (فقط حالت mesh) |
| `MESH_MEMBER_MEDIA` | `0` در تولید | در توسعه، `0` رسانهٔ مستقیم اعضا را خاموش می‌کند |
| `DEV_ADMIN_BYPASS` | — | فقط توسعه/آزمون؛ در تولید استفاده نکنید |

متغیرهای `docker-compose.yml` (برای Caddy و LiveKit): `DOMAIN`، `PUBLIC_IP`، `CADDYFILE` (پیش‌فرض `Caddyfile`؛ `Caddyfile.ip` یا `Caddyfile.ip-selfsigned` برای حالت فقط-IP)، `TURN_ENABLED`، `LIVEKIT_USE_EXTERNAL_IP`.

## ساختار داده روی دیسک

```text
Hamneshin/
├── server/                  # سرور Node.js (سیگنالینگ، احراز هویت، فایل‌های استاتیک)
│   ├── server.js
│   ├── auth.js              # SQLite، scrypt، نشست‌ها، فهرست‌ها و حضور
│   ├── package.json
│   └── test/                # ۲۴ فایل آزمون Node (پروتکل، مرورگر واقعی، قدیمی؛ chaos مخصوص لینوکس)
├── client/dist/             # کلاینت کامپایل‌شده (index.html + assets هش‌دار)
├── client-src/              # سورس خوانا و build.py برای بازسازی کلاینت
├── docs/                    # راهنماها، معماری، تغییرات و تصاویر
├── data/                    # داده‌های زمان اجرا (در گیت نیست؛ فقط .gitkeep)
│   ├── auth.sqlite          # حساب‌ها، فهرست‌ها، حضور
│   ├── secure               # اعتبارنامهٔ هش‌شدهٔ مدیر
│   └── rooms.json           # snapshot اتاق‌های در حال اجرا (اعتبار ۱۲ ساعت)
├── Dockerfile
├── docker-compose.yml       # app + livekit + redis + caddy
├── Caddyfile, Caddyfile.ip, Caddyfile.ip-selfsigned
├── .env.example
└── secure.example
```

`data/` را از محیط دیگری کپی نکنید و پشتیبان آن را فقط هنگام توقف برنامه بگیرید.

## امنیت و حریم خصوصی

- **همه‌چیز روی سرور شماست**: نه CDN، نه فونت آنلاین، نه STUN گوگل. تنها سرویس بیرونی، Let's Encrypt برای گواهی HTTPS در Caddy است (در حالت self-signed حتی آن هم لازم نیست).
- گذرواژه‌ها با **scrypt** ذخیره می‌شوند؛ نشست‌ها کوکی `HttpOnly; SameSite=Lax` هستند و با تغییر گذرواژه، خروج، حذف حساب یا چرخش اعتبارنامهٔ مدیر باطل می‌شوند.
- **کلید E2EE** فقط در بخش `#e2ee=...` لینک دعوت است و مرورگر آن را هرگز برای سرور نمی‌فرستد؛ لینک دعوت را فقط با افراد مورد اعتماد به اشتراک بگذارید.
- محدودیت نرخ پیام هر سوکت (با وزن متفاوت برای سیگنالینگ، قلم و پیام‌های کنترلی)، محدودیت ورود و ورود به اتاق، اعتبارسنجی سخت‌گیرانهٔ SDP/شکل‌ها/متن/نام‌ها و حذف نویسه‌های جهت‌دهی از نام‌ها.
- گزارش آسیب‌پذیری: [SECURITY.md](SECURITY.md).

## آزمون‌ها و کیفیت

```bash
cd server
bash test/run-all.sh        # پروتکل + مرورگر واقعی + سوئیت قدیمی (Chrome لازم است)
```

نتایج واقعی روی همین درخت سورس (۳۰ دسامبر ۲۰۲۶، ویندوز، Node 24.13، Chrome پایدار با دستگاه ساختگی صدا/تصویر):

| سوئیت | بررسی‌ها |
| --- | --- |
| `ui-menus.mjs` — منوهای هوشمند و شناور در مرورگر واقعی | ۶۶ PASS |
| `ui-deep.mjs` — تختهٔ سفید، رسانه، مجوزها در مرورگر واقعی | ۱۰۷ PASS |
| `ui-e2e.mjs` — سفر کامل مدیر/معلم/دانش‌آموز در مرورگر واقعی | ۳۱ PASS |
| آزمون‌های پروتکل (۱۵ فایل: احراز هویت، اتاق، مجوزها، سخت‌سازی، مقاومت، …) | ۱۷۴ PASS |
| `stress-1000.mjs` — ۱۰۰۰ ورودی پروتکلی نامعتبر/غیرمجاز | ۱۰۰۰/۱۰۰۰ |
| سوئیت قدیمی روی پورت ۳۰۰۱ (۵ فایل: `auth-flow`، `security`، `proxy-security`، `load-100`، `stress-500`) | ۶۶ PASS |
| **جمع** | **۴۴۴ PASS، صفر FAIL** |

- آزمون‌ها به دادهٔ خصوصی یا شبکه نیاز ندارند؛ LiveKit با یک SDK ساختگی در `server/test/stubs/` شبیه‌سازی می‌شود.
- **آنچه آزموده نشده**: LiveKit واقعی با صدای واقعی و E2EE روی سرور لینوکس، اجرای Docker/Caddy/TLS روی سرور واقعی، `chaos.mjs` (مخصوص لینوکس با `@sparticuz/chromium`)، و تماس هم‌زمان چند دستگاه واقعی از شبکه‌های مختلف. پیش از کلاس واقعی یک تماس آزمایشی بگیرید.
- CI (`.github/workflows/ci.yml`) همین سوئیت‌ها را روی `ubuntu-latest` با Node 22 و 24 اجرا می‌کند.

## ساختار پروژه

```text
.
├── README.md                 # همین فایل
├── CHANGELOG.md              # تاریخچهٔ نسخه‌ها (Keep a Changelog)
├── CONTRIBUTING.md           # راهنمای مشارکت و اجرای آزمون‌ها
├── SECURITY.md               # سیاست امنیتی و گزارش آسیب‌پذیری
├── NOTICE, CITATION.cff      # اعتبارها و ارجاع
├── LICENSE                   # Apache License 2.0
├── docs/
│   ├── USER_GUIDE.fa.md      # راهنمای کاربری (نقش‌ها، اتاق، تخته، منوها)
│   ├── ARCHITECTURE.fa.md    # معماری، ماژول‌ها، جریان داده، آزمون‌ها
│   ├── DEPLOYMENT.fa.md      # استقرار لینوکس (فارسی)
│   ├── DEPLOYMENT.en.md      # استقرار لینوکس (انگلیسی)
│   ├── IP-ONLY.fa.md         # اجرا فقط با IP ثابت
│   ├── WINDOWS.fa.md         # اجرای آزمایشی روی ویندوز
│   ├── FIXES.fa.md           # گزارش تحلیل و اصلاحات فاز عملیاتی
│   ├── CHANGES-v3.fa.md      # تغییرات نسخهٔ ۳ (تخته، صف انتظار، چیدمان)
│   ├── CHANGES-v4.fa.md      # تغییرات نسخهٔ ۴ و دور سوم (منوهای شناور)
│   └── screenshots/          # تصاویر واقعی رابط
├── server/                   # سرور و آزمون‌ها
├── client/                   # کلاینت کامپایل‌شده
├── client-src/               # سورس خوانا و build.py
└── .github/workflows/ci.yml  # CI
```

## مستندات

- [راهنمای کاربری](docs/USER_GUIDE.fa.md)
- [معماری](docs/ARCHITECTURE.fa.md)
- [استقرار روی سرور لینوکس (فارسی)](docs/DEPLOYMENT.fa.md) · [English deployment guide](docs/DEPLOYMENT.en.md)
- [اجرا فقط با IP ثابت](docs/IP-ONLY.fa.md) · [اجرای آزمایشی روی ویندوز](docs/WINDOWS.fa.md)
- [گزارش اصلاحات فاز عملیاتی](docs/FIXES.fa.md)
- [تغییرات نسخهٔ ۳](docs/CHANGES-v3.fa.md) · [تغییرات نسخهٔ ۴ و دور سوم](docs/CHANGES-v4.fa.md)
- [سورس کلاینت و build.py](client-src/README.fa.md)
- [تاریخچهٔ نسخه‌ها](CHANGELOG.md) · [مشارکت](CONTRIBUTING.md) · [امنیت](SECURITY.md)

## عیب‌یابی

| نشانه | علت احتمالی | راه‌حل |
| --- | --- | --- |
| `Client not built. Run: cd client && npm run build` | پوشهٔ `client/dist` در کنار `server/` نیست | بستهٔ کامل را استخراج کنید یا کلاینت را با `client-src/build.py` بسازید |
| `LIVEKIT_API_SECRET must be a random value of at least 32 characters` | راز پیش‌فرض یا کوتاه در حالت production | `openssl rand -hex 32` و مقدار را در `.env` بگذارید |
| `LIVEKIT_API_URL must use HTTPS in production` | نشانی کنترل غیر loopback و بدون HTTPS | `LIVEKIT_API_URL=https://...` یا `http://127.0.0.1:7880` |
| `گذرواژهٔ مدیر … CHANGE_ME` / سرور بالا نمی‌آید | `data/secure` هنوز مقدار نمونه دارد | گذرواژهٔ تصادفی ۱۲+ نویسه‌ای در `data/secure` بگذارید |
| میکروفون/دوربین کار نمی‌کند | صفحه روی HTTP (غیر localhost) باز شده | از HTTPS یا `http://localhost:3000` استفاده کنید |
| `ابتدا گذرواژهٔ اولیه را تغییر دهید` | حساب تازه هنوز گذرواژهٔ اول را عوض نکرده | با همان حساب وارد پنل شوید و «تغییر گذرواژه» را کامل کنید |
| «نشست ورود باطل شد» | همان حساب در جای دیگر گذرواژه‌اش عوض یا حذف شده | صفحه را رفرش و دوباره وارد شوید |
| اتاق بعد از رفرش معلم خالی است | snapshot اتاق منقضی شده (۱۲ ساعت) یا `data/` پاک شده | اتاق را دوباره بسازید؛ `data/` را پشتیبان بگیرید |
| در حالت mesh تصویر/صدا نمی‌رسد | فایروال یا شبکهٔ محدودکننده؛ یا `MESH_MEMBER_MEDIA=0` | برای کلاس واقعی LiveKit را پیکربندی کنید |

## نقشهٔ راه و محدودیت‌ها

- آزمون LiveKit واقعی با صدای واقعی و E2EE و سنجش ظرفیت ۱۰۰ جریان روی سرور هدف (آزمون‌ها فقط با SDK ساختگی و دستگاه ساختگی Chrome اجرا شده‌اند).
- اجرای کامل Docker/Caddy/TLS روی سرور لینوکس واقعی و آزمون `chaos.mjs`.
- منوی زمینه با لمس طولانی روی گوشی، چسبیدن پنل‌ها به لبه‌ها و چیدمان‌های آمادهٔ پنل.
- ورود دومرحله‌ای (TOTP) برای مدیر/معلم و فهرست/ابطال نشست‌ها.
- ویرایش و پاسخ به پیام‌های چت، جداکنندهٔ پیام‌های نخوانده و ذخیرهٔ تاریخچهٔ کلاس.
- لایه‌ها و گروه‌بندی در تخته، خروجی SVG/PDF و نشانگر هم‌زمان اعضا.
- اجرای axe-core در CI، brotli از پیش ساخته‌شده و تقسیم کد کلاینت.

## مجوز و اعتبارها

- مجوز: [Apache License 2.0](LICENSE) — Copyright 2026 Taha Kelley.
- کتابخانه‌ها و اجزای شخص ثالث: [NOTICE](NOTICE).
- ارجاع: [CITATION.cff](CITATION.cff).

## English summary

Hamneshin is a self-hosted, Persian-first (RTL) online classroom: a Node.js
server (authentication, rooms, signalling, whiteboard relay, static hosting)
plus a compiled React client and a self-hosted LiveKit SFU for audio/video with
optional E2EE. Teachers create a room, share an invite link, admit students
from their roster or an approval queue, and control each participant's
microphone, camera, screen share, chat and whiteboard access. There are no
third-party runtime services (no CDN, no Google Fonts, no external STUN). Deploy
with `docker compose up -d --build` (app + LiveKit + Redis + Caddy) or run
locally with Node.js 22.13+ for a trial. See [docs/DEPLOYMENT.en.md](docs/DEPLOYMENT.en.md)
for the English deployment guide and [CHANGELOG.md](CHANGELOG.md) for the
release history. Licensed under Apache-2.0.
