# STATUS — aggiornato 2026-09-08, sessione #8

## Dove siamo
**S8 e' chiuso: la wiki e' costruita, alleggerita e sul server, verificata pagina per
pagina.** 76 pagine (36 entita', 10 domande, 8 progetti, 8 fonti, 7 concetti, 4 sintesi),
**66 nodi e 309 archi identici ai due lati**, dimensioni identiche file per file, quattro
ricerche identiche. Sul server ci sono anche **gli otto PDF sorgente**, e non hanno fatto
partire nessuna ingestione.

**Il trasferimento ha una procedura, ed e' l'unica che regge:** un archivio solo, caricato
come file singolo, estratto fuori dall'albero dei progetti e messo in posizione con un `mv`.
Il perche' sta nella sezione qui sotto, ed e' costato una sessione intera scoprirlo.

**Prossimo:** S9, la verifica di qualita' in italiano, che e' il criterio 1 di chiusura
di M0.

## Il trasferimento sul server — LA procedura, e perche' e' questa

**La regola da cui discende tutto: l'app non deve MAI vedere una wiki a meta'.** Il progetto
sul server e' quello **attivo**; se i file arrivano uno alla volta, in quella finestra l'app
**scioglie i collegamenti verso le pagine che ancora non ci sono e riscrive i markdown su
disco**. Il danno resta anche quando le pagine mancanti arrivano dopo. E' successo davvero
nella sessione #8: 15 pagine riscritte, 103 archi persi.

Da qui: **si trasferisce un archivio solo e lo si mette in posizione con un `mv`**, che
dentro la stessa filesystem e' un rename istantaneo.

1. **Ingestione in locale.** Il provider e' `claude-code-cli` con `claude-opus-5`: la
   scrittura delle pagine passa dall'abbonamento, su OpenRouter si paga **solo
   l'embedding**. Circa 7 minuti a documento, di cui la parte lenta e' l'embedding.
2. **Istantanea di backup** della cartella prima di toccare il server.
3. **Si prepara il pacchetto e si comprime** — 55 MB di cartella, **46 MB di archivio, 5
   secondi**. Dentro: `wiki/`, `.llm-wiki/` (l'indice LanceDB, cosi' il server non riembedda
   nulla), `purpose.md`, `schema.md` e `raw/` con i PDF sorgente. Fuori: `wiki/media/`.
   L'archivio deve avere **la cartella col nome definitivo come primo livello**.
4. **Si carica come FILE SINGOLO** su `/data`, fuori dall'albero dei progetti:
   `railway volume files --volume llmwiki-volume-WiXM upload --overwrite <archivio> /data/irp.tar.gz`
   **35 secondi.** I caricamenti di file singoli sono affidabili; quelli di cartelle no.
5. **L'utente, dalla console del container**, cinque comandi:
   ```sh
   sha256sum /data/irp.tar.gz            # deve corrispondere all'hash calcolato in locale
   rm -rf /data/.staging && mkdir -p /data/.staging
   tar -xzf /data/irp.tar.gz -C /data/.staging
   find /data/.staging/italianRingsidePromotion_LLMWIKI/wiki -name '*.md' | wc -l   # 76
   mv /data/.staging/italianRingsidePromotion_LLMWIKI /data/project/
   rm -rf /data/.staging /data/irp.tar.gz
   ```
   **L'estrazione avviene dove l'app non guarda**, e la cartella entra in `/data/project/`
   gia' completa, in un colpo solo.
6. **Verifica, in quest'ordine** — il secondo punto e' quello che nella sessione #8 ha
   smascherato il danno che i conteggi non vedevano:
   - numero di pagine;
   - **dimensione file per file** contro il locale (`files?root=wiki&recursive=true`
     riporta `size`): se una pagina e' stata riscritta dall'app, si vede qui e solo qui;
   - **archi del grafo**, confrontati uno per uno nelle due direzioni;
   - **ricerca** su quattro domande, `tokenHits`/`vectorHits`/`graphHits`, ordine e punteggi.
7. **Nessun riavvio.** L'app riprende la cartella all'istante, indice LanceDB compreso, e
   **la riadotta da sola** perche' il registro dei progetti conserva il percorso anche
   quando la cartella non c'e'.

**Misurato il 2026-09-08 con questa procedura:** 76 pagine, **dimensioni identiche file per
file**, **66 nodi e 309 archi con zero differenze in entrambe le direzioni**, quattro
ricerche identiche fino alla quinta cifra decimale, **zero segnalazioni** e nessuna
ingestione partita dagli otto PDF.

## Riferimenti
**Due repository, e la separazione e' voluta:**
- **`ArtiomIV/newsroom` — PRIVATO.** Questo progetto. Contiene materiale commerciale della
  promotion (sponsor, prezzi, visura, record degli atleti): **non diventa pubblico.**
  Branch `main` e `dev`, nati identici il 2026-09-08.
- **`ArtiomIV/llm-wiki-skill` — pubblico.** Solo i tre file della skill piu' un README.
  Serve perche' gli agenti possano scaricarla senza credenziali. **Regola: li' dentro non
  entra mai nulla di specifico del progetto** — ne' dominio, ne' id, ne' nomi. Verificato
  prima di pubblicare: zero riscontri su dominio, id dei progetti, nomi, VNC.
  Si aggiorna copiando i file da `.claude/skills/llm-wiki/`, che resta la fonte.

**Attenzione se un giorno si pensasse di rendere pubblico `newsroom`:** il dominio del
server e' nella storia di git (`LOG.md`, `STATUS.md`), e i file tracciati contengono **34
riscontri di materiale di terzi** (18 in STATUS, 12 in LOG, 4 nel piano tecnico). Andrebbe
riscritta la storia, e resterebbe comunque il contenuto.

Servizio `llmwiki` nel progetto Railway `alluring-surprise`, volume `llmwiki-volume-WiXM`
su `/data`. Dominio, password VNC e token in `.env`, fuori da git.
**Progetto buono:** `italianRingsidePromotion_LLMWIKI`, id
`560c9828-ab67-423e-b09c-903fb2d6f2f0`, in locale sotto
`Desktop/Progetti/00_Italian Ringside Promotion/`, sul server in
`/data/project/italianRingsidePromotion_LLMWIKI`. **L'id viaggia con la cartella.**
**Vecchia wiki di prova:** `italiantRingsidePromotion_LLMWIKI`, id `8251c3b0-…`, 25 pagine.
Tenuta come archivio: risponde bene e non da' fastidio.

**Embedding, il vincolo duro, identico sulle due macchine:**
`https://openrouter.ai/api/v1/embeddings`, `text-embedding-3-small`, batchSize e
concurrency a 1. Se cambia, l'indice trasferito non serve piu'.

## S25 PROSSIMO TASK — le risposte dell'utente alle 9 domande (2026-09-09)

**L'utente ha risposto. Va portato tutto in wiki e le domande vanno chiuse.** Qui sotto le
risposte **come le ha date lui**, da non reinterpretare. Dove la sua risposta contraddice la
wiki, l'ho segnalato: **si verifica, non si sceglie d'ufficio.**

### 1. Le "10 societa' FPI" — CONFERMATO
**"Si', e' assolutamente vero"**, e l'utente non capisce da dove sia nato il dubbio.
**DA CORREGGERE SUBITO:** in `purpose.md` ho scritto il contrario — che il claim non e'
confermato e non si usa in pubblico. **Quella riga e' sbagliata e va riscritta.**
La domanda `irp-fra-le-10-societa-fpi-titoli-europei-mondiali` si chiude, annotando che la
conferma viene **dalla promotion**, non da una fonte federale.

### 2. Gloves of Glory 4 — Angelo ha VINTO, ed era WBC MEDITERRANEO
- **Angelo ha vinto** e la cintura gli e' stata assegnata.
- **Non era WBC International: era WBC Mediterraneo.** In wiki risulta l'altro: **correggere
  ovunque compaia**, incluso il record e le pagine collegate.
- Gli esiti degli altri match della card stanno su
  **https://italianringsidepromotion.com/eventi/gloves-of-glory-4**

### 3. Milano, Lorusso vs Santiago — NON era un evento IRP
Era **un evento a se', organizzato da altri**; IRP ha dato una mano agli organizzatori, ed e'
finito nella presentazione **per conto di terzi**.
**Da scrivere come concetto:** esistono casi in cui IRP **co-organizza o aiuta altre societa'**
a organizzare eventi e titoli, **piazzando anche i propri pugili**. E' un modello ricorrente,
non un'eccezione, e cambia come si raccontano quegli eventi.

### 4. EBU Silver di Squeo — non si fa, per ora
**Non e' un match definito**: e' una possibilita' per Claudio Squeo, che probabilmente
arrivera' piu' avanti. *L'utente lascia a noi la scelta:* cancellare la pagina e le sue
relazioni, oppure tenerla. **Attenzione:** cancellarla fa sciogliere i collegamenti dal Lint.

### 5. Il 2025 — DUE eventi, entrambi in provincia di Verona
Risposta corretta dall'utente subito dopo: aveva confuso gli anni. **Nessun conflitto di
date: Gloves of Glory 4 resta del 18 aprile 2026, a Padova.**

Nel **2025** si sono tenuti **due** eventi:
- **Gloves of Glory 3** — **San Bonifacio (Verona), PalaFerroli**;
- **Gloves of Glory 2** — **Valeggio sul Mincio (Verona)**.

**Il PalaFerroli e' anche la sede del primo evento**, [[gloves-of-glory-1]]: due gala su
quattro nello stesso posto, il che lo rende una sede ricorrente e non un ripiego — va
scritto nella sua pagina.

Cade quindi anche l'ipotesi delle date annunciate dal deck BS Casino (Castelnuovo,
Villafranca, Padova): **il consuntivo 2025 e' questo**. La domanda
`date-2025-irp-castelnuovo-villafranca-padova` si chiude con queste due righe, annotando che
il documento era **materiale prospettico** e che le sedi annunciate non coincidono col
tenutosi.

