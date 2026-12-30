# Contributing

Thanks for your interest! Issues and pull requests are welcome.

Hamneshin is a self-hosted, Persian-first online classroom (Node.js signaling
and auth server + compiled React client + LiveKit SFU). The documentation is
in English while the app interface itself is Persian (right-to-left); issues
and pull requests can be written in Persian or English.

## Development setup

Requirements: Node.js 22.13 or newer, and Chrome/Chromium for the real-browser
tests. The client build script also needs Python 3 and `esbuild`.

```bash
cd server
npm ci --omit=dev

# only needed for the real-browser UI tests (ui-e2e, ui-deep, ui-menus)
cd test
npm install
```

Run the server locally (development mode, no Docker or LiveKit required):

```bash
cd server
BIND_HOST=127.0.0.1 PORT=3000 node server.js
```

The first run prints a one-time admin password; the browser app is served at
http://localhost:3000.

## Tests

```bash
cd server
bash test/run-all.sh        # protocol + browser + legacy suites (needs Chrome)
bash test/run-legacy.sh     # only the tests that expect a server on :3001
node test/hardening.mjs     # any single test can be run on its own
```

- Tests must be deterministic and must not require private data, external
  services or network access.
- The browser tests use the fake media devices of headless Chrome; LiveKit is
  exercised through the stub in `server/test/stubs/livekit-server-sdk`.
- `chaos.mjs` is a Linux-only network-chaos test that uses `@sparticuz/chromium`
  and is not part of `run-all.sh`.

## Changing the client

The compiled client lives in `client/dist` and is served by the server. Its
readable source bundle and patch pipeline are in `client-src/`:

```bash
cd client-src
python3 build.py            # needs esbuild; writes new hashed assets into ../client/dist
```

See [client-src/README.md](client-src/README.md) for details. When a
UI text or layout changes, regenerate the screenshots in `docs/screenshots/`
and update the docs that mention it.

## Pull requests

1. Keep changes focused; match the existing style and structure.
2. Update docs (and screenshots when the UI changes) together with the code.
3. Add or update tests for behaviour changes; make sure `test/run-all.sh` passes.
4. Never commit runtime data, logs, `.env` files or `node_modules`.

## Never commit

- personal data, recordings, databases, logs, `.env` files, `node_modules` or
  anything under `data/` (except `data/.gitkeep`).
- real credentials or tokens of any kind.

## Code of conduct and credits

- Be respectful.
- Preserve the author credit, the Apache-2.0 license and the notices in
  `NOTICE`.
