#!/usr/bin/env bash
# Runs the full Hamneshin test suite: protocol tests, real-browser UI tests and the legacy port-3001 tests.
# Requirements: Node.js 22.13+, server dependencies (cd server && npm ci), test dependencies (cd server/test && npm ci),
# and Chrome/Chromium for the UI tests (CHROME_PATH or a default install path).
# Usage: bash test/run-all.sh            (from server/)
set -u
cd "$(dirname "$0")/.." || exit 1
OUT="${TEST_OUT:-$(mktemp -d)}"
mkdir -p "$OUT"
export SHOT_DIR="${SHOT_DIR:-$OUT/shots}"
mkdir -p "$SHOT_DIR"
fails=0
for t in auth-store auth-migration auth-production board-and-queue class-permissions-30 livekit-permissions-stub \
         login-and-permissions master-mute student-rosters round2 bugfixes e2ee-admission room-resilience hardening \
         stress-1000 ui-e2e ui-deep ui-menus; do
  start=$(date +%s)
  node "test/$t.mjs" > "$OUT/$t.log" 2>&1
  code=$?
  end=$(date +%s)
  echo "$t exit=$code pass=$(grep -c '^PASS' "$OUT/$t.log") fail=$(grep -c '^FAIL' "$OUT/$t.log") secs=$((end-start))"
  grep -E '^(FAIL|not ok)' "$OUT/$t.log" | head -6
  [ "$code" -ne 0 ] && fails=$((fails + 1))
done
echo "=== legacy (server on :3001) ==="
bash test/run-legacy.sh || fails=$((fails + 1))
echo "logs: $OUT"
if [ "$fails" -eq 0 ]; then echo "ALL SUITES PASSED"; else echo "$fails SUITE(S) FAILED"; exit 1; fi
