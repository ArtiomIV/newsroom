# M0 — Knowledge Base · Piano tecnico

**v3 — 2 settembre 2026** · Progetto: sistema multi-agente per 3 account social di pugilato (promotion professionistica, palestra territoriale, atleta PRO) su Instagram, Facebook e TikTok.

> **Come si usa questo documento.** È la specifica del Modulo 0. Le scelte qui dentro sono **decise**: non vanno rivalutate, confrontate con alternative o reinterpretate. Se una decisione manca, è elencata in §12 "Cosa serve dall'utente" — in quel caso ci si ferma e si chiede, non si improvvisa.
>
> I moduli successivi (agenti, pubblicazione, sicurezza, costi) non sono in questo documento e non vanno anticipati.

---

## Il progetto: obiettivo e visione d'insieme

### Cosa vogliamo creare

Un sistema che gestisce la presenza social di **tre account collegati della stessa nicchia** — una promotion di pugilato professionistico, una palestra di boxe territoriale, e un atleta PRO di punta — producendo contenuti **informati sul dominio** invece che generici, e **migliorando nel tempo** sulla base dei risultati misurati.

Il punto centrale, che spiega ogni scelta di questo piano: **la pubblicazione si compra, la conoscenza si costruisce.** Esistono decine di strumenti che programmano post su Instagram, Facebook e TikTok, e ne useremo uno. Nessuno di essi sa che il nostro atleta combatte il 12 ottobre, chi è l'avversario, com'è finito il precedente, che la palestra parla in modo diverso dalla promotion, o che i reel di allenamento all'alba rendono più delle dichiarazioni. **Quella conoscenza è l'unico vero asset del progetto, ed è ciò che stiamo costruendo in M0.**

### Il pugilato è la prima istanza, non il prodotto

Oggi la nicchia è il pugilato e i brand sono tre. **Domani lo stesso sistema deve poter servire un'altra attività** — un altro sport, una scuola, uno studio professionale, un ristorante — **senza riscrivere gli agenti.**

Questo non è un obiettivo rimandato al futuro: è un vincolo che modella il codice **da subito**, perché adattare dopo costa dieci volte più che progettare adesso.

**La prova pratica, da tenere come criterio:** aprire un nuovo progetto in un'altra nicchia deve significare cambiare i file di configurazione e ripopolare la wiki. **Zero righe di codice toccate.**

#### Cosa sta in configurazione — mai nel codice

| Voce | Dove |
|---|---|
| Settore, nicchia, **tipi di entità** (`athlete`, `event`, `gym`… in un altro progetto diventano altro) | `config/nicchia.yaml` |
| I brand: nomi, tono di voce, lingue attive, hashtag, piattaforme | `config/brands.yaml` |
| Concorrenti da monitorare | `config/competitors.yaml` |
| Cadenze degli agenti, modello per ogni task, tetti di spesa | `config/agents.yaml` |
| Frequenza e orari di pubblicazione, soglie di approvazione | `config/agents.yaml` |
| Tassonomia e struttura delle pagine wiki | `config/nicchia.yaml` |

#### Cosa sta nel codice — e non sa mai nulla di pugilato

Lo schema dati, i collector, il publisher, il ponte verso la wiki, gli agenti. Nessuno di questi contiene un riferimento al dominio: gli agenti leggono il tono di voce dalla configurazione e le entità dalla wiki, non le conoscono.

**La conseguenza sullo schema, da non violare:** `entity` ed `entity_edge` sono **deliberatamente generici**. Il campo `type` è una stringa che arriva dalla configurazione, non un elenco fisso di valori; il campo `rel` degli archi idem. **Non esiste una tabella `athlete` né una colonna `weight_class`**: i campi specifici del dominio vivono in `jsonb`.

Se un giorno qualcuno propone di aggiungere una colonna `weight_class`, è il segnale che qualcosa è finito nel posto sbagliato.

#### Fin dove regge il disegno attuale, e cosa cambierebbe dopo

Scalabilità dichiarata con le soglie, così nessuno progetta per numeri che non arriveranno né si trova impreparato se arrivano.

| Dimensione | Oggi | Regge fino a | Primo pezzo che cambierebbe |
|---|---|---|---|
| Brand gestiti | 3 | ~15-20 | Il piano dell'aggregatore, non l'architettura |
| Contenuti al mese | ~75 | qualche migliaio | Nulla: Postgres non se ne accorge |
| Righe totali nel database | poche migliaia | decine di milioni | Nulla |
| Job al giorno | poche decine | ~50.000 | Oltre: una coda vera al posto della tabella dei job |
| Entità nel grafo | poche centinaia | ~500.000 | Oltre: valutare Apache AGE **dentro** Postgres, non un servizio grafo esterno |
| Nicchie in parallelo | 1 | 1 per istanza | Oltre: un database per progetto, stesso identico codice |

