#!/usr/bin/env bash
set -euo pipefail

STATE_DIR="$XDG_DATA_HOME/com.llmwiki.app"
mkdir -p "$STATE_DIR" /data/project

# Seed the configuration on first boot: creating a project is a GUI-only flow, and
# there is no GUI on Railway. The file arrives ready-made from the laptop (plan S0.4).
if [ ! -f "$STATE_DIR/app-state.json" ] && [ -n "${LLM_WIKI_STATE_B64:-}" ]; then
  echo "[entrypoint] seeding app-state.json from LLM_WIKI_STATE_B64"
  echo "$LLM_WIKI_STATE_B64" | base64 -d > "$STATE_DIR/app-state.json"
elif [ -f "$STATE_DIR/app-state.json" ]; then
  echo "[entrypoint] app-state.json already on the volume, leaving it alone"
else
  echo "[entrypoint] WARNING: no state. App starts unconfigured (S0a mode)."
fi

# Railway exposes a single public address, so nginx fans it out to both internal ports.
# Default the port: an empty PORT would render "listen ;" and nginx would die with an
# error that looks like a config bug rather than a missing variable.
export PORT="${PORT:-8080}"
envsubst '$PORT' < /etc/nginx/nginx.conf.template > /etc/nginx/nginx.conf
nginx
echo "[entrypoint] nginx listening on port ${PORT}"

export DISPLAY=:99
Xvfb :99 -screen 0 1280x800x24 -nolisten tcp &

# Poll instead of 'sleep 2': if Xvfb is not ready the app dies at startup and the
# failure looks like a WebKitGTK problem rather than a race. In the one task whose
# whole purpose is diagnosis, that would send us after the wrong culprit.
for i in $(seq 1 30); do
  if xdpyinfo -display :99 >/dev/null 2>&1; then
    echo "[entrypoint] Xvfb ready after ${i}s"
    break
  fi
  sleep 1
  if [ "$i" -eq 30 ]; then
    echo "[entrypoint] ERROR: Xvfb not responding after 30s"
    exit 1
  fi
done

# Remote view of the virtual screen, over the same public domain, under /vnc/.
# Hard rule: no password, no VNC. A misconfigured variable must never leave an
# interactive desktop open on the internet — this session holds the API keys.
if [ -n "${VNC_PASSWORD:-}" ]; then
  # Errors are not silenced: a VNC that dies quietly looks identical to a routing
  # bug from the browser, and we would debug the wrong half of the stack.
  x11vnc -storepasswd "$VNC_PASSWORD" /root/.vncpass
  # -localhost: only websockify may reach the VNC port, never the outside directly.
  x11vnc -display :99 -rfbauth /root/.vncpass -rfbport 5900 -localhost \
         -forever -shared -noxdamage -quiet -bg
  websockify --web=/usr/share/novnc 127.0.0.1:6080 127.0.0.1:5900 &
  echo "[entrypoint] VNC enabled, reachable at /vnc/vnc.html"
else
  echo "[entrypoint] VNC disabled: VNC_PASSWORD is not set"
fi

# MCP over HTTP. Same rule as the VNC: no token, no server. The bridge refuses to start
# on an empty MCP_TOKEN by itself, but keeping the check here too means the log says
# plainly that the feature is off, instead of showing a process that died at boot.
if [ -n "${MCP_TOKEN:-}" ]; then
  node /opt/newsroom/mcp_http.mjs &
  echo "[entrypoint] MCP bridge enabled, reachable at /mcp"
else
  echo "[entrypoint] MCP bridge disabled: MCP_TOKEN is not set"
fi

# Sample memory: this is the number that tells us whether llm_wiki is affordable
# at ~$10 per GB-month. No threshold is set in advance, we just measure.
(
  while true; do
    sleep 30
    rss_kb=$(ps -eo rss= 2>/dev/null | awk '{s+=$1} END {print s+0}')
    echo "[memory] container total: $(( rss_kb / 1024 )) MB"
  done
) &

exec dbus-run-session -- llm-wiki
