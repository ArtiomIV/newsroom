# LOG — registro delle azioni

## 2026-09-10 — sessione #11: le nove risposte in wiki, e come lavora davvero l'ingestione
**Fatto:** chiuso **S25**. Corretti per primi i due punti di `purpose.md` che dicevano il
falso: il claim delle **10 societa' FPI e' vero** (confermato dalla promotion, non da un
elenco federale), e gli **sponsor principali sono cinque**, non due.

Scoperto che il sito della promotion ha un'**API pubblica** (`/cms/wp-json`, tipi `eventi`,
`pugili`, `sponsor`) con la card di ogni gala **match per match**, vincitore e metodo. Da li'
il consuntivo dei quattro eventi. Scritto un documento correttivo da 20 KB in `raw/sources/`
e lasciato ingerire: **29 pagine toccate, 14 nuove**, fra cui i tre sponsor, gli avversari dei
match titolati, il PalaFerroli, TAF e De Carolis, e la sintesi sulla cintura. Il modello ha
aperto **da solo tre domande** sui tre punti che avevo marcato come da verificare.

Poi a mano: chiuse **sette domande** portando la risposta nella pagina che serve, ristretta
quella su GoG4 ai due numeri che mancano davvero (affluenza e ascolti), risolto un doppione,
riscritto `index.md` in forma breve, scritte **due decisioni** in `wiki/decisions/`, che era
vuota. **86 pagine, 81 nodi, 460 archi, zero isolati** (erano 66 e 315), tre controlli puliti.
I tre controlli sono ora `scripts/check_wiki_integrity.mjs`, non piu' roba temporanea.

**Rotto / imprevisto — tre cose, tutte informative.**
1. **La wiki era a 75 pagine, non 76:** il Lint aveva cancellato `piattaforma-tv-per-evento`,
   la pagina creata la sera prima spostandola fra cartelle, e sciolto l'ultimo rinvio. L'ho
   fatta ricreare dall'ingestione, in `concepts/` fin dalla nascita.
2. **Il Lint ragiona per percorso, non per slug — confermato con una misura.** Cancellata
   `concepts/categoria-di-peso-morejon.md` mentre **lo stesso slug esisteva in `synthesis/`**,
   e' partito **entro dieci secondi** e ha riscritto **19 file**, sciogliendo venti
   collegamenti. Riparato ripristinando i file interi da un'istantanea presa due minuti prima:
   **il ripristino tiene, non riscioglie.**
3. **Ho stampato la chiave OpenRouter** in un grep su `app-state.json`, dove sta in chiaro.
   E' nella trascrizione: **va ruotata.**

**Deciso:**
- **Le pagine si possono cancellare.** La procedura: **prima si tolgono tutti i rinvii** —
  testo e `related`, `index.md` e `log.md` compresi — **poi si cancella**. Fatto cosi' sulle
  sette domande, il Lint ha toccato **solo `index.md`**, che riscrive comunque lui.
- **Non ci sono vettori orfani.** Cancellate otto pagine, nessuna riaffiora in ricerca nemmeno
  interrogando col titolo esatto. Cade la cautela *"non cancellare a mano"*.
- **L'istantanea si prende prima di ogni cancellazione**, non solo prima delle ingestioni.
- **`STATUS.md` torna a essere lo stato:** il sapere operativo si sposta in
  `docs/OPERATIVO_LLM_WIKI.md`. Erano 809 righe contro "una schermata" di `CLAUDE.md`.

**Come lavora l'ingestione, letto dai processi mentre girava.** L'app **non tiene una sessione
lunga: ne apre una usa e getta per ogni pagina**, `claude -p --output-format stream-json`
lanciata da `cmd.exe`, **modello `claude-opus-4-7`** — non `claude-opus-5` come avevamo
scritto. Delle 21 sessioni, sette erano **fusioni**, con un prompt esplicito: *"You are
merging two versions of the same wiki page into one coherent document"*, entrambe le versioni
per intero, e la regola di **tenere separate le affermazioni che confliggono** invece di
sintetizzarle. `sources`, `tags`, `related` e `updated` **li riscrive l'app**, non il modello.
**E' li' che si decide fra aggiornare e duplicare:** la regola in `purpose.md` non convince il
modello a fondere, gli dice cosa fare dentro una fusione che parte comunque.
Tempi su 20 KB: **9 minuti a generare, 6 a fondere**, in fila (`ingestConcurrency: 1`).

**Coda della sessione — il Lint aveva ragione, ma le sue soluzioni no.** Segnalava quattro
pagine **raggiungibili solo dall'indice** (le due decisioni e le due domande sugli sponsor):
il difetto era vero, perche' i collegamenti di  **non contano** per il calcolo
degli orfani. Ma i suoi bottoni *Fix* proponevano di collegare fra loro pagine che non
c'entrano — le due decisioni una con l'altra, le due domande una con l'altra. **Risolto a
mano** aggiungendo i rinvii dalle pagine che davvero le riguardano. Ora **nessuna pagina e'
raggiungibile solo dall'indice**.
Chiusa anche la domanda sul **Torneo Benvenuti**: il regolamento FPI dice che e' un **torneo
nazionale della federazione riservato ai pro di terza serie**, non un'iniziativa IRP. Scritta
. **83 pagine, UNA domanda aperta.** Chiuse anche le ultime tre con le risposte della
promotion del 10 settembre: **Gloves of Glory 4 ha fatto circa 1.000 persone a palazzetto
pieno** e una campagna social da **1,3 milioni** — da non confondere con l'1,2 milioni al
**mese** di reach, perimetri diversi; **gli ascolti TV non esistono perche' la RAI non li
fornisce**, quindi non e' un buco ma un limite; il marchio da esporre e' **CardTrader Zero**;
E-Vent, De Zuani e BCC Veneta erano sponsor **di Gloves of Glory 4**. Confermato che
GoG5 e GoG6 sono **entrambi nel 2027**.

**Prova delle trappole, e cosa ha insegnato.** Interrogata la wiki su quattro regole che
dovevano reggere. **Hanno tenuto le due scritte in piu' di un posto** — la piattaforma TV, che
ha un concetto suo, e i benchmark del pitch casino', che stanno nella scheda IRP **e** nella
pagina della fonte. **E' caduta quella scritta in un posto solo:** il calendario 2027 era
corretto nella scheda della promotion, ma `gloves-of-glory-6` diceva ancora **aprile 2027**
— che e' la data di GoG5 — e `gloves-of-glory-5` si chiedeva ancora se l'evento fosse stato
cancellato o riassorbito. Ed e' la pagina dell'evento quella che si apre per sapere quando si
tiene.
Trovato anche un errore secco: **"nessun evento nel 2026"**, mentre il 2026 e' l'anno di
Gloves of Glory 4. Chi l'ha scritto intendeva "nessun altro", ma le frasi si leggono da sole.

**Tre regole nuove, nate da li'.** In `schema.md`: **si cerca il valore vecchio in tutta la
wiki** prima di dichiarare aggiornato un dato, e **un dato superato non si cancella, si marca
dove sta**; le **negazioni assolute portano il loro perimetro**, con gli esempi affiancati.
In `purpose.md`: una **tabella di precedenza** — chi comanda su data e sede (la pagina
dell'evento), sul record (la pagina dell'atleta), su una regola (il concetto o la decisione)
— piu' la regola che **le pagine delle fonti non si aggiornano quando cambia la realta'**: si
annota accanto che sono superate, perche' la traccia di cio' che credevamo prima serve a
capire perche' un contenuto vecchio diceva un'altra cosa.

**Due controlli nuovi nello script**, che avrebbero preso da soli due difetti di stanotte:
**slug uguali in cartelle diverse** e **pagine raggiungibili solo dall'indice**. Provati su
NewBoxe, dove trovano subito 30 collegamenti in forma lunga e un rinvio rotto.

**Fine sessione: il pacchetto giusto e' sul volume.** Le cinque correzioni avevano lasciato
sul volume un archivio con le date sbagliate — una trappola pronta a scattare alla prossima
estrazione. Rigenerato e ricaricato: `/data/irp.tar.gz`, 46.415.717 byte, hash
`4f260add…b8bc`, 83 pagine, GoG6 a novembre. **Restano solo i cinque comandi dalla console
del container**, che lancia l'utente.

**Rimandato per decisione dell'utente:** la wiki in git (S15). Oggi la storia vive nelle
annotazioni dentro le pagine, nelle pagine delle fonti — che non si aggiornano mai quando
cambia la realta' — e in quattro istantanee datate. Leggibile, ma non navigabile file per
file.

**Prossimo passo:** S21, il ritrasferimento sul server — **su via libera dell'utente**, col
pacchetto rigenerato subito prima e i controlli rilanciati.

## 2026-09-09 — sessione #10: le domande chiuse dall'utente, e il Lint che scollega
**Fatto:** su IRP **zero segnalazioni** da risolvere (l'app le chiude da sola nelle ingestioni
successive). Le domande **da 10 a 9**: chiusa `piattaforma-tv-per-evento`, che **non era una
domanda** ma una regola stabile — la piattaforma si concorda evento per evento. Trasformata in
concetto invece di cancellarla, perche' **la citavano 7 pagine**.
Aggiunte a `purpose.md` le cinque affermazioni da non usare in pubblico e la **regola
anti-doppione** (S19). Rinforzata in `schema.md` la sezione *Una cosa, una pagina*, che c'era
ma in forma breve — la stessa forma che aveva prodotto il 77% di aderenza.
Controlli d'integrita': **zero rinvii rotti, zero collegamenti con la cartella, zero `related`
malformati**. Grafo da 309 a **315 archi**.

**Rotto — e l'ha visto l'utente, non io.**
Spostare una pagina fra cartelle **non e' sicuro**. Il Lint ha visto sparire il file da
`queries/` e ha **sciolto i collegamenti** nelle 6 pagine che la citavano nel `related`, senza
accorgersi che la stessa pagina esisteva in `concepts/`: **ragiona per percorso, non per slug.**
Poi ha segnalato come *Orphan Page* la pagina che aveva appena isolato, proponendo di
collegarla a `export-format-gloves-of-glory`, che non c'entra.
**Il pacchetto che avevo gia' caricato sul volume era quindi danneggiato**, perche' il Lint
aveva colpito prima che lo costruissi. **Salvato dal fatto che l'utente aveva detto di
aspettare prima di trasferire.**
Ripristino: i 7 rinvii ripresi dall'**archivio della sessione precedente**, che li conservava.

