# اجرا فقط با IP ثابت (بدون دامنه)

برنامه فقط روی HTTPS کار می‌کند (میکروفون، دوربین و رمزگذاری رسانه روی HTTP بسته‌اند). بدون دامنه دو حالت دارید.

## حالت الف: گواهی واقعی Let's Encrypt برای IP (بدون هشدار مرورگر)
شرط: IP عمومی و ثابت باشد، پورت‌های 80 و 443 از اینترنت باز باشد و سرور به Let's Encrypt دسترسی داشته باشد.

در `.env`:
```
DOMAIN=203.0.113.10
PUBLIC_IP=203.0.113.10
CADDYFILE=Caddyfile.ip
TURN_ENABLED=false
```
بعد:
```sh
docker compose pull
docker compose up -d --build
docker compose logs -f caddy
```
در لاگ Caddy باید صدور گواهی موفق دیده شود. گواهی حدود شش روز اعتبار دارد و Caddy خودکار تمدیدش می‌کند. ولوم `caddy-data` را پاک نکنید (محدودیت صدور: پنج گواهی در هفت روز برای یک IP).

## حالت ب: CA خصوصی (شبکهٔ محلی یا بدون دسترسی به اینترنت)
در `.env`:
```
DOMAIN=192.168.1.50
PUBLIC_IP=192.168.1.50
CADDYFILE=Caddyfile.ip-selfsigned
TURN_ENABLED=false
```
بعد از بالا آمدن، گواهی ریشه را بردارید و روی هر دستگاه نصب کنید، وگرنه مرورگر هشدار می‌دهد:
```sh
docker compose cp caddy:/data/caddy/pki/authorities/local/root.crt ./caddy-root.crt
```
- ویندوز: دوبار کلیک روی فایل ← Install Certificate ← Local Machine ← Trusted Root Certification Authorities.
- اندروید: Settings ← Security ← Install a certificate ← CA certificate.
- iOS: فایل را نصب کنید و در Settings ← General ← About ← Certificate Trust Settings فعالش کنید.

## نکات
- `PUBLIC_IP` همان IP ثابت سرور است تا LiveKit آن را مستقیم به مرورگرها اعلام کند و هیچ STUN بیرونی لازم نباشد.
- `TURN_ENABLED=false` عمداً است تا پیکربندی LiveKit به دامنه وابسته نباشد؛ مسیر جایگزین TCP روی 7881 می‌ماند.
- فایروال مثل قبل: TCP 80/443/7881 و UDP 50000-60000.
- اگر IP عوض شود باید `DOMAIN` را عوض و دوباره بالا بیاورید؛ لینک‌های قبلی کار نمی‌کنند.
- این دو حالت روی سرور واقعی تست نشده‌اند (در محیط ساخت Docker و Caddy نبود).
