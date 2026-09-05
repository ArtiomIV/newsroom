# STATUS — aggiornato 2026-09-05, sessione #5

## Dove siamo
La wiki e' viva su due macchine e le due copie sono identiche. In locale llm_wiki gira sul
PC, ha ingerito il primo documento vero e ha prodotto **18 pagine in italiano**; la stessa
cartella e' stata caricata sul volume Railway e il server risponde con gli stessi identici
punteggi. **S7, S10 e S11 sono chiusi.** Il ciclo di lavoro e' deciso e dimostrato: si
ingerisce in locale, si sostituisce la cartella sul server. Restano da ingerire gli altri
documenti.

## Il ciclo di lavoro, dimostrato
1. **Ingestione in locale.** Il provider e' `claude-code-cli` con `claude-opus-5`: la
   scrittura delle pagine passa dall'abbonamento, su OpenRouter si paga **solo
   l'embedding**. Circa 7 minuti a documento, di cui la parte lenta e' l'embedding.
2. **Cancellazione della cartella sul server.** La fa **l'utente**: il CLI di Railway
   rifiuta le cancellazioni quando lo chiama un agente. Serve davvero, perche' l'upload
   unisce e non rispecchia.
3. **Caricamento** con `railway volume files upload` — 26 MB in circa 10 secondi.
4. **Nessun riavvio.** L'app rilegge i file dal disco a ogni richiesta e riprende la
   cartella nuova all'istante, indice LanceDB compreso.

## Riferimenti
Servizio `llmwiki` nel progetto Railway `alluring-surprise`, volume `llmwiki-volume-WiXM`
su `/data`. Dominio, password VNC e token in `.env`, fuori da git.
**Progetto buono:** `italianRingsidePromotion_LLMWIKI`, id
`560c9828-ab67-423e-b09c-903fb2d6f2f0`, in locale sotto
`Desktop/Progetti/00_Italian Ringside Promotion/`, sul server in
`/data/project/italianRingsidePromotion_LLMWIKI`. **L'id viaggia con la cartella.**
**Vecchia wiki di prova:** `italiantRingsidePromotion_LLMWIKI`, id `8251c3b0-…`, 25 pagine.
Tenuta come archivio: risponde bene e non da' fastidio.

**Embedding, il vincolo duro, identico sulle due macchine:**
`https://openrouter.ai/api/v1/embeddings`, `text-embedding-3-small`, batchSize e
concurrency a 1. Se cambia, l'indice trasferito non serve piu'.

## La coda, in ordine di esecuzione
- [ ] **S8 Ingestione dei documenti in locale.** *In corso: 1 documento.*
      Fatto: `Presentazione IRP 2025.pdf` → 15 pagine nuove. Da decidere con l'utente
      quali altri documenti entrano; il **business plan** resta fuori finche' non lo dice.
      *Chiuso quando:* i documenti scelti sono ingeriti e la cartella e' sul server.

- [ ] **S9 Verifica dell'ingestione e della qualita' in italiano.**
      llm_wiki si e' gia' scritto da solo una segnalazione in `review.json`: nota che la
      fonte e' datata 2025 ma promuove eventi 2026, e che Gloves of Glory 4 risulta
      passato senza esito documentato. *E' il criterio 1 di chiusura di M0.*

- [ ] **S14 Secondo progetto in locale (palestra).** Va creato **dalla GUI**: l'API non ha
      una rotta per creare progetti. Materiale candidato: la sezione *Newboxe 2010
      Mogliano Veneto* in `02_Presentazioni/Presentazione Spunti.txt`.
      *Chiuso quando:* con la palestra aperta nell'app, un agente interroga IRP e riceve
      le pagine giuste. **Meta' gia' passata sul server**, dove la lettura multiprogetto
      funziona: resta da provarla in locale, dove il trasporto e' stdio.

- [ ] **S1 Costo reale dell'ingestione.** Su `openrouter.ai/activity`. Ora conta meno: in
      locale la scrittura non costa, resta il solo embedding. *Serve:* solo l'utente.

- [ ] **S13 Skill su Claude Cowork.** *Chiuso quando:* una domanda in italiano posta da
      Cowork restituisce la pagina giusta.

- [ ] **S2 Pagine editoriali:** tono dei tre brand, glossario boxe IT/EN, regole
      editoriali, cosa non si dice mai. Le scrive l'utente, llm_wiki le compila.
- [ ] **S3 Postgres+pgvector su Railway** e `migrations/001_init.sql`, template
      *Postgres with pgVector Engine*.
- [ ] **S4 Ponte wiki verso Postgres** (`kb/sync.py`): solo anagrafica. *Dipende da:* S3.
- [ ] **S5 Censimento Google Drive in `media_asset`.** *Bloccato da:* decisione sui media.