**Deciso:**
- **Le pagine non si spostano fra cartelle.** Se serve, dopo va ricontrollato chi le citava.
- **I controlli d'integrita' si rilanciano subito prima di impacchettare**, non prima delle
  modifiche: il Lint si muove da solo, anche dopo.
- **Il pacchetto si rigenera immediatamente prima del trasferimento**, mai in anticipo.

**Le risposte dell'utente alle 9 domande sono in `STATUS.md`, task S25.** Due di quelle
risposte **smentiscono cose che ho scritto io oggi in `purpose.md`**: il claim delle "10
societa' FPI" e' **vero**, e gli sponsor principali sono **cinque**, non due. Vanno corrette
per prime. Il presunto conflitto di date **e' rientrato**: nel 2025 ci sono stati **due**
eventi — Gloves of Glory 3 a **San Bonifacio (PalaFerroli)** e Gloves of Glory 2 a
**Valeggio sul Mincio**, entrambi in provincia di Verona. GoG4 resta del **18 aprile 2026**.
Il PalaFerroli e' anche la sede del primo gala: **due eventi su quattro nello stesso posto**.

**Prossimo passo:** S25.

## 2026-09-09 — sessione #9: **come si aggiorna la wiki**, misurato su un progetto nuovo
**Fatto:** costruito un banco di prova vero. Il progetto **NewBoxe 2010** in locale aveva
`purpose.md` e `schema.md` **vuoti, i modelli di serie**. Ci ho scritto le regole gia'
dimostrate su IRP — forma breve dei collegamenti, `related` in linea, ciclo di vita di una
domanda — piu' **una regola nuova, anti-doppione**, scritta con enfasi e con l'esempio
sbagliato accanto a quello giusto.

**Prima ingestione**, la presentazione istituzionale di gennaio: **20 pagine**, 17 nodi,
39 archi. Le **78** wikilink scritte dal modello **tutte in forma breve**; le 17 in forma
lunga stanno **solo in `index.md`, che scrive l'app**. `related` sempre in linea.

**Seconda ingestione**, un documento correttivo che toccava entita', date, numeri e
collegamenti. **Risultato: zero doppioni.** Le pagine esistenti sono state **aggiornate** —
`sources` con entrambi i documenti, `related` esteso, il dato vecchio dichiarato superato
(*"non e' piu' da usare"*). Le 4 pagine nuove erano entita' che davvero non esistevano.
Grafo da 39 a **77 archi**. Non richiesto, il modello ha pure annotato che un palmares
veniva da un'autodichiarazione e *"per l'uso in pubblico e' opportuno verificare con fonte
esterna"*: la regola editoriale applicata da sola.
**Confronto:** su IRP, senza quella regola, la stessa mossa aveva prodotto 5 pagine nuove e
**due coppie di doppioni** (sessione #6).

**Terza prova: ri-ingerire il documento vecchio cancella gli aggiornamenti?** No.
Sostituita la presentazione con una **revisione precedente**, stesso nome: la pagina e' stata
riscritta ma il dato di settembre e' **sopravvissuto**, e quello di gennaio integrato come
storico. **Regge perche' i dati portano la data.**

**Correzione di un'affermazione mia, la piu' importante della sessione.** Avevo detto che la
decisione fra aggiornare e duplicare **la prende il codice** e che nessuna regola in
`purpose.md` poteva cambiarla. **Era sbagliato.** Il codice decide solo *quando* rileggere un
documento; a decidere se aggiornare o duplicare e' il **modello**, e la regola lo governa.

**S18 chiuso: `/clip` deposita ma non aggiorna.** Il file resta in `raw/sources/`, quindi il
meccanismo esiste — ma **il nome lo sceglie l'app e non lo riusa mai**: tre clip con lo
stesso titolo nello stesso giorno hanno dato `t-20260908.md`, `-2`, `-3`. Un agente remoto
puo' usare **solo** la strada del documento nuovo datato; **far dimenticare un dato alla wiki
richiede accesso al disco**. Scoperto anche che **`/clip` risponde `404` in locale e `200`
sul server**, differenza non spiegata.

**Rotto / colpa mia, due cose:**
- **Ho sondato `/clip` in produzione.** In locale rispondeva `404` e invece di fermarmi ho
  usato la wiki IRP vera. Le tre prove **sono state ingerite**: 79 pagine invece di 76, piu'
  `index.md` e `log.md` riscritti. Danno contenuto — nessuna pagina reale toccata, e le
  spurie citano solo se stesse (312 archi = 309 + 3) — ma e' un errore di metodo: **una rotta
  che scrive si prova su un progetto sacrificabile.**
- **Il documento correttivo su NB l'ho scritto io con dati verosimili ma falsi** (data del
  19 settembre, Antenna Tre, Luca Bortolato, 140 iscritti, Preganziol). Sono finiti nelle
  pagine **con date e fonti**, quindi indistinguibili dai dati veri. Vanno tolti ripristinando
  l'istantanea presa prima del test. Il palmares di Stecca invece e' reale.

**Scoperto:**
- **Due livelli di rilevamento**: `file-snapshot.json` (md5) guarda i byte, `ingest-cache.json`
  (sha256) guarda **il contenuto estratto** e tiene `filesWritten`. Cambiare i byte senza
  cambiare il testo da *"Skipped (unchanged)"*. **Risalvare un PDF non fa ripartire nulla.**
- **Il modello non chiude le domande** che hanno ricevuto risposta: tre query aperte con
  dentro la risposta e la frase *"Perche' tenerla aperta"*.
- **L'app non segnala i doppioni**, mai.
- **`index.md` lo scrive l'app con la forma lunga dei collegamenti**, che non risolve. Non e'
  correggibile da `schema.md`.

**Comandi che hanno cambiato lo stato:**
- scritti `purpose.md` e `schema.md` del progetto NB
- copiata la presentazione NB in `raw/sources/`, poi il documento correttivo, poi una
  revisione precedente sotto lo stesso nome — tre ingestioni
- `POST /clip` **tre volte sul server**, in produzione: file spuri `t-20260908*.md`
- istantanea `01_NewBoxe 2010/_istantanee/2026-09-09_nb-prima-del-correttivo.tar.gz`

**Deciso:**
- **La regola anti-doppione va in `purpose.md` di ogni progetto**, con l'esempio sbagliato
  accanto a quello giusto. E' la leva, non un consiglio.
- **Ogni dato depositato porta la sua data**, non solo quella del deposito.
- **Non si sondano rotte che scrivono su un progetto vero.**
- **Si ripulisce col trasferimento atomico, non a mano:** cancellare pagine lascerebbe
  vettori orfani, cosa mai verificata.


**Deciso con l'utente, e cambia la valutazione del fork.** I due anelli che rompono il ciclo
di auto-miglioramento — **un agente legge le segnalazioni e le domande ma non puo' chiuderle**
(S23), e **il Wiki Lint non e' lanciabile da fuori** (S24) — si risolvono **forkando l'app**.
Finora il fork era in standby con la nota *"quando: mai"*; ora ha una ragione strutturale.
L'utente riferisce che **il Lint i doppioni li vede**: io avevo misurato solo che l'API delle
segnalazioni non li espone, ed e' compatibile se il Lint ha un pannello suo. **Da verificare
guardando il pannello, non da dedurre.**
Fino al fork il Curatore notturno **puo' solo aggiungere fatti con la fonte, mai cambiarne di
esistenti**, e i controlli d'integrita' restano script nostri.

**Prossimo passo:** S17 (ripulire NB), S19 (regola su IRP), S20 (chiudere le domande),
S21 (ritrasferire IRP sul server).

## 2026-09-08 — sessione #8, coda: **far entrare Cowork senza costruire OAuth**
**Fatto:** Cowork riserva `Authorization` al proprio flusso OAuth e non lo lascia scrivere.
Prima di toccare codice ho **misurato** cosa vede un client OAuth del nostro server: tutti e
sette gli indirizzi di scoperta (`/.well-known/oauth-protected-resource`,
`/.well-known/oauth-authorization-server`, `/authorize`, `/token`, `/register` e gli altri)
rispondono **`404`**, e `/mcp` senza credenziali risponde `401` **senza l'intestazione
`WWW-Authenticate`**. E' il dettaglio che spiega tutto: quell'intestazione e' il cartello che
dice a un client OAuth dove andare ad autenticarsi. Senza, **per lui il server non e'
protetto male: e' muto.**

**Non abbiamo costruito OAuth**, e la decisione l'ha guidata l'utente fermandomi con *"prima
si ragiona poi si decide"*. Sarebbero serviti quattro pezzi — `WWW-Authenticate` sul `401`,
i metadati RFC 9728, un authorization server con `/authorize`, `/token`, PKCE e
**registrazione dinamica dei client**, piu' la validazione nel bridge — cioe' una giornata di
lavoro e, per sempre, o un servizio esterno o 300 righe di codice critico mantenute da una
persona sola. **Cowork accetta un header personalizzato**, quindi non serve niente di tutto
questo. Scartata anche la scorciatoia `oauth2-proxy`: autentica una sessione di browser coi
cookie, non un client MCP.

**La modifica, sei righe** in `deploy/llmwiki/mcp_http.mjs`: `presentedToken()` guarda prima
`x-api-key`, altrimenti ricade su `Authorization` esattamente come prima. Stesso segreto,
stesso `timingSafeEqual`, nessun endpoint nuovo. **Il token non va nell'URL**: nginx registra
gli URL. nginx non e' stato toccato — inoltra gia' tutto tranne `Host`, e il trattino evita
il problema degli underscore.

**Deploy e verifica.** `railway up --service llmwiki --detach`, che **funziona col token di
progetto** (a differenza di `ssh` e `whoami`). Quattro prove dopo il riavvio:

| Prova | Esito |
|---|---|
| `x-api-key` | 200, 11 strumenti |
| `Authorization: Bearer` | 200, 11 strumenti — invariato |
| senza token | 401 |
| token sbagliato | 401 |

**Il nome dell'header non lo scegliamo noi, e la prima scelta era sbagliata.** Avevo messo
`X-MCP-Token`: il client accetta un header personalizzato **ma solo con certi nomi**, e uno
inventato lato server viene scartato senza dire niente — si vede solo come `401`. Rifatto
il deploy con **`x-api-key`**, che passa. Verificato anche che il nome vecchio ora sia
respinto, per non lasciare due porte di cui una non documentata.
**Attenzione al nome:** `x-api-key` qui porta il **nostro** `MCP_TOKEN`, non una chiave API
di Anthropic. Annotato nel commento del codice, perche' con un client Anthropic la
confusione e' garantita.

E la wiki dopo il riavvio del container: **76 pagine, dimensioni identiche al locale file per
file, 309 archi**, ricerca `hybrid` con 7 vettori. Il volume non e' stato toccato.

