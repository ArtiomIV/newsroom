#!/usr/bin/env bash
# Acceptance test for task S0 (technical plan, section S0.6).
# Usage:  LLM_WIKI_BASE_URL=https://... LLM_WIKI_API_TOKEN=... ./test_accettazione.sh [project_id]
#
# Step 3 is what decides, not step 1: if /health answers but no page appears, the app
# is running while the WebView is not working. That is the silent failure, and it is a NO.
set -euo pipefail

BASE="${LLM_WIKI_BASE_URL:?LLM_WIKI_BASE_URL is required}"
TOKEN="${LLM_WIKI_API_TOKEN:-}"
PROJECT_ID="${1:-}"
AUTH=(-H "Authorization: Bearer $TOKEN")
# Discovered on the first deploy (2026-09-02): the read API lives under /api/v1,
# while /health is also served at the root. The plan did not mention the prefix.
API="$BASE/api/v1"

echo "== 1/3  does the app answer? =="
code=$(curl -s -o /tmp/s0_health.txt -w '%{http_code}' --max-time 20 "$BASE/health")
echo "  HTTP $code  ->  $(head -c 200 /tmp/s0_health.txt)"
[ "$code" = "200" ] || { echo "  RESULT: NO-GO. The app does not answer."; exit 1; }

if [ -z "$PROJECT_ID" ]; then
  echo
  echo "== 2/3 and 3/3 skipped: no project_id =="
  echo "  Needs app-state.json uploaded and the project configured (phase S0b)."
  echo "  PARTIAL RESULT: the app boots under a virtual screen. The main risk"
  echo "  (JavaScript timers throttled with the window never visible) is still open."
  exit 0
fi

echo
echo "== 2/3  drop a real document =="
MARKER="test-s0-$(date +%s)"
curl -s -X POST "$BASE/clip" "${AUTH[@]}" -H "Content-Type: application/json" \
  -d "{\"title\":\"Press release $MARKER\",\"content\":\"Headless ingest verification, marker $MARKER.\"}" \
  | head -c 300
echo

echo
echo "== 3/3  did the page appear? (up to 180s) =="
for i in $(seq 1 18); do
  sleep 10
  if curl -s "$API/projects/$PROJECT_ID/files" "${AUTH[@]}" | grep -q "$MARKER"; then
    echo "  Appeared after $(( i * 10 ))s."
    echo "  RESULT: GO. Ingest runs inside the virtual window."
    exit 0
  fi
  echo "  ...${i}0s, still nothing"
done

echo "  RESULT: NO-GO. /health answers but no page appears: the WebView is not working."
exit 1
