# STATUS — aggiornato 2026-09-10, sessione #11

## Dove siamo
**La wiki IRP in locale e' completa e pulita: 83 pagine, zero nodi isolati**, zero rinvii
rotti, zero collegamenti con la cartella davanti, zero `related` malformati, zero slug
doppi, zero pagine raggiungibili solo dall'indice. Le nove risposte dell'utente sono dentro, **undici domande sono chiuse davvero** —
risposta portata nella pagina che serve e pagina della domanda tolta — e **ne resta una**,
quella sui titoli di Gloves of Glory 5 e 6, che si risolve quando i match-up saranno
finalizzati.

**Il server e' indietro:** ha ancora 79 pagine, di cui tre spurie. **Il pacchetto giusto e'
gia' sul volume**, caricato a fine sessione: mancano solo i cinque comandi dalla console del
container, che li lancia l'utente.

**Il sapere operativo su llm_wiki non sta piu' qui:** e' in `docs/OPERATIVO_LLM_WIKI.md` —
procedura di trasferimento, come si aggiorna la wiki, come lavora l'ingestione, le trappole.

## In corso
- [ ] **S21 Ritrasferire IRP sul server — il pacchetto e' pronto sul volume.**
      `/data/irp.tar.gz`, **46.415.717 byte**, hash
      `4f260addbb62b0ebe9ca82ea27419046b396998f2990bb69b0172194e7e6b8bc`, 83 pagine dentro,
      con le correzioni su Gloves of Glory 5 e 6. **Ha sostituito un archivio precedente
      (`28d4c8f5…`) che conteneva le date sbagliate: quello non esiste piu'.**
      *Restano i cinque comandi dalla console del container* — verifica dell'hash, estrazione
      in `/data/.staging`, conteggio a 83, `rm` + `mv`, pulizia — descritti in
      `docs/OPERATIVO_LLM_WIKI.md`. Li lancia l'utente: il token di progetto non apre la shell.
      **Da verificare per prima cosa alla ripresa:** se l'utente abbia gia' estratto qualcosa,
      guardando cosa c'e' in `/data/project/italianRingsidePromotion_LLMWIKI`.
      *Chiuso quando:* 83 pagine sul server, dimensioni identiche file per file, grafo
      identico nelle due direzioni, quattro ricerche identiche.

## Prossimi (in ordine)
- [ ] **S9 Verifica della qualita' in italiano.** *E' il criterio 1 di chiusura di M0.*
- [ ] **S15 Backup della wiki, automatizzato.** **L'utente ha deciso il 10 settembre 2026 di
      rimandare la parte git: si fa, ma non adesso.** Oggi la storia della wiki vive in
      quattro istantanee compresse e nelle annotazioni dentro le pagine — leggibile, ma non
      navigabile file per file. Due livelli: le pagine markdown in git, la
      cartella intera in istantanee compresse fuori da git — sono l'unico modo di ripristinare
      **senza rifare l'embedding**. In questa sessione le istantanee manuali hanno salvato il
      lavoro due volte. *Chiuso quando:* uno script fa entrambe e **un ripristino e' stato
      provato davvero**.
- [ ] **S17 Ripulire NewBoxe dai dati inventati.** Il documento correttivo
      `raw/sources/2026-09-09_R1_Aggiornamento-NewBoxe2010.md` **l'ho scritto io con dati
      verosimili ma falsi** (19 settembre, Antenna Tre, Luca Bortolato, 140 iscritti,
      Preganziol, presenza di Stecca). Sono in wiki con date e fonti, indistinguibili dai veri.
      **Il palmares di Stecca invece e' reale.** *Come:* ripristinare
      `01_NewBoxe 2010/_istantanee/2026-09-09_nb-prima-del-correttivo.tar.gz`.
      *Chiuso quando:* nessuna pagina NB cita quel documento.
- [ ] **S22 Un progetto sacrificabile sul server**, per sondare rotte che scrivono senza
      toccare la produzione. Serve anche per provare le leve sulla velocita' dell'ingestione.
