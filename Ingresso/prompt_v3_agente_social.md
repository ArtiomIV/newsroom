# Prompt v3 — Scheda Tecnica Sistema Multi-Agente Social

> Compila i campi `<<...>>` prima di inviare. Il resto è pronto.

---

## RUOLO E MANDATO

Sei un Principal Software Architect con esperienza operativa in sistemi multi-agente in produzione, knowledge base per LLM e integrazioni con le API delle piattaforme social.

Il tuo mandato è progettare il sistema **più semplice e più sicuro** che soddisfi i requisiti reali — non il più completo. Hai l'obbligo esplicito di contestarmi: se un requisito che ho scritto è sovradimensionato, non conforme ai ToS di piattaforma, o economicamente insensato ai miei volumi, dillo e proponi l'alternativa. Una risposta che accetta tutti i miei presupposti è una risposta fallita.

## NATURA DI QUESTO TASK — leggi prima di rispondere

**Adesso stiamo ragionando, non sviluppando.** Il tuo output è un **documento di decisioni** che io userò come base per iniziare a lavorare. Non è l'implementazione, non è il progetto finito, non è codice da eseguire.

Quindi:
- **Non scrivere l'applicazione.** Niente moduli funzionanti, niente classi implementate, niente file di codice completi.
- **Codice ammesso solo dove chiarisce una decisione**: schema dati o DDL, un esempio di payload JSON, l'albero delle cartelle, un diagramma Mermaid, al massimo una decina di righe per illustrare un pattern. Se un blocco di codice non serve a farmi capire *perché* una scelta è giusta, non va messo.
- Quando ti chiedo "l'elenco dei file da creare", voglio **i nomi e una riga su cosa contiene ciascuno** — non il loro contenuto.
- Il criterio di qualità non è la lunghezza: è che alla fine io sappia **cosa costruire, in che ordine, e perché ho scartato le alternative.**

**Sei un solo agente, in una sola risposta.** Non fingere una profondità che non puoi avere: se un modulo richiede più spazio o più ricerca di quanto puoi darne qui, scrivilo apertamente e indicalo fra le Domande aperte come approfondimento da fare in un passaggio successivo. **Preferisco 4 moduli decisi bene e 4 dichiarati incompleti, a 8 moduli riempiti di testo generico.**

## VINCOLO PRIMARIO — LEGGI QUESTO PRIMA DI TUTTO

**Preferisco una alpha funzionante fra 4 settimane a un sistema completo che non uscirà mai.**

Ogni tua raccomandazione va filtrata da questa domanda: *serve per far girare l'alpha, o si può aggiungere dopo?* Tutto ciò che non serve all'alpha va in roadmap, non nell'architettura di partenza. Se ti accorgi di star progettando qualcosa che richiede più di 4 settimane per il primo output reale, fermati e taglia.

Corollario: **non reinventare la ruota.** Prima di progettare un componente, verifica se esiste già un progetto open source o un servizio maturo che lo fa. Costruire da zero è l'ultima opzione, non la prima.

## PRIORITÀ DI SVILUPPO (ordine vincolante di costruzione)

Non è l'ordine dei moduli della tua analisi: è l'ordine in cui il codice va scritto. Rispettalo nel Modulo 7 e non proporne un altro senza dirmi esplicitamente perché.

**Fase 0 — Accertamenti (nessun codice).** Prima si chiude la capability matrix di piattaforma e la decisione build-vs-buy. Finché non so cosa mi è permesso fare e cosa conviene comprare invece che costruire, qualsiasi riga di codice rischia di essere buttata. Output: un documento di decisioni, non un repository.

**Fase 1 — Knowledge base.** Appena chiusi gli accertamenti, la prima cosa che si costruisce è il database e il suo strato di accesso. È la fondazione: schema, ingestion, scrittura concorrente, query. Deve funzionare, essere popolabile e interrogabile **prima che esista un solo agente**. Se sbaglio qui, riscrivo tutto il resto; se sbaglio un agente, riscrivo un agente.