**La scalabilità che conta qui non è quella tecnica.** Ai volumi di questo progetto Postgres è tre ordini di grandezza sotto i suoi limiti. Il vincolo vero è **quante ore al mese serve per tenerlo in vita**, ed è per questo che ogni servizio in più va giustificato: non costa solo denaro, costa attenzione di una persona sola.

### Come funzionerà a regime

Un ciclo chiuso, con l'essere umano dentro:

1. **Raccolta** — due job deterministici, senza LLM, scaricano ogni giorno le metriche dei nostri post e uno snapshot pubblico dei concorrenti su Instagram.
2. **Curatore** — un agente legge i documenti nuovi e i numeri raccolti, e **riscrive le pagine della wiki**: la scheda di un atleta a giugno è più ricca di quella di gennaio, la pagina di un concorrente racconta come si è mosso negli ultimi tre mesi.
3. **Redattore** — un agente legge la wiki (chi è, come lo raccontiamo) e i numeri (cosa ha funzionato, con quale formato, a quale ora) e produce **bozze di contenuto** per i tre brand, in italiano e inglese.
4. **Approvazione** — le bozze restano in stato `pending_approval`. **Nessun agente ha accesso alla funzione che pubblica.**
5. **Pubblicazione** — un job deterministico pubblica solo ciò che è stato approvato.
6. Le metriche dei nuovi post tornano al punto 1. **È qui che il sistema si auto-migliora**: non con il fine-tuning, ma con regole operative derivate da esiti misurati.

### Cosa il sistema non farà — deciso, non da rivalutare

