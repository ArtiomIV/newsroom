# Immagine per far girare llm_wiki (app Tauri) su Railway.
# La finestra WebKitGTK non e' opzionale: la pipeline di ingest gira dentro di essa,
# quindi serve uno schermo virtuale. E' esattamente cio' che il task S0 deve verificare.
FROM debian:bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
      libwebkit2gtk-4.1-0 libappindicator3-1 librsvg2-2 \
      xvfb x11-utils dbus-x11 nginx ca-certificates curl gettext-base \
      procps \
    && rm -rf /var/lib/apt/lists/*

# Verificato il 2026-09-02: HTTP 200. Sovrascrivibile da Railway per provare altre versioni.
ARG LLM_WIKI_DEB_URL=https://github.com/nashsu/llm_wiki/releases/download/v0.6.11/LLM.Wiki_0.6.11_amd64.deb
RUN curl -fsSL "$LLM_WIKI_DEB_URL" -o /tmp/llm-wiki.deb \
    && apt-get update && apt-get install -y /tmp/llm-wiki.deb \
    && rm /tmp/llm-wiki.deb && rm -rf /var/lib/apt/lists/*

COPY nginx.conf.template /etc/nginx/nginx.conf.template
COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

ENV LLM_WIKI_BIND_HOST=0.0.0.0
# /data e' il volume persistente Railway: stato dell'app e cartella progetto.
ENV XDG_DATA_HOME=/data/xdg

ENTRYPOINT ["/entrypoint.sh"]