- [ ] **S13 Skill su Claude Cowork.** Ostacolo rimosso: il bridge accetta il token come
      `x-api-key`. *Resta:* la domanda vera da Cowork.
- [ ] **S14 Secondo progetto in locale (palestra).** Va creato dalla GUI.
- [ ] **S1 Costo reale dell'ingestione** su `openrouter.ai/activity`. *Serve:* solo l'utente.
- [ ] **S2 Pagine editoriali:** tono dei tre brand, glossario, cosa non si dice mai.
- [ ] **S3 Postgres+pgvector su Railway**, poi **S4** ponte wiki verso Postgres, poi **S5**
      censimento Google Drive in `media_asset`.

## Bloccato / da decidere con l'utente
- **Ruotare la chiave OpenRouter.** Sta in chiaro in `app-state.json` ed e' finita nella
  trascrizione di questa sessione.
- **Ruotare il token di sessione Railway** (`railway logout` / `login`): e' nella trascrizione
  della sessione #2.
- **La sede legale di IRP: Codevigo o Verona?** Stessa P.IVA, quindi una sola societa'.
  `purpose.md` dice Codevigo, una visura del luglio 2026 dice Verona. **Lo sa la promotion.**
- **Il record di Miguel Galvan a GoG1.** La promotion dice 5-0 tutte per KO; il sito ufficiale
  dice **5-2 con 2 KO**; le cronache dicono solo "imbattuto". Da chiarire.
- **Il record di Angelo va ridatato a ogni cambio.** Oggi **11-0-0, 8 KO**. Dopo Amsterdam del
  12 ottobre 2026 va aggiornato subito. **Il sito ufficiale e' fermo a 10-0-0, 7 KO.**
- **Due cose da sistemare sul sito della promotion:** il campo del titolo del main event di
  Gloves of Glory 4 e' vuoto, e i record del roster sono indietro.
- **Gli ascolti TV non esistono e non esisteranno:** la RAI non fornisce i dati alla
  promotion. Non e' una domanda aperta, e' un limite noto.
- **`allowLanAccess` e' acceso** e l'app ascolta su `0.0.0.0`. Rischio basso, ma niente ha
  bisogno della LAN.
- **`/data/progetto`**, cartella vuota dalla sessione #2, e' ancora sul volume.
- **Documenti sensibili del vault IRP** (contratti, schede atleta): restano fuori.
- **Le tre aziende sponsor nuove non sono confermate da nessuno**: ragione sociale, sedi e
  attivita' vengono da fonti pubbliche esterne del 9 settembre 2026, non dalla promotion ne'
  dalle aziende. **Non si usano in materiale formale** — brand kit, presentazioni, pitch —
  finche' non le conferma qualcuno. *Da fare subito dopo il trasferimento:* la cautela e'
  scritta nelle schede di [[termoidraulica-cappellato]] e [[aircorporate]] ma **manca in
  quella di CardTrader Zero**.

## I due anelli che solo il fork puo' chiudere
- [ ] **S23 Risolvere le segnalazioni da fuori.** Un agente le **legge** ma non puo' chiuderle:
      i tre bottoni vivono solo nella GUI. Stessa cosa per le domande, che il modello non
      chiude mai da solo. *Fino al fork:* le chiude una persona o uno script nostro.
- [ ] **S24 Lanciare il Wiki Lint da fuori.** Oggi parte da solo e non si puo' invocare.
      Renderlo lanciabile significa poterlo eseguire **quando decidiamo noi** invece di
      subirlo — e il Lint **cancella pagine e scioglie collegamenti** per conto suo.

**Finche' S23 e S24 non ci sono, il Curatore notturno puo' solo aggiungere fatti con la
fonte, mai cambiarne di esistenti.** E' la limitazione che rende il sistema sicuro da
lasciare acceso.

