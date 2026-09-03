# Image that runs llm_wiki (a Tauri desktop app) on Railway.
# The WebKitGTK window is not optional: the ingest pipeline runs inside it, so a
# virtual screen is required. Whether that actually works is what task S0 verifies.
FROM debian:bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
      libwebkit2gtk-4.1-0 libappindicator3-1 librsvg2-2 \
      xvfb x11-utils dbus-x11 nginx ca-certificates curl gettext-base \
      procps \
      x11vnc novnc websockify \
    && rm -rf /var/lib/apt/lists/*

# Prebuilt package from the upstream Releases page: we never build their source.
# Verified 2026-09-02, HTTP 200. Overridable from Railway to try other versions.
ARG LLM_WIKI_DEB_URL=https://github.com/nashsu/llm_wiki/releases/download/v0.6.11/LLM.Wiki_0.6.11_amd64.deb
RUN curl -fsSL "$LLM_WIKI_DEB_URL" -o /tmp/llm-wiki.deb \
    && apt-get update && apt-get install -y /tmp/llm-wiki.deb \
    && rm /tmp/llm-wiki.deb && rm -rf /var/lib/apt/lists/*

COPY nginx.conf.template /etc/nginx/nginx.conf.template
COPY mcp_http.mjs /opt/newsroom/mcp_http.mjs
COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

ENV LLM_WIKI_BIND_HOST=0.0.0.0
# /data is the Railway persistent volume: app state and project folder both live there.
ENV XDG_DATA_HOME=/data/xdg

ENTRYPOINT ["/entrypoint.sh"]
