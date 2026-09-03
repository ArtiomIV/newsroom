# STATUS — aggiornato 2026-09-04, sessione #3

## Dove siamo
**Le verifiche di fattibilita' sono chiuse.** llm_wiki gira su Railway con volume
persistente, riceve documenti da fuori e li ingerisce da solo a finestra mai visibile.
La ricerca risponde in modalita' ibrida: parole, vettori e grafo. Il server MCP, che di
suo parla solo stdio, e' raggiungibile via HTTP su `/mcp` con un token dedicato. Nel
progetto ci sono 25 pagine nate da tre documenti IRP reali.
Nessun codice Python, nessun database: il lavoro vero comincia adesso.

Servizio: `llmwiki` nel progetto Railway `alluring-surprise`.
Dominio pubblico: riga `LLM_WIKI_BASE_URL` di `.env` (fuori da git).
GUI (noVNC): quel dominio + `/vnc/vnc.html`, password in `VNC_PASSWORD`.
MCP: quel dominio + `/mcp`, token in `MCP_TOKEN`.
Progetto wiki: id `8251c3b0-2e06-4f44-a514-a949a7966535`,
cartella `/data/project/italiantRingsidePromotion_LLMWIKI`.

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
      *Chiuso quando:* una ricerca **sul server** trova una pagina creata **in locale**,
      con `vectorHits` maggiore di zero e **senza** rigenerare l'indice.
      *Se fallisce:* si ingerisce sul server e si paga; S8 e S10 cadono.

- [ ] **S8 Mappatura locale della conoscenza del business.** Installare llm_wiki sul PC.
      **Primo controllo, dieci secondi:** nella lista dei provider c'e' una voce CLI
      (Claude CLI / Codex CLI)? Se si', l'ingestione usa l'abbonamento e non i token, ed
      e' tutto il senso del percorso locale. Se no, fermarsi e riparlarne.
      **L'embedding deve essere identico a quello del server**, o l'indice non serve.
      *Chiuso quando:* tutti i documenti di `raw/` risultano ingeriti, nessuno saltato.
      *Assorbe:* la parte automatica del vecchio S2.

- [ ] **S9 Verifica dell'ingestione e della qualita' in italiano.** Leggere
      `.llm-wiki/ingest-warnings.log`, `review.json` e un campione di pagine.
      *Chiuso quando:* esiste un elenco scritto dei problemi, nessuno e' grave, e l'utente
      ha detto se il livello dell'italiano e' accettabile.
      *E' il criterio 1 di chiusura di M0.* *Serve:* il giudizio dell'utente.

- [ ] **S10 Caricare il progetto vero su Railway**, con la procedura validata da S7.
      Occasione giusta per correggere il nome del progetto, che ha una `t` di troppo.

- [ ] **S11 Test di collegamento dal server.** Richiamare informazioni vere via API e via
      MCP, e confrontarle con quello che si vede in locale.
      *Chiuso quando:* le stesse domande danno le stesse risposte di qua e di la'.

- [ ] **S12 La nostra skill per gli agenti.** Una sola, che copre entrambi i canali:
      `/mcp` con gli 11 strumenti per i client MCP, e le rotte HTTP per gli altri.
      Quella ufficiale non basta: ha `BASE` cablato su `127.0.0.1`.
      **Nessun segreto dentro: solo nomi di variabili.**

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
- [x] **S6 MCP via HTTP:** handshake, 11 strumenti, chiamate con dati veri, 401 senza
      token, e un documento nuovo ritrovato passando da MCP.

## Bloccato / da decidere con l'utente
- **Ruotare il token di sessione Railway** (`railway logout`, poi `railway login`): e'
  finito nella trascrizione della sessione #2. Non e' in git, ma va invalidato.
- **Documenti sensibili del vault IRP** (contratti, schede atleta): restano fuori finche'
  l'utente non decide come trattarli. Finora caricati solo documenti non sensibili.

## Trappole da non ripetere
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