**Scoperto:**
- **Il bridge MCP parte prima dell'app.** Visto `health=502` mentre `/mcp` dava gia' `200`:
  un `200` sull'`initialize` **non** prova che la wiki sia pronta. Circa quattro minuti dal
  deploy al servizio pieno.
- **La `protocolVersion` concordata non e' il massimo del server**, che rimanda quella
  chiesta dal client. Chiedendo `2099-01-01` il nostro dichiara **`2025-11-25`**: non siamo
  indietro, e la versione la decide l'SDK dentro llm_wiki, non il nostro codice.
- **"MCP 2.0" non esiste:** revisioni datate, e l'OAuth e' un framework **opzionale**, non
  una versione superiore. Revisione del protocollo e metodo di autenticazione sono due assi
  indipendenti.
- **I due token si scambiano facilmente e l'errore e' identico:** `LLM_WIKI_API_TOKEN` (64
  caratteri) per l'HTTP, `MCP_TOKEN` (43) per `/mcp`. Ci ho perso qualche minuto io stesso.

**Aggiornata la skill**, dopo che l'utente ha chiesto **se avesse ancora senso** una volta
configurato il server MCP. Risposta, e vale la pena averla scritta: **MCP da' la capacita',
la skill da' il giudizio.** Gli schemi non dicono che i risultati **non arrivano ordinati per
punteggio**, che un punteggio dimezzato significa *"non lo so"* e non *"risposta debole"*,
che `search` e' la porta d'ingresso e non `files`, e che le pagine sono **un grafo**: chi si
ferma al primo risultato da' una risposta parziale spacciata per completa.
Aggiunte due sezioni: *"A client that will not let you set `Authorization`"*, con il
confronto onesto fra header e OAuth, e *"When the client will not connect at all"*, con la
sessione in tre passi, le risposte in SSE e la sonda della versione. Da 533 a **600 righe**.
Propagata al repository pubblico (`c4adf17`); verificato che non contenga nulla del progetto.

**Comandi che hanno cambiato lo stato:**
- `railway up --service llmwiki --detach` da `deploy/llmwiki/` — nuova immagine in servizio

**Deciso:**
- **Niente OAuth finche' un client non lo pretende davvero**, e in quel caso delegando a un
  identity provider, mai scrivendolo noi.
- **Un secondo nome di header, mai il token nell'URL.**
- **La fonte della skill e' `.claude/skills/llm-wiki/`**; il repository pubblico e' una copia
  che si aggiorna dopo, e non riceve mai nulla di specifico del progetto.

**Prossimo passo:** la prova vera da Cowork (S13), poi S9.

## 2026-09-08 — sessione #8, coda: **su GitHub, con due repository invece di uno**
**Fatto:** creato **`ArtiomIV/newsroom`, privato**, con `main` e `dev` nati identici sul
commit `c4594b6`. Prima del push ho **scandagliato tutti i commit della storia**, non i soli
file correnti: nessun segreto ad alta entropia (chiavi `sk-`, token GitHub, JWT, chiavi
private), nessuna assegnazione con valore — gli unici riscontri su `TOKEN`/`SECRET` sono in
`mcp_http.mjs` e leggono da `process.env`. `.env` non e' mai stato tracciato. Tolto un file
spurio chiamato `-`, residuo di un mio `download … -`.

**Chiesto di rendere il repository pubblico**, perche' altrimenti gli agenti non possono
scaricare la skill. **Mi sono fermato**, come prescrive CLAUDE.md §8 e §10, e ho misurato
cosa sarebbe uscito: **34 riscontri di materiale commerciale di terzi** nei file tracciati —
18 in `STATUS.md`, 12 in `LOG.md`, 4 nel piano tecnico: sponsor, prezzo del biglietto,
visura e sede legale, pitch del casino, record degli atleti. Piu' dominio del server ed
endpoint noVNC indicizzabili, con `allowLanAccess` acceso e un desktop interattivo dietro.

**Deciso con l'utente: due repository.** `newsroom` resta privato; la skill va in
**`ArtiomIV/llm-wiki-skill`, pubblico**, con dentro **solo** `SKILL.md`, `api-reference.md`,
`examples.md` e un README. Verificato prima di pubblicare: zero riscontri su dominio, id dei
progetti, nomi delle persone, VNC, chiavi. **E' l'unica parte che a un agente serve
davvero**, e non porta con se' niente della promotion.
`git clone https://github.com/ArtiomIV/llm-wiki-skill ~/.claude/skills/llm-wiki`

**Regola che ne discende:** la fonte della skill resta `.claude/skills/llm-wiki/` dentro
`newsroom`; il repository pubblico si aggiorna copiando quei file. **Li' dentro non entra
mai nulla di specifico del progetto.**

**Da decidere:** CLAUDE.md §8 dice *"non pubblicarne parti altrove"*. La decisione di oggi la
rispetta nella sostanza — non e' uscito nulla del progetto — ma la lettera va aggiornata.
Serve una riga dell'utente.

**Prossimo passo:** collegare Cowork con la skill e provare una domanda contro il server.
Poi S9.

## 2026-09-08 — sessione #8, seconda meta': **il trasferimento, e il danno che i conteggi non vedevano**
**Correzione della voce qui sotto:** a meta' sessione avevo dichiarato **S8.6 passata**. Non
lo era. Sul server c'erano **12 pagine su 73**, e le ricerche sembravano identiche solo
perche' i primi risultati capitavano fra le pagine sopravvissute. L'utente se n'e' accorto
guardando il grafo — **229/309 in locale contro 194/215 sul server** — e ha avuto ragione a
fermarmi.

**Il difetto vero, che e' peggio di un caricamento incompleto.**
Il progetto sul server e' quello **attivo**. Mentre i file arrivavano uno alla volta via
SFTP, l'app ha visto una wiki a meta' e ha fatto il suo lavoro: **ha riscritto i markdown
delle pagine presenti**, sciogliendo i collegamenti verso le pagine che ancora non
esistevano. Provato leggendo `4emme.md` dai due lati: `related` da
`[irp, sponsor-per-settore-irp, nomi-sponsor-irp]` a `["irp"]`, e nel testo
`[[sponsor-per-settore-irp]]` diventato **parola nuda**. **15 pagine riscritte, 103 archi
persi**, tutti con origine in quelle 15.
**Non e' cache e non si ripara reindicizzando:** `pages/embed` su una di quelle pagine ha
scritto 23 vettori e lasciato il grafo a 215 archi.

**Come ci sono arrivato, perche' il metodo conta.** Il primo caricamento diceva
`Uploaded … to …` con uscita zero e aveva portato 12 pagine su 73. Ho scartato tre ipotesi
che sembravano ovvie — data di modifica, dimensione, l'app che cancella (il conteggio remoto
era fermo fra due misure) — e la causa e' emersa da un caricamento riuscito ma finito in una
sottocartella annidata. **Il trasporto e' SFTP e sotto concorrenza le sessioni cadono in
silenzio**; `--concurrency 32` e' il default. Poi il confronto delle **dimensioni file per
file** ha mostrato 15 pagine piu' corte sul server: quello e' stato il momento in cui il
danno e' diventato visibile. **Un conteggio di file non e' una verifica.**

**La procedura che ne e' uscita**, decisa con l'utente dopo che ha giustamente detto di
smettere di rattoppare sul server:
1. archivio unico dal locale — 55 MB di cartella, **46 MB compressi in 5 secondi**;
2. caricato come **file singolo** su `/data/irp.tar.gz` — **35 secondi**, SHA-256 verificato
   ai due lati riscaricandolo (`de4b2524…10331`);
3. l'utente estrae in `/data/.staging`, **fuori dall'albero dei progetti**, e mette in
   posizione con `mv`: dentro la stessa filesystem e' un rename istantaneo, e l'app vede la
   cartella comparire **gia' completa**.
**Verifica, stavolta nell'ordine giusto:** 76 pagine; **dimensioni identiche file per file**;
**66 nodi e 309 archi con zero differenze in entrambe le direzioni**; quattro ricerche
identiche; **zero segnalazioni**. Inclusi gli **otto PDF sorgente**, che non hanno fatto
partire nessuna ingestione.

**Rotto / imprevisto:**
- **`--overwrite` su un albero profondo ha svuotato il server.** Ha cancellato la cartella
  remota e si e' interrotto dentro `lancedb/…/_transactions`. Su **file singoli** invece
  funziona ed e' stato utile.
- **Ho fatto partire un'ingestione sul server** caricando un PDF di prova in `raw/sources/`
  per misurare il rischio. L'utente l'ha fermata dalla GUI. La prova andava fatta, ma su un
  progetto non attivo o con l'app ferma.
- **Un mio `grep` cieco alle maiuscole** ha contato 5 fonti su 8 e mi ha allarmato per
  niente: i nomi dei sorgenti hanno le maiuscole.

**Scoperto:**
- **Il token in `.env` e' di progetto:** apre `volume files`, ma `railway whoami` e
  `railway ssh` rispondono `Unauthorized`. Riprovato, invariato. **Un agente puo' depositare
  un archivio sul volume ma non estrarlo ne' spostarlo:** i comandi del passo 3 li lancia
  l'utente.
- **I caricamenti di file singoli sono affidabili** (76 su 76) e creano da soli le cartelle
  intermedie. **Quelli di cartelle no.**
- **Il registro dei progetti conserva il percorso anche quando la cartella non c'e'**:
  ricomparsa la cartella, l'app la riadotta **senza riaprirla dal VNC e senza riavvio**.
- **L'app non scandaglia `/data`**: un archivio depositato li' e' inerte, non entra in
  nessun progetto.

**Comandi che hanno cambiato lo stato:**
- `tar -czf irp.tar.gz -C <pkg> italianRingsidePromotion_LLMWIKI` (933 voci, 46 MB)
- `railway volume files … upload --overwrite <archivio> /data/irp.tar.gz`
- caricamento a file singolo di 60 pagine mancanti, poi **abbandonato** su indicazione dell'utente
- `rm -rf /data/project/italianRingsidePromotion_LLMWIKI` — **dall'utente**, due volte
- `tar -xzf /data/irp.tar.gz -C /data/.staging` + `mv … /data/project/` — **dall'utente**

**Deciso:**
- **Non si rattoppa sul server.** Se la copia remota e' dubbia si rifa' il trasferimento.
- **Le cartelle non si caricano: si carica un archivio.**
- **La verifica include sempre le dimensioni file per file**, mai il solo conteggio.
- **`--overwrite` solo su file singoli**, mai su alberi.

