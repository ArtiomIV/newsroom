# STATUS — aggiornato 2026-09-02, sessione #1

## Dove siamo
Non esiste ancora codice. Il repository non è inizializzato: in cartella ci sono solo
`CLAUDE.md`, `M0_PIANO_TECNICO.md` (che dovrebbe stare in `docs/`) e `Ingresso/`.
La struttura di §6 del piano — `config/`, `migrations/`, `kb/`, `collectors/`, `storage/`,
`scripts/`, `tests/` — è ancora tutta da creare. Nessun servizio è attivo su Railway.

## In corso
- [ ] Nessun task ancora aperto: il primo va scelto con l'utente (sessione #1 in corso).

## Prossimi (in ordine)
- [ ] S-1 Fondamenta repo: `git init`, struttura §6, `.gitignore`, `.env.example`, `README.md`.
      Completo quando: `git log` mostra il primo commit e l'albero rispecchia §6.
- [ ] S3 Postgres su Railway + `migrations/001_init.sql` (8 tabelle di §5) + `kb/db.py`.
      Completo quando: le migrazioni girano due volte di fila senza errori e `\dt` mostra 8 tabelle.
- [ ] S1 llm_wiki sul PC, progetto configurato, 10 pagine da documenti veri.
      Completo quando: esistono 10 pagine in italiano giudicate corrette dall'utente.
- [ ] S0 llm_wiki su Railway (Dockerfile + entrypoint + nginx) e test di accettazione §S0.6.
      Completo quando: il punto 3 del test mostra la pagina comparsa, oppure è dichiarato NO-GO.
- [ ] S4 Ponte wiki -> Postgres (`kb/sync.py`).
- [ ] S5 Censimento Google Drive in `media_asset`.

## Bloccato / da decidere con l'utente
- **Endpoint di embedding** (§12.1). Blocca S1, che a sua volta produce `app-state.json`,
  che blocca S0. È la decisione con più cose a valle: serve per prima.
- **URL del `.deb`** di llm_wiki dalla pagina Releases (§12.2). Serve al Dockerfile di S0.
- **`app-state.json`** in base64 come variabile d'ambiente (§12.3). Esce da S1.
- **Documenti sorgente** per `raw/sources/` (§12.4). Servono a S1 e S2.
- **Piano B se S0 è NO-GO:** il piano dice "la wiki interrogabile dagli agenti è Postgres",
  ma §5 non ha nessuna tabella per le pagine wiki né alcuna colonna `vector`. Da decidere.

## Decisioni prese in questa sessione
- Creati `STATUS.md` e `LOG.md` mancanti, come primo atto della sessione (CLAUDE.md §5).