## Fatto
- [x] S-1 Repository, S0a llm_wiki su Railway, volume persistente, VNC protetto.
- [x] **S0b GO:** push da fuori, ingestione automatica headless, pagina verificata.
- [x] Ricerca ibrida: parole, vettori e grafo.
- [x] **S6 MCP via HTTP:** 11 strumenti, dati veri, 401 senza token.
- [x] **S12 Skill e collegamento per gli agenti**, `.mcp.json` senza segreti, due trasporti.
- [x] **S8 (prima meta') Installazione locale.** App portable in
      `06_Personale/LLM-Wiki-0.6.11-windows-x64-portable/`, progetto creato fuori dal
      repository, canale MCP **stdio** collaudato: 11 strumenti, autenticato.
- [x] **S7 Trasferimento del progetto.** Ricerca sul server sulle pagine create in locale:
      `hybrid`, 18 token hits, **10 vector hits**, punteggi identici. Nessuna
      ri-ingestione: gli hash vincono sui `mtimeMs`.
- [x] **S10 Progetto vero sul server**, aperto dal VNC, col nome corretto.
- [x] **S11 Collegamento dal server**: stesse domande, stesse risposte di qua e di la'.
- [x] **Sostituzione del progetto sul server**, provata cancellando e ricaricando: l'app
      riprende senza riavvio, l'indice regge.

## Bloccato / da decidere con l'utente
- **Quali documenti entrano in S8**, e se il **business plan** e' fra questi.
- **Materiale della palestra** per S14.
- **Ruotare il token di sessione Railway** (`railway logout` / `login`): e' finito nella
  trascrizione della sessione #2.
- **Documenti sensibili del vault IRP** (contratti, schede atleta): restano fuori.
- **`allowLanAccess` e' acceso** e l'app ascolta su `0.0.0.0`. Ora c'e' il token e
  l'accesso anonimo e' spento, quindi il rischio e' basso, ma niente ha bisogno della LAN.
- **La regola in `.claude/settings.json` e' ignorata** finche' la cartella non e' fidata:
  va aperto Claude Code qui in modo interattivo una volta.
- **`/data/progetto`**, cartella vuota dalla sessione #2, e' ancora sul volume.

## Trappole da non ripetere
- **L'ingestione gira solo sul progetto attivo.** Provata due volte con due documenti
  diversi. Su un progetto non attivo il `rescan` **rileva il file, lo registra in
  `file-snapshot.json` e non lo ingerisce mai**, senza errori: il documento resta bruciato.
- **`POST /clip` con `projectPath` di un progetto non attivo non scrive niente**, e
  risponde `200` con un percorso plausibile. Senza `projectPath` funziona.
- **Le impostazioni per progetto non viaggiano con la cartella.** `projectOutputLanguages`,
  `sourceWatchConfig` e `projectLlmOverrides` stanno in `app-state.json`, per id di
  progetto. Un progetto trasferito arriva **senza lingua**: il server ha prodotto una
  pagina **in francese**. L'`outputLanguage` globale non fa da ripiego.
- **`railway volume files upload` unisce, non rispecchia:** i file presenti solo sul server
  sopravvivono. Per sostituire davvero si cancella prima.
- **Il CLI di Railway rifiuta le cancellazioni a un agente**, e non e' aggirabile.
  Alternativa: `rm -rf` dalla console del container, che l'utente apre da Railway.
- **`railway` e' un binario Windows:** vuole percorsi `C:/…`, non `/c/…`.
- **`railway ssh` chiede l'autenticazione d'account**, il token di progetto non basta.
- **I log del servizio sono sommersi da `[memory] container total`** e non servono a
  diagnosticare l'ingestione.
- **`.env` non viene caricato da solo**, e i file del repo sono **CRLF**: le sostituzioni
  automatiche vanno normalizzate e verificate.
- **`LLM_WIKI_API_BASE_URL` non deve contenere `/api/v1`.**
- **`railway up` si lancia da `deploy/llmwiki/`**; **`--volume` va prima del sottocomando**
  (ma `delete` lo vuole dopo); Git Bash converte `/data`, serve `MSYS_NO_PATHCONV=1`.

## Scoperte su llm_wiki 0.6.11
Rotte, strumenti e regole di recupero **stanno nella skill**, `.claude/skills/llm-wiki/`.
Qui solo cio' che riguarda il nostro impianto.
- **`llm_wiki_set_project` non sposta il progetto aperto nell'app.** Fissa la **sessione
  MCP** su un progetto e da quel momento **rifiuta** gli altri. Serve a restringere un
  agente, non a cambiare vista.
- **Non esiste una rotta per cambiare progetto attivo, ne' per crearne uno.** Il registro
  si tocca solo dalla GUI — oppure riscrivendo **`lastProject`** in `app-state.json` sul
  volume e riavviando il servizio. E' l'unica via all'ingestione multiprogetto senza
  forkare l'app, e costa un riavvio per ogni cambio.
- **Registro e filesystem sono separati.** Cancellata la cartella, l'app continua a
  elencare il progetto e risponde `400 Failed to resolve project path` sui contenuti.
- **Un'istanza regge molti progetti in lettura**, e un agente sceglie per id senza cambiare
  l'attivo. **Ma un token apre tutti i progetti dell'istanza:** per separare proprietari
  diversi servono due istanze.
- **Nessuna interfaccia via HTTP:** il frontend vive nella webview di Tauri, da cui il VNC.
- **Accumula per collegamento, non per riscrittura:** per sapere tutto su un'entita' un
  agente **deve seguire i link**.

## Da decidere prima di S5 — media e post
Invariato dalla sessione #4: i byte pesanti non entrano in llm_wiki (Drive tiene i file, la
wiki l'id); l'agente che crea post lavora su una cartella Drive sincronizzata; indicizzare
un post e' una scelta, non un automatismo.

## Migliorie in standby — non farle finche' non servono
Il dettaglio e il perche' stanno in `LOG.md`: le prime cinque nella sessione #3, le ultime
due in questa.

**Dalla sessione #3 (2026-09-04), invariate:**
- **Strumenti MCP nostri accanto agli ufficiali**, senza fork: un `deposita_documento` che
  chiama `POST /clip`, che fra gli 11 manca. *Quando:* se agli agenti serve scrivere.
- **Server MCP dentro l'app (fork).** *Quando:* mai, salvo che l'SDK sparisca dall'immagine.
- **Bridging Cloudflare.** *Quando:* solo se servisse esporre l'app locale durante S8.
- **Localizzazione.** La leva sono `purpose.md` e `schema.md`, non il codice.
  *Quando:* mai, salvo deriva vera verso l'inglese sui volumi.
- **Chunking a due blocchi per file grandi (fork).** *Quando:* se in S8 i PDF pesanti
  diventano lenti o incappano nei rate limit.

**Nate dalla sessione #5, e sono le due che contano di piu':**
- **Ingestione su piu' progetti, indipendente da quello aperto nell'app.** Oggi
  l'ingestione gira **solo sul progetto attivo**: su un altro progetto il file viene
  rilevato, registrato come visto e mai lavorato, in silenzio. Serve che l'app accetti un
  id di progetto e ingerisca li', come gia' fa in **lettura**, dove un agente sceglie il
  progetto per id senza cambiare l'attivo. *Perche' conta:* senza questo gli agenti non
  potranno mai depositare documenti da remoto su wiki diverse, che e' il modello di lavoro
  previsto. *Aggiramento intanto:* si ingerisce in locale e si carica la cartella, oppure
  si riscrive `lastProject` in `app-state.json` e si riavvia il servizio.
  *Quando:* quando le wiki diventano piu' di una e l'ingestione manuale pesa.
- **Le impostazioni del progetto devono viaggiare con la cartella.** Lingua di output,
  regole di Source Watch ed eventuale modello dedicato stanno in `app-state.json`, per id
  di progetto, sulla macchina. Una cartella spostata arriva **nuda**: e' cosi' che il
  server ha prodotto pagine in francese pur avendo un `outputLanguage` globale italiano.
  Dovrebbero stare **dentro la cartella**, accanto a `project.json`, che gia' contiene
  l'identita' e viaggia bene. *Perche' conta:* il nostro ciclo di lavoro sposta cartelle
  fra macchine a ogni aggiornamento, e ogni spostamento e' un'occasione di sbagliare in
  silenzio. *Aggiramento intanto:* riconfigurare a mano dal VNC dopo ogni trasferimento —
  ma serve solo se un giorno si ingerira' sul server.
  *Quando:* subito, se mai si ingerira' altrove che in locale.

## Decisioni prese in questa sessione
- **Si ingerisce in locale e si carica sul server.** Costa meno (la scrittura non paga
  token), le impostazioni sono giuste, e il server resta un lettore per gli agenti.
- **La vecchia wiki di prova si tiene** come archivio: risponde bene e pesa 1,3 MB.
- **Niente fork dell'app** per l'ingestione multiprogetto: il costo non lo giustifica.
- **Regola di permesso** per `railway volume files` in `.claude/settings.json`, cosi' i
  caricamenti non chiedono conferma ogni volta. Le cancellazioni restano all'utente.