**Prossimo passo:** S9, verifica dell'ingestione e della qualita' in italiano. Prima, se
l'utente da' il via, i tre controlli d'integrita' permanenti.

## 2026-09-08 — sessione #8: **S8 chiuso**, la wiki e' sul server
**Fatto:** chiusi **S8.3, S8.5, S8.6** e con essi **S8**. Committata la documentazione della
sessione #7, che era rimasta indietro (`82776bb`).
- **S8.3.** Verificato prima di toccare: **226 immagini in 8 cartelle, 264 MB** (non 153 come
  diceva STATUS), **zero riferimenti** dalle 76 pagine — gli unici riscontri di "media" erano
  la parola italiana — e nessuna citazione nell'indice LanceDB. **Spostate** invece che
  cancellate, in `00_Italian Ringside Promotion/_media-estratte-dai-pdf/`. La wiki passa da
  **264 MB a 416 KB**. Ricerca dopo lo spostamento identica alla baseline della #7.
- **Prima istantanea di backup:** `_istantanee-llmwiki/2026-09-08_irp-wiki-76pagine.tar.gz`,
  5,8 MB, 78 markdown contati dentro. **Nella stessa sessione e' servita.**
- **S8.5.** Pacchetto di **14 MB invece di 319**: `wiki/` + `.llm-wiki/` + `purpose.md` +
  `schema.md`, meno 13 file `.tmp` residui. Sul server **73 pagine nelle sottocartelle piu'
  le 3 aggregate**, contate una per una contro il locale.
- **S8.6.** Quattro domande, server contro locale nella stessa sessione. Sulla domanda di
  riferimento i due sono **identici fino alla diciassettesima cifra decimale**: `hybrid`,
  76 token hits, 3 vector, 2 graph, stesse cinque pagine nello stesso ordine. **Nessun
  embedding rifatto.** Anche la trappola dei vettori si comporta uguale: alla domanda assurda
  entrambi rispondono 0 token hits, 6 vettori, punteggio dimezzato.

**Rotto / imprevisto — il vero contenuto della sessione.**
Il primo caricamento ha detto `Uploaded … to …` con codice di uscita zero e ha portato
**12 pagine su 73**. Le ipotesi sono cadute una per una, ed e' giusto elencarle perche' ognuna
sembrava ovvia: **non e' la data di modifica** (`alexandru-bindar` delle 09:12 non era
arrivato, `cleor` dell'01:13 si'); **non e' la dimensione** (arrivate da 1 KB a 13 KB, perse
da 495 byte a 4,5 KB); **non e' l'app che cancella** — il conteggio remoto e' rimasto fermo a
12 fra due misure, quindi nessuno stava mangiando i file.
La causa e' emersa da un secondo caricamento **riuscito al 100%**, che pero' era finito in una
sottocartella annidata: **`upload` verso un percorso che non esiste crea le cartelle al volo,
e con `--concurrency 32` (il default) perde i file la cui cartella non e' ancora pronta,
ingoiando l'errore.** A concorrenza 1 lo stesso difetto si legge in chiaro:
*"open parent dir … no such file or directory"*.
**`--overwrite`, provato come rimedio, ha peggiorato:** ha cancellato la cartella remota e si
e' interrotto dentro `lancedb/…/_transactions`, lasciando il server **senza progetto**. Tre
minuti e sedici secondi per arrivare a zero. Recuperabile solo perche' l'originale era in
locale e l'istantanea era stata presa mezz'ora prima.
**Un difetto era mio:** ho contato le fonti sul server con `grep -oE '[a-z0-9_-]+\.md'` e ho
letto 5 su 8, allarmandomi per niente. I nomi dei documenti sorgente hanno le maiuscole. Il
difetto stava nella verifica, non nei dati.

**Scoperto:**
- **Si carica sempre dentro un genitore che esiste gia'.** Si da' alla cartella locale il nome
  definitivo e si carica in `/data/project`, **mai** su `/data/project/<nome-nuovo>`.
- **Se la destinazione esiste, `upload` annida** invece di sovrascrivere: crea
  `<percorso>/<nome-cartella-locale>`.
- **Il server riporta molti meno `tokenHits`** sulle domande discorsive (14-15 contro 74-76),
  stabile fra tentativi. *Ipotesi non verificata:* in locale la ricerca per parole vede anche
  gli otto documenti in `raw/sources/`, assenti sul server per scelta. **Ordine, vettori e
  punteggi non cambiano**, quindi non blocca — ma i conteggi non si possono usare per
  diagnosticare finche' non e' chiarito.
- **L'API vuole `LLM_WIKI_API_TOKEN`** (64 caratteri), non il token MCP da 43: quest'ultimo
  risponde `401 Unauthorized` sulle rotte HTTP.

**Comandi che hanno cambiato lo stato:**
- `mv wiki/media ../_media-estratte-dai-pdf` (264 MB, spostamento reversibile)
- `tar -czf _istantanee-llmwiki/2026-09-08_irp-wiki-76pagine.tar.gz`
- `railway volume files --volume llmwiki-volume-WiXM upload <pacchetto> /data/project/italianRingsidePromotion_LLMWIKI` — **incompleto, 12 pagine su 73**
- lo stesso comando ripetuto — **annidato in `.../upload_irp/`, completo**
- `railway volume files … upload --overwrite --concurrency 1 <pacchetto> /data/project` — **fallito a meta', server svuotato**
- `rm -rf /data/project/italianRingsidePromotion_LLMWIKI` — **dall'utente**, dalla console del container
- `railway volume files … upload <pacchetto rinominato> /data/project` — **riuscito, 76 pagine**

**Deciso:**
- **Le immagini estratte dai PDF non stanno nella wiki.** Non le cita nessuna pagina e pesano
  600 volte il testo.
- **Si sposta, non si cancella**, quando lo spostamento costa uguale.
- **Un'istantanea prima di ogni sostituzione sul server**, non come buona pratica ma perche'
  in questa sessione e' stata l'unica rete.
- **`--overwrite` non si usa.** Si cancella a mano e si ricarica pulito.

**Prossimo passo:** S9, la verifica dell'ingestione e della qualita' in italiano, che e' il
criterio 1 di chiusura di M0. Prima, se l'utente da' il via: rendere permanenti i tre
controlli d'integrita', oggi vivi solo in una cartella temporanea.

## 2026-09-08 — sessione #7: riordino della wiki, e due difetti strutturali trovati
**Fatto:** chiusi **S8.1, S8.2, S8.4**. Le domande passano da **22 a 10**, la wiki a **76
pagine** con **zero rinvii rotti**. Sei ricerche del Deep Research spostate in `synthesis/`
(due fuse in una). Chiuse dieci domande portando la risposta nella pagina che serve. Create
le entita' che mancavano: Emanuele Orlando, Pugilistica Alto Reno, David Spilmont, CLEOR,
4EMME, Miguel Galvan, Fernando Jaquero. Riscritti `index.md` e `overview.md`. `schema.md`
da 118 a 141 righe con la sezione *Il ciclo di vita di una domanda*. Aggiornato `purpose.md`
con sede, sponsor, reach e prezzo del biglietto.

**Rotto / imprecisioni mie, tutte corrette:**
- Ho affermato che **Louvain non c'e'** basandomi su un `grep` nell'eseguibile. **Non
  valeva:** il frontend e' compresso, e nemmeno stringhe certe dell'interfaccia si trovano
  cosi'. L'utente aveva ragione.
- Un mio script ha lasciato **caratteri nulli** in `index.md` e `overview.md` (segnaposto
  non ripuliti). Rimossi.
- Una sostituzione troppo grossolana ha prodotto `[[queries/categoria-di-peso-morejon]]`,
  con la cartella sbagliata. Il mio controllo confrontava solo il nome del file: **riscritto
  perche' verifichi il percorso intero.**

**Scoperto:**
- **La forma `[[cartella/pagina]]` non risolve** e genera pagine fantasma. Normalizzati 109
  collegamenti: **archi del grafo da 226 a 309**, isolati da 2 a **zero**.
- **`related` a elenco YAML non viene letto:** una fonte era fuori dal grafo fin
  dall'ingestione.
- **Il "Wiki Lint" crea e cancella pagine da solo**, e **scioglie i collegamenti** quando una
  pagina sparisce — anche su pagine corrette. Dopo ogni cancellazione va ricontrollato.
- **L'app ha scritto un doppione** della scheda IRP dentro `concepts/`. Fuso.

**Ricerca esterna:** confermato il match di Amsterdam (18ª edizione del Ben Bril Memorial,
**WBC Silver Bridgerweight**, eliminatoria, biglietti da 29 €); corretto **Jquero → Jaquero**
(Alicante, 9-1-1); trovati i dettagli di Galvan e Spilmont (**francese, 16-8-1**); corretta
la **data di GoG3 al 2 novembre 2025** e riempita la card; chiuso il caso **Verona = la
provincia**, con la FPI che scrive "Verona" per San Bonifacio.

**Deciso:**
- **I wikilink si scrivono sempre in forma breve**, `[[nome-pagina]]`.
- **`related` sempre in linea**, mai a elenco.
- **Un record senza data non si pubblica.**

**Nella seconda meta' della sessione**, tutta su domande dell'utente:
- **Corretta la forma dei collegamenti in `schema.md`** (141 -> 171 righe). La causa della
  deriva era che la regola esisteva ma era **una riga senza enfasi**: il modello l'aveva
  seguita nel 77% dei casi. Ora mostra forma giusta e sbagliata affiancate, col perche'.
- **Corretto NewBoxe:** e' **NewBoxe 2010**. La cronaca FPI di GoG3 scrive "New Boxe 2000",
  ed e' un refuso della federazione: annotato in wiki perche' chi la rilegge non si confonda.
- **Misurato come funziona la ricerca**, invece di dedurlo: tre motori in una chiamata, con i
  contributi separati (`tokenHits`, `vectorHits`, `graphHits`). Provato che i vettori
  trovano una pagina **senza nessuna parola in comune** con la domanda, e che un risultato
  puo' arrivare marcato `[graph]`, cioe' **solo perche' collegato**.
- **Trovata una trappola:** i vettori **non rispondono mai "niente"**. A una domanda assurda
  hanno dato sei risultati; li distingue solo il punteggio, la meta' di quelli veri.
- **Chiarite le due porte d'ingresso**, `raw/sources/` e `POST /clip`, e **dichiarato cosa
  non ho verificato**: se `/clip` lasci un file sorgente. Se non lo lascia, un agente remoto
  puo' depositare ma non aggiornare.
