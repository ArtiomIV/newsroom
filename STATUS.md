# STATUS — aggiornato 2026-09-02, sessione #1

## Dove siamo
Il repository esiste: `redazione`, inizializzato con la struttura di §6 del piano, primo
commit fatto. Il piano tecnico e' stato spostato in `docs/`. Sono scritti e versionati i
file di deploy di llm_wiki (Dockerfile, entrypoint, nginx, test di accettazione), ma
**nulla e' ancora stato deployato**: manca l'accesso a Railway. Nessun codice Python,
nessun servizio attivo, nessun database.

## In corso
- [ ] **S0a — llm_wiki parte su Railway?**
      Deploy dell'immagine e misura del consumo di memoria, senza `app-state.json`.
      Completo quando: `GET /health` risponde 200 dal dominio Railway **e** abbiamo la
      cifra di RAM stabile a riposo, letta dai log `[memoria]` dell'entrypoint.
      Bloccato su: accesso a Railway (token per la CLI, oppure deploy manuale da parte
      dell'utente e dominio comunicato).

## Prossimi (in ordine)
- [ ] S0b Test di accettazione completo (§S0.6 punti 2 e 3): deposito un documento e
      verifico che la pagina compaia. E' la domanda vera: l'ingest gira a finestra invisibile?
      Completo quando: il test stampa GO oppure NO-GO. Richiede `app-state.json`.
- [ ] S1 llm_wiki sul PC, progetto configurato, 10 pagine da documenti veri.
      Produce `app-state.json`, che sblocca S0b. Richiede la scelta dell'endpoint di embedding.
- [ ] S3 Postgres+pgvector su Railway e `migrations/001_init.sql` con le 8 tabelle di §5.
- [ ] S2 Popolamento: 30-50 pagine, di cui 4-5 editoriali scritte dall'utente.
- [ ] S4 Ponte wiki -> Postgres (`kb/sync.py`).
- [ ] S5 Censimento Google Drive in `media_asset`.

## Bloccato / da decidere con l'utente
- **Accesso a Railway.** Blocca S0a, cioe' il task in corso. E' la cosa che serve adesso.
- **Endpoint di embedding** (§12.1). Blocca S1, che produce `app-state.json`, che blocca S0b.
- **Documenti sorgente** per `raw/sources/` (§12.4). Servono a S1 e S2.
- **Piano B se S0 e' NO-GO:** §5 non prevede nessuna tabella per le pagine wiki ne' alcuna
  colonna `vector`, malgrado pgvector sia nello stack. Se llm_wiki non gira 24/7, il
  criterio 4 di §10 (ricerca in italiano) non e' soddisfacibile. Da riprendere solo in caso di NO-GO.

## Decisioni prese in questa sessione
- Repository chiamato **`newsroom`** e non `boxing-agents`: il nome del piano cabla la
  nicchia nel progetto, mentre il piano stesso dice che il pugilato e' la prima istanza,
  non il prodotto. "Newsroom" descrive cosa fa il sistema — curare, scrivere, approvare,
  pubblicare — e regge se domani la nicchia cambia.
- **S0 spezzato in S0a e S0b.** Il piano lo dava come primo task, ma dipende da
  `app-state.json`, che esce da S1, a sua volta bloccato dalla scelta dell'embedding. S0a
  isola la parte avviabile oggi e chiude due dei tre rischi piu' probabili di §S0.7.
- URL del `.deb` trovato e verificato (HTTP 200), tag `v0.6.11`: il punto §12.2 non e' piu'
  un blocco. Sta in `.env.example` e come default nel Dockerfile.
- **Nessuna soglia fissata** su memoria e storage: S0a misura, la decisione economica
  la prende l'utente davanti al numero reale.
- Aggiunto `.gitattributes`: entrypoint e Dockerfile devono restare LF anche su Windows,
  altrimenti il container muore all'avvio senza un errore comprensibile.
- Due scostamenti dal Dockerfile/entrypoint di §S0.1-S0.2, entrambi al servizio del test:
  attesa attiva su Xvfb al posto di `sleep 2`, e un campionamento della memoria ogni 30s.
- **Lingua, regola dell'utente:** tutto il codice in inglese — nome del repository,
  identificatori, commenti, `README.md`, descrizione su GitHub. In italiano restano solo
  i documenti di lavoro. `CLAUDE.md` §2 diceva l'opposto ("commenti in italiano") ed e'
  stato corretto: una regola contraddittoria avrebbe sviato ogni sessione futura.
- **Railway: si usa un project token**, non un account token (§3 di `CLAUDE.md`, minimo
  privilegio). Vive in `.env`, mai in chat, mai in git.
- **Per S0a non serve GitHub:** `railway up` carica la cartella locale. Il collegamento
  a GitHub si fa dopo, quando il redeploy automatico varra' piu' dell'attrito.