Gli esiti dei singoli match sono sul sito, evento per evento; l'utente e' disponibile a
confermare caso per caso.

### 6. Sponsor — tre nomi nuovi
Oltre a [[cleor]] e [[4emme]], **principali**:
- **Termoidraulica di Ader Cappellato**
- **Aircorporate** — azienda importante di Verona
- **CardTrader Zero**

Gli altri sono **sponsor a evento**. L'utente autorizza a **informarsi su ogni azienda** per
completare le schede. **DA CORREGGERE:** in `purpose.md` ho scritto che gli sponsor citabili
sono solo due. Ora sono cinque.

### 7. Mediaset e la serata di Roma — NON era IRP
La serata era organizzata da **TAF, De Carolis e FPI** per i **110 anni della federazione**.
Angelo era **fuori casa a combattere per un titolo**.
Quindi **Mediaset non e' un partner ufficiale**: e' un partner *possibile*, come gli altri.
**Il partner che c'e' sempre stato e' RAI Sport.**

### 8. La rotta balcanica — due fonti pubbliche
Angelo ne ha gia' parlato in pubblico, quindi il tema e' raccontabile. Da leggere e portare
in wiki:
- https://www.repubblica.it/dossier/sport/bordo-ring/2026/07/03/news/morejon_cuba_italia_rotta_balcanica_boxe_pesi_massimi-425448005/
- https://www.ilfattoquotidiano.it/2023/10/20/lottare-per-combattere-da-cuba-allitalia-attraverso-la-rotta-balcanica-storia-del-terrible-il-pugile-angelo-morejon/7329044/

### 9. Titoli GoG6 — resta aperta
Si definiscono quando i match-up saranno finalizzati.

**Ordine di lavoro:** prima le due correzioni a `purpose.md` (punti 1 e 6), che oggi dicono
il falso; poi il conflitto di date del punto 5, da chiarire con l'utente; poi il resto.
**Ricordare:** il pacchetto caricato sul volume e' **da rifare** prima del trasferimento, e i
tre controlli d'integrita' vanno rilanciati subito prima di impacchettare, perche' il Lint si
muove da solo.

## Da chiudere subito — buchi aperti la notte del 2026-09-09

- [ ] **S17 Ripulire NB dai dati inventati durante il test.** Il documento correttivo
      `raw/sources/2026-09-09_R1_Aggiornamento-NewBoxe2010.md` **l'ho scritto io con dati
      verosimili ma falsi** (data 19 settembre, Antenna Tre, Luca Bortolato, 140 iscritti,
      Preganziol, presenza di Stecca confermata). Sono finiti nelle pagine **con date e
      fonti**, quindi indistinguibili dai dati veri. **Il palmares di Stecca invece e' reale.**
      *Come:* ripristinare l'istantanea
      `01_NewBoxe 2010/_istantanee/2026-09-09_nb-prima-del-correttivo.tar.gz`, che contiene
      gia' il `purpose.md` e lo `schema.md` buoni e le 20 pagine dalla presentazione vera.
      Toglie anche l'inquinamento della revisione R1.1 caricata sotto il nome R2.
      *Chiuso quando:* nessuna pagina NB cita `2026-09-09_R1_Aggiornamento`.

- [ ] **S19 Copiare la regola anti-doppione su IRP.** Oggi vive solo in `purpose.md` di NB,
      ed e' **la leva misurata**: con la regola, due ingestioni e zero doppioni; senza (IRP,
      sessione #6) un documento correttivo ha prodotto 5 pagine nuove e **due coppie di
      doppioni**. Vale per le ingestioni future, quindi **non serve ri-ingerire**.
      Va copiata anche la sezione di `schema.md` *Una pagina per soggetto*.

- [ ] **S20 Chiudere le domande che hanno gia' risposta.** Su NB tre query hanno ricevuto
      la risposta e sono rimaste aperte, con una sezione *"Perche' tenerla aperta"*.
      **L'app non le chiude mai da sola.** Da verificare anche su IRP.

- [ ] **S21 Ritrasferire IRP sul server.** Le tre pagine spurie `t-20260908*.md` nate dal
      mio sondaggio di `/clip` sono state ingerite: **79 pagine invece di 76**, piu' `index.md`
      e `log.md` riscritti. Le pagine vere non sono state toccate e le spurie citano solo
      se stesse (312 archi = 309 + 3). *Si ripulisce col trasferimento atomico*, non a mano:
      cancellare le pagine lascerebbe **vettori orfani** nell'indice, cosa mai verificata.
      L'archivio `irp.tar.gz` e' gia' pronto e il locale non e' cambiato — stesso hash
      `de4b2524…10331`.
      *Chiuso quando:* 76 pagine, dimensioni identiche file per file, 309 archi.

- [ ] **S22 Un progetto sacrificabile sul server.** Ho sondato `/clip` **in produzione**
      perche' in locale risponde `404`. Non si fa. Serve un progetto di prova sul server
      prima del prossimo sondaggio di una rotta che scrive.

## Le due cose che solo il fork puo' dare — decise il 2026-09-09

Sono i due anelli che oggi rompono il ciclo di auto-miglioramento. **Entrambe si risolvono
forkando l'app**, e fino ad allora restano a carico di una persona o dei nostri script.

- [ ] **S23 Risolvere le segnalazioni da fuori.** Un agente **legge** le segnalazioni
      (`llm_wiki_reviews`, `GET /reviews`) ma **non puo' chiuderle**: `reviews` risponde
      `200` e qualunque rotta sopra risponde `404`; i tre bottoni — *Deep Research*,
      *Create Page*, *Skip* — vivono solo nella GUI. Stessa cosa per le **domande**: il
      modello non le chiude mai da solo, e un agente non ha come farlo.
      *Fino al fork:* le chiude una persona, o uno script nostro che scrive il markdown.