## Fatto
- [x] **S25 Le nove risposte dell'utente sono in wiki.** Corretti in `purpose.md` i due punti
      che dicevano il falso (il claim delle 10 societa' FPI e' **vero**; gli sponsor
      principali sono **cinque**). Consuntivo dei quattro gala match per match, WBC
      Mediterraneo al posto del WBC International, Roma e Milano qualificate come eventi non
      IRP, Mediaset declassato a partner possibile, rotta balcanica dalle due interviste
      pubbliche, EBU Silver riportato a possibilita'. **Otto domande chiuse, quattro restano.**
- [x] **S19 + S20 Regola anti-doppione su IRP, e domande chiuse davvero.**
- [x] **S18 `/clip` deposita ma non riusa mai un nome file:** un agente remoto puo' solo
      aggiungere, mai correggere.
- [x] **Due decisioni scritte in wiki** (`wiki/decisions/`, che era vuota): priorita' delle
      fonti IRP, e come si qualifica un evento fra gala proprio, co-organizzato e trasferta.
- [x] **I tre controlli d'integrita' sono uno script**, `scripts/check_wiki_integrity.mjs`.
- [x] **S8 Wiki costruita, alleggerita, trasferita e verificata** pagina per pagina.
- [x] **S16 Deep Research acceso.** Scrive le risposte in `queries/` invece che in `synthesis/`.
- [x] **S6 MCP via HTTP**, **S12 skill e collegamento per gli agenti**, **S7 / S10 / S11
      progetto sul server** con lettura verificata dalle due parti.
- [x] **S-1 / S0a / S0b** repository, llm_wiki su Railway, volume persistente, VNC protetto,
      ingestione headless verificata.

## Decisioni prese in questa sessione
- **Una regola scritta in un posto solo non regge.** Provate quattro trappole sulla wiki:
  hanno tenuto le due scritte in **due pagine diverse** (la regola e la fonte che la ripete),
  e' caduta quella che stava solo nella scheda della promotion. Da qui le due regole nuove in
  `schema.md` e la tabella di precedenza in `purpose.md`.
- **Le pagine si possono cancellare**, purche' si tolgano prima tutti i rinvii: fatto cosi' il
  Lint non scioglie niente. E **non lasciano vettori orfani** — verificato su otto pagine.
- **L'istantanea si prende prima di ogni cancellazione**, non solo prima delle ingestioni.
- **Il sito ufficiale della promotion e' una fonte di prima mano** per card ed esiti, ma non
  per record e sponsor: la regola sta in `wiki/decisions/001-priorita-delle-fonti-irp.md`.
- **Niente ottimizzazioni sulla velocita' dell'ingestione adesso.** Le tre leve sono note e si
  provano su un progetto sacrificabile, misurando prima e dopo.
- **`STATUS.md` torna a essere lo stato.** Il sapere operativo e' in
  `docs/OPERATIVO_LLM_WIKI.md`, la storia in `LOG.md`.

## Riferimenti
**Due repository, e la separazione e' voluta:** `ArtiomIV/newsroom` **privato** — contiene
materiale commerciale della promotion, non diventa pubblico — con branch `main` e `dev`;
`ArtiomIV/llm-wiki-skill` **pubblico**, solo i tre file della skill piu' un README, perche'
gli agenti possano scaricarla senza credenziali. **Li' dentro non entra mai nulla di
specifico del progetto.**

Servizio `llmwiki` nel progetto Railway `alluring-surprise`, volume `llmwiki-volume-WiXM` su
`/data`. Dominio, password VNC e token in `.env`, fuori da git.
**Progetto buono:** `italianRingsidePromotion_LLMWIKI`, id
`560c9828-ab67-423e-b09c-903fb2d6f2f0`, in locale sotto
`Desktop/Progetti/00_Italian Ringside Promotion/`, sul server in
`/data/project/italianRingsidePromotion_LLMWIKI`. **L'id viaggia con la cartella.**

**Embedding, il vincolo duro, identico sulle due macchine:**
`https://openrouter.ai/api/v1/embeddings`, `text-embedding-3-small`. Se cambiano endpoint o
modello, l'indice trasferito non serve piu'.
