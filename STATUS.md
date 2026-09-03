# STATUS — aggiornato 2026-09-03, sessione #2

## Dove siamo
**S0 e' chiuso con GO.** llm_wiki gira su Railway con volume persistente, riceve documenti
via `POST /clip` da fuori e **li ingerisce da solo, a finestra mai visibile**. Il rischio
principale del piano non si e' materializzato: llm_wiki e' il motore della wiki, 24/7.
Modello ed embedding passano da OpenRouter; la ricerca risponde in modalita' hybrid, con
risultati vettoriali e di grafo. Nel progetto ci sono 13 pagine generate da un solo
documento reale. Nessun codice Python, nessun database: quelli iniziano ora.

Servizio: `llmwiki` nel progetto Railway `alluring-surprise`.
Dominio pubblico: riga `LLM_WIKI_BASE_URL` di `.env` (fuori da git).
GUI (noVNC): quel dominio + `/vnc/vnc.html`, password nella riga `VNC_PASSWORD`.
Progetto wiki: `italiantRingsidePromotion_LLMWIKI`, id `8251c3b0-2e06-4f44-a514-a949a7966535`,
cartella `/data/project/italiantRingsidePromotion_LLMWIKI`.

## In corso
- [ ] **S6 Server MCP raggiungibile via HTTP.**
      Il server MCP incluso in llm_wiki parla solo stdio e non e' esponibile (verificato:
      nessuna porta MCP in ascolto nel container). Dentro l'immagine ci sono pero' gia'
      il server compilato, Node 18 e l'SDK MCP 1.29 con `streamableHttp.js`: basta un
      nostro file che usi quel trasporto e avvii il server ufficiale come processo figlio.
      Nessuna modifica a llm_wiki, nessuna dipendenza nuova.
      Completo quando, in quest'ordine:
      1. `POST /mcp` con `initialize` restituisce un `Mcp-Session-Id`;
      2. `tools/list` elenca gli strumenti del server ufficiale;
      3. una chiamata a uno strumento restituisce dati veri dalla wiki;
      4. senza `MCP_TOKEN` valido la risposta e' 401 e il server non parte se la
         variabile e' vuota (stessa regola del VNC);
      5. un altro documento IRP entra in wiki e lo si verifica **passando da MCP**.
- [ ] **S1 Qualita' delle pagine in italiano.** Il primo documento vero ha prodotto 13
      pagine e un grafo di 17 nodi / 49 archi. Completo quando l'utente ha letto le pagine
      e detto se il livello e' accettabile, e quando sappiamo **quanto e' costata**
      l'ingestione su OpenRouter: e' il primo dato di spesa reale sul budget 40-60 EUR.

## Prossimi (in ordine)
- [ ] S2 Popolamento: 30-50 pagine, di cui 4-5 editoriali scritte dall'utente.
- [ ] S3 Postgres+pgvector su Railway e `migrations/001_init.sql` con le 8 tabelle di §5.
- [ ] S4 Ponte wiki -> Postgres (`kb/sync.py`): solo anagrafica, per scelta di §9 del piano.
- [ ] S5 Censimento Google Drive in `media_asset`.
- [ ] Skill per gli agenti: quella ufficiale e' cablata su `127.0.0.1`, va ripuntata sul
      nostro dominio. Oppure server MCP locale con `LLM_WIKI_API_BASE_URL`.

## Fatto
- [x] S-1 Repository `newsroom` con la struttura di §6.
- [x] S0a llm_wiki parte su Railway, `/health` 200, API sotto `/api/v1`.
- [x] Vista remota della GUI via noVNC, protetta da password.
- [x] Volume da 5 GB su `/data`, persistenza dimostrata dopo un redeploy.
- [x] **S0b GO:** push da fuori, ingestione automatica headless, pagina verificata.
- [x] Ricerca ibrida funzionante: token + vettori + grafo.

## Bloccato / da decidere con l'utente
- **Costo dell'ingestione:** da leggere sul cruscotto OpenRouter. Serve prima di S2, o
  popoliamo 50 pagine senza sapere quanto costano.
- **Documenti sensibili del vault IRP** (contratti, schede atleta): restano fuori finche'
  l'utente non decide come trattarli. Depositata solo la panoramica stagione.
- **Nome del progetto:** `italiantRingsidePromotion_LLMWIKI` ha una `t` di troppo.
  Rinominarlo ora costa poco, con 50 pagine dentro costa di piu'.

## Decisioni prese in questa sessione
- **Embedding e modello entrambi su OpenRouter** (`/api/v1/embeddings` compatibile OpenAI).
- **S0b riscritto in tre criteri espliciti**: push, ingestione automatica, verifica.
- `/data/progetto` rinominata `/data/project`: il codice sta in inglese.
- Il CSS delle presentazioni Marp non si manda all'LLM: si spediscono solo i contenuti.

## Trappole da non ripetere
- **Modello non configurato = guasto identico a una WebView morta.** Il rescan risponde
  `ok: true` con la coda vuota e i log non mostrano errori. Prima di diagnosticare
  l'ingestione, si controlla la configurazione del modello.
- **`railway up` si lancia da `deploy/llmwiki/`**, mai dalla radice.
- **Git Bash converte `/data`** in un percorso Windows: serve `MSYS_NO_PATHCONV=1`.
- **`~/.railway/config.json` non si stampa:** contiene il token di sessione dell'account.

## Scoperte su llm_wiki 0.6.11, non presenti nel piano
- **Nessuna interfaccia via HTTP:** il frontend vive nella webview di Tauri, da cui il VNC.
- `POST /clip` sta **sulla radice** e accetta `projectPath` nel corpo; le letture stanno
  sotto `/api/v1`. L'unica scrittura e' `POST /api/v1/projects/<id>/sources/rescan`.
- **Il contenuto di una pagina si legge** da `GET /api/v1/projects/<id>/files/content?path=...`,
  e `current` funziona come id del progetto attivo. Avevo scritto il contrario dopo aver
  sondato le forme sbagliate: la rotta e' quella usata dalla skill ufficiale.
- **Un documento genera molte pagine:** la panoramica IRP ne ha prodotte 13, tipizzate in
  entity / project / concept / stakeholder / source. La tipizzazione e' vicina a §5.
- Il server **MCP usa stdio, non una porta**: non e' esponibile: si esegue accanto al
  client puntandolo altrove con `LLM_WIKI_API_BASE_URL`.