- [ ] **S24 Lanciare il Wiki Lint da fuori.** **Secondo l'utente il Lint i doppioni li
      vede.** Io ho misurato solo che **l'API delle segnalazioni non li espone**: zero voci
      di tipo `duplicate`, anche nella sessione #6 quando ce n'erano quattro vere. Le due
      cose stanno insieme se il Lint ha un pannello suo nella GUI, separato da `review.json`
      — **da verificare guardando il pannello**, non da dedurre.
      Oggi il Lint **parte da solo** e non si puo' invocare: serve renderlo **lanciabile**,
      cosi' che il Curatore lo esegua dopo ogni ingestione e legga cosa ha trovato.
      *Attenzione:* il Lint **crea e cancella pagine da solo** e **scioglie i collegamenti**
      quando una pagina sparisce. Renderlo lanciabile significa anche poterlo eseguire
      **quando decidiamo noi**, invece di subirlo.

**Conseguenza sull'architettura degli agenti:** finche' S23 e S24 non ci sono, il Curatore
notturno **puo' solo aggiungere fatti con la fonte, mai cambiarne di esistenti**, e i
controlli d'integrita' restano script nostri. E' la limitazione che rende il sistema sicuro
da lasciare acceso.

## La coda, in ordine di esecuzione
- [x] **S8 Ingestione dei documenti in locale — CHIUSO.** Otto documenti, 76 pagine,
      riordino fatto, immagini tolte, cartella sul server, verifica passata.
      **Otto documenti dentro**, nessun doppione, ricerca ibrida sana:
      `2025_R1_Presentazione-IRP`, `2025_R1_Presentazione-Posizionamenti-IRP`,
      `2025_R1_Presentazione-Posizionamenti-CLEOR`, `2025_R1_BS-Casino`,
      `2026-05-28_R1_Panoramica-stagione-IRP-2026-2027`,
      `2026-07-18_R2_Presentazione-Gloves-of-Glory-Russia`,
      `2026-07-20_R1_Presentazione-IRP-Albania`,
      `2026-08-21_R1_Presentazione-IRP-Italia`.
      Il **business plan NewBoxe** e' escluso: appartiene alla wiki della palestra.
      *Chiuso quando:* i sottotask qui sotto sono chiusi e la cartella e' sul server.

  - [x] **S8.1 Stringere `schema.md`.** Fatto: 118 -> 141 righe, con la sezione nuova
        *Il ciclo di vita di una domanda*. Tre regole da aggiungere: le risposte del **Deep
        Research vanno in `synthesis/`**, non in `queries/` — oggi le scrive li' marcandole
        `type: query`, ed e' la ragione principale per cui le domande sono ventidue; una
        domanda si apre **solo se la risposta cambia una decisione** o impedisce un errore
        in pubblico; una domanda che ha ricevuto risposta **va chiusa**, non lasciata aperta
        accanto alla risposta.

  - [x] **S8.2 Riordino delle domande.** Fatto: **da 22 a 14**. 22 pagine in `queries/`: circa sei sono risposte
        del Deep Research finite nel posto sbagliato, due sono doppioni sulla stessa
        questione di Sky, una (`nome-completo-carlesimo`) non meritava una pagina.
        Chiudere le risposte, unire i doppioni, togliere il rumore.

  - [x] **S8.3 Togliere `wiki/media/`.** Fatto: erano **264 MB**, non 153 — 226 immagini in
        8 cartelle, **zero riferimenti** dalle 76 pagine (gli unici riscontri di "media" nel
        testo sono la parola italiana: *media partner*, *mediatica*, *Mediaset*) e nessuna
        citazione nemmeno dentro l'indice LanceDB. **Spostate**, non cancellate, in
        `00_Italian Ringside Promotion/_media-estratte-dai-pdf/`. La wiki passa da 264 MB a
        **416 KB**, e la ricerca dopo lo spostamento e' identica alla baseline.

  - [x] **S8.4 Pagina spuria `wiki/log-entry.md`.** Fatto: unita a `log.md` e tolta. Il modello ha scritto una voce di
        registro in un file a parte invece di accodarla a `wiki/log.md`. Va unita e tolta.

  - [x] **S8.5 Caricamento snello sul server.** Fatto: caricati **solo** `wiki/`,
        `.llm-wiki/`, `purpose.md` e `schema.md` — **14 MB invece di 319**. Il server non
        ingerisce nulla, e' un lettore per gli agenti: non gli servono ne' i PDF sorgente
        ne' le immagini. Tolti anche 13 file `.tmp`, residui di scritture interrotte.
        **Niente fork e nessuno storage esterno.** Sul server ci sono **73 pagine nelle
        sottocartelle piu' le 3 aggregate**, contate una per una contro il locale.

  - [x] **S8.6 Verifica finale sul server.** Passata **al secondo tentativo**, dopo il
        trasferimento con l'archivio. Server e locale: **76 pagine, dimensioni identiche
        file per file, 66 nodi e 309 archi con zero differenze in entrambe le direzioni**,
        quattro ricerche identiche (`hybrid`, stessi `tokenHits`/`vectorHits`/`graphHits`,
        stesse pagine, stessi punteggi), **zero segnalazioni**. **Nessun embedding rifatto:**
        l'indice trasferito e' stato letto cosi' com'era.
        **La prima verifica, quella dichiarata passata a meta' sessione, non valeva.**
        Il server riportava allora 14-15 `tokenHits` contro i 74-76 del locale: l'avevo
        attribuito all'assenza di `raw/`, come ipotesi non verificata. **Era invece la prova
        che sul server c'erano 12 pagine su 73**, e le ricerche sembravano identiche solo
        perche' i primi risultati capitavano fra le pagine sopravvissute. Ora che le pagine
        ci sono tutte i `tokenHits` coincidono esattamente.

- [x] **S8.7 Riordino completato con le risposte dell'utente e la ricerca esterna.**
      **76 pagine**, 36 entita', 10 domande, 4 sintesi. Grafo: **66 nodi, 309 archi, zero
      nodi isolati** (erano 226 archi e 2 isolati).

- [ ] **S9 Verifica dell'ingestione e della qualita' in italiano.**
      llm_wiki si e' gia' scritto da solo una segnalazione in `review.json`: nota che la
      fonte e' datata 2025 ma promuove eventi 2026, e che Gloves of Glory 4 risulta
      passato senza esito documentato. *E' il criterio 1 di chiusura di M0.*

- [ ] **S15 Sistema di backup della wiki.** Da fare **subito dopo che la wiki e' costruita**,
      cioe' a valle di S8 e S9. Serve una copia precedente sempre disponibile: le pagine le
      riscrive un modello, e un'ingestione sbagliata o un trasferimento andato male non
      devono costare il lavoro fatto. **Due livelli, perche' i contenuti sono di due tipi:**
      le **pagine markdown vanno in git** — e' gia' prescritto dal piano tecnico, che
      prevede un `export_wiki.py`: danno storia, diff e ripristino puntuale su testi
      riscritti da un LLM; la **cartella intera** (indice LanceDB e `raw/`) va invece in
      **istantanee datate e compresse fuori da git**, perche' e' binaria, pesante e contiene
      materiale di terzi — ma e' l'unica che permette di ripristinare **senza rifare
      l'embedding**, che e' la sola voce che costa davvero.
      **Quando si fa una copia:** prima di ogni ingestione e prima di ogni sostituzione sul
      server. Sono i due momenti in cui le cose si rompono; in questa sessione un backup
      manuale preso prima dei test e' servito davvero.
      *Chiuso quando:* esiste uno script che fa entrambe le copie, e un ripristino e' stato
      **provato davvero** almeno una volta.
      *Da decidere:* dove tenere le istantanee (disco locale, Drive o il volume Railway) e
      quante conservarne.
      **Primo pezzo gia' fatto a mano nella sessione #8**, e nella stessa sessione e'
      servito: `_istantanee-llmwiki/2026-09-08_irp-wiki-76pagine.tar.gz`, 5,8 MB compressi,
      78 markdown verificati dentro. Quando `--overwrite` ha svuotato il server, la copia
      locale piu' questa istantanea sono state l'unica rete. **Resta da automatizzare e da
      provare un ripristino vero.**

