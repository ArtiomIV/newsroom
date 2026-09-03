# STATUS — aggiornato 2026-09-04, sessione #3

## Dove siamo
**Le verifiche di fattibilita' sono chiuse.** llm_wiki gira su Railway con volume
persistente, riceve documenti da fuori e li ingerisce da solo a finestra mai visibile.
La ricerca risponde in modalita' ibrida con risultati vettoriali e di grafo. Il server
MCP, che di suo parla solo stdio, e' raggiungibile via HTTP su `/mcp` con un token
dedicato: i client remoti e gli agenti in cloud possono leggere la wiki e innescare
l'ingestione. Nel progetto ci sono 25 pagine nate da tre documenti IRP reali.
Nessun codice Python, nessun database: il lavoro vero comincia adesso.

Servizio: `llmwiki` nel progetto Railway `alluring-surprise`.
Dominio pubblico: riga `LLM_WIKI_BASE_URL` di `.env` (fuori da git).
GUI (noVNC): quel dominio + `/vnc/vnc.html`, password in `VNC_PASSWORD`.
MCP: quel dominio + `/mcp`, token in `MCP_TOKEN`.
Progetto wiki: id `8251c3b0-2e06-4f44-a514-a949a7966535`,
cartella `/data/project/italiantRingsidePromotion_LLMWIKI`.

## In corso
- [ ] **S1 Qualita' delle pagine in italiano.** Tre documenti IRP hanno prodotto 25
      pagine. Completo quando l'utente le ha lette e ha detto se il livello e'
      accettabile, e quando sappiamo **quanto e' costata** l'ingestione su OpenRouter.

## Prossimi — il piano di domani, in quest'ordine
Obiettivo: **mappare la conoscenza in locale per non pagare i token dell'ingestione**,
tenendo la tracciabilita' che solo llm_wiki produce (registro delle fonti, indice, grafo).
Percorso A: l'app gira sul PC, il risultato si carica gia' indicizzato.

- [ ] **S7 Prova di trasferimento, con un progetto finto.**
      Prima domanda da chiudere, e con dieci minuti di lavoro invece di un mese buttato.
      Creare in locale un progetto da 2-3 pagine, caricarlo con
      `railway volume files upload`, aprirlo dal VNC.
      Completo quando: una ricerca **sul server** trova una pagina creata **in locale**,
      con `vectorHits > 0` e **senza** aver rigenerato l'indice.
      Se fallisce, il resto del piano cambia: si ingerisce sul server e si paga.

- [ ] **S8 Mappatura locale di tutta la conoscenza del business.**
      Installare llm_wiki sul PC e configurarlo. **Prima cosa da guardare: se nella lista
      dei provider c'e' una voce CLI** (Claude CLI / Codex CLI). Se c'e', l'ingestione usa
      l'abbonamento invece dei token, ed e' tutto il senso di questo percorso. Se non c'e',
      si usa OpenRouter anche in locale e il risparmio e' solo sulla velocita': in quel
      caso fermarsi e riparlarne, perche' cambia la convenienza.
      **L'embedding deve essere identico a quello del server**, o l'indice caricato e'
      inutilizzabile: i vettori di due modelli diversi non si confrontano.
      Completo quando: tutti i documenti di `raw/` risultano ingeriti, nessuno saltato.

- [ ] **S9 Verifica della qualita' dell'ingestione.**
      Non fidarsi del fatto che non ci siano errori a schermo: leggere
      `.llm-wiki/ingest-warnings.log`, `review.json` e un campione di pagine.
      Completo quando: esiste un elenco scritto dei problemi trovati, e nessuno e' grave.

- [ ] **S10 Caricare il progetto vero su Railway** con la procedura validata da S7.

- [ ] **S11 Test di collegamento dal server:** richiamare informazioni vere via API e via
      MCP, e confrontarle con quello che si vede in locale.

- [ ] **S12 Skill che spiega come parlare con la nostra wiki.**
      Quella ufficiale ha `BASE` cablato su `127.0.0.1` e non prevede MCP remoto.
      La nostra deve dire: endpoint `/mcp`, token da variabile d'ambiente, i 11 strumenti
      disponibili, e quando conviene la ricerca ibrida invece della chat.
      **Nessun segreto dentro: solo nomi di variabili.**

- [ ] **S13 Installare la skill su Claude Cowork** e fare un recupero reale dalla wiki.
      Completo quando: una domanda in italiano posta da Cowork restituisce la pagina giusta.


## Dopo — i passi del piano tecnico, ancora aperti
Sono gli Step 2-5 di §9. Vengono **dopo** S7-S13, non prima: senza la wiki popolata non
c'e' niente da sincronizzare.

- [ ] S2 Popolamento: 30-50 pagine, di cui 4-5 editoriali scritte dall'utente
      (tono di voce dei tre brand, glossario boxe IT/EN, regole editoriali).