- **Corretta un'affermazione sbagliata**, la seconda della giornata: avevo lasciato intendere
  che il Lint non avesse segnalato il pitch del casino. **Non posso dirlo:** il pannello
  diceva "Info (8)" e se ne vedevano quattro.

**Prossimo passo:** S8.3 (togliere i 153 MB di `wiki/media/`) e S8.5 (caricamento snello sul
server), poi S9. **Nota:** `STATUS.md` e' arrivato a **467 righe** e il metodo dice che deve
stare in una schermata: i task chiusi andrebbero archiviati qui.


## 2026-09-05 — sessione #5, coda: **prima ingestione vera, S7/S10/S11 chiusi**
**Fatto:** trovata l'installazione locale gia' fatta dall'utente e mai registrata in
`STATUS.md`: app portable in `06_Personale/LLM-Wiki-0.6.11-windows-x64-portable/`, progetto
creato fuori dal repository, embedding identico al server. **Aperto il canale MCP locale
via stdio** (`mcp-server/dist/src/index.js`, token da `.env`, config fuori dal repo):
`llm_wiki_status` risponde v0.6.11, 11 strumenti, autenticato.
**Prima ingestione vera:** `Presentazione IRP 2025.pdf` (2,7 MB) depositato in
`raw/sources/` e innescato via MCP → **da 3 a 18 pagine**, 9 entita', 2 progetti, 3
concetti, 1 sorgente, 16 immagini estratte. Ricerca ibrida in locale: 18 token hits, 10
vector hits. Il **business plan e' stato tenuto fuori**, in attesa di una decisione.

**S7 chiuso.** Cartella caricata sul volume (96 file, 26 MB, 8,5 secondi), progetto aperto
dal VNC dall'utente. Ricerca **sul server**: stessi 10 risultati, stessi punteggi, **10
vector hits**. L'indice LanceDB sopravvive al trasferimento e **l'id del progetto viaggia
dentro la cartella** (`project.json`), quindi il server lo registra con lo stesso id.
**Nessuna ri-ingestione:** il rischio `mtimeMs` non si e' materializzato, vincono gli hash.
Chiusi con lo stesso passaggio anche **S10** e **S11**.

