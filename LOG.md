# LOG — registro delle azioni

## 2026-09-02 — sessione #1, coda
**Fatto:** aggiunta la vista remota della GUI. Verificato prima che llm_wiki non esponga
nessuna interfaccia HTTP: dieci percorsi sondati, tutti JSON, anche `/index.html`. Il
frontend sta dentro la webview di Tauri, quindi un VNC era l'unica strada.
Aggiunti `x11vnc`, `novnc` e `websockify` all'immagine; nginx smista `/vnc/` verso
websockify sulla 6080 con gli header di upgrade WebSocket. Password da 16 caratteri
generata, impostata come `VNC_PASSWORD` su Railway e scritta in `.env`, mai stampata.
**Deciso:** il server VNC **non parte se `VNC_PASSWORD` e' vuota**, e x11vnc gira con
`-localhost` cosi' la porta 5900 non e' raggiungibile dall'esterno: solo il proxy
websocket ci arriva. Una variabile dimenticata non deve poter lasciare un desktop
interattivo aperto su internet, visto che quella sessione contiene le API key.
**Misura:** memoria salita da 520-560 MB a **613 MB** con il VNC acceso. Circa 60-90 MB,
sotto 1 $/mese: coerente con la stima data all'utente prima di procedere.
**Rotto / imprevisto:** di nuovo backtick interpretati dalla shell dentro `node -e "..."`.
Questa volta il comando e' fallito senza eseguire nulla. Passato allo strumento di edit
per le modifiche ai file: `node -e` con doppi apici non va usato per scrivere markdown.

**Correzione dopo il primo tentativo di collegamento (utente: "failed to connect"):**
noVNC costruisce l'indirizzo del websocket dalla radice del dominio, non dalla cartella
della pagina: con il client su `/vnc/vnc.html` chiamava comunque `/websockify`, che finiva
sull'API di llm_wiki e rispondeva 502. Diagnosticato con una richiesta di upgrade su
entrambi i percorsi: `/vnc/websockify` dava 101, `/websockify` dava 502. Aggiunta in nginx
una `location = /websockify`, cosi' l'URL semplice funziona senza parametri da ricordare.
Tolti anche i `>/dev/null 2>&1` da x11vnc e websockify: avevo silenziato i loro errori,
contro la regola degli errori espliciti di CLAUDE.md. Ora i log mostrano l'avvio del VNC,
ed e' cosi' che si e' potuto escludere subito che il server fosse morto.
**Conseguenza non prevista:** con la GUI raggiungibile, la procedura di §S0.4 del piano non
serve piu'. Non occorre installare llm_wiki sul PC, esportare `app-state.json` e caricarlo
in base64: il progetto si configura direttamente dentro il VNC. La catena
embedding → S1 → app-state.json → S0b si accorcia a embedding → configurazione → S0b.
Cambia anche una priorita': il volume su `/data` non e' piu' un dettaglio rinviabile, perche'
la configurazione fatta nel VNC ci finisce sopra e senza volume sparisce al primo redeploy.

**Prossimo passo, in quest'ordine:**
1. L'utente crea il volume su `/data` dalla dashboard Railway — prima di configurare.
2. Si chiude la scelta dell'endpoint di embedding: preparare il confronto con prezzi e fonti.
3. L'utente configura progetto, modello ed embedding dentro il VNC.
4. Si lancia `deploy/llmwiki/acceptance_test.sh <project_id>` e si chiude S0 con GO o NO-GO.

