# STATUS — aggiornato 2026-09-04, sessione #4

## Dove siamo
**Le verifiche di fattibilita' sono chiuse.** llm_wiki gira su Railway con volume
persistente, riceve documenti da fuori e li ingerisce da solo a finestra mai visibile.
La ricerca risponde in modalita' ibrida: parole, vettori e grafo. Il server MCP, che di
suo parla solo stdio, e' raggiungibile via HTTP su `/mcp` con un token dedicato. Nel
progetto ci sono 25 pagine e un grafo di 25 nodi e 83 archi, nati da tre documenti IRP.
La skill che insegna agli agenti a usare tutto questo esiste, e ogni sua riga e' stata
verificata contro il server vivo.
Nessun codice Python, nessun database: il lavoro vero comincia adesso.

Servizio: `llmwiki` nel progetto Railway `alluring-surprise`.
Dominio pubblico: riga `LLM_WIKI_BASE_URL` di `.env` (fuori da git).
GUI (noVNC): quel dominio + `/vnc/vnc.html`, password in `VNC_PASSWORD`.
MCP: quel dominio + `/mcp`, token in `MCP_TOKEN`.
Progetto wiki: id `8251c3b0-2e06-4f44-a514-a949a7966535`,
cartella `/data/project/italiantRingsidePromotion_LLMWIKI`.