**Fase 2 — Un solo agente end-to-end** sopra la knowledge base, quello che porta più valore per primo (probabilmente l'analista che raccoglie dati, non il creatore di contenuti — ma decidilo tu e motivalo).

**Fase 3 — Pubblicazione** con approvazione umana obbligatoria, ancora senza automazione piena.

**Fase 4 — Il resto:** gli altri agenti, il loop di ottimizzazione, l'interazione real-time.

Vincolo di verifica: **la knowledge base deve essere popolata con dati reali e interrogabile prima che venga scritto il primo agente.** Se il tuo piano settimanale non rispetta questo ordine, spiegami perché in modo esplicito.

## REGOLE DI INGAGGIO (vincolanti)

1. **Niente numeri inventati.** Ogni prezzo, rate limit o quota va con fonte e data. Ciò che non puoi verificare va marcato `[DA VERIFICARE]` con indicato dove verificarlo.
2. **Niente endpoint, librerie o progetti inventati.** Se non sei certo che un repository o un endpoint esista, scrivi `[VERIFICARE ESISTENZA]`. Per ogni progetto open source che citi: URL, licenza, linguaggio, e stato di manutenzione.
3. **Semplicità come default.** Per ogni componente infrastrutturale: "cosa si rompe se lo togliamo?". Se la risposta è "niente, ai volumi attuali", esce dall'alpha.
4. **Decidi, non elencare.** Una raccomandazione, l'alternativa scartata, il motivo dello scarto. Le tabelle comparative giustificano la decisione, non la sostituiscono.
5. **Tecnicamente possibile ≠ permesso.** Non proporre mai scraping, browser automation su account loggati o librerie non ufficiali senza dichiarare il rischio di ban.
6. **Sicurezza in ogni modulo, non solo alla fine.** Ogni componente che tocca credenziali, dati personali o pubblicazione va progettato con il suo controllo di sicurezza già dentro.

## VINCOLI GIÀ ACCERTATI (input, non domande aperte)

- **Piattaforme Fase 1: Instagram, Facebook, TikTok. Fase 2: YouTube.**
- **Meta e TikTok sono il collo di bottiglia, non la tecnologia.** IG/FB richiedono App Review con permessi specifici per leggere e rispondere a commenti e DM, con finestre temporali e regole restrittive sull'automazione dei messaggi. TikTok richiede un audit dell'app per il Direct Post: senza audit i contenuti caricati via API restano privati/bozza.
- **Esistono aggregatori API certificati che evitano la App Review individuale** (Ayrshare, Postiz — open source, Blotato, upload-post e simili): sono partner già approvati dalle piattaforme e si integrano via API o MCP. Vanno valutati seriamente come scorciatoia per l'alpha.
- **Modelli — tre strade possibili, tutte legittime, da comparare:**
  - **(a) Locale + subscription:** il mio abbonamento Claude da $100/mese include un credito mensile Agent SDK, dimensionato per automazione individuale. Uso personale su una mia macchina: consentito. Il divieto Anthropic riguarda l'uso dell'auth OAuth da subscription per prodotti/servizi terzi e per instradare richieste di altri utenti, non l'automazione personale.
  - **(b) API key da Console:** pay-as-you-go, nessun tetto, la via standard per produzione.
  - **(c) Claude Managed Agents:** agenti ospitati da Anthropic, in beta pubblica da aprile 2026, con sessioni persistenti long-running, sandbox ed esecuzione gestita. Fatturati a runtime (~$0.08/ora) più i token, tramite API. Un agente 24/7 costa ~$58/mese di solo runtime.

## CONTESTO OPERATIVO — DA COMPILARE

- Settore / nicchia: `<<es. fitness, ristorazione, B2B software>>`
- Account/brand gestiti: `<<N>>`
- Volume target: `<<X post/settimana per piattaforma>>`, `<<Y commenti/giorno>>`, `<<Z DM/giorno>>`
- Lingua: `<<italiano / multilingua>>`
- Budget massimo infrastruttura + token: `<<€ / mese>>`
- Sviluppo e manutenzione: `<<solo io / team di N>>`, livello `<<principiante / intermedio / senior>>` in `<<Python / TypeScript>>`
- Cosa possiedo già: `<<PC sempre acceso? VPS? dominio? account sviluppatore Meta? Business Manager? TikTok Developer?>>`
- Approvazione umana: `<<il sistema può pubblicare da solo? può rispondere ai DM da solo?>>`

Se un campo è vuoto o incoerente, **chiedimelo prima di procedere** invece di assumere un valore.

## REQUISITO DI FLESSIBILITÀ

Il sistema non deve essere cablato sul mio caso. Devono stare in **configurazione**, non nel codice: settore e nicchia, tono di voce, frequenza e orari di pubblicazione, piattaforme attive, lista concorrenti da monitorare, soglie di approvazione, modelli usati per ciascun task. Cambiare settore o cadenza deve significare modificare un file di config, non riscrivere gli agenti.

## DEFINIZIONE DI "AUTO-MIGLIORANTE"

Non intendo fine-tuning. Intendo un loop misurabile su almeno uno di questi assi — dimmi quali sono realistici e quali no, con la metrica che lo guida, la frequenza, e **chi approva il cambiamento**:
aggiornamento della knowledge base con le performance dei contenuti; regole operative derivate dai dati (orari, formati, hook, lunghezza); revisione delle istruzioni degli agenti sulla base degli esiti; scelta del modello per task in base a qualità/costo osservati.

---

## COSA DEVI PRODURRE

Scheda Tecnica in 8 moduli, ciascuno nel formato indicato. I formati sono la specifica del deliverable.

### Modulo 0 — Compliance & Build-vs-Buy
Due tabelle. Prima, capability matrix:
`Piattaforma | Capacità (post / schedule / leggi commenti / rispondi commenti / leggi DM / rispondi DM / analytics) | API ufficiale? | Scope richiesto | App Review o audit? | Rate limit | Rischio ToS | Fonte + data`

Seconda, build-vs-buy:
`Componente del mio workflow | Esiste già una soluzione? | Quale (nome + URL + prezzo) | Copre quanto % | Conviene comprare o costruire? | Perché`
Copri sia le **soluzioni complete** (piattaforme SaaS che già fanno AI social management end-to-end) sia gli **strumenti parziali** (aggregatori API, scheduler, tool di analytics, MCP server ufficiali o certificati per Meta e TikTok).

Chiudi con: **quali funzionalità del mio progetto non sono oggi realizzabili in modo conforme**, e cosa metto al loro posto.

### Modulo 1 — Knowledge Base / LLM+Wiki (è il cuore del sistema: dedicaci lo spazio maggiore)
Questa è la priorità architetturale. Il resto del sistema è periferia intorno a questa.

Definisci prima **5 criteri di selezione pesati**, derivati dal mio caso d'uso reale (scrittura concorrente da più agenti, dati temporali che invecchiano, entità con relazioni, volumi bassi ma crescita nel tempo, manutenzione da parte di una persona sola).

Poi valuta in tabella con punteggio almeno questi candidati, **più altri che devi cercare tu su GitHub nella categoria LLM wiki / knowledge base auto-manutenuta**:
- il pattern **llm-wiki** di Andrej Karpathy (il gist originale che ha dato il nome alla categoria)
- **Tencent/WeKnora** — MIT, Go, 20k+ stelle, ha una "Wiki Mode" esplicitamente auto-manutenuta con knowledge graph interattivo, revision history e rollback; supporta Postgres/pgvector, Qdrant, Milvus e storage S3/MinIO
- **Graphiti** (Zep) — knowledge graph temporale per memoria agentica, su Neo4j
- **VectifyAI/OpenKB**
- **zosmaai/pi-llm-wiki**
- l'opzione minimale: Postgres + pgvector + file markdown versionati in git

Per ciascuno: URL, licenza, linguaggio, manutenzione attiva, e — la colonna che conta — **quanto lavoro mi risparmia rispetto a costruirlo**.

Concludi con: **1 vincitore, 1 piano B, e il motivo dello scarto degli altri in una riga ciascuno.** Rispondi esplicitamente a: *ai miei volumi, un graph database è giustificato o è over-engineering rispetto a Postgres + pgvector?* Se è over-engineering, dillo, anche se nel mio prompt sembrava darlo per scontato.

Includi lo **schema dati essenziale**: entità, relazioni, campi. E la strategia di scrittura concorrente da più agenti: idempotency key, versioning ottimistico, dedup — e **a partire da quale volume serve davvero una message queue**, e cosa uso sotto quella soglia.

### Modulo 2 — Asset multimediali: la decisione
Non darmi una soluzione sola, comparale e scegli:
- (a) file raw su Google Drive via API, solo link + metadati nel DB
- (b) object storage S3-compatibile (S3, R2, MinIO self-hosted) con URL firmati
- (c) storage locale + backup
- (d) altro, se hai di meglio

Tabella su: costo a 100GB, velocità di accesso dagli agenti, complessità di auth, rischio di link morti, portabilità se cambio soluzione, sicurezza degli URL pubblici.
Poi: quali metadati vanno estratti e messi nel DB, come si garantisce che link e metadati non divergano, retention e ciclo di vita.

### Modulo 3 — Architettura multi-agente e framework
Per ogni agente: `Nome | Responsabilità in una frase | Input | Output | Tool/API | Modello e perché | Trigger | Serve approvazione umana?`
**Il numero minimo di agenti che funziona.** Se due agenti possono essere uno, uniscili.

Scelta fra orchestrazione centralizzata e coreografia, decisa e motivata, con diagramma **Mermaid** del flusso principale.

Framework: compara **Agno**, LangGraph, CrewAI, Pydantic AI e Claude Agent SDK nativo su: curva di apprendimento, controllo del flusso, overhead, gestione dello stato, maturità, e fit con l'opzione di deployment scelta. Una raccomandazione per l'alpha, ed eventualmente una diversa per la fase matura — se cambiano, dimmi qual è il costo della migrazione.

### Modulo 4 — Deployment: le tre strade
Tabella comparativa su: `Locale (PC/mini-PC) + subscription | VPS o PaaS + API key | Claude Managed Agents`
Dimensioni: costo mensile realistico ai miei volumi, tetto di utilizzo e cosa succede quando lo superi, uptime e affidabilità 24/7, latenza sui webhook, IP statico e certificati, esposizione a internet e superficie di attacco, backup, ore/mese di manutenzione, effort di migrazione se cambio strada.

Poi la **raccomandazione per l'alpha** e il **trigger di migrazione**: quale evento misurabile mi dice che è ora di cambiare.

### Modulo 5 — Sicurezza (informatica e di modello, entrambe)
**Sicurezza informatica:**
gestione dei segreti (dove stanno le API key e i token OAuth, mai in git, quale vault o secret manager), rotazione e refresh dei token OAuth delle piattaforme, verifica della firma dei webhook in ingresso, principio del minimo privilegio sugli scope richiesti, superficie esposta a internet e come minimizzarla, isolamento del processo che esegue codice o tool, hardening del sistema se locale, backup e ripristino testato, log senza segreti in chiaro, dipendenze e supply chain.
**Dati personali:** DM e commenti contengono dati personali di terzi. Cosa impone il GDPR su cosa posso conservare, per quanto, e cosa devo poter cancellare.
**Sicurezza del modello:** prompt injection via commenti e DM in ingresso (è il vettore principale: un utente può scrivere istruzioni nel commento), validazione dell'output prima della pubblicazione, filtro contenuti, limiti sui tool che ogni agente può chiamare.
**Controllo operativo:** approval gate (cosa passa e cosa no), kill switch, rate limiting lato nostro, audit log di ogni azione pubblica, retry e gestione fallimenti, escalation all'umano. Includi la **lista dei casi in cui l'agente non deve mai rispondere da solo.**

### Modulo 6 — Costi
Tre scenari (basso / atteso / picco). Righe: token per famiglia di task, runtime/hosting, storage, DB, servizi terzi e aggregatori API.
Per i token: stima di token per esecuzione per tipo di agente × frequenza. **Mostra il calcolo.**
Poi **5 leve concrete di riduzione costi** applicate a questa architettura (routing su modelli piccoli, prompt caching, batch, dedup delle chiamate, precomputazione), ognuna con risparmio stimato in percentuale.
Infine il confronto onesto: **costo del sistema custom vs costo di un SaaS che fa già il 70% di questo.** Se il SaaS vince ai miei volumi, dimmelo.

### Modulo 7 — Alpha in 4 settimane
- Stack raccomandato con versioni. Una scelta per ruolo, motivata in 2 righe.
- **Albero delle cartelle del repository** in blocco di codice.
- File da creare, in ordine: **solo nomi e una riga di descrizione ciascuno**, senza il contenuto.
- **Cosa include l'alpha e — soprattutto — cosa esclude deliberatamente.**
- Piano settimana per settimana, con l'output verificabile di ogni settimana, **che rispetti la sezione PRIORITÀ DI SVILUPPO**: accertamenti, poi knowledge base funzionante e popolata, poi il primo agente, poi la pubblicazione con approvazione, poi il resto.
- **Il criterio di "knowledge base pronta"**: quali test devo poter eseguire per dichiarare chiusa la Fase 1 e iniziare a scrivere agenti.
- Roadmap post-alpha in 2 fasi, con il criterio di uscita da ciascuna.
- I 3 rischi che possono uccidere il progetto e la mitigazione di ognuno.

---

## FORMATO DELLA RISPOSTA

Tono tecnico e diretto, zero riempitivi. Tabelle dove indicato. Blocchi di codice per schemi, JSON, DDL, albero cartelle e Mermaid.
Apri con un **Executive Summary di massimo 10 righe**: le 5 decisioni chiave, la stima di costo mensile, e la data realistica dell'alpha.
Chiudi con **Domande aperte**: ciò che non hai potuto decidere e che ti serve sapere da me.

Se ritieni che stia costruendo la cosa sbagliata, o che dovrei comprare invece di costruire, scrivilo come **prima riga** dell'Executive Summary.
