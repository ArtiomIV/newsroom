#!/usr/bin/env bash
# Test di accettazione del task S0 (piano tecnico, S0.6).
# Uso:  LLM_WIKI_BASE_URL=https://... LLM_WIKI_API_TOKEN=... ./test_accettazione.sh [project_id]
#
# E' il punto 3 che decide, non il punto 1: se /health risponde ma la pagina non
# compare, l'app gira e la WebView non lavora. E' il fallimento silenzioso, ed e' un NO.
set -euo pipefail

BASE="${LLM_WIKI_BASE_URL:?serve LLM_WIKI_BASE_URL}"
TOKEN="${LLM_WIKI_API_TOKEN:-}"
PROJECT_ID="${1:-}"
AUTH=(-H "Authorization: Bearer $TOKEN")

echo "== 1/3  l'app risponde? =="
code=$(curl -s -o /tmp/s0_health.txt -w '%{http_code}' --max-time 20 "$BASE/health")
echo "  HTTP $code  ->  $(head -c 200 /tmp/s0_health.txt)"
[ "$code" = "200" ] || { echo "  ESITO: NO-GO. L'app non risponde."; exit 1; }

if [ -z "$PROJECT_ID" ]; then
  echo
  echo "== 2/3 e 3/3 saltati: manca il project_id =="
  echo "  Servono app-state.json caricato e il progetto configurato (fase S0b)."
  echo "  ESITO PARZIALE: l'app parte sotto schermo virtuale. Il rischio maggiore"
  echo "  (timer JavaScript sospesi a finestra invisibile) non e' ancora escluso."
  exit 0
fi

echo
echo "== 2/3  deposito un documento vero =="
MARCATORE="test-s0-$(date +%s)"
curl -s -X POST "$BASE/clip" "${AUTH[@]}" -H "Content-Type: application/json" \
  -d "{\"title\":\"Comunicato $MARCATORE\",\"content\":\"Documento di verifica dell'ingest headless, marcatore $MARCATORE.\"}" \
  | head -c 300
echo

echo
echo "== 3/3  la pagina e' comparsa? (fino a 180s) =="
for i in $(seq 1 18); do
  sleep 10
  if curl -s "$BASE/projects/$PROJECT_ID/files" "${AUTH[@]}" | grep -q "$MARCATORE"; then
    echo "  Comparsa dopo $(( i * 10 ))s."
    echo "  ESITO: GO. L'ingest gira dentro la finestra virtuale."
    exit 0
  fi
  echo "  ...$(( i * 10 ))s, ancora niente"
done

echo "  ESITO: NO-GO. /health risponde ma la pagina non compare: la WebView non lavora."
exit 1
