# Operativo llm_wiki — quello che sappiamo e come si fa

**Questo file raccoglie il sapere operativo su llm_wiki**: la procedura di trasferimento,
come si aggiornano i contenuti, cosa fa l'app da sola e le trappole gia' pagate.
Lo stato del progetto sta in `STATUS.md`, la storia in `LOG.md`, il piano in
`docs/M0_PIANO_TECNICO.md`.

## Il trasferimento sul server — LA procedura, e perche' e' questa

**La regola da cui discende tutto: l'app non deve MAI vedere una wiki a meta'.** Il progetto
sul server e' quello **attivo**; se i file arrivano uno alla volta, in quella finestra l'app
**scioglie i collegamenti verso le pagine che ancora non ci sono e riscrive i markdown su
disco**. Il danno resta anche quando le pagine mancanti arrivano dopo. E' successo davvero
nella sessione #8: 15 pagine riscritte, 103 archi persi.

Da qui: **si trasferisce un archivio solo e lo si mette in posizione con un `mv`**, che
dentro la stessa filesystem e' un rename istantaneo.

1. **Ingestione in locale.** Il provider e' `claude-code-cli` con `claude-opus-4-7`: la
   scrittura delle pagine passa dall'abbonamento, su OpenRouter si paga **solo
   l'embedding**. Circa 7 minuti a documento, di cui la parte lenta e' l'embedding.
2. **Istantanea di backup** della cartella prima di toccare il server.
3. **Si prepara il pacchetto e si comprime** — 55 MB di cartella, **46 MB di archivio, 5
   secondi**. Dentro: `wiki/`, `.llm-wiki/` (l'indice LanceDB, cosi' il server non riembedda
   nulla), `purpose.md`, `schema.md` e `raw/` con i PDF sorgente. Fuori: `wiki/media/`.
   L'archivio deve avere **la cartella col nome definitivo come primo livello**.
4. **Si carica come FILE SINGOLO** su `/data`, fuori dall'albero dei progetti:
   `railway volume files --volume llmwiki-volume-WiXM upload --overwrite <archivio> /data/irp.tar.gz`
   **35 secondi.** I caricamenti di file singoli sono affidabili; quelli di cartelle no.
5. **L'utente, dalla console del container**, cinque comandi:
   ```sh
   sha256sum /data/irp.tar.gz            # deve corrispondere all'hash calcolato in locale
   rm -rf /data/.staging && mkdir -p /data/.staging
   tar -xzf /data/irp.tar.gz -C /data/.staging
   find /data/.staging/italianRingsidePromotion_LLMWIKI/wiki -name '*.md' | wc -l   # 76
   mv /data/.staging/italianRingsidePromotion_LLMWIKI /data/project/
   rm -rf /data/.staging /data/irp.tar.gz
   ```
   **L'estrazione avviene dove l'app non guarda**, e la cartella entra in `/data/project/`
   gia' completa, in un colpo solo.
6. **Verifica, in quest'ordine** — il secondo punto e' quello che nella sessione #8 ha
   smascherato il danno che i conteggi non vedevano:
   - numero di pagine;
   - **dimensione file per file** contro il locale (`files?root=wiki&recursive=true`
     riporta `size`): se una pagina e' stata riscritta dall'app, si vede qui e solo qui;
   - **archi del grafo**, confrontati uno per uno nelle due direzioni;
   - **ricerca** su quattro domande, `tokenHits`/`vectorHits`/`graphHits`, ordine e punteggi.
7. **Nessun riavvio.** L'app riprende la cartella all'istante, indice LanceDB compreso, e
   **la riadotta da sola** perche' il registro dei progetti conserva il percorso anche
   quando la cartella non c'e'.

**Misurato il 2026-09-08 con questa procedura:** 76 pagine, **dimensioni identiche file per
file**, **66 nodi e 309 archi con zero differenze in entrambe le direzioni**, quattro
ricerche identiche fino alla quinta cifra decimale, **zero segnalazioni** e nessuna
ingestione partita dagli otto PDF.

