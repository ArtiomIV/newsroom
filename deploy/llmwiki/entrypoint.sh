#!/usr/bin/env bash
set -euo pipefail

STATE_DIR="$XDG_DATA_HOME/com.llmwiki.app"
mkdir -p "$STATE_DIR" /data/progetto

# Semina la configurazione al primo avvio: creare il progetto passa solo dalla GUI,
# e su Railway la GUI non c'e'. Il file arriva gia' fatto dal PC (vedi piano S0.4).
if [ ! -f "$STATE_DIR/app-state.json" ] && [ -n "${LLM_WIKI_STATE_B64:-}" ]; then
  echo "[entrypoint] semino app-state.json da LLM_WIKI_STATE_B64"
  echo "$LLM_WIKI_STATE_B64" | base64 -d > "$STATE_DIR/app-state.json"
elif [ -f "$STATE_DIR/app-state.json" ]; then
  echo "[entrypoint] app-state.json gia' presente sul volume, non lo tocco"
else
  echo "[entrypoint] ATTENZIONE: nessuno stato. L'app parte non configurata (modalita' S0a)."
fi

# Railway espone un solo indirizzo pubblico: nginx smista verso le due porte interne.
envsubst '$PORT' < /etc/nginx/nginx.conf.template > /etc/nginx/nginx.conf
nginx
echo "[entrypoint] nginx in ascolto sulla porta ${PORT}"

export DISPLAY=:99
Xvfb :99 -screen 0 1280x800x24 -nolisten tcp &

# Attesa attiva invece di 'sleep 2': se Xvfb non e' pronto l'app muore all'avvio
# e il fallimento sembra un problema di WebKitGTK invece che di sincronizzazione.
for i in $(seq 1 30); do
  if xdpyinfo -display :99 >/dev/null 2>&1; then
    echo "[entrypoint] Xvfb pronto dopo ${i}s"
    break
  fi
  sleep 1
  if [ "$i" -eq 30 ]; then
    echo "[entrypoint] ERRORE: Xvfb non risponde dopo 30s"
    exit 1
  fi
done

# Campiona la memoria: e' il numero che decide se llm_wiki e' sostenibile a 10 $/GB-mese.
(
  while true; do
    sleep 30
    rss_kb=$(ps -eo rss= 2>/dev/null | awk '{s+=$1} END {print s+0}')
    echo "[memoria] totale container: $(( rss_kb / 1024 )) MB"
  done
) &

exec dbus-run-session -- llm-wiki