**Configurazione del server, da replicare identica in locale** (le chiavi le digita
l'utente, non stanno qui): embedding `https://openrouter.ai/api/v1/embeddings`, modello
`text-embedding-3-small`, batchSize e concurrency a 1. Chat: provider `custom` su
`https://openrouter.ai/api/v1`, modello `anthropic/claude-sonnet-5`, `chat_completions`,
reasoning `high`. **L'embedding e' il vincolo duro: se cambia, l'indice di S7 non serve.**

## La coda, in ordine di esecuzione
Un solo elenco, dall'alto verso il basso. I numeri sono nomi, non posizioni: S0-S5
vengono dal piano tecnico, S6-S13 sono nati strada facendo. Ogni voce dice quando e'
chiusa e da cosa dipende.

- [ ] **S1 Costo reale dell'ingestione.** Leggere su `openrouter.ai/activity` quanto sono
      costati i tre documenti gia' ingeriti. **Decide il percorso di tutto il resto:** se
      un documento costa centesimi, si puo' ingerire anche sul server.
      *Chiuso quando:* il costo per documento e' scritto qui. *Serve:* solo l'utente.

- [ ] **S7 Prova di trasferimento, con un progetto finto.** Tre pagine create in locale,
      caricate con `railway volume files upload`, aperte dal VNC.
      **Meta' gia' verificata, senza installare niente** (sessione #4): il comando esiste e
      accetta una cartella ricorsiva; **la cartella nascosta `.llm-wiki/` viene trasferita**,
      che era il rischio vero; e il contenuto arriva **byte per byte**, stesso SHA-256,
      accenti e virgolette tipografiche intatti. **Resta da provare solo l'indice LanceDB**,
      e quello richiede l'installazione locale.
      **Ma trasferire non basta:** `set_project` rifiuta una cartella che l'app non ha nel
      registro (`Unknown LLM Wiki project`). Il progetto va **anche registrato**, e questo
      cambia S10 (vedi li').
      *Chiuso quando:* una ricerca **sul server** trova una pagina creata **in locale**,
      con `vectorHits` maggiore di zero e **senza** rigenerare l'indice.
      *Se fallisce:* prima di arrendersi, provare `llm_wiki_embed_page`, che ricostruisce
      l'indice vettoriale **di una pagina alla volta** direttamente sul server: costa solo
      embedding, non la pipeline di ingestione. Solo se non basta nemmeno quella S8 e S10 cadono.

- [ ] **S8 Mappatura locale della conoscenza del business.** Installare llm_wiki sul PC.
      **Pacchetto gia' scaricato:** `LLM-Wiki-0.6.11-windows-x64-portable.zip`, 45 MB in
      `~/Downloads`. **Stessa versione del server e stesso identico build** — `api-client.js`
      e `index.js` combaciano al byte con quelli nel container, quindi rotte e strumenti
      sono gli stessi e non vanno riverificati. Portable: si estrae e si lancia, ma
      **lo stato va comunque in `%APPDATA%`**, non accanto all'eseguibile.
      **Il controllo dei dieci secondi e' gia' passato, e senza installare niente:** il
      binario 0.6.11 contiene `claude_cli` e `codex_cli` come provider veri, con detect,
      spawn, kill e transport dedicati. Il risparmio cercato esiste. Resta da confermarlo
      nella GUI e da misurare se l'abbonamento regge il volume.
      **L'embedding deve essere identico a quello del server**, o l'indice non serve.
      *Chiuso quando:* tutti i documenti di `raw/` risultano ingeriti, nessuno saltato.
      *Assorbe:* la parte automatica del vecchio S2.

- [ ] **S9 Verifica dell'ingestione e della qualita' in italiano.** Leggere
      `.llm-wiki/ingest-warnings.log`, `review.json` e un campione di pagine.
      **Meta' del lavoro llm_wiki l'ha gia' fatto:** `GET /projects/current/reviews` ha
      **8 voci aperte** che si e' scritto da solo, fra cui una `contradiction`
      sull'ambiguita' reach vs. visualizzazioni. Quello e' l'elenco: va giudicato.
      *Chiuso quando:* esiste un elenco scritto dei problemi, nessuno e' grave, e l'utente
      ha detto se il livello dell'italiano e' accettabile.
      *E' il criterio 1 di chiusura di M0.* *Serve:* il giudizio dell'utente.

- [ ] **S10 Caricare il progetto vero su Railway**, con la procedura validata da S7.
      Occasione giusta per correggere il nome del progetto, che ha una `t` di troppo.
      **Il caricamento e' risolto, la registrazione no:** l'API non adotta una cartella
      arrivata dall'esterno. **Deciso: si apre il progetto dal VNC**, che e' manuale ma una
      volta sola. Scrivere dentro `app-state.json` resta l'alternativa, e diventa
      interessante solo se i progetti diventano molti.

- [ ] **S11 Test di collegamento dal server.** Richiamare informazioni vere via API e via
      MCP, e confrontarle con quello che si vede in locale.
      *Chiuso quando:* le stesse domande danno le stesse risposte di qua e di la'.

- [ ] **S13 Skill su Claude Cowork e recupero reale.**
      *Chiuso quando:* una domanda in italiano posta da Cowork restituisce la pagina giusta.

- [ ] **S2 Pagine editoriali** — quello che resta di S2 dopo S8: le 4-5 pagine che nessun
      modello puo' inventarsi. Tono di voce dei tre brand, glossario boxe IT/EN, regole
      editoriali, cosa non si dice mai. Le scrive l'utente, llm_wiki le compila.

- [ ] **S3 Postgres+pgvector su Railway** e `migrations/001_init.sql` con le 8 tabelle di
      §5. Template *Postgres with pgVector Engine*: quello standard non ha pgvector, e
      sceglierlo dopo significa migrare il database.

- [ ] **S4 Ponte wiki verso Postgres** (`kb/sync.py`): solo anagrafica, per scelta di §9.
      *Dipende da:* S3 e da una wiki popolata.

- [ ] **S5 Censimento Google Drive in `media_asset`.**
      *Bloccato da:* la decisione sui media qui sotto.

- [ ] **Lettura della wiki da browser senza VNC** (facoltativo, in coda): sincronizzare i
      markdown fuori dal volume. Il frontend di llm_wiki usa l'IPC di Tauri e in un
      browser non funziona: costruirne uno nostro non vale il costo.

## Da decidere prima di S5 — media e post
Impostazione dell'utente, coerente con §5 e S5 del piano. Da chiudere quando la wiki e'
popolata, non prima: la decisione si prende meglio vedendo quali domande le si fanno.
- **I byte pesanti non entrano in llm_wiki.** Video e foto restano su Google Drive; la
  wiki conserva il riferimento: id del file e delle cartelle che lo contengono.
- **L'agente che crea post e reel lavora su una cartella Drive sincronizzata**, e cita i
  contenuti per id.
- **Indicizzare un post e' una scelta, non un automatismo.** Un post vive comunque in
  Postgres, dove si accumulano le metriche nel tempo (append-only). Ipotesi da valutare:
  il collegamento a Drive sta in Postgres, e la wiki rimanda a Postgres solo quando quel
  contenuto merita davvero un posto nell'indice.

## Migliorie in standby — non farle finche' non servono
Idee da un utente che ha forkato llm_wiki. Valutate il 2026-09-04: tre su quattro non
ci servono, e una si fa senza fork. Qui sotto **quando** ciascuna diventerebbe utile,
cosi' non le implementiamo per entusiasmo ne' le riscopriamo fra un mese.

- **Strumenti MCP nostri accanto a quelli ufficiali.** L'unica che vale, e **senza fork**:
  il nostro ponte puo' aggiungere strumenti propri a quelli che inoltra. Il piu' utile
  sarebbe un `deposita_documento` che chiama `POST /clip`, che fra gli 11 ufficiali manca.
  *Quando:* con S12, se scrivendo la skill emerge che agli agenti serve scrivere e non solo leggere.
- **Server MCP dentro l'app (fork).** Gia' risolto meglio: il nostro sta accanto e non va
  riportato a ogni rilascio di monte. *Quando:* mai, salvo che l'SDK sparisca dall'immagine.
- **Bridging Cloudflare quando manca un dominio.** Noi il dominio ce l'abbiamo e nginx
  instrada gia' `/mcp`. *Quando:* solo se servisse esporre l'app locale durante S8.
- **Localizzazione e rilevamento lingua.** Le pagine escono gia' in italiano corretto.
  Se comparisse deriva verso l'inglese, la leva sono `purpose.md` e `schema.md` **dentro
  la cartella del progetto**, non il codice. *Quando:* mai, salvo deriva vera sui volumi.
- **Chunking a due macro-blocchi per file grandi (fork della pipeline).** I nostri
  documenti pesano 1-5 KB e passano in un colpo. *Quando:* se durante S8 l'ingestione dei
  PDF e delle presentazioni pesanti diventa lenta o incappa nei rate limit dell'abbonamento.
  E' la sola che giustificherebbe un fork, e solo con quel sintomo davanti.

**Il dato piu' utile di quella segnalazione non e' il codice:** conferma che llm_wiki puo'
girare con l'**abbonamento OAuth di Claude**, cioe' che il risparmio cercato con S8 esiste.

## Fatto
- [x] S-1 Repository `newsroom` con la struttura di §6.
- [x] S0a llm_wiki parte su Railway; letture sotto `/api/v1`, `POST /clip` sulla radice.
- [x] Vista remota della GUI via noVNC, protetta da password.
- [x] Volume da 5 GB su `/data`; persistenza dimostrata riavviando il container.
- [x] **S0b GO:** push da fuori, ingestione automatica headless, pagina verificata.
- [x] Ricerca ibrida funzionante: parole + vettori + grafo.
- [x] **S12 Collegamento e skill per gli agenti, collaudati.** `.mcp.json` alla radice
      registra il server MCP con `${LLM_WIKI_BASE_URL}` e `${MCP_TOKEN}`: il collegamento
      e' configurazione, non istruzioni da rileggere, e nel file versionato non c'e' nessun
      segreto. La skill `.claude/skills/llm-wiki/` spiega come si collegano i tre tipi di
      client e **cosa `tools/list` non dice**; non ripete gli strumenti, che il client
      scopre da solo e aggiornati.
      **Universale:** nessun riferimento a questo progetto dentro, cosi' e' portabile.
      Copre **tutti e due i casi di collegamento**: HTTP verso il nostro ponte remoto, e
      **stdio verso un'app installata sul PC**, che serve a S8 — l'app in locale non
      espone MCP su HTTP, quel ponte lo abbiamo scritto noi.
      Divisa in tre file sull'esempio di quella ufficiale: `SKILL.md` per l'agente,
      `api-reference.md` per chi lavora via HTTP, `examples.md` con le ricette e la
      lettura dei punteggi. Solo il primo occupa contesto sempre.
      **Prova completa:** `claude -p --mcp-config .mcp.json --strict-mcp-config` ha
      espanso le variabili, si e' collegato al ponte su Railway e ha risposto alla domanda
      *"chi sono i pugili del roster IRP"* con le pagine giuste — hybrid, 24 token hits,
      10 vector hits. L'approvazione interattiva serve all'uso quotidiano dentro `claude`,
      non al funzionamento.
- [x] **S6 MCP via HTTP:** handshake, 11 strumenti, chiamate con dati veri, 401 senza
      token, e un documento nuovo ritrovato passando da MCP.

## Bloccato / da decidere con l'utente
- **`allowLanAccess` e' acceso.** Su Railway e' innocuo: l'API ascolta dentro il container
  e ci arriva solo nginx. **Su un portatile espone la wiki a chiunque sia sulla stessa
  Wi-Fi.** Da spegnere nell'installazione locale di S8, salvo motivo contrario.
- **Ruotare il token di sessione Railway** (`railway logout`, poi `railway login`): e'
  finito nella trascrizione della sessione #2. Non e' in git, ma va invalidato.
- **Documenti sensibili del vault IRP** (contratti, schede atleta): restano fuori finche'
  l'utente non decide come trattarli. Finora caricati solo documenti non sensibili.

## Decisioni prese in questa sessione
- **La skill resta in questo repository, ma senza niente di questo progetto dentro.**
  Un repository a parte serve a chi distribuisce la skill a estranei — e' il motivo per cui
  `nashsu/llm_wiki_skill` esiste, installabile con `npx skills add`. Noi abbiamo un
  consumatore solo, e un secondo posto significherebbe una skill che diverge dal codice che
  documenta. *Quando cambiera':* se servisse su una macchina o un agente che non clona
  questo repo, la strada e' un collegamento in `~/.claude/skills/`, non un repository.
  Un repository separato solo se la si condivide fuori.
- **La skill sta nel repository, non nella cartella utente:** `.claude/skills/llm-wiki/`.
  Vale per chiunque cloni il progetto e la storia dei cambiamenti resta in git.
- **Rotte e schemi presi dal codice dentro il container, non dalla memoria né dai
  documenti.** STATUS e LOG si contraddicevano sul contenuto dei file: ha deciso il codice,
  come dice `CLAUDE.md` §5.
- **S12 anticipato a S7 e S8** perche' quei due dipendono dall'installazione locale, che
  spetta all'utente, mentre S12 non dipendeva da nulla.
- **S1 rimandato:** il percorso locale conviene comunque, ora che i provider CLI sono
  confermati. Il costo su OpenRouter resta da leggere, ma non blocca piu' niente.

## Trappole da non ripetere
- **`.env` non viene caricato da solo.** Se `LLM_WIKI_BASE_URL` e `MCP_TOKEN` non sono
  nell'ambiente del processo che lancia il client, `.mcp.json` resta letterale e la
  connessione fallisce con un `401` che sembra un token sbagliato. Il caricatore
  PowerShell provato sta nella skill, §1.
- **`LLM_WIKI_API_BASE_URL` non deve contenere `/api/v1`:** il client lo aggiunge da solo.
- **Modello non configurato = guasto identico a una WebView morta.** Il rescan risponde
  `ok: true` con la coda vuota e i log non mostrano errori.
- **`railway up` si lancia da `deploy/llmwiki/`**, mai dalla radice.
- **Git Bash converte `/data`** in un percorso Windows: serve `MSYS_NO_PATHCONV=1`.
- **`~/.railway/config.json` non si stampa:** contiene il token di sessione dell'account.

## Scoperte su llm_wiki 0.6.11, non presenti nel piano
- **Nessuna interfaccia via HTTP:** il frontend vive nella webview di Tauri, da cui il VNC.
- **Il contenuto di una pagina si legge** da `/api/v1/projects/<id>/files/content?path=...`
  e `current` funziona come id del progetto attivo.
- **Un documento genera molte pagine**, tipizzate in entity / project / concept /
  stakeholder / source: una tipizzazione vicina a §5 del piano.
- **Accumula per collegamento, non per riscrittura:** un secondo documento sullo stesso
  evento non ha riscritto la pagina esistente, ha creato pagine nuove che la citano.
  Per sapere tutto su un'entita' un agente **deve seguire i link**.
- **Un progetto e' una cartella autocontenuta:** `wiki/`, `raw/` e `.llm-wiki/` con dentro
  l'indice LanceDB, il registro delle fonti e la cronologia. Fuori resta solo
  `app-state.json`, che e' configurazione. Per questo il trasferimento di S7 e' plausibile.
- Il server **MCP usa stdio**, ma l'immagine contiene gia' l'SDK 1.29 con il trasporto
  Streamable HTTP: e' bastato un file nostro per metterlo in rete.
- **L'API v1 espone il contenuto dei file**, contro quanto scritto nella sessione #2:
  `files/content` risponde 200 con il markdown intero. Le nove rotte vere, i loro
  parametri e i 5 vincoli d'uso stanno nella skill, `.claude/skills/llm-wiki/SKILL.md`:
  non si riscrivono qui.
- **llm_wiki tiene una coda di review sua**, gia' popolata: 8 voci aperte, tipizzate
  `suggestion`, `missing-page`, `contradiction`. Si e' accorto da solo che il progetto
  usa `reach` e `visualizzazioni` in modo ambiguo. E' materiale per S9.
- **`llm_wiki_embed_page` ricostruisce l'indice vettoriale di una singola pagina**
  (`POST /projects/{id}/pages/embed`, con `force`). E' la rete di sicurezza di S7.
- **I provider CLI esistono nel binario 0.6.11:** `claude_cli` e `codex_cli`, con
  `detect`, `spawn`, `kill` e transport propri. Il risparmio su cui poggia S8 e' reale.
- **`.mcp.json` espande le variabili d'ambiente al momento della connessione**, nell'URL
  e negli header. Provato con uno scope `local` temporaneo: `✔ Connected` con l'URL
  ancora scritto `${LLM_WIKI_BASE_URL}/mcp`. E' cio' che rende versionabile il file.
- **Il README ufficiale del server MCP elenca 10 strumenti, l'app 0.6.11 ne espone 11:**
  `embed_page` non c'e'. La documentazione di monte e' gia' vecchia, e conferma che la
  nostra skill non deve elencare gli strumenti ma rimandare a `tools/list`.
- **Due interruttori in Settings → API + MCP** governano tutto: *Enable local HTTP API* e
  *Enable MCP access*. Col secondo spento `llm_wiki_status` risponde lo stesso e tutti gli
  altri strumenti danno un errore esplicito: **un solo strumento che funziona non prova
  niente.** Vanno accesi nell'installazione locale di S8.
- **`llm_wiki_status` e' lo strumento di diagnosi:** riporta `enabled`, `mcpEnabled`,
  `authRequired`, `allowUnauthenticated`, `tokenSource`, `allowLanAccess`, versione e
  progetti. Sul server: tutto acceso, `tokenSource: env`, `allowUnauthenticated: false`.
- **`maxFiles` conta anche le cartelle, e sotto il totale l'API risponde 413 invece di
  troncare.** Misurato: albero di 25 file in 14 cartelle, `maxFiles=38` da' 413, `39` da'
  200. Non e' una dimensione di pagina e non serve a paginare: non esiste cursore.
- **`POST /chat` funziona sulla 0.6.11 e risponde 200**, con eventi, messaggio e
  `session_id`. La documentazione ufficiale dice ancora 501: e' ferma a prima.
- **`rescan` mette `changedTasks` dentro `result`**, non in cima, ed e' vuoto sia quando
  non e' cambiato niente sia quando i filtri di Source Watch escludono i file aggiunti.
- **Il punteggio della ricerca ibrida e' RRF con k=60**, verificato al decimale: un
  `0.032787` e' `2/61`, cioe' primo posto in entrambe le liste; `0.015625` e' `1/64`,
  quarto in una sola. I valori sono minuscoli per costruzione: **conta il divario, non la
  soglia.** Chi non ha `vectorScore` non e' stato trovato semanticamente.
- **La ricerca NON restituisce i risultati ordinati per punteggio:** su una query reale il
  massimo era in ottava posizione. Vanno riordinati da chi legge.
- **`graph?q=` non e' una query di vicinato:** restituisce i nodi che combaciano e solo gli
  archi fra quelli — con due nodi trovati, zero archi. Per il vicinato serve il grafo intero.
- **Il pacchetto Windows contiene il server MCP** (`mcp-server/dist/src/index.js`), come
  l'immagine Linux: in locale il collegamento MCP si fa via **stdio**, non via HTTP.
- **`railway volume files upload` trasferisce cartelle intere, file nascosti compresi**, e
  conserva i byte: stesso SHA-256 di qua e di la'. Verificato con accenti italiani,
  virgolette tipografiche, trattini lunghi e simboli.
- **L'app non adotta una cartella di progetto arrivata sul volume:** `set_project` risponde
  `Unknown LLM Wiki project`. Registro dei progetti e filesystem sono due cose separate.
- **`/data/progetto`, la vecchia cartella rinominata nella sessione #2, esiste ancora ed e'
  vuota.** Residuo innocuo, 4 KB. Il progetto vero pesa 1,3 MB su 5 GB di volume.
- **Ogni pagina ha un frontmatter YAML** con `type`, `related` e `sources`: e' il modo
  in cui un agente segue i collegamenti e cita il documento d'origine.