- [ ] S3 Postgres+pgvector su Railway e `migrations/001_init.sql` con le 8 tabelle di §5.
      Template *Postgres with pgVector Engine*: quello standard non ha pgvector.
- [ ] S4 Ponte wiki -> Postgres (`kb/sync.py`): solo anagrafica, per scelta di §9.
- [ ] S5 Censimento Google Drive in `media_asset`. Dipende dalla decisione sui media.
- [ ] Lettura della wiki da browser senza VNC: sincronizzare i markdown fuori dal volume.
      Il frontend di llm_wiki usa l'IPC di Tauri e in un browser non funziona.
## Da decidere prima di S2 — media e post (architettura)
Impostazione dell'utente, che va nella direzione gia' prevista da §5 e S5 del piano:
- **I file pesanti non entrano in llm_wiki.** Video e foto restano su Google Drive.
  La wiki ne conserva **il riferimento** (id Drive e cartella contenitrice), non i byte.
- **L'agente che crea post e reel lavora su una cartella Drive sincronizzata**, e quando
  il contenuto va citato nella wiki usa l'id del file e delle cartelle che lo contengono.
- **Indicizzare un post nella wiki e' una scelta, non un automatismo:** un post vive anche
  in Postgres, dove nel tempo si accumulano le sue metriche (`post_metric`, append-only).
  L'ipotesi da valutare: il collegamento Drive sta in Postgres, e la wiki rimanda a
  Postgres solo quando ha davvero senso indicizzare quel contenuto.
- **Da affrontare dopo aver sistemato llm_wiki**, non adesso: e' una decisione che si
  prende meglio quando la wiki e' popolata e si vede cosa serve davvero.

## Fatto
- [x] S-1 Repository `newsroom` con la struttura di §6.
- [x] S0a llm_wiki parte su Railway, `/health` 200, API sotto `/api/v1`.
- [x] Vista remota della GUI via noVNC, protetta da password.
- [x] Volume da 5 GB su `/data`; persistenza dimostrata riavviando il container.
- [x] **S0b GO:** push da fuori, ingestione automatica headless, pagina verificata.
- [x] Ricerca ibrida funzionante: token + vettori + grafo.
- [x] **S6 MCP via HTTP:** handshake, 11 strumenti, chiamate con dati veri, 401 senza
      token, e un documento nuovo ritrovato passando da MCP.

## Bloccato / da decidere con l'utente
- **Costo dell'ingestione su OpenRouter:** mai letto. Serve prima di S2, o popoliamo
  50 pagine senza sapere quanto costano.
- **Qualita' delle pagine:** le deve leggere l'utente. E' il criterio 1 di chiusura di M0.
- **Ruotare il token di sessione Railway** (`railway logout` + `login`): e' finito nella
  trascrizione della sessione #2. Non e' in git, ma va invalidato.
- **Documenti sensibili del vault IRP** (contratti, schede atleta): restano fuori finche'
  l'utente non decide come trattarli.
- **Nome del progetto:** `italiantRingsidePromotion_LLMWIKI` ha una `t` di troppo.

## Trappole da non ripetere
- **`LLM_WIKI_API_BASE_URL` non deve contenere `/api/v1`:** il client lo aggiunge da solo.
- **Modello non configurato = guasto identico a una WebView morta.** Il rescan risponde
  `ok: true` con la coda vuota e i log non mostrano errori.
- **`railway up` si lancia da `deploy/llmwiki/`**, mai dalla radice.
- **Git Bash converte `/data`** in un percorso Windows: serve `MSYS_NO_PATHCONV=1`.
- **`~/.railway/config.json` non si stampa:** contiene il token di sessione dell'account.

## Scoperte su llm_wiki 0.6.11, non presenti nel piano
- **Nessuna interfaccia via HTTP:** il frontend vive nella webview di Tauri, da cui il VNC.
- `POST /clip` sta **sulla radice** e accetta `projectPath` nel corpo; le letture stanno
  sotto `/api/v1`. L'unica scrittura e' `POST /api/v1/projects/<id>/sources/rescan`.
- **Il contenuto di una pagina si legge** da `/api/v1/projects/<id>/files/content?path=...`
  e `current` funziona come id del progetto attivo.
- **Un documento genera molte pagine**, tipizzate in entity / project / concept /
  stakeholder / source: una tipizzazione vicina a §5 del piano.
- **Accumula per collegamento, non per riscrittura:** un secondo documento sullo stesso
  evento non ha riscritto la pagina esistente, ha creato pagine nuove che la citano.
  Per sapere tutto su un'entita' un agente **deve seguire i link**.
- Il server **MCP usa stdio**, ma l'immagine contiene gia' l'SDK 1.29 con il trasporto
  Streamable HTTP: e' bastato un nostro file per metterlo in rete.