- [ ] **S14 Secondo progetto in locale (palestra).** Va creato **dalla GUI**: l'API non ha
      una rotta per creare progetti. Materiale candidato: la sezione *Newboxe 2010
      Mogliano Veneto* in `02_Presentazioni/Presentazione Spunti.txt`.
      *Chiuso quando:* con la palestra aperta nell'app, un agente interroga IRP e riceve
      le pagine giuste. **Meta' gia' passata sul server**, dove la lettura multiprogetto
      funziona: resta da provarla in locale, dove il trasporto e' stdio.

- [ ] **S1 Costo reale dell'ingestione.** Su `openrouter.ai/activity`. Ora conta meno: in
      locale la scrittura non costa, resta il solo embedding. *Serve:* solo l'utente.

- [ ] **S13 Skill su Claude Cowork.** *Chiuso quando:* una domanda in italiano posta da
      Cowork restituisce la pagina giusta.
      **Ostacolo rimosso il 2026-09-08.** Cowork riserva `Authorization` al proprio OAuth e
      non lo lascia scrivere. Il nostro `/mcp` rispondeva `401` **senza `WWW-Authenticate`**,
      quindi per un client OAuth era muto: tutti e sette gli indirizzi di scoperta a `404`.
      **Non abbiamo costruito OAuth** — sarebbero stati quattro pezzi, fra cui un
      authorization server con registrazione dinamica dei client — perche' Cowork **accetta
      un header personalizzato**. Il bridge ora prende lo stesso token anche come
      **`x-api-key`**: sei righe, stesso segreto, stesso confronto in tempo costante,
      nessun endpoint nuovo. Il token **non** va nell'URL: nginx registra gli URL.
      **Il nome dell'header non lo scegliamo noi.** Il primo tentativo, `X-MCP-Token`, non
      passava: il client accetta un header personalizzato ma solo con certi nomi, e uno
      inventato lato server viene scartato in silenzio — si vede solo come `401`.
      **Attenzione al nome:** `x-api-key` qui porta il **nostro** `MCP_TOKEN`, non una
      chiave API di Anthropic. Scritto anche nel commento del codice.
      *Per collegare:* URL `<dominio>/mcp`, header `x-api-key: <MCP_TOKEN>`.
      *Resta da fare:* la domanda vera da Cowork.

- [ ] **S2 Pagine editoriali:** tono dei tre brand, glossario boxe IT/EN, regole
      editoriali, cosa non si dice mai. Le scrive l'utente, llm_wiki le compila.
- [ ] **S3 Postgres+pgvector su Railway** e `migrations/001_init.sql`, template
      *Postgres with pgVector Engine*.
- [ ] **S4 Ponte wiki verso Postgres** (`kb/sync.py`): solo anagrafica. *Dipende da:* S3.
- [ ] **S5 Censimento Google Drive in `media_asset`.** *Bloccato da:* decisione sui media.

## Fatto
- [x] **Regola sui collegamenti scritta in `schema.md`.** Da 141 a **171 righe**: la vecchia
      istruzione era **una riga sola senza enfasi** (*"Si collega con `[[slug]]`"*), e il
      modello l'ha seguita nel **77% dei casi** — 370 collegamenti giusti, **110 col prefisso
      di cartella**. Ora la regola mostra **la forma giusta e quella sbagliata affiancate**,
      dice che e' quella che si sbaglia piu' spesso, e spiega il perche': i collegamenti sono
      cio' su cui si costruisce il grafo. Stessa cosa per il `related`, con l'esempio di come
      **non** va scritto. **E' la stessa leva che con `purpose.md` aveva gia' fatto sparire
      le persone duplicate.**

- [x] **S8.1 + S8.2 + S8.4 Riordino della wiki.** Le domande passano **da 22 a 14** e la
      wiki da 78 a **76 pagine**, tutte raggiungibili: **zero rinvii rotti**, verificati con
      un controllo su tutti i wikilink contro l'elenco reale delle pagine.
      - **Quattro sintesi** in `wiki/synthesis/`, che era vuota: le sei ricerche del Deep
        Research erano finite in `queries/` marcate `type: query`. Le due sulla categoria
        di peso sono state **fuse in una**, sostituendo le citazioni numeriche con
        riferimenti parlanti, perche' i numeri valevano solo dentro il documento d'origine.
      - **Cinque domande chiuse portando la risposta nella pagina che serve**, che e' cosa
        significa chiudere: categoria di peso di Morejon, esito Opetaia-Squeo, partnership
        Sky, nome di Carlesimo.
      - **Tre entita' che mancavano:** `emanuele-orlando`, `pugilistica-alto-reno`,
        `david-spilmont`.
      - **Quattro domande vere scritte davvero**, che esistevano solo come segnaposto vuoti.
      - `index.md` riscritto per tipo e `overview.md` scritto (era vuota, solo il titolo).
      - **73 pagine riembeddate** una per una via `POST /pages/embed`. Ricerca verificata
        su tre domande: `mode: hybrid`, vettori sopra zero, le pagine giuste in cima e
        **nessuna pagina cancellata che riaffiora** — nessun vettore orfano.
- [x] **Due risposte entrate in wiki dalla voce dell'utente e dal Deep Research.** Sky **non
      e' partner IRP** — mai confermato, il principale e' la RAI. Squeo ha perso contro
      Opetaia l'**8 giugno 2025 per KO tecnico alla quinta**, record da 17-0 a 17-1: il deck
      del maggio 2026 annunciava come imminente un match perso undici mesi prima.
