# STATUS — aggiornato 2026-09-05, sessione #4

## Dove siamo
llm_wiki gira su Railway con volume persistente, ingerisce da sola a finestra mai visibile,
e risponde in ricerca ibrida. Il ponte MCP/HTTP funziona con dati veri. **In questa sessione
e' nata la skill per gli agenti (S12, chiusa e collaudata) e si e' verificata meta' di S7**:
il trasferimento di una cartella sul volume conserva tutto, cartelle nascoste comprese.
Nel progetto ci sono 25 pagine e un grafo di 25 nodi e 83 archi, da tre documenti IRP.
**Adesso l'utente sta installando e configurando llm_wiki sul PC.** Nessun codice Python,
nessun database: quello viene dopo.

## Riferimenti
Servizio `llmwiki` nel progetto Railway `alluring-surprise`, volume `llmwiki-volume-WiXM`
su `/data` (usati 89 MB su 5 GB; il progetto ne pesa 1,3).
Dominio, password VNC e token stanno in `.env`, fuori da git. GUI su `/vnc/vnc.html`,
MCP su `/mcp`. Progetto wiki: id `8251c3b0-2e06-4f44-a514-a949a7966535`, cartella
`/data/project/italiantRingsidePromotion_LLMWIKI`.

**Configurazione del server, da replicare identica in locale** (le chiavi le digita
l'utente): embedding `https://openrouter.ai/api/v1/embeddings`, modello
`text-embedding-3-small`, batchSize e concurrency a 1. Chat: provider `custom` su
`https://openrouter.ai/api/v1`, modello `anthropic/claude-sonnet-5`, `chat_completions`,
reasoning `high`. **L'embedding e' il vincolo duro: se cambia, l'indice di S7 non serve.**

## La coda, in ordine di esecuzione
I numeri sono nomi, non posizioni: S0-S5 vengono dal piano, S6-S13 sono nati strada facendo.

- [ ] **S1 Costo reale dell'ingestione.** Leggere su `openrouter.ai/activity` quanto sono
      costati i tre documenti gia' ingeriti. Non blocca piu' niente, ora che i provider CLI
      sono confermati. *Chiuso quando:* il costo per documento e' scritto qui.
      *Serve:* solo l'utente.

- [ ] **S8 Installazione locale.** *In corso: l'utente sta configurando.*
      Pacchetto `LLM-Wiki-0.6.11-windows-x64-portable.zip` in `~/Downloads`, **stesso
      identico build del server** — `api-client.js` e `index.js` combaciano al byte — quindi
      rotte e strumenti non vanno riverificati. Contiene `mcp-server/`, quindi in locale il
      canale MCP c'e', **via stdio**. Lo stato va in `%APPDATA%`, non accanto all'exe.
      **Il controllo dei dieci secondi e' gia' passato:** il binario contiene `claude_cli` e
      `codex_cli` come provider veri. Resta da confermarlo nella GUI.
      Da impostare: i due interruttori accesi, `allowLanAccess` **spento**, embedding
      identico al server. *Chiuso quando:* tutti i documenti di `raw/` sono ingeriti,
      nessuno saltato.

- [ ] **S7 Prova di trasferimento** (seconda meta').
      **Gia' verificato:** `railway volume files upload` accetta cartelle ricorsive,
      **trasferisce anche `.llm-wiki/`** — era il rischio vero — e conserva i byte, stesso
      SHA-256, accenti intatti. La cartella di progetto **non contiene percorsi assoluti**:
      `project.json` ha solo `id` e `createdAt`, `file-snapshot.json` indicizza per percorso
      relativo. **Resta solo l'indice LanceDB**, che richiede il progetto locale.
      **Da tenere d'occhio:** `file-snapshot.json` registra anche `mtimeMs`, che l'upload
      cambia. Se dopo il trasferimento l'app ri-ingerisse tutto, la causa e' quella e costa
      token. Ci sono anche gli hash, quindi probabilmente vince il contenuto.
      *Chiuso quando:* una ricerca **sul server** trova una pagina creata **in locale**, con
      `vectorHits` maggiore di zero e **senza** rigenerare l'indice.
      *Se fallisce:* `POST /pages/embed` ricostruisce l'indice **una pagina alla volta** sul
      server, pagando solo embedding. Solo se non basta nemmeno quella, S8 e S10 cadono.

- [ ] **S9 Verifica dell'ingestione e della qualita' in italiano.**
      **Meta' del lavoro llm_wiki l'ha gia' fatto:** `reviews` ha **8 voci aperte** che si e'
      scritto da solo, fra cui una `contradiction` su reach vs. visualizzazioni. Restano
      `ingest-warnings.log` e un campione di pagine.
      *Chiuso quando:* c'e' un elenco scritto dei problemi, nessuno grave, e l'utente ha
      detto se l'italiano e' accettabile. *E' il criterio 1 di chiusura di M0.*

- [ ] **S10 Caricare il progetto vero su Railway.**
      **Il caricamento e' risolto, la registrazione no:** l'API non adotta una cartella
      arrivata dall'esterno (`Unknown LLM Wiki project`). **Deciso: si apre dal VNC.**
      Occasione per correggere il nome, che ha una `t` di troppo.

- [ ] **S11 Test di collegamento dal server.** Le stesse domande, via API e via MCP, devono
      dare le stesse risposte di qua e di la'.

- [ ] **S13 Skill su Claude Cowork.** *Chiuso quando:* una domanda in italiano posta da
      Cowork restituisce la pagina giusta. La stessa prova e' gia' passata con un client
      Claude Code annidato: manca solo Cowork, che e' un client diverso.

- [ ] **S2 Pagine editoriali:** le 4-5 che nessun modello puo' inventarsi — tono dei tre
      brand, glossario boxe IT/EN, regole editoriali, cosa non si dice mai. Le scrive
      l'utente, llm_wiki le compila.

- [ ] **S3 Postgres+pgvector su Railway** e `migrations/001_init.sql` con le 8 tabelle di
      §5. Template *Postgres with pgVector Engine*: quello standard non ha pgvector.

- [ ] **S4 Ponte wiki verso Postgres** (`kb/sync.py`): solo anagrafica.
      *Dipende da:* S3 e da una wiki popolata.

- [ ] **S5 Censimento Google Drive in `media_asset`.** *Bloccato da:* la decisione sui media.

- [ ] **Lettura della wiki da browser senza VNC** (facoltativo): il frontend usa l'IPC di
      Tauri e in un browser non funziona; costruirne uno nostro non vale il costo.

## Da decidere prima di S5 — media e post
Da chiudere quando la wiki e' popolata, non prima: la decisione si prende meglio vedendo
quali domande le si fanno.
- **I byte pesanti non entrano in llm_wiki.** Video e foto su Drive; la wiki tiene solo il
  riferimento: id del file e delle cartelle.
- **L'agente che crea post e reel lavora su una cartella Drive sincronizzata**, citando per id.
- **Indicizzare un post e' una scelta, non un automatismo.** Un post vive in Postgres, dove
  le metriche si accumulano append-only. Da valutare: il collegamento a Drive sta in
  Postgres, e la wiki rimanda a Postgres solo quando quel contenuto merita l'indice.

## Migliorie in standby — non farle finche' non servono
Valutate il 2026-09-04; il dettaglio e il perche' stanno in `LOG.md`, sessione #3.
- **Strumenti MCP nostri accanto agli ufficiali**, senza fork: un `deposita_documento` che
  chiama `POST /clip`, che fra gli 11 manca. *Quando:* se agli agenti serve scrivere.
- **Server MCP dentro l'app (fork).** *Quando:* mai, salvo che l'SDK sparisca dall'immagine.
- **Bridging Cloudflare.** *Quando:* solo se servisse esporre l'app locale durante S8.
- **Localizzazione.** La leva sono `purpose.md` e `schema.md`, non il codice.
  *Quando:* mai, salvo deriva vera verso l'inglese sui volumi.
- **Chunking a due blocchi per file grandi (fork).** *Quando:* se in S8 i PDF pesanti
  diventano lenti o incappano nei rate limit. E' la sola che giustificherebbe un fork.

## Fatto
- [x] S-1 Repository con la struttura di §6. S0a llm_wiki su Railway, letture sotto
      `/api/v1`, `POST /clip` sulla radice. Vista VNC protetta. Volume da 5 GB, persistenza
      dimostrata riavviando il container.
- [x] **S0b GO:** push da fuori, ingestione automatica headless, pagina verificata.
- [x] Ricerca ibrida funzionante: parole, vettori e grafo.
- [x] **S6 MCP via HTTP:** handshake, 11 strumenti, dati veri, 401 senza token, e un
      documento nuovo ritrovato passando da MCP.
- [x] **S12 Collegamento e skill per gli agenti, collaudati.** `.mcp.json` alla radice
      registra il server con `${LLM_WIKI_BASE_URL}` e `${MCP_TOKEN}`, senza segreti nel file.
      La skill `.claude/skills/llm-wiki/` e' in tre file — `SKILL.md`, `examples.md`,
      `api-reference.md` — **universale**, senza un riferimento a questo progetto, e copre i
      due trasporti: HTTP verso il ponte remoto, stdio verso un'app locale.
      **Prova completa:** una sessione `claude -p --mcp-config .mcp.json` si e' collegata e
      ha risposto a una domanda in italiano con le pagine giuste.

## Bloccato / da decidere con l'utente
- **Nome e percorso del progetto locale.** Proposto `italian-ringside-promotion`, **fuori
  dal repository** (`raw/` contiene materiale di terzi: tenerlo fuori toglie il rischio
  invece di affidarlo a una riga di `.gitignore`). Da confermare: l'utente stava scegliendo.
- **Ruotare il token di sessione Railway** (`railway logout`, poi `railway login`): e' finito
  nella trascrizione della sessione #2. Non e' in git, ma va invalidato.
- **Documenti sensibili del vault IRP** (contratti, schede atleta): restano fuori finche'
  l'utente non decide come trattarli.
- **Da valutare per `CLAUDE.md`, che aggiorna solo l'utente:** aggiungere che ogni
  sostituzione automatica su un file **normalizza i fine riga e verifica di aver colpito il
  bersaglio**. In questa sessione tre modifiche a STATUS e LOG sono fallite in silenzio su
  CRLF, e il commit passava lo stesso.
- **`/data/progetto`**, vecchia cartella rinominata nella sessione #2, e' ancora sul volume.
  Vuota, 4 KB. Cancellarla e' una scrittura in produzione: non fatta.

## Trappole da non ripetere
- **`.env` non viene caricato da solo.** Senza le variabili nell'ambiente, `.mcp.json` resta
  letterale: token mancante da `401`, dominio mancante da un errore di URL non valido.
- **`LLM_WIKI_API_BASE_URL` non deve contenere `/api/v1`:** il client lo aggiunge da solo.
- **Modello non configurato = guasto identico a una WebView morta.** Il rescan risponde
  `ok: true` con la coda vuota e i log non mostrano errori.
- **`railway up` si lancia da `deploy/llmwiki/`**, mai dalla radice.
- **`railway volume files` vuole `--volume` PRIMA del sottocomando**, non dopo.
- **Git Bash converte `/data`** in un percorso Windows: serve `MSYS_NO_PATHCONV=1`.
- **`~/.railway/config.json` non si stampa:** contiene il token di sessione dell'account.
- **I file del repo sono CRLF:** le sostituzioni automatiche vanno normalizzate e verificate.

## Scoperte su llm_wiki 0.6.11
Le rotte, gli strumenti, i codici di errore e le regole di recupero **stanno nella skill**,
`.claude/skills/llm-wiki/` — non si riscrivono qui. Qui resta solo cio' che riguarda il
nostro impianto.
- **Nessuna interfaccia via HTTP:** il frontend vive nella webview di Tauri, da cui il VNC.
- **Un documento genera molte pagine**, tipizzate in entity / project / concept /
  stakeholder / source: vicino a §5 del piano.
- **Accumula per collegamento, non per riscrittura.** Per sapere tutto su un'entita' un
  agente **deve seguire i link**.
- **Un progetto e' una cartella autocontenuta e portabile:** `wiki/`, `raw/`, `.llm-wiki/`
  con dentro `lancedb/`, il registro delle fonti e la cronologia. **Nessun percorso assoluto
  nei metadati.** Fuori resta solo `app-state.json`, che e' configurazione.
- **Registro dei progetti e filesystem sono separati:** l'app non adotta una cartella che
  compare sul volume.
- **L'app e' multi-progetto per costruzione:** `projectRegistry`, `projectOutputLanguages`,
  `projectLlmOverrides` e `sourceWatchConfig` sono mappe per id. Due wiki **non** richiedono
  due servizi Railway: un'istanza ne regge molti, ognuno con lingua, modello e regole di
  ingestione sue. Due istanze servono solo per **isolare proprietari diversi**, perche' un
  token apre tutti i progetti dell'istanza.
- Il server **MCP usa stdio**, ma l'immagine contiene gia' l'SDK 1.29 con Streamable HTTP:
  e' bastato un file nostro per metterlo in rete.
