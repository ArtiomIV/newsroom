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

## Prossimi (in ordine)
- [ ] S2 Popolamento: 30-50 pagine, di cui 4-5 editoriali scritte dall'utente.
- [ ] S3 Postgres+pgvector su Railway e `migrations/001_init.sql` con le 8 tabelle di §5.
- [ ] S4 Ponte wiki -> Postgres (`kb/sync.py`): solo anagrafica, per scelta di §9.
- [ ] S5 Censimento Google Drive in `media_asset`.
- [ ] Skill HTTP per i client che non parlano MCP: quella ufficiale ha `BASE` cablato su
      `127.0.0.1`. Il token lo legge gia' dall'ambiente: e' una riga da cambiare.
- [ ] Lettura della wiki da browser senza VNC: sincronizzare i markdown fuori dal volume,
      non costruire un frontend. Il frontend di llm_wiki usa l'IPC di Tauri e in un
      browser non funziona.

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