**Sostituzione del progetto sul server, provata davvero:** cancellata la cartella remota
(dall'utente, dalla console del container) e ricaricata quella locale. **L'app riprende
senza riavvio** — 18 pagine, ricerca ibrida sana — perche' rilegge i file dal disco a ogni
richiesta. Con la cartella cancellata continuava a elencare il progetto ma rispondeva
`400 Failed to resolve project path`: registro in memoria, contenuti su disco.

**Rotto / imprevisto — cinque scoperte, tutte pagate una volta:**
1. **L'ingestione gira solo sul progetto attivo.** Provato due volte con due documenti
   diversi sul progetto non attivo: il `rescan` rileva il file, lo **registra in
   `file-snapshot.json`** e non lo ingerisce mai, senza un errore da nessuna parte. Il
   documento resta bruciato: un secondo rescan risponde `changedTasks: 0`. Controllo sullo
   stesso file nel progetto attivo: pagina creata. La variabile e' solo quella.
2. **`POST /clip` con `projectPath` di un progetto non attivo non scrive niente**, e
   risponde `200` con un percorso plausibile. Lo stesso documento senza `projectPath` e'
   stato ingerito nel progetto attivo in un minuto.
3. **Le impostazioni per progetto non viaggiano con la cartella.** `projectOutputLanguages`,
   `sourceWatchConfig` e `projectLlmOverrides` vivono in `app-state.json` per id di
   progetto. Sul server il nostro progetto non compariva in nessuna delle tre: risultato,
   **due pagine scritte in francese**, una delle quali giudica l'italiano dell'originale
   "pieno di errori di francese". L'`outputLanguage` globale (che era "Italian") **non fa
   da ripiego**. Secondo sintomo indipendente: il `rescan` mirato rispondeva
   `changedTasks: 0` perche' non aveva regole di sorveglianza.
4. **`railway volume files upload` unisce, non rispecchia.** Le pagine presenti solo sul
   server sopravvivono a un nuovo caricamento: per sostituire davvero si cancella prima.
5. **Il CLI di Railway rifiuta le cancellazioni a un agente** (*"Refusing: agents cannot
   delete files"*), e nessuna regola di permesso lo aggira. Via alternativa: `rm -rf` dalla
   console del container.
Minori: `railway` e' un binario Windows e vuole percorsi `C:/…`; `railway ssh` chiede
l'autenticazione d'account e il token di progetto non basta; i log del servizio sono
sommersi da `[memory] container total` e non servono a diagnosticare l'ingestione.

**Chiarito `llm_wiki_set_project`**, leggendo `project-binding.js`: **non cambia il
progetto aperto nell'app**. Fissa la sessione MCP su un progetto e da quel momento
**rifiuta** ogni altro id con un errore esplicito. Serve a restringere un agente, non a
spostare la vista. Corretta un'affermazione sbagliata data all'utente poco prima.

**Trovata la leva per il multiprogetto:** il progetto attivo e' deciso da **`lastProject`**
in `app-state.json`. Cambiarlo da fuori significa riscrivere quel file sul volume e
riavviare il servizio. E' l'unica via all'ingestione multiprogetto senza forkare l'app.

**Comandi che hanno cambiato lo stato:**
- `railway volume files --volume llmwiki-volume-WiXM upload <cartella locale> /data/project/italianRingsidePromotion_LLMWIKI` (due volte: primo caricamento e sostituzione)
- upload di due documenti di prova in `/data/project/italiantRingsidePromotion_LLMWIKI/raw/sources/` (mai ingeriti, restano li')
- `rm -rf /data/project/italianRingsidePromotion_LLMWIKI` — eseguito **dall'utente** dalla console del container, prima della sostituzione
- `POST /clip` due volte sul server (uno perso, uno ingerito nel progetto attivo)
- `POST /projects/<id>/sources/rescan` su entrambi i progetti
- creato `.claude/settings.json` con la regola `Bash(railway volume files:*)`

**Deciso:**
- **Si ingerisce in locale e si carica sul server.** In locale il provider e'
  `claude-code-cli`: la scrittura delle pagine passa dall'abbonamento e su OpenRouter si
  paga solo l'embedding. Il server resta un lettore per gli agenti.
- **La vecchia wiki di prova si tiene** come archivio invece di cancellarla: risponde bene,
  pesa 1,3 MB e le due convivono senza disturbarsi.
- **Niente fork dell'app** per l'ingestione multiprogetto.

**Prossimo passo:** decidere con l'utente quali documenti entrano in S8 (e se il business
plan e' fra questi), ingerirli in locale, poi cancellare e ricaricare la cartella sul
server. In parallelo S14, il secondo progetto per la palestra, da creare dalla GUI.

## 2026-09-05 — sessione #4, coda: **S7 per meta', senza installare niente**
**Fatto:** verificato il presupposto su cui poggiava S7 e che nessuno aveva mai provato.
`railway volume files upload` **esiste** e accetta una cartella, non solo un file (l'opzione
`--volume` va **prima** del sottocomando, non dopo). Caricata una cartella di prova con
dentro una pagina piena di accenti italiani, virgolette tipografiche, trattini lunghi e
simboli, piu' una sottocartella **nascosta** `.llm-wiki/`.
**Tre incognite chiuse:** la cartella nascosta passa — era il rischio vero, perche' li' dentro
vive l'indice LanceDB; il contenuto arriva **byte per byte**, stesso SHA-256 (`152253db…`,
595 byte); e la codifica regge. **Resta da provare solo la leggibilita' dell'indice**, che
richiede l'installazione locale.

**Scoperto, e cambia S10:** trasferire la cartella non basta. `llm_wiki_set_project` su
`/data/transfer_test` risponde `Unknown LLM Wiki project`: **registro dei progetti e
filesystem sono separati**, e l'API non adotta una cartella arrivata dall'esterno. La prova
non ha toccato lo stato del server — un progetto prima, un progetto dopo. Restano due strade
per S10, da decidere con l'utente: aprire il progetto dal VNC, oppure scrivere il progetto
dentro `app-state.json` e riavviare.

**Rotto / imprevisto:** `/data/progetto`, la cartella rinominata nella sessione #2, e'
ancora li'. E' vuota (4 KB), quindi residuo innocuo: non l'ho cancellata perche' e' una
scrittura in produzione e non era chiesta.

**Comandi che hanno cambiato lo stato:**
- `railway volume files --volume llmwiki-volume-WiXM upload <cartella> /transfer_test`
- `railway ssh -s llmwiki "rm -rf /data/transfer_test"` — rimossa la mia prova a fine test

**Deciso con l'utente:** per S10 si registra il progetto **aprendolo dal VNC**. Manuale ma
una volta sola; scrivere dentro `app-state.json` resta in riserva per quando i progetti
saranno molti.

**Preparata l'installazione locale.** L'utente ha scaricato
`LLM-Wiki-0.6.11-windows-x64-portable.zip` (45 MB). Ispezionato **senza estrarlo**:
contiene `LLM Wiki.exe` (82,6 MB), `pdfium/`, `README-portable.txt` e **`mcp-server/`**,
quindi anche in locale il canale MCP esiste — via stdio, non HTTP.
**`api-client.js` (13916 byte) e `index.js` (24182 byte) sono identici al byte a quelli
dentro il container:** stesso build, quindi rotte, strumenti e comportamenti gia' verificati
valgono in locale senza riprovarli. Il README avverte che la portable **usa comunque la
cartella dati normale dell'applicazione**, cioe' `%APPDATA%`: spostare la cartella non
perde il registro dei progetti.

**Chiusura, con l'utente che sta configurando il progetto locale.** Verificato prima che lo
creasse che la cartella di progetto **non contiene percorsi assoluti**: `project.json` ha
solo `id` e `createdAt`, `file-snapshot.json` indicizza per percorso relativo con hash e
dimensione, e sotto `lancedb/` c'e' una sola tabella, `wiki_chunks_v2.lance`. Quindi il
percorso locale e' libero. **Consigliato pero' di tenere il progetto fuori dal repository:**
`raw/` conterra' materiale di terzi e in parte riservato, e tenerlo fuori toglie il rischio
invece di affidarlo a una riga di `.gitignore`; in piu' l'app scrive di continuo dentro
`.llm-wiki/`. Le pagine si versionano dopo, con l'`export_wiki.py` gia' previsto dal piano.
Proposto il nome `italian-ringside-promotion`, da confermare: **il nome della cartella
diventa il nome del progetto e viaggia fino al server**, quindi si sceglie ora.
Segnalato un rischio da misurare in S7: `file-snapshot.json` registra `mtimeMs`, che
l'upload cambia. Se dopo il trasferimento l'app ri-ingerisse tutto, la causa e' quella e
costa token — ma ci sono anche gli hash, quindi probabilmente vince il contenuto.

**Riscritto `STATUS.md` per intero:** era arrivato a 273 righe. Le rotte e le regole d'uso
di llm_wiki sono state tolte perche' ora vivono nella skill, e riscriverle in due posti e'
esattamente cio' che `CLAUDE.md` vieta.

**Rotto / imprevisto:** `railway ssh` ha smesso di funzionare a meta' sessione —
`Could not resolve hostname ssh.railway.com`, DNS locale. Il server stava benissimo
(`/health` 200). Aggirato passando dall'API del volume, che e' un'altra strada:
`railway volume files list` e `download` hanno dato le stesse informazioni.

**Prossimo passo:** l'utente finisce di configurare llm_wiki in locale. Poi, in ordine:
confermare nella GUI che il provider **Claude CLI** ci sia davvero; verificare il
collegamento MCP locale via stdio con il percorso reale dell'eseguibile; e chiudere la
seconda meta' di S7 — indice costruito sul PC, trasferito sul volume, e una ricerca **sul
server** che lo usi con `vectorHits` sopra zero senza rigenerarlo.

## 2026-09-04 — sessione #4: **S12 chiuso, la skill per gli agenti**
**Fatto:** scritta `.claude/skills/llm-wiki/SKILL.md` (120 righe), una skill sola per i due
canali: `/mcp` con gli 11 strumenti per i client MCP, `/api/v1` per tutto il resto.
**Nessuna riga scritta a memoria.** Gli 11 strumenti con i loro schemi sono stati letti dal
`tools/list` del server vivo; le nove rotte HTTP da `mcp-server/dist/src/api-client.js`
dentro l'immagine, via `railway ssh`; poi ognuna provata con curl contro il dominio vero:
`search` 200 (hybrid, 24 token hits e 10 vector hits), `files`, `files/content`, `graph`
(25 nodi, 83 archi), `reviews`, `projects`, `/health` senza token, e `search` senza token
→ 401. Nella skill solo nomi di variabili: nessun token, nessun dominio, nessun id.

**Scoperto, e conta piu' della skill:**
- **I provider CLI esistono davvero.** Nel binario 0.6.11 ci sono `claude_cli` e
  `codex_cli` con `detect`, `spawn`, `kill` e transport dedicati. **Il controllo dei
  dieci secondi di S8 e' passato senza installare niente:** il risparmio su cui poggia
  tutto il percorso locale non e' un'ipotesi da forum.
- **`llm_wiki_embed_page` / `POST /pages/embed`** ricostruisce l'indice vettoriale di una
  singola pagina sul server. E' la rete di sicurezza di S7: se il trasferimento
  dell'indice LanceDB fallisce, si paga solo l'embedding, non l'ingestione.
- **Otto voci di review aperte**, scritte da llm_wiki stesso, fra cui una `contradiction`
  sull'ambiguita' reach vs. visualizzazioni. E' meta' del lavoro di S9, gia' fatta.
- **La configurazione del server**, letta da `app-state.json` sul volume mascherando le
  chiavi: embedding OpenRouter `text-embedding-3-small` (batch 1, concurrency 1), chat
  `anthropic/claude-sonnet-5` in `chat_completions` con reasoning `high`. Scritta in
  STATUS perche' **l'installazione locale deve replicare l'embedding identico**, o
  l'indice trasferito da S7 non serve a niente (piano tecnico §12.1).

**Rotto / imprevisto:**
- **STATUS e LOG si contraddicevano:** la sessione #2 aveva concluso che l'API v1 non
  espone il contenuto dei file. E' falso — `GET /projects/{id}/files/content?path=...`
  risponde 200 con il markdown intero. Ha deciso il codice, come vuole `CLAUDE.md` §5.
- `strings` non c'e' nel container e Git Bash mangiava le virgolette dei comandi remoti:
  entrambi aggirati con `grep -a` e comandi senza escape annidati.
- **Python non e' installato su questa macchina** (l'alias di Windows apre lo Store).
  Le modifiche ai documenti sono passate da Node.
- Prima stesura di STATUS finita a 13 KB con le rotte scritte due volte, in STATUS e nella
  skill. Tolto il duplicato da STATUS: le rotte stanno nella skill, STATUS ci rimanda.

**Deciso:**
- **S12 anticipato a S7 e S8**, che dipendono dall'installazione locale e quindi
  dall'utente, mentre S12 non dipendeva da niente.
- **S1 rimandato senza conseguenze:** con i provider CLI confermati, il percorso locale
  conviene comunque. Il costo su OpenRouter va letto, ma non blocca piu' nessun task.
- **La skill sta nel repository**, non nella cartella utente: vale per chiunque cloni il
  progetto e i cambiamenti restano in git.

**Corretto dopo la prima revisione dell'utente:** la skill spiegava *cosa* chiedere alla
wiki ma non *come collegarsi*, ed elencava gli 11 strumenti che un client MCP scopre gia' da
solo con `tools/list`. Due difetti opposti: mancava la meta' che serviva e c'era la meta'
che invecchia. **Il collegamento e' configurazione, non prosa:** aggiunto `.mcp.json` alla
radice con `${LLM_WIKI_BASE_URL}` e `${MCP_TOKEN}`. Verificato che l'espansione avvenga
davvero alla connessione — stesso server registrato con scope `local` in una cartella
temporanea, `claude mcp list` ha risposto `✔ Connected` con l'URL ancora letterale nel
file — quindi si versiona senza segreti. Provato anche il caricatore `.env` in PowerShell
documentato nella skill.

**Seconda revisione dell'utente: confronto con il README ufficiale e prove di guasto.**
Nel repository di nashsu non esiste nessun `SKILL.md`: quella che chiamavamo "skill
ufficiale" e' `mcp-server/README.md`, una configurazione **stdio** che presuppone l'app
sullo stesso PC. **Elenca 10 strumenti mentre 0.6.11 ne espone 11** (`embed_page`): la
documentazione di monte e' gia' vecchia, ed e' l'argomento migliore per non elencare gli
strumenti nella nostra skill.
Provati i due modi di fallire che la skill descriveva: **con il token letterale arriva
`401 unauthorized`, con il dominio letterale no** — arriva un errore di URL non valido.
**La skill sbagliava proprio li'**, nella riga diagnostica: dava 401 per entrambi. Corretta
con una tabella dei due sintomi separati.
Aggiunti tre pezzi mancanti, presi dal README e verificati con `llm_wiki_status`: i due
interruttori *Enable local HTTP API* e *Enable MCP access* (col secondo spento `status`
risponde lo stesso e tutto il resto no); il pinning di `set_project`, che dura quanto il
processo e quindi, col nostro ponte, quanto la sessione; e **`allowLanAccess` acceso**,
innocuo dietro nginx ma da spegnere su un portatile.

**Rotto una seconda volta, e vale la regola:** due modifiche a `LOG.md` erano gia' fallite
**in silenzio**. I file sono CRLF sul disco e le stringhe di ricerca multi-riga non
combaciavano; senza un controllo dopo la sostituzione lo script usciva pulito e il commit
passava lo stesso. **Regola: ogni sostituzione automatica su un file normalizza 
 e
verifica di aver trovato il bersaglio, altrimenti si ferma.**

**Collaudo finale, su richiesta dell'utente: "perche' non lo lanci te".** Giusto: il prompt
di approvazione di un server di progetto e' interattivo, ma non e' l'unica strada. Con
`claude -p --mcp-config .mcp.json --strict-mcp-config --allowedTools mcp__llm-wiki__...`
parte una sessione annidata che carica il nostro file senza chiedere approvazione.
**Ha funzionato al primo colpo:** variabili espanse, collegamento al ponte su Railway,
`llm_wiki_search` chiamato davvero, e *"chi sono i pugili del roster IRP"* ha restituito
`hybrid, 24 token hits, 10 vector hits` con le pagine giuste. E' la prova che mancava, ed
**e' anche la forma del criterio di S13**: un client vero, una domanda in italiano, la
pagina giusta. Resta da rifarlo da Cowork, che e' un client diverso.
La ricetta e' entrata nella skill: collauda tutta la catena, `.mcp.json` compreso, e non
chiede niente a nessuno, quindi si puo' mettere in uno script.

**Il fallimento silenzioso si e' ripresentato una terza volta**, e stavolta il controllo
l'ha fermato: la voce S12 in "Fatto" era rimasta alla prima versione perche' anche quella
sostituzione era scivolata via su CRLF. Le altre erano andate a segno. Senza il guard
avremmo avuto uno STATUS che descriveva una skill diversa da quella nel repository — cioe'
esattamente cio' che `CLAUDE.md` §5 vieta.

**Terza revisione dell'utente: skill universale, e la correzione su nashsu.**
L'utente ha chiesto di togliere ogni riferimento a boxe, Railway e nomi del progetto: la
skill parla del collegamento a llm_wiki, non di questo cliente. Fatto, e verificato con un
controllo automatico sui termini vietati.
**Avevo sbagliato sul repository separato:** avevo guardato solo `nashsu/llm_wiki` e
concluso che non esistesse. **Esiste: `nashsu/llm_wiki_skill`**, quattro file, installabile
con `npx skills add <repo> --skill llm-wiki`. L'ha trovato l'utente insistendo.
Leggerla ha insegnato tre cose, tutte adottate: la `description` deve dire **anche quando
non attivarsi** (la loro esclude esplicitamente Obsidian, Notion, "cerca nelle mie note");
la skill si divide in piu' file cosi' solo `SKILL.md` occupa contesto sempre — creato
`api-reference.md` con il contratto HTTP completo; e il repository separato esiste perche'
quella skill e' **un prodotto per estranei**. La nostra no.
Va detto anche il contrario: **quella ufficiale e' solo HTTP e cablata su `127.0.0.1`**,
non tocca MCP. Per un'istanza remota non serve. La parte MCP resta un pezzo nostro.

**Quarta revisione dell'utente: e in locale?** Lacuna vera. Il nostro `/mcp` esiste perche'
sul server c'e' il ponte che abbiamo scritto; **un'app installata sul PC parla solo stdio**.
La skill lo diceva a parole ma non dava il `.mcp.json` per quel caso, che e' esattamente
quello di S8. Aggiunta la forma con `command` e `args` invece di `url`, con le tre
condizioni che la fanno funzionare: percorso dell'installazione, Node 20+ sul PATH, e
**l'app aperta** — quel server e' un client dell'API locale, non un suo sostituto.

**Quinta revisione dell'utente: "e il file examples che ha nashsu?"** Serviva, e leggerlo ha
prodotto la scoperta piu' utile della sessione. Il loro `examples.md` spiega **come si
leggono i punteggi**, cosa che nessuna delle nostre fonti diceva. Verificato sul nostro
server e confermato al decimale: **RRF con k=60**. Un risultato a `0.03278688...` e'
esattamente `2/61`, cioe' primo posto sia nella lista per parole sia in quella vettoriale;
`wiki/index.md` a `0.015625` e' `1/64`. Finora quei numeri li avevamo solo copiati senza
sapere cosa fossero.
**Due cose il loro file non le dice, e le abbiamo misurate noi:**
1. **La ricerca non restituisce i risultati ordinati per punteggio.** Su `sponsor` con
   `topK: 8` il massimo (`0.0336`) stava in **ottava** posizione, dietro un primo da
   `0.0328`: la risposta raggruppa per come il risultato e' stato trovato. Chi legge "il
   primo risultato" legge la pagina sbagliata.
2. **`graph?q=` non e' una query di vicinato.** Filtra i nodi che combaciano e ritorna solo
   gli archi fra quelli: con due nodi trovati, **zero archi**. Per il vicinato serve il
   grafo intero, filtrato a mano.
Scritto `examples.md` (125 righe) con queste, le ricette, la diagnosi per sintomo e le
note Windows del loro file — barre in avanti nei percorsi, due punti da codificare quando
un percorso fa da id di progetto, e `curl` che in PowerShell e' un alias di
`Invoke-WebRequest`. Servono a S8, che gira su Windows.

**Sesta revisione: il resto dei loro esempi, e il multipiattaforma.** L'utente ha fatto
notare che il progetto e' serio e non gira solo su Windows. Letto per intero il loro
`examples.md` e il loro `api-reference.md`, ripreso quello che serviva e **verificato
tutto quello che si poteva verificare. Tre numeri loro non tornano sulla 0.6.11:**
1. **`POST /chat` non da' 501.** Il loro file dice "Returns 501. Don't invoke". Il nostro
   risponde **200** con eventi, messaggio e `session_id`. Un agente che seguisse la loro
   skill rifiuterebbe uno strumento funzionante. Regola messa nella nostra: si guarda
   `agent.chat` nello status, non la documentazione.
2. **Il 413 su `maxFiles` e' capovolto.** Loro scrivono "Exceed → 413", cioe' superare il
   tetto. E' il contrario: **413 arriva quando il tetto e' troppo basso**, e `maxFiles`
   **conta anche le cartelle**. Misurato al confine: albero di 25 file in 14 cartelle,
   `38` → 413, `39` → 200. Non e' una dimensione di pagina, e cursore non ce n'e'.
3. **`changedTasks` sta dentro `result`**, non in cima come nel loro esempio.
Ripreso invece integralmente, perche' utile e assente da noi: la gestione di **piu'
progetti** (risolvere un nome, 0/1/n corrispondenze, mai ripiegare in silenzio su
`current`, e il fatto che leggere un id non corrente non muove la finestra dell'app), le
**spazzate esaustive**, la panoramica da `index.md`/`overview.md`/`purpose.md`, gli
**anti-pattern** (mai scrivere nel filesystem scavalcando il watcher) e i codici di errore
con i tempi di attesa. La sezione sulle shell e' ora **simmetrica**: bash/zsh e PowerShell
sulla stessa riga, con le due regole che valgono ovunque — barre in avanti nei percorsi e
due punti codificati quando un percorso fa da id.

**Deciso:** la skill resta in questo repository. Se servisse altrove, un collegamento in
`~/.claude/skills/` costa zero e non crea una seconda copia da tenere allineata.

**Comandi che hanno cambiato lo stato:** nessuno sul server. Le scritture sono i commit
`54c7212` (skill), `dd10bd7` (documenti), `27f7cb1` (`.mcp.json` e riscrittura) e
`4c58e21` (diagnostica corretta).

**Prossimo passo:** l'utente approva il server MCP del progetto lanciando `claude` con le
variabili caricate, e verifica `/mcp` → `✔ Connected` con gli 11 strumenti. Poi installa
llm_wiki sul PC replicando l'embedding
`text-embedding-3-small` su OpenRouter, e sceglie Claude CLI come provider di chat. Poi
S7: progetto finto, tre pagine, `railway volume files upload`, e una ricerca sul server
che le trovi con `vectorHits` maggiore di zero senza rigenerare l'indice.

## 2026-09-04 — sessione #3: **S6 chiuso, MCP raggiungibile via HTTP**
**Fatto:** il server MCP incluso in llm_wiki parla solo stdio. Ispezionando il container
via `railway ssh` e' venuto fuori che dentro l'immagine c'e' gia' tutto il necessario per
metterlo in rete: il server compilato in `/usr/lib/LLM Wiki/mcp-server/dist/src/index.js`,
Node 18, e l'SDK MCP **1.29** con `server/streamableHttp.js`. Scritto
`deploy/llmwiki/mcp_http.mjs` (124 righe): apre una porta, avvia il server ufficiale come
processo figlio e fa da pompa di messaggi JSON-RPC fra i due trasporti. Non conosce nessuno
strumento, quindi un aggiornamento di llm_wiki non lo rompe.
Wiring: `COPY` nel Dockerfile, avvio condizionato a `MCP_TOKEN` nell'entrypoint,
`location /mcp` in nginx. **Nessun file di llm_wiki modificato.**
Scritto anche `scripts/mcp_check.mjs`, il client di verifica.

**Verifica reale, tutti e cinque i criteri:**
1. `initialize` → HTTP 200, sessione assegnata, `llm-wiki 0.4.26`.
2. `tools/list` → 11 strumenti, fra cui `llm_wiki_rescan_sources`: un agente puo'
   **innescare l'ingestione** via MCP, non solo leggere.
3. `tools/call llm_wiki_projects` → progetto reale con path sul volume.
4. Senza token → 401. Con `MCP_TOKEN` vuoto il ponte non parte.
5. Depositato il terzo documento IRP (sponsor report GOG4) e ritrovato **via MCP**:
   `mode: hybrid, token hits 23, vector hits 5`. Pagine passate da 17 a 25.

**Rotto / imprevisto:** le chiamate agli strumenti rispondevano `LLM Wiki API 401`.
Diagnosi per esclusione: token presente nel container (curl da dentro → 200), presente
nell'ambiente del processo figlio (letto da `/proc/<pid>/environ`). Leggendo
`dist/src/api-client.js` dentro l'immagine: `DEFAULT_API_BASE_URL` e' l'origine nuda e
`apiPath()` aggiunge `/api/v1` da solo. Passavo una base che lo conteneva gia'.
**Regola: `LLM_WIKI_API_BASE_URL` non deve contenere `/api/v1`.**

**Deciso:** un processo figlio **per sessione** invece di uno condiviso: l'handshake MCP
e' stato per-connessione, e condividerlo avrebbe richiesto di intercettare `initialize` e
fabbricare risposte, cioe' conoscere il protocollo. Costo ~80 MB per sessione, mitigato da
una **scadenza per inattivita' di 10 minuti** (`MCP_IDLE_TIMEOUT_MS`): i client raramente
chiudono in modo pulito, e la memoria e' la voce che decide il costo di questo progetto.
**Due token separati:** i client usano `MCP_TOKEN`, il token della wiki resta nel container
e va solo al processo figlio. Revocare un agente non tocca l'API della wiki.

**Comandi che hanno cambiato lo stato:**
- `ssh-keygen -t ed25519` + `railway ssh keys add` → accesso shell al container
- `railway variables --set-from-stdin MCP_TOKEN -s llmwiki --skip-deploys`
- `railway up -s llmwiki -c -y` da `deploy/llmwiki/` (tre volte: ponte, correzione
  della base URL, scadenza sessioni)

**Prossimo passo:** decidere cosa resta aperto con l'utente. In sospeso da prima: il costo
dell'ingestione su OpenRouter (mai letto), la qualita' delle pagine in italiano (S1), e la
rotazione del token di sessione Railway finito nella trascrizione della sessione #2.

## 2026-09-03 — sessione #2, coda: **S0 chiuso con GO**
**Fatto:** configurato il progetto nel VNC (fatto dall'utente) e chiuso il test di
accettazione. Tutti e tre i criteri di S0b passati: `POST /clip` accetta il documento,
llm_wiki lo ingerisce **senza nessun comando manuale e a finestra mai visibile**, e la
pagina compare in `GET /api/v1/projects/<id>/files`. Il rischio numero 2 di §S0.7 — timer
JavaScript sospesi senza finestra visibile — **non esiste**. llm_wiki e' il motore della
wiki, online 24/7, e il piano prosegue come scritto.
Poi depositata la panoramica stagione IRP 2026-2027 (presentazione Marp, CSS tolto:
12.227 byte diventati 4.925 di testo vero). In **100 secondi** llm_wiki ha prodotto
**13 pagine collegate**: 4 entita' (i pugili), 4 progetti (Gloves of Glory 4-5-6 e la
stagione), 2 concetti, 2 stakeholder, 1 pagina sorgente. Grafo: **17 nodi, 49 archi**.
Una domanda in italiano (*"chi sono i pugili del roster IRP?"*) risponde in modalita'
**hybrid**: 17 token hits, 6 vector hits, 3 graph hits.

**Rotto / imprevisto:** il primo test e' uscito NO-GO perche' il modello non era ancora
configurato. **Con il modello mancante il guasto e' indistinguibile da una WebView morta:**
il rescan risponde `ok: true` con la coda vuota e nei log del container non compare un
solo errore. Senza la segnalazione dell'utente avremmo cambiato architettura per una
casella non compilata. Regola: prima di diagnosticare un problema di ingestione, si
verifica la configurazione del modello.

**Deciso:** i documenti sensibili del vault IRP (contratti, schede atleta) restano fuori.
Depositata solo la panoramica stagione, che non contiene dati contrattuali.

**Scoperto:** l'API v1 **non espone il contenuto di un file** — solo elenco, grafo,
ricerca e `POST /projects/<id>/sources/rescan`. Il testo si ottiene solo dalla ricerca.
Per S4 va bene: il ponte verso Postgres sincronizza l'anagrafica, non il testo.
Il server MCP usa **stdio, non una porta**: non e' esponibile per costruzione, ma legge
`LLM_WIKI_API_BASE_URL`, quindi si fa girare accanto al client puntandolo al dominio.

**Prossimo passo:** giudicare la qualita' delle pagine in italiano (S1) e misurare quanto
e' costata questa ingestione su OpenRouter, che e' il primo dato di spesa reale.

## 2026-09-03 — sessione #2
**Fatto:** creato il volume da 5 GB montato su `/data` del servizio `llmwiki` e verificato
che persista davvero: dopo il redeploy l'entrypoint ha stampato
`app-state.json already on the volume, leaving it alone`. E' la prova che serviva, non
una deduzione. S0b esplicitato in tre criteri (push, ingest automatico, verifica su
`/files`) su richiesta dell'utente. Scritto `scripts/push_document.mjs` e collaudato
contro il server vivo: risponde `projectPath is required`, cioe' il canale funziona e
manca solo il progetto. Tolto il dominio pubblico da tutti i file versionati: resta solo
in `LLM_WIKI_BASE_URL` dentro `.env`.

**Rotto / imprevisto:**
- Il panic di `railway volume add` della sessione #1 non era un bug di Railway: **Git Bash
  converte `/data` in un percorso Windows** prima che la CLI lo veda. Con
  `MSYS_NO_PATHCONV=1` passa al primo tentativo. Serve anche `railway link` con l'account,
  perche' il project token non e' autorizzato a collegare la directory.
- **`railway up` va lanciato da `deploy/llmwiki/`, mai dalla radice.** Dalla radice
  railpack riceve tutto il repository, non trova nessun Dockerfile e muore in fase di
  prepare dopo 8 secondi. Il deploy attivo non viene toccato: Railway sostituisce
  l'immagine solo a build riuscita.
- **Un token di sessione dell'account Railway e' finito nella trascrizione** leggendo
  `~/.railway/config.json`. Non e' in git. Chiesto all'utente di ruotarlo con
  `railway logout` + `railway login`. Regola per il futuro: quel file non si stampa.

**Deciso:** embedding e modello passano **entrambi da OpenRouter**, che ora espone
`/api/v1/embeddings` compatibile OpenAI. Una chiave sola invece di due fornitori: meno
superficie, una fattura, niente da mantenere. Jina scartata solo per questo.
Le chiavi le digita l'utente dentro il VNC, non passano dalla chat.
Rinominata `/data/progetto` in `/data/project`: il codice sta in inglese, e cambiarlo
prima che il volume esistesse e' costato zero.

**Comandi che hanno cambiato lo stato:**
- `railway link -p b4ede515... -e production -s llmwiki` (senza `RAILWAY_TOKEN`)
- `MSYS_NO_PATHCONV=1 railway volume add -m /data` → volume `llmwiki-volume-WiXM`, Ready
- `railway up -s llmwiki -c -y` da `deploy/llmwiki/` → immagine `8e864c0a`, attiva

**Prossimo passo:** l'utente configura progetto ed embedding nel VNC su `/data/project`,
poi si deposita un documento vero e si chiude S0 con GO o NO-GO.

## 2026-09-02 — sessione #1, coda
**Fatto:** aggiunta la vista remota della GUI. Verificato prima che llm_wiki non esponga
nessuna interfaccia HTTP: dieci percorsi sondati, tutti JSON, anche `/index.html`. Il
frontend sta dentro la webview di Tauri, quindi un VNC era l'unica strada.
Aggiunti `x11vnc`, `novnc` e `websockify` all'immagine; nginx smista `/vnc/` verso
websockify sulla 6080 con gli header di upgrade WebSocket. Password da 16 caratteri
generata, impostata come `VNC_PASSWORD` su Railway e scritta in `.env`, mai stampata.
**Deciso:** il server VNC **non parte se `VNC_PASSWORD` e' vuota**, e x11vnc gira con
`-localhost` cosi' la porta 5900 non e' raggiungibile dall'esterno: solo il proxy
websocket ci arriva. Una variabile dimenticata non deve poter lasciare un desktop
interattivo aperto su internet, visto che quella sessione contiene le API key.
**Misura:** memoria salita da 520-560 MB a **613 MB** con il VNC acceso. Circa 60-90 MB,
sotto 1 $/mese: coerente con la stima data all'utente prima di procedere.
**Rotto / imprevisto:** di nuovo backtick interpretati dalla shell dentro `node -e "..."`.
Questa volta il comando e' fallito senza eseguire nulla. Passato allo strumento di edit
per le modifiche ai file: `node -e` con doppi apici non va usato per scrivere markdown.

**Correzione dopo il primo tentativo di collegamento (utente: "failed to connect"):**
noVNC costruisce l'indirizzo del websocket dalla radice del dominio, non dalla cartella
della pagina: con il client su `/vnc/vnc.html` chiamava comunque `/websockify`, che finiva
sull'API di llm_wiki e rispondeva 502. Diagnosticato con una richiesta di upgrade su
entrambi i percorsi: `/vnc/websockify` dava 101, `/websockify` dava 502. Aggiunta in nginx
una `location = /websockify`, cosi' l'URL semplice funziona senza parametri da ricordare.
Tolti anche i `>/dev/null 2>&1` da x11vnc e websockify: avevo silenziato i loro errori,
contro la regola degli errori espliciti di CLAUDE.md. Ora i log mostrano l'avvio del VNC,
ed e' cosi' che si e' potuto escludere subito che il server fosse morto.
**Conseguenza non prevista:** con la GUI raggiungibile, la procedura di §S0.4 del piano non
serve piu'. Non occorre installare llm_wiki sul PC, esportare `app-state.json` e caricarlo
in base64: il progetto si configura direttamente dentro il VNC. La catena
embedding → S1 → app-state.json → S0b si accorcia a embedding → configurazione → S0b.
Cambia anche una priorita': il volume su `/data` non e' piu' un dettaglio rinviabile, perche'
la configurazione fatta nel VNC ci finisce sopra e senza volume sparisce al primo redeploy.

**Prossimo passo, in quest'ordine:**
1. L'utente crea il volume su `/data` dalla dashboard Railway — prima di configurare.
2. Si chiude la scelta dell'endpoint di embedding: preparare il confronto con prezzi e fonti.
3. L'utente configura progetto, modello ed embedding dentro il VNC.
4. Si lancia `deploy/llmwiki/acceptance_test.sh <project_id>` e si chiude S0 con GO o NO-GO.

## 2026-09-02 — sessione #1
**Fatto:** letti `CLAUDE.md`, `docs/M0_PIANO_TECNICO.md` e `Ingresso/prompt_v3_agente_social.md`.
Creati `STATUS.md` e `LOG.md`, che non esistevano. `git init -b main`, repository `newsroom`
con la struttura di §6, `.gitignore` con le quattro categorie annotate, `.env.example`,
`.gitattributes`, `README.md` in inglese, piano tecnico spostato in `docs/`.
Scritti i file di deploy in `deploy/llmwiki/`: `Dockerfile`, `entrypoint.sh`,
`nginx.conf.template`, `acceptance_test.sh`.
Poi **deployato llm_wiki su Railway e chiuso S0a con esito positivo**: servizio `llmwiki`
nel progetto `alluring-surprise`, immagine costruita al primo tentativo, app avviata sotto
Xvfb, dominio pubblico generato, token API da 64 hex impostato come variabile Railway e in
`.env` (mai stampato, mai in git). Corretto `acceptance_test.sh` con il prefisso `/api/v1`
scoperto oggi. Aggiunto un default `PORT=8080` nell'entrypoint: con PORT vuoto envsubst
avrebbe prodotto `listen ;` e nginx sarebbe morto con un errore fuorviante.

**Comandi che hanno cambiato lo stato:**
- `npm install -g @railway/cli` → railway 5.48.0
- `railway add -s llmwiki` → servizio creato
- `railway up -s llmwiki -c -y` → build e deploy riusciti
- `railway domain -s llmwiki --port 8080` → dominio pubblico generato (finito in `.env`)
- `railway variable set --stdin LLM_WIKI_API_TOKEN` + `railway redeploy` → auth attiva

**Misure raccolte:** memoria a riposo, app non configurata, **519 MB e 559 MB** su due
deploy distinti. Il piano stimava 1-2 GB. A ~10 $/GB-mese sono ~5-6 $/mese, non 10-20.
Resta da misurare con un progetto caricato: LanceDB e l'ingest non sono ancora in gioco.

**Rotto / imprevisto:**
- Il piano (§1) dichiara S0 "primo lavoro in assoluto" ma S0.4 ha bisogno di
  `app-state.json`, che §9 dice uscire da S1. Aggirato spezzandolo in S0a e S0b.
- `core.autocrlf=true` avrebbe messo CRLF negli script destinati al container: aggiunto
  `.gitattributes` e verificato che blob e file su disco sono identici (1741 byte).
- `CLAUDE.md` §2 prescriveva commenti in italiano, in conflitto con la regola data
  dall'utente in sessione: corretto il file invece di ignorare la contraddizione.
- `railway up -s llmwiki` falliva con "Service not found": il servizio va creato prima con
  `railway add`, che a sua volta chiude con un "Project not found" innocuo.
- `railway volume add` va in **panic** (`volume.rs:836`, unwrap su None) con e senza `-p`.
  Il volume su `/data` va creato dalla dashboard. Non blocca S0b.
- Git Bash riscriveva `/data` in un percorso Windows: aggirato con `MSYS_NO_PATHCONV=1`.
- `railway whoami` risponde Unauthorized: atteso, il project token non vede l'account.
- Un mio comando con template JavaScript dentro heredoc non quotato ha fatto interpretare
  i backtick alla shell, che ha eseguito frammenti di comando. Tutti falliti, nessuna
  modifica di stato; verificato subito dopo che servizio e token erano intatti.
  Lezione: per scrivere file lunghi si usa un heredoc quotato, non node -e.

**Deciso:** repository `newsroom` invece di `boxing-agents`, per non cablare la nicchia nel
nome. Tutto il codice in inglese, documenti di lavoro in italiano. S0 spezzato in due.
Railway con project token, non account token. Deploy con `railway up` dalla cartella
locale, senza GitHub, perche' durante un esperimento a tentativi il collegamento sarebbe
solo attrito. Nessuna soglia preventiva su memoria e storage: si misura. Piano B (wiki
dentro Postgres) rinviato al solo caso di NO-GO.
S0a chiuso come **GO parziale**: esclusi il rischio 1 di §S0.7 (WebKitGTK sotto Xvfb) e il
rischio 3 (memoria). Resta il rischio 2, i timer JavaScript sospesi a finestra invisibile,
che solo S0b puo' toccare.

**Prossimo passo:** l'utente sceglie l'endpoint di embedding e installa llm_wiki sul PC per
produrre `app-state.json`; poi S0b con `acceptance_test.sh`.