## 2026-09-02 — sessione #1
**Fatto:** letti `CLAUDE.md`, `docs/M0_PIANO_TECNICO.md` e `Ingresso/prompt_v3_agente_social.md`.
Creati `STATUS.md` e `LOG.md`, che non esistevano. `git init -b main`, repository `newsroom`
con la struttura di §6, `.gitignore` con le quattro categorie annotate, `.env.example`,
`.gitattributes`, `README.md` in inglese, piano tecnico spostato in `docs/`.
Scritti i file di deploy in `deploy/llmwiki/`: `Dockerfile`, `entrypoint.sh`,
`nginx.conf.template`, `acceptance_test.sh`.
Poi **deployato llm_wiki su Railway e chiuso S0a con esito positivo**: servizio `llmwiki`
nel progetto `alluring-surprise`, immagine costruita al primo tentativo, app avviata sotto
Xvfb, dominio pubblico generato, token API da 64 hex impostato come variabile Railway e in
`.env` (mai stampato, mai in git). Corretto `acceptance_test.sh` con il prefisso `/api/v1`
scoperto oggi. Aggiunto un default `PORT=8080` nell'entrypoint: con PORT vuoto envsubst
avrebbe prodotto `listen ;` e nginx sarebbe morto con un errore fuorviante.

**Comandi che hanno cambiato lo stato:**
- `npm install -g @railway/cli` → railway 5.48.0
- `railway add -s llmwiki` → servizio creato
- `railway up -s llmwiki -c -y` → build e deploy riusciti
- `railway domain -s llmwiki --port 8080` → https://llmwiki-production-208c.up.railway.app
- `railway variable set --stdin LLM_WIKI_API_TOKEN` + `railway redeploy` → auth attiva

**Misure raccolte:** memoria a riposo, app non configurata, **519 MB e 559 MB** su due
deploy distinti. Il piano stimava 1-2 GB. A ~10 $/GB-mese sono ~5-6 $/mese, non 10-20.
Resta da misurare con un progetto caricato: LanceDB e l'ingest non sono ancora in gioco.

**Rotto / imprevisto:**
- Il piano (§1) dichiara S0 "primo lavoro in assoluto" ma S0.4 ha bisogno di
  `app-state.json`, che §9 dice uscire da S1. Aggirato spezzandolo in S0a e S0b.
- `core.autocrlf=true` avrebbe messo CRLF negli script destinati al container: aggiunto
  `.gitattributes` e verificato che blob e file su disco sono identici (1741 byte).
- `CLAUDE.md` §2 prescriveva commenti in italiano, in conflitto con la regola data
  dall'utente in sessione: corretto il file invece di ignorare la contraddizione.
- `railway up -s llmwiki` falliva con "Service not found": il servizio va creato prima con
  `railway add`, che a sua volta chiude con un "Project not found" innocuo.
- `railway volume add` va in **panic** (`volume.rs:836`, unwrap su None) con e senza `-p`.
  Il volume su `/data` va creato dalla dashboard. Non blocca S0b.
- Git Bash riscriveva `/data` in un percorso Windows: aggirato con `MSYS_NO_PATHCONV=1`.
- `railway whoami` risponde Unauthorized: atteso, il project token non vede l'account.
- Un mio comando con template JavaScript dentro heredoc non quotato ha fatto interpretare
  i backtick alla shell, che ha eseguito frammenti di comando. Tutti falliti, nessuna
  modifica di stato; verificato subito dopo che servizio e token erano intatti.
  Lezione: per scrivere file lunghi si usa un heredoc quotato, non node -e.

**Deciso:** repository `newsroom` invece di `boxing-agents`, per non cablare la nicchia nel
nome. Tutto il codice in inglese, documenti di lavoro in italiano. S0 spezzato in due.
Railway con project token, non account token. Deploy con `railway up` dalla cartella
locale, senza GitHub, perche' durante un esperimento a tentativi il collegamento sarebbe
solo attrito. Nessuna soglia preventiva su memoria e storage: si misura. Piano B (wiki
dentro Postgres) rinviato al solo caso di NO-GO.
S0a chiuso come **GO parziale**: esclusi il rischio 1 di §S0.7 (WebKitGTK sotto Xvfb) e il
rischio 3 (memoria). Resta il rischio 2, i timer JavaScript sospesi a finestra invisibile,
che solo S0b puo' toccare.

**Prossimo passo:** l'utente sceglie l'endpoint di embedding e installa llm_wiki sul PC per
produrre `app-state.json`; poi S0b con `acceptance_test.sh`.
