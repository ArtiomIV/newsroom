# STATUS — aggiornato 2026-09-02, sessione #1

## Dove siamo
Repository `newsroom` inizializzato, quattro commit. **S0a e' passato: llm_wiki gira su
Railway.** L'app parte sotto schermo virtuale, entrambi i server interni rispondono, il
dominio pubblico e' attivo e l'autenticazione funziona. E' raggiungibile anche la GUI, via
noVNC su `/vnc/vnc.html`. Consumo a riposo **613 MB** con il VNC acceso, 520-560 senza:
molto sotto la stima di 1-2 GB del piano. Restano aperte le due incognite che solo S0b
puo' sciogliere: se l'ingest gira davvero a finestra invisibile, e quanta memoria serve
con un progetto caricato. Nessun codice Python, nessun database.

Servizio: `llmwiki` nel progetto Railway `alluring-surprise` (b4ede515).
Dominio: https://llmwiki-production-208c.up.railway.app

## In corso
- [ ] **S0b — l'ingest gira a finestra invisibile?**
      E' la domanda vera di tutto il task S0, e l'unica che S0a non poteva toccare.
      Completo quando: `deploy/llmwiki/acceptance_test.sh <project_id>` stampa GO o NO-GO.
      Bloccato su: `app-state.json`, che esce da S1.

## Prossimi (in ordine)
- [ ] S1 llm_wiki sul PC, progetto configurato, 10 pagine da documenti veri.
      Produce `app-state.json`, che sblocca S0b. Richiede la scelta dell'endpoint di embedding.
- [ ] S3 Postgres+pgvector su Railway e `migrations/001_init.sql` con le 8 tabelle di §5.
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

## Bloccato / da decidere con l'utente
- **Endpoint di embedding** (§12.1). Blocca S1, che produce `app-state.json`, che blocca S0b.
  E' l'unica cosa che tiene fermo il task in corso.
- **Volume persistente su `/data`:** da creare a mano dalla dashboard Railway. La CLI 5.48.0
  va in panic su `railway volume add` (`volume.rs:836`, unwrap su None). Non blocca S0b —
  senza volume lo stato viene riseminato a ogni avvio da `LLM_WIKI_STATE_B64` — ma le
  pagine scritte dagli agenti andrebbero perse a ogni riavvio.
- **Documenti sorgente** per `raw/sources/` (§12.4). Servono a S1 e S2.
- **Piano B se S0b e' NO-GO:** §5 non prevede tabelle per le pagine wiki ne' colonne
  `vector`. Da riprendere solo in caso di NO-GO.

## Decisioni prese in questa sessione
- Repository **`newsroom`** invece di `boxing-agents`: il nome del piano cabla la nicchia,
  mentre il piano stesso dice che il pugilato e' la prima istanza, non il prodotto.
- **S0 spezzato in S0a e S0b.** Il piano lo dava come primo task, ma dipendeva da
  `app-state.json`, che esce da S1. La divisione ha permesso di chiudere oggi due dei tre
  rischi di §S0.7 senza aspettare nulla dall'utente. E' stata la scelta giusta.
- **Lingua:** tutto il codice in inglese, documenti di lavoro in italiano. `CLAUDE.md` §2
  diceva l'opposto ed e' stato corretto.
- **Railway con project token**, non account token (minimo privilegio). Deploy con
  `railway up` dalla cartella locale, senza GitHub: durante un esperimento a tentativi il
  collegamento a GitHub sarebbe solo attrito. Si aggiunge quando servira' il redeploy automatico.
- **Nessuna soglia preventiva** su memoria e storage, per scelta dell'utente: si misura.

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
