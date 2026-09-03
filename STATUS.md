# STATUS — aggiornato 2026-09-03, sessione #2

## Dove siamo
llm_wiki gira su Railway con un **volume persistente su `/data`**, e la persistenza e'
verificata: dopo un redeploy l'app ha ritrovato il proprio `app-state.json`. La GUI e'
usabile da browser via noVNC, il canale di deposito documenti (`POST /clip`) risponde e
autentica. Manca solo la configurazione del progetto, che l'utente sta facendo nel VNC.
Nessun codice Python, nessun database.

Servizio: `llmwiki` nel progetto Railway `alluring-surprise`.
Dominio pubblico: riga `LLM_WIKI_BASE_URL` di `.env` (fuori da git).
GUI (noVNC): quel dominio + `/vnc/vnc.html`, password nella riga `VNC_PASSWORD`.

## In corso
- [ ] **S0b — si spingono documenti da fuori e la wiki li ingerisce da sola?**
      Tre criteri, tutti necessari, verificati da `deploy/llmwiki/acceptance_test.sh <id>`:
      1. **Push:** `POST /clip` accetta il documento. **Verificato:** risponde e autentica,
         manca solo `projectPath`. Script pronto: `scripts/push_document.mjs`.
      2. **Ingest automatico:** senza comandi manuali il clip watcher lo raccoglie e
         genera la pagina, con la finestra mai visibile. **E' l'incognita vera.**
      3. **Verifica:** la pagina compare in `GET /api/v1/projects/<id>/files`.
         Mai fidarsi della risposta del rescan (vincolo di §11 del piano).
      Manca solo il passo dell'utente: progetto su `/data/project` + chiave OpenRouter.

## Prossimi (in ordine)
- [ ] S3 Postgres+pgvector su Railway e `migrations/001_init.sql` con le 8 tabelle di §5.
- [ ] S1 Prime 10 pagine da documenti veri, per giudicare la qualita' in italiano.
- [ ] S2 Popolamento: 30-50 pagine, di cui 4-5 editoriali scritte dall'utente.
- [ ] S4 Ponte wiki -> Postgres (`kb/sync.py`).
- [ ] S5 Censimento Google Drive in `media_asset`.

## Fatto
- [x] S-1 Repository `newsroom`: struttura di §6, `.gitignore`, `.env.example`, `README.md`.
- [x] **S0a llm_wiki parte su Railway.** `/health` 200, token API attivo, API sotto `/api/v1`.
- [x] Vista remota della GUI via noVNC, protetta da password. Costo misurato ~60-90 MB.
- [x] **Volume da 5 GB su `/data`, e persistenza dimostrata dopo un redeploy.**
- [x] Dominio pubblico rimosso dai file versionati.

## Bloccato / da decidere con l'utente
- **Configurazione nel VNC:** progetto su `/data/project`, modello ed embedding OpenRouter.
  E' l'unica cosa che blocca S0b. Le chiavi le digita l'utente, non passano dalla chat.
- **Ruotare il token di sessione Railway** (`railway logout` + `railway login`): e' finito
  nella trascrizione di questa sessione. Non e' in git, ma va invalidato.
- **Documenti sorgente.** Ne esistono gia' di reali nel vault Obsidian di IRP
  (`00_Italian Ringside Promotion/`): 8 pagine e documenti veri in `raw/`. Contiene pero'
  dati personali e contrattuali, e il suo `project.md` vieta di esportarli senza richiesta
  esplicita. Serve il via libera dell'utente, e conviene partire dai non sensibili.
- **Piano B se S0b e' NO-GO:** §5 non prevede tabelle per le pagine wiki. Solo in caso di NO-GO.

## Decisioni prese in questa sessione
- **Embedding e modello entrambi su OpenRouter**, che ora espone `/api/v1/embeddings`
  compatibile OpenAI. Una chiave invece di due fornitori: meno superficie, meno da mantenere.
- **S0b riscritto in tre criteri espliciti** (push, ingest automatico, verifica), su
  richiesta dell'utente: il push da fuori era implicito nel piano, ora e' un criterio.
- `/data/progetto` rinominata `/data/project`: il codice sta in inglese.

## Trappole da non ripetere
- **`railway up` si lancia da `deploy/llmwiki/`**, mai dalla radice: railpack non trova
  il Dockerfile e muore in prepare. Il deploy attivo resta su, non viene sostituito.
- **Git Bash converte `/data`** in un percorso Windows: i comandi Railway con percorsi
  assoluti vogliono `MSYS_NO_PATHCONV=1`. Era questa la causa del panic su `volume add`.
- **`~/.railway/config.json` non si stampa:** contiene il token di sessione dell'account.

## Scoperte su llm_wiki 0.6.11, non presenti nel piano
- **Nessuna interfaccia via HTTP:** ogni percorso risponde JSON, il frontend vive nella
  webview di Tauri. E' il motivo per cui la GUI da remoto richiede un VNC.
- Le API di lettura stanno sotto **`/api/v1`**; `POST /clip` sta invece **sulla radice**,
  e accetta `projectPath` nel corpo della richiesta.
- nginx instrada verso il clip server solo `/clip` e `/clips/`: `POST /project` esiste
  ma non e' raggiungibile. Una riga di nginx, da aggiungere se servira'.
- `authRequired` e' **true** di default; `mcpEnabled` e' **false** e va acceso quando
  servira' agli agenti.