## Come si aggiorna la wiki — le quattro strade, misurate il 2026-09-09

**Correzione a quanto avevo scritto prima:** avevo detto che la decisione fra *aggiornare* e
*duplicare* la prende il codice, e che una regola in `purpose.md` non poteva cambiarla.
**Era sbagliato.** Il livello meccanico decide solo *quando* rileggere un documento; a
decidere se aggiornare o duplicare e' **il modello**, e la regola scritta in `purpose.md`
lo governa. Provato su NB: due ingestioni, **zero doppioni**.

| Strada | Come | Effetto misurato | Serve per |
|---|---|---|---|
| **A. Documento nuovo datato** in `raw/sources/` | si copia un file, l'app ingerisce | **fonde** nelle pagine esistenti, tiene il dato nuovo come corrente e degrada il vecchio a storico, zero doppioni | l'aggiornamento normale |
| **B. Si modifica il sorgente** e si rilancia il rescan | stesso nome, contenuto diverso | **riscrive** le pagine legate a quel file — **unico modo di far sparire un dato** | correggere un errore |
| **C. `POST /clip`** | chiamata di rete | deposita un file **e non lo riusa mai** | agenti senza accesso al disco |
| **D. Markdown + `embed_page`** | si scrive la pagina e si reindicizza | chirurgica, costa solo l'embedding | una riga da correggere |

**Le tre condizioni che rendono sicure tutte le strade:** la regola anti-doppione in
`purpose.md` scritta **con enfasi**; **ogni dato porta la sua data**; i nostri documenti
hanno **nome stabile** con la revisione dentro, quelli esterni no.

### S18 — CHIUSO: `/clip` deposita ma non aggiorna
Il file resta in `raw/sources/`, quindi il meccanismo esiste. **Ma il nome lo sceglie l'app**
e non lo riusa mai: tre clip con lo **stesso titolo** nello stesso giorno hanno prodotto
`t-20260908.md`, `t-20260908-2.md`, `t-20260908-3.md`. **Conseguenza:** un agente remoto puo'
usare solo la strada A, mai la B. **Far dimenticare qualcosa alla wiki richiede accesso al
disco.**
**`/clip` risponde `404` in locale e `200` sul server** — differenza non spiegata,
probabilmente un'impostazione.

### Due livelli di rilevamento delle modifiche
- **`file-snapshot.json`** (md5) guarda **i byte del file**;
- **`ingest-cache.json`** (sha256) guarda **il contenuto estratto**, e tiene `filesWritten`,
  l'elenco delle pagine che quel sorgente ha prodotto.

Cambiare i byte senza cambiare il testo estratto da *"Skipped (unchanged)"*: risalvare o
riesportare un PDF **non** fa ripartire l'ingestione. E' una protezione, non un difetto.

### Ri-ingerire una revisione vecchia non azzera i dati nuovi
Sostituito il sorgente con una revisione **precedente**, stesso nome: la pagina e' stata
riscritta ma il dato di settembre e' **sopravvissuto**, e quello di gennaio e' stato
integrato come storico (*"163 iscritti — superato dall'aggiornamento del 2026-09-09"*).
Regge **perche' i dati portano la data**.

### Cosa il modello NON fa, e va controllato da fuori
- **Non chiude le domande** che hanno ricevuto risposta.
- **L'app non segnala i doppioni:** zero segnalazioni `duplicate`, anche nella sessione #6
  quando ce n'erano quattro vere.
- **`index.md` lo scrive l'app con la forma lunga dei collegamenti** (`[[entities/…]]`), che
  **non risolve**: 17 rinvii su NB. Le 78 scritte dal modello erano tutte in forma breve.
  **Non e' correggibile da `schema.md`.**

## Come si correggono i dati vecchi — verificato nella sessione #6
- **Si corregge modificando il documento sorgente.** Cambiato un sorgente gia' ingerito,
  la pagina derivata viene **riscritta**: valori vecchi spariti, nessun doppione, indice
  rifatto, e un agente che interroga dopo riceve **solo i dati nuovi**. E' anche l'unico
  meccanismo di dimenticamento che esiste.
