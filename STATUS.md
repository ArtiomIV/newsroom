# STATUS — aggiornato 2026-09-02, sessione #1

## Dove siamo
Repository `newsroom` inizializzato, otto commit. **S0a e' passato: llm_wiki gira su
Railway.** L'app parte sotto schermo virtuale, entrambi i server interni rispondono, il
dominio pubblico funziona, l'autenticazione e' attiva, e la GUI e' usabile da browser via
noVNC. Consumo a riposo **613 MB** con il VNC acceso, 520-560 senza: molto sotto la stima
di 1-2 GB del piano. Nessun codice Python, nessun database, nessun progetto configurato
dentro llm_wiki.

Servizio: `llmwiki` nel progetto Railway `alluring-surprise` (b4ede515).
Dominio pubblico: riga `LLM_WIKI_BASE_URL` di `.env` (fuori da git).
GUI (noVNC): quel dominio + `/vnc/vnc.html`, password nella riga `VNC_PASSWORD`.

## In corso
- [ ] **S0b — si spingono documenti da fuori e la wiki li ingerisce da sola?**
      E' la domanda vera di tutto il task S0, e l'unica che S0a non poteva toccare.
      Tre criteri, tutti e tre necessari, verificati da
      `deploy/llmwiki/acceptance_test.sh <project_id>`:
      1. **Push:** `POST /clip` da fuori accetta il documento. **Gia' verificato oggi:**
         la rotta esiste e risponde, con `projectPath` mancante come unico ostacolo.
      2. **Ingest automatico:** senza nessun comando manuale, il clip watcher lo raccoglie
         e llm_wiki genera la pagina, con la finestra mai visibile.
      3. **Verifica:** la pagina compare davvero in `GET /api/v1/projects/<id>/files`.
         Mai fidarsi della risposta del rescan (vincolo di §11 del piano).
      Serve, in quest'ordine: volume su `/data`, endpoint di embedding + chiave del
      modello, progetto configurato (nel VNC, o via `projectPath` nel corpo del clip).

## Prossimi (in ordine)
- [ ] S3 Postgres+pgvector su Railway e `migrations/001_init.sql` con le 8 tabelle di §5.
- [ ] S1 Prime 10 pagine da documenti veri, per giudicare la qualita' in italiano.
      Non produce piu' `app-state.json` come prerequisito di S0b: si puo' fare dopo.
- [ ] S2 Popolamento: 30-50 pagine, di cui 4-5 editoriali scritte dall'utente.
- [ ] S4 Ponte wiki -> Postgres (`kb/sync.py`).
- [ ] S5 Censimento Google Drive in `media_asset`.

## Fatto
- [x] S-1 Repository `newsroom`: struttura di §6, `.gitignore`, `.env.example`,
      `.gitattributes`, `README.md` in inglese, piano tecnico in `docs/`.
- [x] **S0a llm_wiki parte su Railway.** Build al primo colpo, app avviata sotto Xvfb,
      `/health` 200, token API attivo, `/api/v1/projects` risponde autenticato.
- [x] Vista remota della GUI via noVNC su `/vnc/vnc.html`, protetta da password.
      Costo misurato: ~60-90 MB, sotto 1 $/mese. Il server VNC non parte se
      `VNC_PASSWORD` e' vuota, e la porta VNC non esce mai da localhost.
      Corretto l'instradamento di `/websockify`, senza il quale il client non si collegava.

## Bloccato / da decidere con l'utente
- **Volume su `/data`, da creare dalla dashboard** (servizio `llmwiki` → Settings →
  Volumes → Add Volume → `/data`). La CLI 5.48.0 va in panic su `railway volume add`
  (`volume.rs:836`, unwrap su None). **E' diventato urgente:** ora la configurazione si fa
  dentro il VNC e finisce su `/data`, che senza volume vive nel container e sparisce al
  primo redeploy. Va fatto PRIMA di configurare, o si butta via il lavoro.
- **Endpoint di embedding** (§12.1). Serve per completare la configurazione di llm_wiki,
  quindi per S0b. llm_wiki non include nessun modello e vuole un endpoint compatibile
  OpenAI; Ollama in locale non e' raggiungibile dal container. L'utente ha chiesto il
  confronto delle opzioni: **da preparare alla prossima sessione**.
- **Documenti sorgente** per `raw/sources/` (§12.4). Servono a S1 e S2.
- **Piano B se S0b e' NO-GO:** §5 non prevede tabelle per le pagine wiki ne' colonne
  `vector`. Da riprendere solo in caso di NO-GO.

## Decisioni prese in questa sessione
- Repository **`newsroom`** invece di `boxing-agents`: il nome del piano cabla la nicchia,
  mentre il piano stesso dice che il pugilato e' la prima istanza, non il prodotto.
- **S0 spezzato in S0a e S0b.** Il piano lo dava come primo task, ma dipendeva da
  `app-state.json`, che esce da S1. La divisione ha permesso di chiudere due dei tre
  rischi di §S0.7 senza aspettare nulla dall'utente. E' stata la scelta giusta.
- **Il VNC ha reso obsoleta la procedura di §S0.4.** Il piano prescriveva di configurare
  sul PC, esportare `app-state.json` e caricarlo in base64, perche' "su Railway la GUI non
  la vedi". Ora la si vede: si configura direttamente li'. Cade la catena
  embedding → S1 → app-state.json → S0b, e resta embedding → configurazione → S0b.
  E' un effetto collaterale non previsto di una richiesta nata come diagnostica.
- **Lingua:** tutto il codice in inglese, documenti di lavoro in italiano. `CLAUDE.md` §2
  diceva l'opposto ed e' stato corretto.
- **Railway con project token**, non account token (minimo privilegio). Deploy con
  `railway up` dalla cartella locale, senza GitHub: durante un esperimento a tentativi il
  collegamento a GitHub sarebbe solo attrito. Si aggiunge quando servira' il redeploy automatico.
- **Nessuna soglia preventiva** su memoria e storage, per scelta dell'utente: si misura.
- **VNC accettato con il rischio dichiarato:** desktop interattivo esposto su internet,
  su una sessione che conterra' le API key. Mitigato con password obbligatoria (senza,
  il server non parte) e porta VNC confinata a localhost. Per disattivarlo bastera'
  cancellare `VNC_PASSWORD` da Railway e riavviare.

## Scoperte su llm_wiki 0.6.11, non presenti nel piano
- **Nessuna interfaccia via HTTP.** Ogni percorso risponde JSON, anche `/index.html`: il
  frontend vive dentro la webview di Tauri e non e' servito sulla rete. E' il motivo per
  cui vedere la GUI da remoto richiede per forza un VNC.
- Le API di lettura stanno sotto **`/api/v1`**, non sulla radice. `/health` risponde su
  entrambi. `deploy/llmwiki/acceptance_test.sh` e' stato corretto di conseguenza.
- `authRequired` e' **true di default**: senza `LLM_WIKI_API_TOKEN` ogni endpoint utile
  risponde 401. Il token e' impostato su Railway e in `.env`.
- `mcpEnabled` e' **false**: il server MCP citato in §2 del piano va abilitato, non e'
  attivo di default. Da verificare quando servira'.
