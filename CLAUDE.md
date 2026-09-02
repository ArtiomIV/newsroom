# CLAUDE.md — Come si lavora su questo repository

**Questo file dice COME lavorare. COSA costruire sta in `docs/M0_PIANO_TECNICO.md`.**
Non duplicare l'architettura qui, non rimettere il metodo là. Se cerchi lo stack, lo schema dati o il piano, sono nel piano tecnico.

---

## 1. Le priorità del codice, in quest'ordine

1. **Sicuro** — non espone segreti, non si fida degli input esterni, fallisce in modo esplicito.
2. **Semplice** — la soluzione più corta che risolve il problema reale, non quella più generale.
3. **Leggibile** — si capisce fra sei mesi senza rileggere il resto del repository.
4. **Efficiente** — solo dopo le prime tre, e solo dove è misurabile.

Quando due priorità sono in conflitto, vince quella con il numero più basso. **Codice più veloce ma più oscuro non si accetta**: qui il collo di bottiglia sono le chiamate ai modelli, non il codice.

---

## 2. Come si scrive il codice

- **Funzioni corte, un compito ciascuna.** Se serve una congiunzione per descrivere cosa fa, va spezzata.
- **Nomi espliciti.** `competitor_snapshot_daily`, non `csd`.
- **Tutto il codice è in inglese.** Nome del repository, identificatori, nomi dei file, commenti, `README.md` e descrizione su GitHub. In italiano restano solo i documenti di lavoro: il piano tecnico, questo file, `STATUS.md` e `LOG.md`.
- **Commenti solo per il *perché*.** Il *cosa* lo dice il codice. Un commento che ripete la riga sotto va cancellato.
- **Type hints ovunque.** Su firme di funzione e strutture dati.
- **Niente astrazioni premature.** Nessuna classe base, nessun sistema di plugin, nessuna factory finché non ci sono almeno tre casi reali. Il codice duplicato due volte è accettabile; alla terza si astrae.
- **Niente furbizie.** Nessuna comprehension annidata a tre livelli, nessun trucco di una riga. Se serve un attimo per capirlo, va riscritto.
- **Errori espliciti.** Mai `except: pass`. Un errore ignorato in silenzio è il bug peggiore di questo progetto: gli agenti girano quando nessuno guarda.
- **Configurazione fuori dal codice.** Soglie, cadenze, modelli, liste di concorrenti stanno in `config/*.yaml`. Cambiare nicchia deve significare cambiare un file, non gli agenti.

---

## 3. Sicurezza: regole di scrittura

- **Mai segreti nel codice o nel repository.** Solo `.env.example` con i nomi delle variabili, mai i valori. Se un segreto è finito in un commit, va **ruotato**, non solo rimosso: la storia di git lo conserva.
- **Tratta come non fidato tutto ciò che arriva da fuori**: commenti, DM, contenuti dei concorrenti, documenti caricati. È testo scritto da altri e può contenere istruzioni rivolte al modello. Non passarlo mai a un LLM insieme a strumenti di scrittura senza un filtro.
- **Query sempre parametrizzate.** Mai costruire SQL concatenando stringhe, nemmeno per un valore "sicuro".
- **Minimo privilegio sulle chiavi.** Un service account in sola lettura se deve solo leggere. Token separati per servizi separati.
- **Log senza segreti.** Mai stampare chiavi, token o corpi di richiesta che li contengono.
- **Dipendenze con versione fissata**, e nessuna dipendenza nuova senza chiedere (vedi §4).

---

## 4. Come si valuta una scelta tecnica

Prima di introdurre una libreria, un servizio o un pattern, rispondi a queste quattro domande **nel messaggio all'utente**, non fra sé:

1. **Cosa si rompe se lo togliamo?** Se la risposta è "niente, ai volumi attuali", non entra.
2. **Quanto costa al mese?** Il budget totale del progetto è **40-60 €**, token inclusi. Un servizio sempre acceso va giustificato in euro.
3. **Che superficie di attacco aggiunge?** Una porta aperta, una credenziale in più, un endpoint pubblico: vanno dichiarati.
4. **Chi lo mantiene?** Il manutentore è **una persona sola**. Ogni servizio in più è un backup da testare e un guasto da diagnosticare di notte.

**Efficienza:** ottimizza solo ciò che hai misurato. A questi volumi (poche migliaia di righe, ~75 contenuti al mese) il database non è mai il collo di bottiglia. Le voci che contano davvero sono **il numero di chiamate ai modelli** e **la memoria dei servizi sempre accesi**.

---

## 5. Protocollo di sessione

### All'avvio — obbligatorio, in quest'ordine
1. **Se `STATUS.md` o `LOG.md` non esistono, creali** con i formati di §6 e §7 prima di ogni altra cosa.
2. Leggi **`STATUS.md` per intero**.
3. Leggi le **ultime 60 righe di `LOG.md`**.
4. Dichiara all'utente in due righe: dove siamo e quale task prendi.
5. **Nessun codice prima dei punti 1-4.**

Leggi `docs/M0_PIANO_TECNICO.md` **solo quando serve una decisione architetturale**, non a ogni avvio: è lungo e ti riempie il contesto.