- **Non pubblica nulla senza approvazione umana esplicita.**
- **Non risponde ai messaggi diretti.** È la funzione con il rischio più alto (finestra di 24 ore, policy sull'automazione dei messaggi, dati personali di terzi, prompt injection) e il valore più basso all'inizio.
- **Non fa scraping** di nessuna piattaforma.
- **Non gestisce commenti e DM su TikTok**, perché non esiste alcuna API ufficiale per farlo: su TikTok la moderazione resta manuale.
- **Non pubblica storie Instagram con link o sticker**, perché le API Meta non lo permettono a nessuno.

### I vincoli che modellano ogni decisione

| Vincolo | Conseguenza pratica |
|---|---|
| **Budget 40-60 €/mese**, token inclusi | Ogni servizio sempre acceso va giustificato in euro. Niente graph database, niente code di messaggi, niente servizi ridondanti |
| **Un solo sviluppatore**, Python intermedio | Meno componenti possibile. Ogni servizio in più è un backup da testare e un guasto da diagnosticare da soli |
| **Approvazione umana obbligatoria** | Semplifica l'architettura e riduce il rischio: l'attrito qui è una funzionalità, non un difetto |
| **Il PC non è sempre acceso** | Tutto ciò che deve funzionare di notte sta sul server, non sul portatile |
| **Replicabilità su un'altra nicchia** | Nessun nome di dominio nel codice e nello schema. Vedi *"Il pugilato è la prima istanza"* sopra |
| **Tre account della stessa nicchia** | Il cross-post non è mai una copia: testo diverso e ritardo variabile fra i brand. È la mitigazione del principale rischio di blocco |

### Le fasi, e dove siamo

| Fase | Contenuto | Stato |
|---|---|---|
| **Accertamenti** | Cosa è permesso dalle piattaforme, cosa conviene comprare invece che costruire | **Chiuso.** Meta non richiede App Review sui nostri account; TikTok sì, e si aggira con un aggregatore |
| **M0 — Knowledge base** | Il database e la wiki: schema, popolamento, interrogazione | **← Siamo qui.** È questo documento |
| Fase 2 — Primo agente | Un agente end-to-end sopra la knowledge base | Dopo M0 |
| Fase 3 — Pubblicazione | Con approvazione umana obbligatoria, senza automazione piena | Dopo la Fase 2 |
| Fase 4 — Il resto | Gli altri agenti, il loop di ottimizzazione, l'interazione in tempo reale | Dopo |

**Perché la knowledge base viene prima di tutto:** se sbagliamo qui, riscriviamo tutto il resto. Se sbagliamo un agente, riscriviamo un agente. E deve essere **popolata con dati reali e interrogabile prima che esista un solo agente**.

---

## 1. Cosa costruiamo in M0

Una knowledge base per tre brand, fatta di due depositi con compiti distinti:

- **llm_wiki** contiene **la prosa**: chi è un atleta, la sua storia, come lo raccontiamo, come si muove un concorrente, le regole editoriali di ogni brand.
- **Postgres** contiene **i numeri, gli stati e il grafo**: metriche dei post nel tempo, snapshot dei concorrenti, stati di approvazione, registro dei file, relazioni fra entità.

Più due depositi di file: **Google Drive** per l'archivio, **Cloudflare R2** per i file pronti alla pubblicazione (fase successiva).

**Il primo lavoro in assoluto è lo Step 0: verificare che llm_wiki giri su Railway.** Tutto il resto procede in parallelo, ma questa risposta va ottenuta subito.

M0 è chiuso quando passano i cinque test di §10. Solo allora si scrive il primo agente.

---

## 2. Lo stack

| Componente | Scelta | Dove gira |
|---|---|---|
| **Wiki** | [`nashsu/llm_wiki`](https://github.com/nashsu/llm_wiki) — GPL-3.0, app Tauri, ricerca ibrida con LanceDB, server MCP e API REST | Railway se lo Step 0 passa; altrimenti sul PC |
| **Database** | **Postgres 17 + pgvector** — template Railway *"Postgres with pgVector Engine"*, immagine `pgvector/pgvector` | Railway, sempre acceso |
| **Linguaggio** | **Python 3.12** | — |
| **Driver DB** | **`psycopg[binary,pool]` 3.x**, SQL scritto a mano. Nessun ORM | — |
| **Migrazioni** | File `.sql` numerati in `migrations/` + runner da ~30 righe. Nessuna dipendenza | — |
| **Ricerca testuale** | `tsvector` con configurazione **`italian`** (e `english` per i contenuti EN) | Postgres |
| **Ricerca semantica** | **pgvector**, indice HNSW | Postgres |
| **Conversione documenti** | **`markitdown[docx,pptx,xlsx]`** (MIT, Microsoft) — PDF/DOCX/PPTX/XLSX in puro Python, senza LibreOffice né Java | — |
| **Frontmatter** | `python-frontmatter` | — |
| **LLM** | SDK **`anthropic`**, API key pay-as-you-go. Haiku per estrarre, Sonnet per scrivere | — |
| **Embedding** | **[DA DECIDERE — vedi §12]** | — |
| **Grafo e algoritmi** | **`networkx`** caricato dalla tabella `entity_edge` quando serve. Nessun servizio grafo | script on-demand |
| **Archivio file** | **Google Drive** (abbonamento già attivo), accesso via service account | — |
| **File pubblicabili** | **Cloudflare R2** + dominio proprio | fase successiva |
| **Scheduler** | **APScheduler** in un solo processo worker | fase successiva |
| **Framework agenti** | **Nessuno** | — |
| **Deploy** | **Railway**: servizio Postgres + servizio llm_wiki | — |

**Costo previsto a regime:** Postgres ~$3/mese · llm_wiki su Railway 10-20 $/mese di RAM `[DA VERIFICARE nello Step 0]` · token 5-15 €/mese · Drive già pagato · R2 gratuito sotto i 10 GB.

---

## 3. Architettura: chi parla con chi

```
                    ┌──────────────────────┐
   documenti  ──▶   │   llm_wiki           │  la prosa: pagine markdown
   (raw/sources)    │   API REST + MCP     │  ricerca ibrida, grafo interno
                    └──────────┬───────────┘
                               │ GET /files  (sync anagrafica)
                               ▼
   metriche   ──▶   ┌──────────────────────┐
   Meta API         │   Postgres+pgvector  │  numeri, stati, entity, entity_edge
   concorrenti ──▶  │   (Railway, 24/7)    │  media_asset, agent_run
                    └──────────┬───────────┘
                               │
   Google Drive ◀──────────────┘  registro dei file: id, hash, uso
   (archivio)

   Agenti (worker)      ──REST/MCP──▶ llm_wiki    → legge la prosa
                        ──SQL───────▶ Postgres    → legge i numeri, scrive stati
                        ──OAuth─────▶ Drive       → legge e deposita file
   Tu (Claude, telefono) ──MCP──────▶ llm_wiki + Postgres
```

**Postgres è sempre raggiungibile.** llm_wiki lo è solo se l'istanza gira con la finestra viva: è il motivo per cui esiste lo Step 0.

---

## 4. La regola: cosa va nella wiki, cosa in Postgres

Da applicare a ogni informazione che entra nel sistema, in questo ordine.

1. **È prosa o è una misura?** Prosa che serve a far scrivere bene un LLM → **wiki**. Valore misurato da una macchina → **Postgres**.
2. **Cambia per riscrittura o per accumulo?** Migliora riscrivendolo → **wiki**. Si accumula in istantanee immutabili → **Postgres**.
3. **Ci si risponde leggendo o contando?** Leggendo → **wiki**. Contando, ordinando, incrociando → **Postgres**.

**Regola dura, che vince su tutte:** qualsiasi cosa richieda **unicità, transazione o stato** sta in Postgres. Non si garantisce "non pubblicare due volte lo stesso post" dentro un file markdown.

### Applicata al corpus reale

| Cosa entra | Il file | La prosa → **wiki** | I valori → **Postgres** |
|---|---|---|---|
| Contratto sponsor | Drive | Vincoli editoriali, cosa si può e non si può dire | Scadenza, importo, rinnovo, stato |
| Presentazione cliente | Drive | Posizionamento, messaggi chiave | Anagrafica, stato del rapporto |
| Scheda pugile | — | Chi è, stile, storia, come lo raccontiamo | Record, categoria, date dei match |
| Pagina concorrente | — | Come si sta muovendo, cosa sta cambiando nel suo posizionamento | Follower nel tempo, post/settimana, like, hashtag |
| Post pubblicato | media su Drive/R2 | — | Testo, brand, piattaforma, stato, orario, metriche giorno per giorno |

Il **ponte** fra i due depositi è la tabella `entity`: rispecchia l'anagrafica delle entità della wiki (id, tipo, nome, percorso della pagina) senza copiarne il testo. La riempie lo script di §9-Step 4. Senza quella tabella non si può rispondere a *"quali post su Rossi hanno reso di più"*, perché le metriche e il nome stanno in sistemi diversi.

---

## 5. Schema dati (Postgres)

Principio: **la wiki tiene la narrazione, Postgres tiene i fatti misurabili, gli stati e i riferimenti.** Se un dato va filtrato, ordinato o aggregato, è una colonna. Se serve a far scrivere bene un LLM, è una pagina.

```sql
-- Configurazione: la nicchia vive qui, non nel codice.
CREATE TABLE brand (
  id           uuid PRIMARY KEY,
  slug         text UNIQUE NOT NULL,      -- 'promotion' | 'palestra' | 'atleta-pro'
  display_name text NOT NULL,
  voice_config jsonb NOT NULL,            -- tono, lingue attive, hashtag, do/don't
  platforms    jsonb NOT NULL             -- account id per piattaforma + stato connessione
);

-- IL PONTE con la wiki: anagrafica, non contenuto.
CREATE TABLE entity (
  id         text PRIMARY KEY,            -- 'athlete-rossi-marco' (stabile)
  type       text NOT NULL,               -- athlete | event | gym | sponsor | competitor | person
  name       text NOT NULL,
  brand_id   uuid REFERENCES brand(id),
  wiki_path  text,                        -- percorso della pagina dentro llm_wiki
  updated_at timestamptz DEFAULT now()
);

-- Il grafo: archi generici, con validita' temporale. Alimenta networkx.
CREATE TABLE entity_edge (
  src_id     text REFERENCES entity(id),
  rel        text NOT NULL,               -- 'combatte_con' | 'sponsorizza' | 'allenato_da'
  dst_id     text REFERENCES entity(id),
  valid_from date, valid_to date,
  confidence numeric,
  source_ref text,
  PRIMARY KEY (src_id, rel, dst_id)
);

-- Ciclo di vita del contenuto: e' qui che vive l'approval gate.
CREATE TABLE post (
  id              uuid PRIMARY KEY,
  brand_id        uuid NOT NULL REFERENCES brand(id),
  platform        text NOT NULL,          -- instagram | facebook | tiktok
  format          text NOT NULL,          -- feed | story | reel | carousel
  lang            text NOT NULL,          -- it | en
  body_text       text,
  about_entity    text REFERENCES entity(id),
  status          text NOT NULL,          -- draft|pending_approval|approved|scheduled|published|failed|rejected
  scheduled_for   timestamptz,
  published_at    timestamptz,
  external_id     text,                   -- id restituito dalla piattaforma
  idempotency_key text UNIQUE NOT NULL,   -- protezione n.1: mai pubblicare due volte
  approved_by     text, approved_at timestamptz,
  generated_by_run uuid,
  version         int NOT NULL DEFAULT 1
);

-- Serie temporali: MAI aggiornare in place, sempre append.
CREATE TABLE post_metric (
  post_id     uuid REFERENCES post(id),
  captured_at timestamptz NOT NULL,
  impressions int, reach int, likes int, comments int, shares int, saves int,
  PRIMARY KEY (post_id, captured_at)
);

CREATE TABLE competitor_snapshot (
  handle        text NOT NULL,
  captured_at   timestamptz NOT NULL,
  followers     int,
  posts_last_7d int,
  avg_likes     numeric, avg_comments numeric,
  top_hashtags  text[],
  PRIMARY KEY (handle, captured_at)
);

-- Registro dei file: i byte stanno su Drive/R2, qui il riferimento.
CREATE TABLE media_asset (
  id             uuid PRIMARY KEY,
  storage        text NOT NULL,           -- 'drive' | 'r2'
  external_id    text NOT NULL,           -- drive_file_id oppure chiave R2
  sha256         text UNIQUE NOT NULL,    -- dedup reale
  mime           text, width int, height int, duration_s numeric, bytes bigint,
  brand_id       uuid REFERENCES brand(id),
  used_in_post   boolean DEFAULT false,   -- vincolo storie FB: media mai gia' pubblicato
  meta           jsonb,
  created_at     timestamptz DEFAULT now()
);

-- Audit: ogni esecuzione di agente e' tracciata. Non e' opzionale.
CREATE TABLE agent_run (
  id          uuid PRIMARY KEY,
  agent       text NOT NULL,
  started_at  timestamptz DEFAULT now(), finished_at timestamptz,
  status      text, input_ref jsonb,
  model       text, tokens_in int, tokens_out int, cost_usd numeric(10,5),
  error       text
);

CREATE INDEX ON post (brand_id, status, scheduled_for);
CREATE INDEX ON post_metric (captured_at DESC);
CREATE INDEX ON entity_edge (dst_id);
```

Tre scelte da notare, perché sono decisioni e non dettagli:

- **`post_metric` e `competitor_snapshot` sono append-only.** Le metriche Meta arrivano con **fino a 48 ore di ritardo** e continuano a cambiare; `like_count` e `follower_count` dei concorrenti sono valori istantanei che **nessuna API restituisce a posteriori**. Sovrascrivere distrugge il dato che alimenta il loop. Il costo è qualche migliaio di righe al mese: ~11 MB in tre anni.
- **`media_asset.sha256` è la chiave di dedup vera**, e serve a rispettare il vincolo Meta per cui una storia Facebook non può usare un media già pubblicato.
- **`entity_edge` entra dal giorno 1** anche se non serve subito: costa nulla e rende la community detection un'aggiunta da ~100 righe invece di una migrazione.

---

## 6. Il repository `boxing-agents`

**Va creato prima di scrivere la prima riga**, perché è anche il posto dove vivono le istruzioni per l'agente.

Repository **privato**, nome suggerito `boxing-agents`.

```
boxing-agents/
├── CLAUDE.md                  # Istruzioni permanenti per l'agente (vedi §7)
├── STATUS.md                  # Stato corrente e task — l'agente lo aggiorna a ogni sessione
├── LOG.md                     # Diario append-only dello sviluppo
├── README.md                  # Come si avvia il progetto, in 20 righe
├── .env.example               # Nomi delle variabili, MAI i valori
├── .gitignore
├── docs/
│   └── M0_PIANO_TECNICO.md    # questo documento: la fonte delle decisioni
├── config/
│   ├── brands.yaml            # i 3 account: tono, piattaforme, hashtag, orari
│   ├── competitors.yaml       # handle da monitorare
│   └── agents.yaml            # cadenze, modelli, tetti di spesa
├── migrations/                # 001_init.sql, 002_entity_edge.sql, ...
├── kb/                        # l'unico strato che tocca Postgres e la wiki
│   ├── db.py                  # pool di connessioni, transazioni
│   ├── entities.py            # entity, entity_edge
│   ├── posts.py               # post, stati, idempotency, metriche
│   ├── wiki_client.py         # client REST verso llm_wiki
│   └── sync.py                # il ponte: llm_wiki -> tabella entity
├── collectors/                # deterministici, NIENTE LLM
│   ├── meta_metrics.py
│   └── competitors_ig.py
├── storage/
│   ├── drive.py               # censimento e scrittura su Google Drive
│   └── r2.py                  # piu' avanti, per i file da pubblicare
├── scripts/
│   ├── grafo.py               # networkx: Louvain, PageRank, grafo.html
│   └── export_wiki.py         # esporta le pagine come markdown
└── tests/
```

### Cosa NON entra nel repository

| Escluso | Dove sta invece |
|---|---|
| **Segreti** — API key, token OAuth, credenziali Railway e Drive | Variabili d'ambiente in locale, variabili di Railway in produzione. Nel repo solo `.env.example` con i nomi |
| **Documenti sorgente** (`raw/`) — comunicati, contratti, presentazioni | Google Drive. Sono materiale di terzi, alcuni riservati: fuori da git |
| **File multimediali** | Drive e R2 |
| **Dati personali** — commenti, DM | Postgres, con una data di cancellazione calcolata all'ingestione |
| Il database vettoriale di llm_wiki (`.llm-wiki/`) | Locale, rigenerabile |

Le **pagine markdown della wiki** invece **sì**: vanno versionate. Sono contenuto editoriale tuo, e git ti dà storia, diff e rollback gratis — utile proprio perché a riscriverle è un LLM.

`.gitignore` minimo: `.env`, `raw/`, `.llm-wiki/`, `*.db`, `__pycache__/`, `grafo.html`, `.venv/`.

---

## 7. I tre file che l'agente legge

Il contesto dell'agente si riempie e si azzera. Questi tre file sono la sua memoria esterna e **sono già stati creati nel repository**.

| File | Cos'è | Quando lo legge | Chi lo aggiorna |
|---|---|---|---|
| **`CLAUDE.md`** | Le regole permanenti e i due protocolli di sessione | Automaticamente, a ogni avvio | Solo l'utente |
| **`STATUS.md`** | Lo stato corrente: fatto, in corso, prossimi, bloccato | **Sempre, per intero, come prima cosa** | L'agente, a fine sessione (riscrive) |
| **`LOG.md`** | Il diario: cosa è successo, cosa si è rotto, cosa si è deciso | **Sempre, ultime 60 righe** | L'agente, a fine sessione (accoda in testa) |
| `docs/M0_PIANO_TECNICO.md` | Questo documento | **Solo quando serve una decisione architetturale**, non a ogni avvio | Solo l'utente |

**Il metodo di lavoro non sta in questo documento.** Protocolli di sessione, standard di scrittura del codice, regole di sicurezza, gestione di git e criteri per valutare una scelta tecnica sono in **`CLAUDE.md`**.

La divisione è netta e va rispettata: **questo piano dice *cosa* costruire, `CLAUDE.md` dice *come* lavorare.** Non duplicare l'uno nell'altro.
---

## 8. STEP 0 — Far girare llm_wiki su Railway

**Perché è il primo:** se funziona, l'architettura è quella che volevi — wiki online 24 ore su 24, alimentata dagli agenti anche a PC spento. Se non funziona, lo sai in mezza giornata invece che fra due settimane, e llm_wiki resta uno strumento di authoring locale.

**Il vincolo da battere:** llm_wiki è un'applicazione Tauri, apre sempre una finestra WebKitGTK, e la pipeline di ingest gira **dentro quella finestra**. Su un server serve uno schermo virtuale (Xvfb). Non è supportato dal progetto — la issue #231 che lo chiede è aperta dal 21 maggio 2026 senza risposta del manutentore. Per questo è un esperimento a tempo, non un piano.

### S0.1 — Il Dockerfile

```dockerfile
FROM debian:bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
      libwebkit2gtk-4.1-0 libappindicator3-1 librsvg2-2 \
      xvfb x11-utils dbus-x11 nginx ca-certificates curl gettext-base \
    && rm -rf /var/lib/apt/lists/*

# URL del .deb dalla pagina Releases del progetto  [DA COMPLETARE]
ARG LLM_WIKI_DEB_URL
RUN curl -fsSL "$LLM_WIKI_DEB_URL" -o /tmp/llm-wiki.deb \
    && apt-get update && apt-get install -y /tmp/llm-wiki.deb \
    && rm /tmp/llm-wiki.deb && rm -rf /var/lib/apt/lists/*

COPY nginx.conf.template /etc/nginx/nginx.conf.template
COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

ENV LLM_WIKI_BIND_HOST=0.0.0.0
ENV XDG_DATA_HOME=/data/xdg
ENTRYPOINT ["/entrypoint.sh"]
```

### S0.2 — L'entrypoint

```bash
#!/usr/bin/env bash
set -euo pipefail

STATE_DIR="$XDG_DATA_HOME/com.llmwiki.app"
mkdir -p "$STATE_DIR" /data/progetto

# Semina la configurazione al primo avvio (vedi S0.4)
if [ ! -f "$STATE_DIR/app-state.json" ] && [ -n "${LLM_WIKI_STATE_B64:-}" ]; then
  echo "$LLM_WIKI_STATE_B64" | base64 -d > "$STATE_DIR/app-state.json"
fi

# nginx: una sola porta pubblica, due servizi interni
envsubst '$PORT' < /etc/nginx/nginx.conf.template > /etc/nginx/nginx.conf
nginx

# schermo virtuale, poi l'app
export DISPLAY=:99
Xvfb :99 -screen 0 1280x800x24 -nolisten tcp &
sleep 2
exec dbus-run-session -- llm-wiki
```

### S0.3 — nginx: due porte, un solo dominio

Railway espone **un solo indirizzo pubblico per servizio**, ma a te servono entrambe le porte di llm_wiki: la **19828** (API di lettura e rescan) e la **19827** (clip server, cioè il canale con cui l'agente deposita i documenti).

```nginx
events {}
http {
  server {
    listen ${PORT};
    location /clip   { proxy_pass http://127.0.0.1:19827; }
    location /clips/ { proxy_pass http://127.0.0.1:19827; }
    location /       { proxy_pass http://127.0.0.1:19828; }
    proxy_read_timeout 300s;
  }
}
```

### S0.4 — La configurazione iniziale: falla in locale, poi caricala

È il punto più insidioso. Creare il progetto e impostare modello ed embedding passa **solo dalla GUI**, e su Railway la GUI non la vedi. La via pulita evita VNC e tunnel:

1. Installa llm_wiki **sul tuo PC** e configura tutto lì — è comunque lo Step 1.
2. Prendi il file `app-state.json` (su Linux `~/.local/share/com.llmwiki.app/`, su Windows sotto `%APPDATA%`).
3. Codificalo: `base64 -w0 app-state.json`
4. Incollalo su Railway come variabile `LLM_WIKI_STATE_B64`.

Quel file **contiene le tue API key**: è una variabile d'ambiente, non va mai nel repository.

### S0.5 — Impostazioni su Railway

| Voce | Valore |
|---|---|
| Servizio | build da Dockerfile, repo `boxing-agents`, cartella `deploy/llmwiki/` |
| Volume persistente | montato su `/data` — contiene sia lo stato dell'app sia la cartella progetto |
| Variabili | `LLM_WIKI_API_TOKEN` (un segreto lungo), `LLM_WIKI_STATE_B64`, `LLM_WIKI_DEB_URL` |
| Porta | quella pubblica di Railway; nginx la legge da `$PORT` |
| Memoria da prevedere | **1-2 GB `[DA VERIFICARE]`** — WebKitGTK + LanceDB + pdfium. Alle tariffe Railway ($10/GB-RAM/mese) sono 10-20 $/mese di sola memoria: da solo raddoppia il costo infrastrutturale del progetto |

### S0.6 — Il test di accettazione

Dal tuo portatile, contro il dominio Railway:

```bash
# 1. l'app risponde?
curl -s https://<dominio>/health

# 2. deposita un documento vero
curl -s -X POST https://<dominio>/clip \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"title":"Comunicato test","content":"...testo reale..."}'

# 3. dopo 60 secondi: la pagina e' comparsa?
curl -s "https://<dominio>/projects/<id>/files" -H "Authorization: Bearer $TOKEN"
```

**È il punto 3 che decide, non il punto 1.** Se compare una pagina nuova, l'ingest è partito dentro la finestra virtuale e l'architettura regge. Se `/health` risponde ma la pagina non compare, l'app gira e la WebView non lavora: è il **fallimento silenzioso** descritto in §11, ed è un NO.

### S0.7 — GO / NO-GO, con tetto di tempo

**Mezza giornata. Non di più.**

| Esito | Conseguenza |
|---|---|
| La pagina compare | llm_wiki è il motore della wiki, online 24/7. Si prosegue come da piano |
| `/health` ok ma nessuna pagina | La WebView non esegue l'ingest headless. llm_wiki resta strumento di authoring sul PC, e la wiki interrogabile dagli agenti è Postgres |
| L'app non parte | Stessa conclusione, raggiunta prima |

In **tutti e tre i casi il popolamento non si ferma**: gli Step 1 e 2 procedono in parallelo sul tuo PC, e il contenuto è markdown portabile.

#### Cosa può rompersi, in ordine di probabilità

1. **WebKitGTK non parte sotto Xvfb.** Il progetto ha già rimedi per crash su configurazioni grafiche non standard: è instabile anche su desktop veri.
2. **I timer JavaScript vengono rallentati** con la finestra mai visibile. È **l'incognita principale**, non si deduce dal codice e si scopre solo provando: se i timer sono sospesi, il clip watcher non raccoglie mai i documenti.
3. **La memoria.** Se supera il limite del piano, Railway riavvia il container e la sessione riparte da zero.
4. **L'endpoint di embedding deve essere raggiungibile dal container.** Ollama sul tuo PC non lo è: su Railway serve un'API esterna, o un secondo servizio.

#### Chi lo esegue

Questo è il task **`S0`** in `STATUS.md`. Se lavori con Claude Code, l'agente può scrivere Dockerfile, entrypoint e configurazione nginx, fare il deploy con la CLI di Railway ed eseguire il test di accettazione da solo.

Le due cose che **deve chiedere a te** e non può indovinare:
- l'**URL del `.deb`** dalla pagina Releases del progetto;
- il contenuto di **`app-state.json`** dopo che l'hai configurato in locale (contiene le chiavi: passaglielo come variabile, non incollarlo in chat né nel repo).

---

## 9. Gli step successivi

Procedono **in parallelo** allo Step 0: il popolamento non aspetta l'esito del deploy, perché llm_wiki scrive file markdown e il contenuto è portabile in ogni caso.

### Step 1 — llm_wiki sul PC e prime 10 pagine
Installa llm_wiki, crea il progetto, configura il modello (API key Anthropic) e **l'endpoint di embedding** (§12). Carica 10 documenti veri e valuta la qualità delle pagine in italiano.
**Output:** 10 pagine. Da qui esce anche `app-state.json`, che serve allo Step 0.

### Step 2 — Popolamento
Entità: pugili, avversari, eventi, palestre, sponsor, concorrenti monitorati.
Le pagine che llm_wiki **non può inventarsi** — tono dei tre brand, glossario boxe IT/EN, regole editoriali, cosa non si dice mai — le scrive l'utente come documenti in `raw/sources/`, e llm_wiki le compila come tutte le altre.
**Output:** 30-50 pagine, di cui almeno 4-5 editoriali.

### Step 3 — Postgres su Railway
Template *Postgres with pgVector Engine*. Il template standard **non ha pgvector**: sceglierlo dopo significa migrare il database. Applica le migrazioni con le 8 tabelle di §5.
**Output:** connessione attiva, tabelle create.

### Step 4 — Il ponte wiki → Postgres
Script `kb/sync.py`: chiama `GET /projects/{id}/files` su llm_wiki e riempie la tabella `entity` con id, tipo, nome, percorso, data. **Solo anagrafica, non il testo.** L'`id` è lo slug del percorso wiki, così il sync è ripetibile senza duplicati.
**Output:** una query SQL che unisce `post_metric` ed `entity`.

### Step 5 — Google Drive
Service account in lettura sulle cartelle. Script che percorre l'albero e registra ogni file in `media_asset` con `external_id`, hash, tipo, brand, e se è già stato usato. Convenzione di scrittura: cartella `_generati/AAAA-MM/` dove gli agenti depositano i contenuti nuovi, registrandoli nella stessa tabella.
**Output:** l'agente elenca i contenuti disponibili per un brand con una query e ne salva uno nuovo tracciandolo.

---

## 10. Criterio di chiusura di M0

Non si scrive il primo agente finché non passano **tutti e cinque**.

1. **Popolamento reale:** almeno 30 pagine generate da documenti veri, in italiano, corrette.
2. **Editoriale presente:** esistono le pagine su tono di voce, glossario IT/EN e regole editoriali per i tre brand.
3. **Il ponte regge:** una query SQL unisce metriche ed entità e restituisce un risultato sensato.
4. **Ricerca funzionante:** una domanda in italiano (*"chi ha affrontato Rossi nel 2026?"*) restituisce la pagina giusta tramite l'API di llm_wiki.
5. **Ripetibilità:** lo script di sync eseguito due volte non crea duplicati, e `CLAUDE.md`, `STATUS.md`, `LOG.md` riflettono lo stato reale.

---

## 11. Vincoli tecnici da non violare

Sono regole operative, con il motivo per cui esistono. Le versioni imperative stanno in `CLAUDE.md`.

| Vincolo | Perché |
|---|---|
| **Dopo ogni ingest su llm_wiki, verificare con `GET /files` che la pagina sia comparsa** | Se la finestra dell'app non è viva, il `rescan` risponde `{"ok": true}`, marca i file come già visti e **non ingerisce niente** — e non li rivede più nemmeno riavviando. Fidarsi della risposta significa perdere documenti in silenzio |
| **`post_metric` e `competitor_snapshot` sono append-only** | Le metriche Meta arrivano con **fino a 48 ore di ritardo** e continuano a cambiare; like e follower dei concorrenti sono valori istantanei che **nessuna API restituisce a posteriori**. Un UPDATE distrugge il dato che alimenta il loop di miglioramento |
| **Ogni effetto esterno passa da una idempotency key con vincolo `UNIQUE`** | È l'unica protezione contro l'unico errore irreversibile del sistema: pubblicare due volte lo stesso contenuto |
| **Nessun agente ha accesso alla funzione che pubblica** | L'approvazione umana su tutto è un requisito, non una preferenza |
| **Ogni esecuzione di agente scrive una riga in `agent_run`** | Senza traccia di modello, token e costo non si controlla la spesa su un budget di 40-60 €/mese |
| **Mai segreti nel repository** | `app-state.json` contiene le API key: va passato come variabile d'ambiente |
| **Mai modificare una migrazione già applicata** | Se ne aggiunge una nuova |
| **I byte pesanti non entrano nel database** | Video e foto su Drive e R2; in Postgres solo riferimento, hash e metadati. Il database resta sotto i 50 MB anche a tre anni |

---

## 12. Cosa serve dall'utente

Sono le uniche cose non decise. L'agente **si ferma e chiede**, non sceglie da solo.

1. **Endpoint di embedding.** llm_wiki non include nessun modello: vuole un endpoint OpenAI-compatibile. Ollama in locale è gratis ma **non è raggiungibile dal container Railway**; un'API esterna costa poco ma va scelta. **Serve entro lo Step 1.**
2. **URL del `.deb`** di llm_wiki dalla pagina Releases del progetto. Serve al Dockerfile dello Step 0.
3. **`app-state.json`** configurato in locale, codificato in base64 e passato come variabile `LLM_WIKI_STATE_B64`. Contiene le API key: mai in chat, mai nel repository. Esce dallo Step 1.
4. **I documenti sorgente** da mettere in `raw/sources/`: comunicati, risultati dei match, schede atleti, presentazioni, contratti.

---

## Limiti noti di questo piano

- **Le analisi su `nashsu/llm_wiki` derivano dalla lettura del codice sorgente** (clone al commit `e808211`, v0.6.11 del 25/08/2026), **non dall'esecuzione**. Nessun deploy è stato provato: è ciò che lo Step 0 verifica.
- **Il consumo di memoria di llm_wiki è una stima** (1-2 GB), non una misura. Va rilevato durante lo Step 0 perché incide sul costo mensile.
- **Le pagine wiki le scrive l'LLM interno di llm_wiki con i suoi prompt.** Non avremo campi strutturati nostri: gli agenti leggeranno prosa. È accettato e non va "risolto" reinterpretando l'architettura.
