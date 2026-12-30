# Running with a static IP only (no domain)

The app only works over HTTPS (microphone, camera and media encryption are closed over plain HTTP). Without a domain you have two options.

## Option A: a real Let's Encrypt certificate for the IP (no browser warning)

Requirements: the IP must be public and static, ports 80 and 443 must be open from the internet, and the server must be able to reach Let's Encrypt.

In `.env`:

```dotenv
DOMAIN=203.0.113.10
PUBLIC_IP=203.0.113.10
CADDYFILE=Caddyfile.ip
TURN_ENABLED=false
```

Then:

```sh
docker compose pull
docker compose up -d --build
docker compose logs -f caddy
```

The Caddy log must show a successful certificate issuance. The certificate is valid for about six days and Caddy renews it automatically. Do not delete the `caddy-data` volume (issuance limit: five certificates per seven days for one IP).

## Option B: a private CA (local network or no internet access)

In `.env`:

```dotenv
DOMAIN=192.168.1.50
PUBLIC_IP=192.168.1.50
CADDYFILE=Caddyfile.ip-selfsigned
TURN_ENABLED=false
```

After startup, copy out the root certificate and install it on every device, otherwise the browser shows a warning:

```sh
docker compose cp caddy:/data/caddy/pki/authorities/local/root.crt ./caddy-root.crt
```

- Windows: double-click the file → Install Certificate → Local Machine → Trusted Root Certification Authorities.
- Android: Settings → Security → Install a certificate → CA certificate.
- iOS: install the file and enable it in Settings → General → About → Certificate Trust Settings.

## Notes

- `PUBLIC_IP` is the server's static IP, so LiveKit advertises it directly to browsers and no external STUN server is needed.
- `TURN_ENABLED=false` is intentional so the LiveKit configuration does not depend on a domain; the TCP fallback on 7881 remains.
- Firewall as before: TCP 80/443/7881 and UDP 50000-60000.
- If the IP changes you must change `DOMAIN` and bring the stack up again; earlier links stop working.
- These two options have not been tested on a real server (Docker and Caddy were not available in the build environment).

For everything else see [DEPLOYMENT.md](DEPLOYMENT.md).