- **Depositare un documento correttivo NON corregge: aggiunge, e duplica.** Una nota che
  segnalava un evento ormai passato **non ha toccato** la pagina del progetto (hash
  identico) e ha creato 5 pagine nuove, fra cui **due coppie di doppioni** — due concetti
  con lo stesso titolo e due decisioni entrambe numerate 001. L'app non li ha segnalati.
- **Ma l'app sa cosa andrebbe fatto e lo scrive nelle segnalazioni**, che sono passate da
  8 a 19 con voci del tipo *"Aggiornare projects/gloves-of-glory-4 con sezione Stato
  post-evento"*. Identifica la correzione e non la applica.
- **Correzione chirurgica: si modifica il markdown e si chiama `llm_wiki_embed_page`**
  (con `force`). Provato: 8 chunk, 8 vettori, e la ricerca restituisce il testo corretto.
  Richiede accesso al filesystem — fra gli strumenti MCP nessuno scrive file. **Non
  verificato:** se una successiva ri-ingestione della stessa fonte cancelli la correzione.
- **Conseguenza sui nomi dei file, due regimi.** I **documenti esterni** (PDF, presentazioni)
  non si possono modificare: ogni revisione e' un file nuovo, quindi si adotta lo schema
  `AAAA-MM-GG_Rn_Nome-Documento` e **si ingerisce solo l'ultima revisione**. I **documenti
  scritti da noi** (regole editoriali, stato attuale) stanno in **un file solo con nome
  stabile**, con la revisione **dentro** il documento, cosi' ogni aggiornamento riscrive la
  pagina invece di affiancarne una.
- **Il nome del file diventa il titolo della pagina sorgente e finisce in `sources`:** e'
  cosi' che un agente data un'affermazione.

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
- **IL DANNO PEGGIORE: se l'app vede una wiki a meta', la riscrive.** Con 12 pagine su 73
  sul server, l'app ha **modificato i file markdown** delle pagine presenti: `related`
  ridotto (`[irp, sponsor-per-settore-irp, nomi-sponsor-irp]` diventato `["irp"]`) e
  **wikilink sciolti in testo semplice** (`[[sponsor-per-settore-irp]]` → parola nuda).
  15 pagine riscritte, **103 archi persi**, tutti con origine in quelle 15. **Non e' una
  cache e non si ripara reindicizzando:** `pages/embed` ha scritto 23 vettori e lasciato il
  grafo a 215 archi. Si ripara solo **risostituendo i file**.
  **Da qui viene la procedura con l'archivio e il `mv`.**