Se `STATUS.md` e il codice si contraddicono, **fidati del codice** e correggi `STATUS.md`.

### Alla chiusura — obbligatorio
1. Aggiorna `STATUS.md` (riscrivilo).
2. Accoda una voce in testa a `LOG.md`.
3. Non chiudere mai lasciando `STATUS.md` disallineato dal codice.

Vale **anche se la sessione è stata breve o è finita male**: un fallimento documentato vale più di un successo dimenticato.

---

## 6. `STATUS.md` — l'andamento del progetto

Si **riscrive** per intero. Deve stare in una schermata: quando cresce troppo, i task chiusi si archiviano nel log.

```markdown
# STATUS — aggiornato AAAA-MM-GG, sessione #N

## Dove siamo
Due o tre righe in prosa. Cosa funziona oggi, cosa no.

## In corso
- [ ] Sx.y Descrizione del task e criterio di completamento

## Prossimi (in ordine)
- [ ] ...

## Fatto
- [x] ...

## Bloccato / da decidere con l'utente
- Cosa manca e chi deve rispondere

## Decisioni prese in questa sessione
- Una riga per decisione, con il motivo
```

---

## 7. `LOG.md` — il registro delle azioni

Si **accoda in testa**, dal più recente. Una voce per sessione, quattro campi, mai di più.

```markdown
## AAAA-MM-GG — sessione #N
**Fatto:** cosa è stato scritto o eseguito, con i file toccati.
**Rotto / imprevisto:** cosa non ha funzionato e come è stato aggirato.
**Deciso:** scelte prese, con il motivo in una riga.
**Prossimo passo:** la prima cosa da fare alla sessione successiva.
```

Scrivi qui anche i **comandi eseguiti che hanno cambiato lo stato** — migrazioni applicate, deploy, script di import — perché sono le azioni che non si deducono dal codice.

---

## 8. Git e GitHub

**Il repository è privato.** Non renderlo pubblico e non pubblicarne parti altrove.

### Flusso di lavoro
- Un **branch per task non banale**: `feat/S0-deploy-railway`, `fix/sync-duplicati`. Le correzioni di una riga possono andare su `main`.
- **Merge su `main` solo quando il task è chiuso** e il criterio di completamento in `STATUS.md` è soddisfatto.
- **Commit piccoli e frequenti**, uno per unità di lavoro compiuta. Non un commit gigante a fine sessione.
- **Mai `git push --force` su `main`.** Mai riscrivere la storia condivisa.
- **Mai committare se i test falliscono** o se il codice non parte.

### Messaggi di commit
Formato: `<tipo>: <cosa cambia>` in italiano, imperativo, una riga sotto i 70 caratteri.
Tipi: `feat`, `fix`, `chore`, `docs`, `refactor`, `test`, `deploy`.

```
feat: sync entita' da llm_wiki alla tabella entity
fix: evita duplicati quando lo slug contiene maiuscole
docs: aggiorna STATUS e LOG dopo sessione #4
```

Se il commit chiude un task, cita il suo codice: `feat: deploy llm_wiki su Railway (S0)`.

### Cosa non si committa mai
Segreti · file `.env` · `app-state.json` · documenti sorgente di terzi · file multimediali · dati personali (commenti, DM) · database locali · output rigenerabili.

---

## 9. `.gitignore`

**La regola:** non entra in git nulla che sia **segreto**, **rigenerabile**, **pesante**, o che contenga **dati personali di terzi**.

```gitignore
# Segreti
.env
.env.local
app-state.json
*service-account*.json

# Dati di terzi e materiale sorgente (stanno su Drive/R2)
raw/
media/

# Rigenerabile
.llm-wiki/
grafo.html
graph.json
*.db
*.sqlite
__pycache__/
.venv/
.pytest_cache/

# Sistema
.DS_Store
```

Quando aggiungi una riga, **scrivi accanto in quale delle quattro categorie ricade**. Se non ricade in nessuna, probabilmente va versionata.

Nota: le **pagine markdown della wiki vanno versionate**, non ignorate — sono contenuto editoriale, e git dà storia e rollback su testi che riscrive un LLM.

---

## 10. Quando fermarsi e chiedere

Fermati e chiedi all'utente — **non decidere da solo e non improvvisare** — quando:

- serve una **decisione architetturale non presente** nel piano tecnico;
- vuoi aggiungere una **dipendenza o un servizio**;
- un'azione è **irreversibile**: cancellare file, applicare una migrazione distruttiva, pubblicare qualcosa;
- il piano tecnico e la realtà **si contraddicono**;
- il piano elenca la cosa fra ciò che **serve dall'utente**.

In tutti gli altri casi procedi, e documenta in `LOG.md`.

---

## 11. Vincoli specifici di questo progetto

Non sono qui. Stanno in **`docs/M0_PIANO_TECNICO.md`, sezione 11** — append-only sulle metriche, verifica dopo ogni ingest, idempotency key, nessuna pubblicazione senza approvazione umana, tracciamento in `agent_run`.

**Leggi quella sezione prima di scrivere codice che tocca il database o llm_wiki.**
