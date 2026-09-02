# LOG — registro delle azioni

## 2026-09-02 — sessione #1
**Fatto:** letti `CLAUDE.md`, `M0_PIANO_TECNICO.md` e `Ingresso/prompt_v3_agente_social.md`.
Creati da zero `STATUS.md` e `LOG.md`, che non esistevano (CLAUDE.md §5, punto 1).
Nessun codice scritto.
**Rotto / imprevisto:** il piano (§9) mette S0 come "primo lavoro in assoluto", ma S0 ha
bisogno di `app-state.json`, che esce da S1, che a sua volta è bloccato dalla scelta
dell'endpoint di embedding (§12.1). S0 non è avviabile oggi. Rilevata anche l'assenza,
in §5, di qualunque colonna `vector` malgrado pgvector sia nello stack (§2).
**Deciso:** niente, ancora. Il primo task va scelto con l'utente.
**Prossimo passo:** scegliere il primo task fra fondamenta del repo e Postgres su Railway,
e chiudere la decisione sull'endpoint di embedding.
