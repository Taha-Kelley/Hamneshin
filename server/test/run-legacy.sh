#!/usr/bin/env bash
# Runs the tests that expect a server on 127.0.0.1:3001, one fresh server and data folder per test.
# Requirements: Node.js 22.13+, server dependencies installed (cd server && npm ci), curl.
# Usage: bash test/run-legacy.sh        (from server/)
set -u
cd "$(dirname "$0")/.." || exit 1
PORT="${LEGACY_PORT:-3001}"
DATAROOT="$(mktemp -d)"
SRV_PID=""
cleanup() { [ -n "$SRV_PID" ] && kill "$SRV_PID" 2>/dev/null; rm -rf "$DATAROOT"; }
trap cleanup EXIT
portable_dir() { if command -v cygpath >/dev/null 2>&1; then cygpath -w "$1"; else printf '%s' "$1"; fi; }
start() {
  local name="$1"; shift
  local d="$DATAROOT/$name"
  mkdir -p "$d"
  if [ -n "${ADMIN_PW:-}" ]; then printf '{"username":"admin","name":"admin","password":"%s"}\n' "$ADMIN_PW" > "$d/secure"; fi
  env NODE_ENV=development PORT="$PORT" BIND_HOST=127.0.0.1 DATA_DIR="$(portable_dir "$d")" "$@" node server.js > "$d/server.log" 2>&1 &
  SRV_PID=$!
  for _ in $(seq 1 100); do curl -sf "http://127.0.0.1:$PORT/healthz" >/dev/null && return 0; sleep 0.1; done
  echo "server failed to start ($name)"; tail -5 "$d/server.log"
  return 1
}
stop() { kill "$SRV_PID" 2>/dev/null; wait "$SRV_PID" 2>/dev/null; SRV_PID=""; }
run() {
  local name="$1" file="$2"; shift 2
  local log="$DATAROOT/$name.log"
  timeout 150 env "$@" node "test/$file" > "$log" 2>&1
  local code=$?
  echo "$name exit=$code pass=$(grep -c '^PASS' "$log") fail=$(grep -c '^FAIL' "$log")"
  grep '^FAIL' "$log" | head -8
  return "$code"
}
fails=0
ADMIN_PW=""
start auth-flow DEV_ADMIN_BYPASS=1; run auth-flow auth-flow.mjs || fails=$((fails + 1)); stop
ADMIN_PW="Admin-$(node -e "console.log(require('crypto').randomBytes(8).toString('hex'))")"
start security ACCESS_CODE=s3cret MAX_PEERS=3 MAX_CONN_PER_IP=25 GRACE_MS=3000
run security security.mjs ADMIN_PASSWORD="$ADMIN_PW" || fails=$((fails + 1))
stop
ADMIN_PW=""
start proxy ALLOWED_ORIGINS=https://meet.example.com TRUST_PROXY=1 DEV_ADMIN_BYPASS=1; run proxy-security proxy-security.mjs || fails=$((fails + 1)); stop
start load MAX_PEERS=100 MAX_CONN_PER_IP=250 DEV_ADMIN_BYPASS=1; run load-100 load-100.mjs || fails=$((fails + 1)); stop
start stress500 ACCESS_CODE=s3cret MAX_PEERS=100 MAX_CONN_PER_IP=250 DEV_ADMIN_BYPASS=1; run stress-500 stress-500.mjs CODE=s3cret || fails=$((fails + 1)); stop
if [ "$fails" -eq 0 ]; then echo "LEGACY PASSED"; else echo "LEGACY FAILED ($fails)"; exit 1; fi