- **`upload` di una CARTELLA perde file in silenzio, e dice di aver finito.** Misurato: 73
  pagine partite, **12 arrivate**, messaggio `Uploaded … to …` e codice di uscita zero. Non
  c'entrano ne' la data di modifica ne' la dimensione. Il trasporto e' **SFTP** e sotto
  concorrenza le sessioni cadono senza che il comando lo dica — si vede solo abbassando la
  concorrenza (`Failed to initialize SFTP session`, *"open parent dir … no such file or
  directory"*). **`--concurrency 32` e' il default.**
  **Regola: le cartelle non si caricano. Si carica un archivio, come file singolo.**
  I caricamenti di **file singoli** invece sono affidabili: 76 su 76, e creano da soli le
  cartelle intermedie.
- **Un conteggio di file non e' una verifica.** Nella sessione #8 avevo contato 73 pagine
  sul server e dichiarato passata la verifica: le pagine c'erano, ma 15 erano **riscritte
  dall'app**. Serve il confronto delle **dimensioni file per file**, e un **SHA-256** sul
  pacchetto trasferito.
- **Se la destinazione esiste, `upload` annida invece di sovrascrivere:** caricare una
  cartella su un percorso esistente crea `<percorso>/<nome-cartella-locale>`. Da li' nasce
  la cartella spuria `upload_irp/` vista in questa sessione.
- **`--overwrite` esiste ma non e' affidabile su alberi profondi:** ha cancellato la
  cartella remota e poi si e' interrotto su `.llm-wiki/lancedb/…/_transactions`, lasciando
  il server **senza progetto**. Recuperabile solo perche' l'originale era in locale.
  **Non usarlo:** meglio cancellare a mano e ricaricare pulito.
- **Il conteggio dei file va fatto senza presumere le minuscole.** Un mio controllo con
  `grep -oE '[a-z0-9_-]+\.md'` ha dato 5 fonti su 8: i nomi dei documenti sorgente hanno le
  maiuscole (`2025_R1_Presentazione-IRP.md`). Il difetto era nella verifica, non nei dati.
- **Il CLI di Railway rifiuta le cancellazioni a un agente**, e non e' aggirabile.
  Alternativa: `rm -rf` dalla console del container, che l'utente apre da Railway.
- **I due token non sono intercambiabili, e l'errore e' identico.** `LLM_WIKI_API_TOKEN`
  (64 caratteri) apre le rotte HTTP; `MCP_TOKEN` (43) apre `/mcp`. Usare quello sbagliato
  da' `401 Unauthorized`, uguale a un token revocato. La lunghezza e' il modo piu' rapido
  per distinguerli.
- **Il canale MCP e' una sessione in tre passi, e le risposte sono in SSE.** `initialize`
  restituisce un header **`Mcp-Session-Id`** che ogni chiamata successiva deve portare, poi
  va mandata `notifications/initialized`, e solo allora `tools/list` funziona. Una sonda che
  si ferma a `initialize` prova la credenziale, non il canale.
- **La `protocolVersion` concordata NON e' il massimo del server:** il server rimanda quella
  chiesta dal client, se puo'. Per farsi dichiarare il massimo si chiede una versione
  assurda. Misurato: il nostro arriva a **`2025-11-25`**, e la versione la decide **l'SDK
  impacchettato dentro llm_wiki**, non il nostro bridge. Sale aggiornando l'app.
- **Al deploy il bridge MCP parte prima dell'app.** Visto `health=502` mentre `/mcp`
  rispondeva gia' `200`: **un `200` sull'`initialize` non prova che la wiki sia pronta.**
  Da `railway up` al servizio pieno, circa quattro minuti.
- **Il token in `.env` e' un token di PROGETTO: apre `volume files`, non la shell.**
  `railway whoami` e `railway ssh` rispondono `Unauthorized` — vogliono l'autenticazione
  d'account. Riprovato nella sessione #8, invariato. **Conseguenza pratica:** un agente puo'
  *depositare* un archivio sul volume ma **non puo' estrarlo ne' spostarlo**. I comandi del
  passo 5 li lancia sempre l'utente. L'unica altra shell che raggiunge quel container e'
  `shell.exec` del Deep Research, cioe' **dentro** l'app: non si usa per l'infrastruttura.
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
- **Le segnalazioni si leggono da fuori ma non si risolvono.** `llm_wiki_reviews` filtra e
  basta; sull'API `reviews` risponde `200` e qualunque rotta sopra risponde `404`. I tre
  bottoni — *Deep Research*, *Create Page*, *Skip* — vivono solo nella GUI. **Non esiste
  un'impostazione di auto-resolve:** `autoResolve` non compare nel binario. Il
  `resolvedAction: "auto-resolved"` visto su alcune voci e' l'app che le chiude da sola
  durante le ingestioni successive. **Da provare:** se un documento che colma il buco
  faccia chiudere la segnalazione da solo.
- **Ogni segnalazione porta tre query di ricerca gia' pronte**, le pagine coinvolte e due
  azioni. E' una lista di lavoro utilissima anche senza poterla eseguire dall'app.
- **Deep Research e' un agente interno all'app**, con strumenti `web.search`,
  `anytxt.search`, `source.search`, `wiki.search`, `workspace.write_file`,
  `workspace.append_file`, `deep_research.run` e **`shell.exec`** (con
  `approval_required`). Per cercare serve un provider esterno: **Brave, Tavily, Bocha o
  Ollama Web Search**. **Rischio dichiarato:** prende testo dal web aperto e lo passa a un
  modello che ha strumenti di scrittura sulla wiki.
- **Esiste un "Wiki Lint" che scrive da solo.** Per ogni wikilink che punta nel vuoto crea
  una **pagina segnaposto in `queries/`** con `type: query` e `tags: [stub, lint]`. E' la
  **seconda causa** dell'inflazione delle domande, dopo il Deep Research: in una sola passata
  ne ha prodotte dieci. Gira da solo, senza che nessuno lo chieda.
  **Ha anche il comportamento opposto:** quando una pagina viene cancellata, **scioglie i
  link** che la citavano invece di ricrearla — e lo ha fatto anche su due pagine nuove e
  corrette, togliendo i collegamenti e svuotando i loro `related`. Dopo aver cancellato o
  spostato pagine **va riletto cosa ha toccato**.
  Nella stessa passata ha fatto sparire `wiki/overview.md`. Era vuota — solo il titolo —
  quindi non si e' perso niente, ma **cancella file senza dirlo**.
- **`index.md`, `log.md` e `overview.md` non sono vettorizzate.** L'API risponde
  esplicitamente: *"Aggregate wiki pages … are maintained by the app and are not
  vector-indexed"*. Si scrivono per chi legge, non per la ricerca.
- **Il grafo si costruisce sui wikilink, e la forma breve e' l'unica affidabile.**
  `[[nome-pagina]]` risolve; **`[[cartella/nome-pagina]]` no**: dentro `concepts/` genera
  perfino una **pagina fantasma** (`concepts/entities-italian-ringside-promotion.md`), e una
  fonte che usava solo quella forma stava nel grafo con **`linkCount: 0` e zero archi**.
  Normalizzati **109 collegamenti** alla forma breve: gli archi sono passati da **226 a 309**
  e i nodi isolati da 2 a **zero**. Gli slug sono unici in tutta la wiki, quindi la forma
  breve non e' mai ambigua. **Regola: si scrive sempre `[[nome-pagina]]`.**
- **Il `related` del frontmatter va scritto in linea.** Una fonte lo aveva a **elenco YAML su
  piu' righe con i wikilink dentro**: il parser non lo legge, e la pagina era fuori dal grafo
  **fin dall'ingestione**, senza nessun errore da nessuna parte.
- **Il grafo e' in cache:** recepisce le pagine nuove ma non subito ogni modifica. Per
  vederlo aggiornato conviene riavviare l'app.
- **L'app scrive pagine da sola, e sbaglia cartella.** Ha prodotto un **doppione** della
  scheda di IRP dentro `concepts/` con `type: entity`. Fuso e rimosso.
- **`index.md`, `log.md` e `overview.md` non sono vettorizzate** ("aggregate wiki pages …
  are not vector-indexed") e **i loro collegamenti non contano** per il calcolo delle pagine
  orfane: un rinvio dall'indice non basta a togliere una pagina dagli orfani.
- **Louvain c'e', e la verifica che avevo fatto non valeva.** Cercare stringhe
  nell'eseguibile non prova niente: **il frontend e' compresso dentro il binario**, tanto che
  nemmeno "Orphan Page" o "Deep Research" — che si vedono nell'interfaccia — compaiono nel
  `grep`. Louvain gira sul grafo dei collegamenti: **e' esattamente cio' che le due
  correzioni qui sopra hanno migliorato.**
- **Nessuna interfaccia via HTTP:** il frontend vive nella webview di Tauri, da cui il VNC.
- **Accumula per collegamento, non per riscrittura:** per sapere tutto su un'entita' un
  agente **deve seguire i link**.

## Come funziona la ricerca — misurato nella sessione #7

**Tre motori in una sola chiamata**, e ognuno trova cio' che gli altri perdono. La risposta
riporta i contributi separati: `mode=hybrid, tokenHits, vectorHits, graphHits`.

| Domanda di prova | parole | vettori | grafo |
|---|---|---|---|
| categoria di peso di Angelo Morejon | 76 | 3 | 3 |
| quanto pesa e in che divisione combatte il nostro atleta di punta | 76 | 7 | 2 |
| chi paga per apparire a bordo ring | 74 | 10 | 2 |
| *xylophone quantistico* (domanda assurda) | **0** | 6 | 3 |

- **I vettori funzionano davvero.** La seconda domanda non contiene **nessuna** parola delle
  pagine — ne' *Morejon*, ne' *categoria*, ne' *bridgerweight* — e restituisce comunque
  `synthesis/categoria-di-peso-morejon` per primo.
- **Il grafo porta dentro pagine che il testo non troverebbe.** In una prova un risultato e'
  arrivato marcato `[graph]` invece che `[wiki]`: era li' **solo perche' collegato**.
- **TRAPPOLA: i vettori non dicono mai "non ho trovato niente".** Alla domanda assurda hanno
  risposto con sei risultati. **La differenza la fa il punteggio:** ~0,016 contro ~0,032
  delle domande vere, cioe' la meta'. **Un agente che riceve punteggi bassi e tutti uguali
  deve rispondere "la wiki non lo sa"**, non riportare cio' che ha trovato.

**Perche' una pagina si trovi servono tre cose indipendenti**, e ne basta una rotta per
perderla: scritta bene (parole), **riembeddata dopo ogni modifica** (vettori), collegata
(grafo).

## Le due porte d'ingresso dei documenti

Portano **alla stessa coda**, ma servono a due situazioni diverse.

- **`raw/sources/`** — una cartella sul disco. Ci si copia un file e l'app lo ingerisce da
  sola (`autoIngest: true`, estensioni md/txt/pdf/docx/pptx/xlsx/html/csv, max 100 MB). **E'
  cosi' che sono entrati tutti e otto i nostri documenti.**
- **`POST /clip`** — una chiamata di rete con titolo e contenuto. **Serve a chi non ha il
  disco sotto mano**: un agente sul server non puo' copiare un file nella nostra cartella,
  ma puo' mandare un messaggio. Per lui e' l'unica via.

**Da verificare, e conta:** se `/clip` lasci davvero un file dentro `raw/sources/`. Il
meccanismo di aggiornamento — *si modifica il sorgente e si rilancia il rescan* — funziona
**solo se un file sorgente esiste**. Se `/clip` non lo lascia, un agente remoto potrebbe
**depositare ma non aggiornare**, e ogni suo aggiornamento diventerebbe un documento nuovo
che affianca pagine invece di riscriverle. Si prova in due minuti con un documento minuscolo.

## Come lavora davvero l'ingestione — letto dai processi, 2026-09-10

**L'app non tiene una sessione lunga: ne apre una usa e getta per ogni pagina.** Riga di
comando osservata, lanciata da `cmd.exe` col binario npm globale (non l'estensione VS Code):

```
claude -p --output-format stream-json --input-format stream-json --verbose --model claude-opus-4-7
```

**Il modello e' `claude-opus-4-7`**, non `claude-opus-5` come si era scritto. Sta in
`app-state.json` sotto `llmConfig.model` e `providerConfigs.claude-code-cli.model`.

### C'e' uno step di merge esplicito, ed e' li' che si decide fra aggiornare e duplicare

Quando una pagina generata colpisce una pagina che esiste gia', l'app apre **una sessione
dedicata alla fusione**, e il prompt comincia cosi':

> *"You are merging two versions of the same wiki page into one coherent document. Both
> versions target the same wiki page; one is already on disk, the other was just generated
> from a different source document."*

Le passa **entrambe le versioni per intero** e chiede una versione sola, con queste regole:
non perdere nessun fatto, togliere le ripetizioni, **tenere separate le affermazioni che
confliggono dicendo quale versione sostiene quale** invece di sintetizzarle, conservare i
`[[wikilink]]`. Dichiara che `sources`, `tags`, `related` e `updated` **li riscrive l'app in
modo deterministico**, non il modello.

**Conseguenza sul nostro metodo:** la regola anti-doppione in `purpose.md` non convince il
modello a fondere — **gli dice cosa fare dentro una fusione che sarebbe partita comunque**.
E' per questo che funziona cosi' bene.

### I tempi, misurati su un documento da 20 KB

| Fase | Tempo | Quante volte |
|---|---|---|
| generazione delle pagine | 397s + 122s | 2 passate |
| merge, una sessione per pagina | 8-25s | ~22 |
| embedding | una chiamata per chunk | `batchSize: 1` |

Circa **9 minuti a generare e 6 a fondere**, tutto in fila: `sourceWatchConfig.<id>.ingestConcurrency`
e' a **1**. Il numero di merge **e' il numero di pagine toccate**: non si comprime, si puo'
solo toccare meno pagine per volta.

**Le tre leve per accelerare, in ordine di resa:** instradare l'ingestione su un modello piu'
veloce (`taskModelRouting.ingestPresetId` esiste gia'); documenti piu' piccoli, che partono
prima e danno risultati a scaglioni; alzare `embeddingConfig.batchSize`, che **non cambia i
vettori** e quindi non rompe la compatibilita' con l'indice trasferito. La prima si prova su
un progetto sacrificabile, non sulla wiki vera.

## Cancellare una pagina senza farsi sciogliere i collegamenti

**Il Lint ragiona per percorso, non per slug, ed e' stato confermato il 2026-09-10.**
Cancellata `concepts/categoria-di-peso-morejon.md` mentre lo **stesso slug esisteva ancora**
in `synthesis/`, il Lint e' partito **entro dieci secondi** e ha riscritto **19 file**,
sciogliendo tutti e venti i collegamenti a quello slug.

**La procedura che evita il danno, provata subito dopo sulle sette domande chiuse:**

1. **Prima si tolgono i rinvii**, uno per uno: nel testo si riscrive la frase in modo che
   regga da sola e punti dove la risposta vive adesso; nel `related` si toglie lo slug.
2. **Si verifica che non resti nessun riferimento** fuori dalla pagina da cancellare
   (`index.md` e `log.md` compresi: li' il collegamento va reso testo semplice).
3. **Solo allora si cancella.**

Fatto cosi', il Lint ha toccato **solo `index.md`**, che riscrive comunque lui. Zero danni.

**Se il danno e' gia' avvenuto si ripara da un'istantanea**, sostituendo i file interi: il
ripristino **tiene**, il Lint non riscioglie. Per questo l'istantanea si prende **prima** di
ogni cancellazione, non solo prima delle ingestioni.

**`index.md` lo riscrive l'app con la forma lunga dei collegamenti** (`[[entities/…]]`), che
non risolve. Dopo ogni ingestione va riscritto a mano in forma breve. Non e' correggibile da
`schema.md`.

## Vettori orfani: verificato, non ce ne sono

Cancellate otto pagine (sette domande piu' un doppione), **nessuna riaffiora in ricerca**,
nemmeno interrogando con il titolo esatto della pagina cancellata. Era il rischio che aveva
tenuto in piedi la regola *"non cancellare a mano, ripulisci col trasferimento"*: **quella
cautela non serve piu'**. Le pagine si possono cancellare, seguendo la procedura qui sopra.

## Il sito ufficiale della promotion e' una fonte strutturata

`italianringsidepromotion.com` e' un frontend su WordPress con **API pubblica** in
`/cms/wp-json`. I tipi utili sono `/wp/v2/eventi`, `/wp/v2/pugili` e `/wp/v2/sponsor`; le
voci portano un blocco `acf` con, per ogni evento, **i match uno per uno**: i due pugili, la
categoria, il titolo in palio, il vincitore e il metodo. Ogni contenuto esiste in due copie,
italiano e inglese: quella inglese ha lo slug con suffisso `-2`.

**Come si usa sta in `wiki/decisions/001-priorita-delle-fonti-irp.md`**, dentro la wiki:
card ed esiti dal sito, titoli e record e sponsor dalla promotion, con la data.