- [x] S-1 Repository, S0a llm_wiki su Railway, volume persistente, VNC protetto.
- [x] **S0b GO:** push da fuori, ingestione automatica headless, pagina verificata.
- [x] Ricerca ibrida: parole, vettori e grafo.
- [x] **S6 MCP via HTTP:** 11 strumenti, dati veri, 401 senza token.
- [x] **S12 Skill e collegamento per gli agenti**, `.mcp.json` senza segreti, due trasporti.
- [x] **S8 (prima meta') Installazione locale.** App portable in
      `06_Personale/LLM-Wiki-0.6.11-windows-x64-portable/`, progetto creato fuori dal
      repository, canale MCP **stdio** collaudato: 11 strumenti, autenticato.
- [x] **S7 Trasferimento del progetto.** Ricerca sul server sulle pagine create in locale:
      `hybrid`, 18 token hits, **10 vector hits**, punteggi identici. Nessuna
      ri-ingestione: gli hash vincono sui `mtimeMs`.
- [x] **S10 Progetto vero sul server**, aperto dal VNC, col nome corretto.
- [x] **S11 Collegamento dal server**: stesse domande, stesse risposte di qua e di la'.
- [x] **Sostituzione del progetto sul server**, provata cancellando e ricaricando: l'app
      riprende senza riavvio, l'indice regge.
- [x] **S16 Deep Research acceso e funzionante.** La chiave del provider e' configurata e
      produce risultati di ottima qualita': la ricerca sulla categoria di peso di Morejon
      ha chiuso una domanda aperta citando i ranking WBC e le dichiarazioni dell'allenatore.
      **Unico difetto noto:** scrive le risposte in `queries/` invece che in `synthesis/`
      (vedi S8.1).
- [x] **`purpose.md` e `schema.md` compilati**, ed e' la modifica che ha piu' cambiato la
      qualita' dell'ingestione: sparite le persone duplicate, dimezzate le domande, e le
      regole editoriali applicate da sole nelle pagine.
      **Due correzioni successive nate dalla wiki stessa:** la regola sugli eventi 2026
      ora distingue i **gala IRP** dai match che gli atleti combattono altrove (Morejon vs
      Kyakonye, 12 ottobre 2026, Ben Bril Memorial ad Amsterdam), e la **categoria di peso**
      non e' piu' un'incertezza: **in Italia massimi, per la WBC bridgerweight**, perche' la
      FPI non riconosce i bridgerweight.

## Bloccato / da decidere con l'utente
- **Il record di Angelo va ridatato a ogni cambio.** Oggi **11-0-0, 8 KO**. Dopo il match di
  Amsterdam del 12 ottobre 2026 va aggiornato subito, con la data accanto.
- **Il record di Miguel Galvan a GoG1.** La promotion dice 5-0 tutte per KO; le cronache
  dicono solo "imbattuto". Attenzione: *5-0 tutte per KO* e' anche il record di **Morejon
  prima di quel match**, quindi la cifra va ricontrollata.
- **Quali documenti entrano in S8**, e se il **business plan** e' fra questi.
- **Materiale della palestra** per S14.
- **La sede legale di IRP: Codevigo o Verona?** Il Deep Research riporta una visura camerale
  con **Via Caprera 1, 37126 Verona**, Registro Imprese al 9 luglio 2026; `purpose.md` dice
  **Via Cavaizza 5, Codevigo (PD)**. **Stessa P.IVA**, quindi non sono due societa'. Aperta
  come domanda e **non risolta d'ufficio**: l'indirizzo lo sa la promotion.
- **Il claim "uniche 10 societa' italiane FPI"** abilitate ai titoli europei e mondiali non
  e' verificato da nessuna fonte federale. E' il tipo di affermazione che finisce in un post:
  finche' non e' confermato **non si usa in pubblico**.
- **Ruotare il token di sessione Railway** (`railway logout` / `login`): e' finito nella
  trascrizione della sessione #2.
- **Rendere permanenti i tre controlli di integrita'.** Oggi vivono nella cartella temporanea
  di sessione: rinvii rotti, collegamenti con la cartella sbagliata, `related` malformato.
  **Servono perche' l'app produce dati che poi non sa rileggere e non lo segnala.** Finche'
  c'e' una persona che guarda si trova; **un agente che ingerisce di notte accumulerebbe
  pagine scollegate e la wiki si degraderebbe in silenzio.** Mezz'ora di lavoro, nessun costo
  mensile: sono script che leggono file. *Serve:* solo il via libera.
- **Manca uno strumento MCP che scriva pagine.** Fra gli undici nessuno scrive: `embed_page`
  reindicizza una pagina che esiste gia', `/clip` deposita un documento da ingerire. **Un
  agente sul server oggi non puo' riscrivere una pagina**, e il Curatore della Fase 2 deve
  poterlo fare. Le vie sono due: dargli accesso alla cartella del progetto, oppure aggiungere
  uno strumento nostro. *Non urge:* il Curatore viene dopo M0.
- **Documenti sensibili del vault IRP** (contratti, schede atleta): restano fuori.
- **`allowLanAccess` e' acceso** e l'app ascolta su `0.0.0.0`. Ora c'e' il token e
  l'accesso anonimo e' spento, quindi il rischio e' basso, ma niente ha bisogno della LAN.
- **La regola in `.claude/settings.json` e' ignorata** finche' la cartella non e' fidata:
  va aperto Claude Code qui in modo interattivo una volta.
- **`/data/progetto`**, cartella vuota dalla sessione #2, e' ancora sul volume.

## Come si aggiorna la wiki — le quattro strade, misurate il 2026-09-09

**Correzione a quanto avevo scritto prima:** avevo detto che la decisione fra *aggiornare* e
*duplicare* la prende il codice, e che una regola in `purpose.md` non poteva cambiarla.
**Era sbagliato.** Il livello meccanico decide solo *quando* rileggere un documento; a
decidere se aggiornare o duplicare e' **il modello**, e la regola scritta in `purpose.md`
lo governa. Provato su NB: due ingestioni, **zero doppioni**.

| Strada | Come | Effetto misurato | Serve per |
|---|---|---|---|
| **A. Documento nuovo datato** in `raw/sources/` | si copia un file, l'app ingerisce | **fonde** nelle pagine esistenti, tiene il dato nuovo come corrente e degrada il vecchio a storico, zero doppioni | l'aggiornamento normale |
| **B. Si modifica il sorgente** e si rilancia il rescan | stesso nome, contenuto diverso | **riscrive** le pagine legate a quel file — **unico modo di far sparire un dato** | correggere un errore |
| **C. `POST /clip`** | chiamata di rete | deposita un file **e non lo riusa mai** | agenti senza accesso al disco |
| **D. Markdown + `embed_page`** | si scrive la pagina e si reindicizza | chirurgica, costa solo l'embedding | una riga da correggere |

**Le tre condizioni che rendono sicure tutte le strade:** la regola anti-doppione in
`purpose.md` scritta **con enfasi**; **ogni dato porta la sua data**; i nostri documenti
hanno **nome stabile** con la revisione dentro, quelli esterni no.

### S18 — CHIUSO: `/clip` deposita ma non aggiorna
Il file resta in `raw/sources/`, quindi il meccanismo esiste. **Ma il nome lo sceglie l'app**
e non lo riusa mai: tre clip con lo **stesso titolo** nello stesso giorno hanno prodotto
`t-20260908.md`, `t-20260908-2.md`, `t-20260908-3.md`. **Conseguenza:** un agente remoto puo'
usare solo la strada A, mai la B. **Far dimenticare qualcosa alla wiki richiede accesso al
disco.**
**`/clip` risponde `404` in locale e `200` sul server** — differenza non spiegata,
probabilmente un'impostazione.

### Due livelli di rilevamento delle modifiche
- **`file-snapshot.json`** (md5) guarda **i byte del file**;
- **`ingest-cache.json`** (sha256) guarda **il contenuto estratto**, e tiene `filesWritten`,
  l'elenco delle pagine che quel sorgente ha prodotto.

Cambiare i byte senza cambiare il testo estratto da *"Skipped (unchanged)"*: risalvare o
riesportare un PDF **non** fa ripartire l'ingestione. E' una protezione, non un difetto.

### Ri-ingerire una revisione vecchia non azzera i dati nuovi
Sostituito il sorgente con una revisione **precedente**, stesso nome: la pagina e' stata
riscritta ma il dato di settembre e' **sopravvissuto**, e quello di gennaio e' stato
integrato come storico (*"163 iscritti — superato dall'aggiornamento del 2026-09-09"*).
Regge **perche' i dati portano la data**.

### Cosa il modello NON fa, e va controllato da fuori
- **Non chiude le domande** che hanno ricevuto risposta.
- **L'app non segnala i doppioni:** zero segnalazioni `duplicate`, anche nella sessione #6
  quando ce n'erano quattro vere.
- **`index.md` lo scrive l'app con la forma lunga dei collegamenti** (`[[entities/…]]`), che
  **non risolve**: 17 rinvii su NB. Le 78 scritte dal modello erano tutte in forma breve.
  **Non e' correggibile da `schema.md`.**

## Come si correggono i dati vecchi — verificato nella sessione #6
- **Si corregge modificando il documento sorgente.** Cambiato un sorgente gia' ingerito,
  la pagina derivata viene **riscritta**: valori vecchi spariti, nessun doppione, indice
  rifatto, e un agente che interroga dopo riceve **solo i dati nuovi**. E' anche l'unico
  meccanismo di dimenticamento che esiste.
- **Depositare un documento correttivo NON corregge: aggiunge, e duplica.** Una nota che
  segnalava un evento ormai passato **non ha toccato** la pagina del progetto (hash
  identico) e ha creato 5 pagine nuove, fra cui **due coppie di doppioni** — due concetti
  con lo stesso titolo e due decisioni entrambe numerate 001. L'app non li ha segnalati.
- **Ma l'app sa cosa andrebbe fatto e lo scrive nelle segnalazioni**, che sono passate da
  8 a 19 con voci del tipo *"Aggiornare projects/gloves-of-glory-4 con sezione Stato
  post-evento"*. Identifica la correzione e non la applica.
- **Correzione chirurgica: si modifica il markdown e si chiama `llm_wiki_embed_page`**
  (con `force`). Provato: 8 chunk, 8 vettori, e la ricerca restituisce il testo corretto.
  Richiede accesso al filesystem — fra gli strumenti MCP nessuno scrive file. **Non
  verificato:** se una successiva ri-ingestione della stessa fonte cancelli la correzione.
- **Conseguenza sui nomi dei file, due regimi.** I **documenti esterni** (PDF, presentazioni)
  non si possono modificare: ogni revisione e' un file nuovo, quindi si adotta lo schema
  `AAAA-MM-GG_Rn_Nome-Documento` e **si ingerisce solo l'ultima revisione**. I **documenti
  scritti da noi** (regole editoriali, stato attuale) stanno in **un file solo con nome
  stabile**, con la revisione **dentro** il documento, cosi' ogni aggiornamento riscrive la
  pagina invece di affiancarne una.
- **Il nome del file diventa il titolo della pagina sorgente e finisce in `sources`:** e'
  cosi' che un agente data un'affermazione.

## Trappole da non ripetere
- **L'ingestione gira solo sul progetto attivo.** Provata due volte con due documenti
  diversi. Su un progetto non attivo il `rescan` **rileva il file, lo registra in
  `file-snapshot.json` e non lo ingerisce mai**, senza errori: il documento resta bruciato.
- **`POST /clip` con `projectPath` di un progetto non attivo non scrive niente**, e
  risponde `200` con un percorso plausibile. Senza `projectPath` funziona.
- **Le impostazioni per progetto non viaggiano con la cartella.** `projectOutputLanguages`,
  `sourceWatchConfig` e `projectLlmOverrides` stanno in `app-state.json`, per id di
  progetto. Un progetto trasferito arriva **senza lingua**: il server ha prodotto una
  pagina **in francese**. L'`outputLanguage` globale non fa da ripiego.
- **`railway volume files upload` unisce, non rispecchia:** i file presenti solo sul server
  sopravvivono. Per sostituire davvero si cancella prima.
- **IL DANNO PEGGIORE: se l'app vede una wiki a meta', la riscrive.** Con 12 pagine su 73
  sul server, l'app ha **modificato i file markdown** delle pagine presenti: `related`
  ridotto (`[irp, sponsor-per-settore-irp, nomi-sponsor-irp]` diventato `["irp"]`) e
  **wikilink sciolti in testo semplice** (`[[sponsor-per-settore-irp]]` → parola nuda).
  15 pagine riscritte, **103 archi persi**, tutti con origine in quelle 15. **Non e' una
  cache e non si ripara reindicizzando:** `pages/embed` ha scritto 23 vettori e lasciato il
  grafo a 215 archi. Si ripara solo **risostituendo i file**.
  **Da qui viene la procedura con l'archivio e il `mv`.**
- **`upload` di una CARTELLA perde file in silenzio, e dice di aver finito.** Misurato: 73
  pagine partite, **12 arrivate**, messaggio `Uploaded … to …` e codice di uscita zero. Non
  c'entrano ne' la data di modifica ne' la dimensione. Il trasporto e' **SFTP** e sotto
  concorrenza le sessioni cadono senza che il comando lo dica — si vede solo abbassando la
  concorrenza (`Failed to initialize SFTP session`, *"open parent dir … no such file or
  directory"*). **`--concurrency 32` e' il default.**
  **Regola: le cartelle non si caricano. Si carica un archivio, come file singolo.**
  I caricamenti di **file singoli** invece sono affidabili: 76 su 76, e creano da soli le
  cartelle intermedie.
- **Un conteggio di file non e' una verifica.** Nella sessione #8 avevo contato 73 pagine
  sul server e dichiarato passata la verifica: le pagine c'erano, ma 15 erano **riscritte
  dall'app**. Serve il confronto delle **dimensioni file per file**, e un **SHA-256** sul
  pacchetto trasferito.
- **Se la destinazione esiste, `upload` annida invece di sovrascrivere:** caricare una
  cartella su un percorso esistente crea `<percorso>/<nome-cartella-locale>`. Da li' nasce
  la cartella spuria `upload_irp/` vista in questa sessione.
- **`--overwrite` esiste ma non e' affidabile su alberi profondi:** ha cancellato la
  cartella remota e poi si e' interrotto su `.llm-wiki/lancedb/…/_transactions`, lasciando
  il server **senza progetto**. Recuperabile solo perche' l'originale era in locale.
  **Non usarlo:** meglio cancellare a mano e ricaricare pulito.
- **Il conteggio dei file va fatto senza presumere le minuscole.** Un mio controllo con
  `grep -oE '[a-z0-9_-]+\.md'` ha dato 5 fonti su 8: i nomi dei documenti sorgente hanno le
  maiuscole (`2025_R1_Presentazione-IRP.md`). Il difetto era nella verifica, non nei dati.
- **Il CLI di Railway rifiuta le cancellazioni a un agente**, e non e' aggirabile.
  Alternativa: `rm -rf` dalla console del container, che l'utente apre da Railway.
- **I due token non sono intercambiabili, e l'errore e' identico.** `LLM_WIKI_API_TOKEN`
  (64 caratteri) apre le rotte HTTP; `MCP_TOKEN` (43) apre `/mcp`. Usare quello sbagliato
  da' `401 Unauthorized`, uguale a un token revocato. La lunghezza e' il modo piu' rapido
  per distinguerli.
- **Il canale MCP e' una sessione in tre passi, e le risposte sono in SSE.** `initialize`
  restituisce un header **`Mcp-Session-Id`** che ogni chiamata successiva deve portare, poi
  va mandata `notifications/initialized`, e solo allora `tools/list` funziona. Una sonda che
  si ferma a `initialize` prova la credenziale, non il canale.
- **La `protocolVersion` concordata NON e' il massimo del server:** il server rimanda quella
  chiesta dal client, se puo'. Per farsi dichiarare il massimo si chiede una versione
  assurda. Misurato: il nostro arriva a **`2025-11-25`**, e la versione la decide **l'SDK
  impacchettato dentro llm_wiki**, non il nostro bridge. Sale aggiornando l'app.
- **Al deploy il bridge MCP parte prima dell'app.** Visto `health=502` mentre `/mcp`
  rispondeva gia' `200`: **un `200` sull'`initialize` non prova che la wiki sia pronta.**
  Da `railway up` al servizio pieno, circa quattro minuti.
- **Il token in `.env` e' un token di PROGETTO: apre `volume files`, non la shell.**
  `railway whoami` e `railway ssh` rispondono `Unauthorized` — vogliono l'autenticazione
  d'account. Riprovato nella sessione #8, invariato. **Conseguenza pratica:** un agente puo'
  *depositare* un archivio sul volume ma **non puo' estrarlo ne' spostarlo**. I comandi del
  passo 5 li lancia sempre l'utente. L'unica altra shell che raggiunge quel container e'
  `shell.exec` del Deep Research, cioe' **dentro** l'app: non si usa per l'infrastruttura.
- **`railway` e' un binario Windows:** vuole percorsi `C:/…`, non `/c/…`.
- **`railway ssh` chiede l'autenticazione d'account**, il token di progetto non basta.
- **I log del servizio sono sommersi da `[memory] container total`** e non servono a
  diagnosticare l'ingestione.
- **`.env` non viene caricato da solo**, e i file del repo sono **CRLF**: le sostituzioni
  automatiche vanno normalizzate e verificate.
- **`LLM_WIKI_API_BASE_URL` non deve contenere `/api/v1`.**
- **`railway up` si lancia da `deploy/llmwiki/`**; **`--volume` va prima del sottocomando**
  (ma `delete` lo vuole dopo); Git Bash converte `/data`, serve `MSYS_NO_PATHCONV=1`.

## Scoperte su llm_wiki 0.6.11
Rotte, strumenti e regole di recupero **stanno nella skill**, `.claude/skills/llm-wiki/`.
Qui solo cio' che riguarda il nostro impianto.
- **`llm_wiki_set_project` non sposta il progetto aperto nell'app.** Fissa la **sessione
  MCP** su un progetto e da quel momento **rifiuta** gli altri. Serve a restringere un
  agente, non a cambiare vista.
- **Non esiste una rotta per cambiare progetto attivo, ne' per crearne uno.** Il registro
  si tocca solo dalla GUI — oppure riscrivendo **`lastProject`** in `app-state.json` sul
  volume e riavviando il servizio. E' l'unica via all'ingestione multiprogetto senza
  forkare l'app, e costa un riavvio per ogni cambio.
- **Registro e filesystem sono separati.** Cancellata la cartella, l'app continua a
  elencare il progetto e risponde `400 Failed to resolve project path` sui contenuti.
- **Un'istanza regge molti progetti in lettura**, e un agente sceglie per id senza cambiare
  l'attivo. **Ma un token apre tutti i progetti dell'istanza:** per separare proprietari
  diversi servono due istanze.
- **Le segnalazioni si leggono da fuori ma non si risolvono.** `llm_wiki_reviews` filtra e
  basta; sull'API `reviews` risponde `200` e qualunque rotta sopra risponde `404`. I tre
  bottoni — *Deep Research*, *Create Page*, *Skip* — vivono solo nella GUI. **Non esiste
  un'impostazione di auto-resolve:** `autoResolve` non compare nel binario. Il
  `resolvedAction: "auto-resolved"` visto su alcune voci e' l'app che le chiude da sola
  durante le ingestioni successive. **Da provare:** se un documento che colma il buco
  faccia chiudere la segnalazione da solo.
- **Ogni segnalazione porta tre query di ricerca gia' pronte**, le pagine coinvolte e due
  azioni. E' una lista di lavoro utilissima anche senza poterla eseguire dall'app.
- **Deep Research e' un agente interno all'app**, con strumenti `web.search`,
  `anytxt.search`, `source.search`, `wiki.search`, `workspace.write_file`,
  `workspace.append_file`, `deep_research.run` e **`shell.exec`** (con
  `approval_required`). Per cercare serve un provider esterno: **Brave, Tavily, Bocha o
  Ollama Web Search**. **Rischio dichiarato:** prende testo dal web aperto e lo passa a un
  modello che ha strumenti di scrittura sulla wiki.
- **Esiste un "Wiki Lint" che scrive da solo.** Per ogni wikilink che punta nel vuoto crea
  una **pagina segnaposto in `queries/`** con `type: query` e `tags: [stub, lint]`. E' la
  **seconda causa** dell'inflazione delle domande, dopo il Deep Research: in una sola passata
  ne ha prodotte dieci. Gira da solo, senza che nessuno lo chieda.
  **Ha anche il comportamento opposto:** quando una pagina viene cancellata, **scioglie i
  link** che la citavano invece di ricrearla — e lo ha fatto anche su due pagine nuove e
  corrette, togliendo i collegamenti e svuotando i loro `related`. Dopo aver cancellato o
  spostato pagine **va riletto cosa ha toccato**.
  Nella stessa passata ha fatto sparire `wiki/overview.md`. Era vuota — solo il titolo —
  quindi non si e' perso niente, ma **cancella file senza dirlo**.
- **`index.md`, `log.md` e `overview.md` non sono vettorizzate.** L'API risponde
  esplicitamente: *"Aggregate wiki pages … are maintained by the app and are not
  vector-indexed"*. Si scrivono per chi legge, non per la ricerca.
- **Il grafo si costruisce sui wikilink, e la forma breve e' l'unica affidabile.**
  `[[nome-pagina]]` risolve; **`[[cartella/nome-pagina]]` no**: dentro `concepts/` genera
  perfino una **pagina fantasma** (`concepts/entities-italian-ringside-promotion.md`), e una
  fonte che usava solo quella forma stava nel grafo con **`linkCount: 0` e zero archi**.
  Normalizzati **109 collegamenti** alla forma breve: gli archi sono passati da **226 a 309**
  e i nodi isolati da 2 a **zero**. Gli slug sono unici in tutta la wiki, quindi la forma
  breve non e' mai ambigua. **Regola: si scrive sempre `[[nome-pagina]]`.**
- **Il `related` del frontmatter va scritto in linea.** Una fonte lo aveva a **elenco YAML su
  piu' righe con i wikilink dentro**: il parser non lo legge, e la pagina era fuori dal grafo
  **fin dall'ingestione**, senza nessun errore da nessuna parte.
- **Il grafo e' in cache:** recepisce le pagine nuove ma non subito ogni modifica. Per
  vederlo aggiornato conviene riavviare l'app.
- **L'app scrive pagine da sola, e sbaglia cartella.** Ha prodotto un **doppione** della
  scheda di IRP dentro `concepts/` con `type: entity`. Fuso e rimosso.
- **`index.md`, `log.md` e `overview.md` non sono vettorizzate** ("aggregate wiki pages …
  are not vector-indexed") e **i loro collegamenti non contano** per il calcolo delle pagine
  orfane: un rinvio dall'indice non basta a togliere una pagina dagli orfani.
- **Louvain c'e', e la verifica che avevo fatto non valeva.** Cercare stringhe
  nell'eseguibile non prova niente: **il frontend e' compresso dentro il binario**, tanto che
  nemmeno "Orphan Page" o "Deep Research" — che si vedono nell'interfaccia — compaiono nel
  `grep`. Louvain gira sul grafo dei collegamenti: **e' esattamente cio' che le due
  correzioni qui sopra hanno migliorato.**
- **Nessuna interfaccia via HTTP:** il frontend vive nella webview di Tauri, da cui il VNC.
- **Accumula per collegamento, non per riscrittura:** per sapere tutto su un'entita' un
  agente **deve seguire i link**.

## Come funziona la ricerca — misurato nella sessione #7

**Tre motori in una sola chiamata**, e ognuno trova cio' che gli altri perdono. La risposta
riporta i contributi separati: `mode=hybrid, tokenHits, vectorHits, graphHits`.

| Domanda di prova | parole | vettori | grafo |
|---|---|---|---|
| categoria di peso di Angelo Morejon | 76 | 3 | 3 |
| quanto pesa e in che divisione combatte il nostro atleta di punta | 76 | 7 | 2 |
| chi paga per apparire a bordo ring | 74 | 10 | 2 |
| *xylophone quantistico* (domanda assurda) | **0** | 6 | 3 |

- **I vettori funzionano davvero.** La seconda domanda non contiene **nessuna** parola delle
  pagine — ne' *Morejon*, ne' *categoria*, ne' *bridgerweight* — e restituisce comunque
  `synthesis/categoria-di-peso-morejon` per primo.
- **Il grafo porta dentro pagine che il testo non troverebbe.** In una prova un risultato e'
  arrivato marcato `[graph]` invece che `[wiki]`: era li' **solo perche' collegato**.
- **TRAPPOLA: i vettori non dicono mai "non ho trovato niente".** Alla domanda assurda hanno
  risposto con sei risultati. **La differenza la fa il punteggio:** ~0,016 contro ~0,032
  delle domande vere, cioe' la meta'. **Un agente che riceve punteggi bassi e tutti uguali
  deve rispondere "la wiki non lo sa"**, non riportare cio' che ha trovato.

**Perche' una pagina si trovi servono tre cose indipendenti**, e ne basta una rotta per
perderla: scritta bene (parole), **riembeddata dopo ogni modifica** (vettori), collegata
(grafo).

## Le due porte d'ingresso dei documenti

Portano **alla stessa coda**, ma servono a due situazioni diverse.

- **`raw/sources/`** — una cartella sul disco. Ci si copia un file e l'app lo ingerisce da
  sola (`autoIngest: true`, estensioni md/txt/pdf/docx/pptx/xlsx/html/csv, max 100 MB). **E'
  cosi' che sono entrati tutti e otto i nostri documenti.**
- **`POST /clip`** — una chiamata di rete con titolo e contenuto. **Serve a chi non ha il
  disco sotto mano**: un agente sul server non puo' copiare un file nella nostra cartella,
  ma puo' mandare un messaggio. Per lui e' l'unica via.

**Da verificare, e conta:** se `/clip` lasci davvero un file dentro `raw/sources/`. Il
meccanismo di aggiornamento — *si modifica il sorgente e si rilancia il rescan* — funziona
**solo se un file sorgente esiste**. Se `/clip` non lo lascia, un agente remoto potrebbe
**depositare ma non aggiornare**, e ogni suo aggiornamento diventerebbe un documento nuovo
che affianca pagine invece di riscriverle. Si prova in due minuti con un documento minuscolo.

## Da decidere prima di S5 — media e post
Invariato dalla sessione #4: i byte pesanti non entrano in llm_wiki (Drive tiene i file, la
wiki l'id); l'agente che crea post lavora su una cartella Drive sincronizzata; indicizzare
un post e' una scelta, non un automatismo.

## Migliorie in standby — non farle finche' non servono
Il dettaglio e il perche' stanno in `LOG.md`: le prime cinque nella sessione #3, le ultime
due in questa.

**Dalla sessione #3 (2026-09-04), invariate:**
- **Strumenti MCP nostri accanto agli ufficiali**, senza fork: un `deposita_documento` che
  chiama `POST /clip`, che fra gli 11 manca. *Quando:* se agli agenti serve scrivere.
- **Server MCP dentro l'app (fork).** *Quando:* mai, salvo che l'SDK sparisca dall'immagine.
  **Il fork ha pero' una ragione nuova e piu' forte, decisa il 2026-09-09:** S23 e S24,
  cioe' risolvere le segnalazioni e lanciare il Lint da fuori. Non e' piu' una comodita' sul
  trasporto MCP: sono i due anelli che chiudono il ciclo di auto-miglioramento.
- **Bridging Cloudflare.** *Quando:* solo se servisse esporre l'app locale durante S8.
- **Localizzazione.** La leva sono `purpose.md` e `schema.md`, non il codice.
  *Quando:* mai, salvo deriva vera verso l'inglese sui volumi.
- **Chunking a due blocchi per file grandi (fork).** *Quando:* se in S8 i PDF pesanti
  diventano lenti o incappano nei rate limit.

**Nate dalla sessione #5, e sono le due che contano di piu':**
- **Ingestione su piu' progetti, indipendente da quello aperto nell'app.** Oggi
  l'ingestione gira **solo sul progetto attivo**: su un altro progetto il file viene
  rilevato, registrato come visto e mai lavorato, in silenzio. Serve che l'app accetti un
  id di progetto e ingerisca li', come gia' fa in **lettura**, dove un agente sceglie il
  progetto per id senza cambiare l'attivo. *Perche' conta:* senza questo gli agenti non
  potranno mai depositare documenti da remoto su wiki diverse, che e' il modello di lavoro
  previsto. *Aggiramento intanto:* si ingerisce in locale e si carica la cartella, oppure
  si riscrive `lastProject` in `app-state.json` e si riavvia il servizio.
  *Quando:* quando le wiki diventano piu' di una e l'ingestione manuale pesa.
- **Le impostazioni del progetto devono viaggiare con la cartella.** Lingua di output,
  regole di Source Watch ed eventuale modello dedicato stanno in `app-state.json`, per id
  di progetto, sulla macchina. Una cartella spostata arriva **nuda**: e' cosi' che il
  server ha prodotto pagine in francese pur avendo un `outputLanguage` globale italiano.
  Dovrebbero stare **dentro la cartella**, accanto a `project.json`, che gia' contiene
  l'identita' e viaggia bene. *Perche' conta:* il nostro ciclo di lavoro sposta cartelle
  fra macchine a ogni aggiornamento, e ogni spostamento e' un'occasione di sbagliare in
  silenzio. *Aggiramento intanto:* riconfigurare a mano dal VNC dopo ogni trasferimento —
  ma serve solo se un giorno si ingerira' sul server.
  *Quando:* subito, se mai si ingerira' altrove che in locale.

## Decisioni prese nella sessione #7
- **I collegamenti si scrivono sempre in forma breve**, `[[nome-pagina]]`. I nomi sono unici
  in tutta la wiki, quindi non e' mai ambigua; la forma con la cartella **non si risolve**.
- **Il `related` si scrive in linea**, mai a elenco su piu' righe.
- **Un record senza data non si pubblica.** Vale per Morejon e per chiunque: un numero senza
  la data a cui si riferisce invecchia in silenzio.
- **Dal loop delle metriche in wiki non entra il report, entra la regola.** Un report
  mensile e' **rigenerabile** da Postgres piu' la wiki, e salvarlo creerebbe una pagina che
  invecchia dal giorno dopo — lo stesso accumulo che aveva gonfiato `queries/` a ventidue.
  In wiki va la **regola operativa** che il report ha prodotto (*"i caroselli di vita
  personale rendono molto e si consumano: non piu' di uno al mese"*), non il numero che la
  giustifica. Le cinque macro-categorie in `purpose.md` sono gia' esattamente questo, scritte
  a mano: **il loop serve a riscriverle con i numeri veri al posto dell'intuizione.**
- **Il Curatore riscrive pagine, non ingerisce.** Per i concorrenti non c'e' nessun documento
  da digerire: si scrive il markdown e si chiama `embed_page`. **L'ingestione resta per i
  documenti che arrivano da fuori.** *Eccezione:* la **prima volta** che una famiglia di
  pagine non esiste ancora — i concorrenti oggi — conviene ingerire un documento, perche'
  crea pagine, frontmatter e collegamenti in un colpo solo.
- **I documenti scritti da noi hanno nome stabile.** Per i concorrenti:
  `raw/sources/concorrenti-veneto.md`, che si **modifica** ogni mese seguito da un rescan.
  Non `2026-09_Analisi...`, `2026-10_Analisi...`: ogni file nuovo sarebbe una fonte nuova e
  affiancherebbe pagine invece di aggiornarle.

## Decisioni prese nella sessione #6
- **I documenti vecchi non si modificano all'origine e le correzioni non passano da
  documenti nuovi.** Si corregge il sorgente, oppure la pagina con `embed_page`.
- **Due regimi di denominazione**, uno per i documenti esterni e uno per i nostri.
- **Deep Research si accende e resta acceso.** Il rischio — testo dal web aperto verso un
  modello che scrive in wiki — **e' stato segnalato e accettato dall'utente**. Serve una
  chiave del provider (S16). Nel frattempo la ricerca sulle segnalazioni la facciamo noi,
  con controllo umano prima che il contenuto entri in wiki.
- **Backup della wiki come task a se' (S15)**, subito dopo la costruzione della wiki.
- **NB = NewBoxe:** il business plan appartiene alla wiki della palestra, non a quella di
  IRP. Gli spunti che contengono sia IRP sia Newboxe vanno **spezzati in due**.

## Decisioni prese nella sessione #5
- **Si ingerisce in locale e si carica sul server.** Costa meno (la scrittura non paga
  token), le impostazioni sono giuste, e il server resta un lettore per gli agenti.
- **La vecchia wiki di prova si tiene** come archivio: risponde bene e pesa 1,3 MB.
- **Niente fork dell'app** per l'ingestione multiprogetto: il costo non lo giustifica.
- **Regola di permesso** per `railway volume files` in `.claude/settings.json`, cosi' i
  caricamenti non chiedono conferma ogni volta. Le cancellazioni restano all'utente.
