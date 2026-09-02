# LOG — registro delle azioni

## 2026-09-02 — sessione #1
**Fatto:** letti `CLAUDE.md`, `docs/M0_PIANO_TECNICO.md` e `Ingresso/prompt_v3_agente_social.md`.
Creati `STATUS.md` e `LOG.md`, che non esistevano. `git init -b main`, tre commit:
`2f5b153` struttura di §6, `.gitignore` con le quattro categorie annotate, `.env.example`,
`.gitattributes`, `README.md`, piano spostato in `docs/`; `eb200b4` STATUS e LOG;
`1be8e28` passaggio all'inglese di codice, commenti, README e nome del repository.
Scritti i file di deploy in `deploy/llmwiki/`: `Dockerfile`, `entrypoint.sh`,
`nginx.conf.template`, `acceptance_test.sh`.
Verificato via `curl -sIL` che il `.deb` v0.6.11 risponde 200.
Recuperate le tariffe Railway Hobby (5 $/mese, 5 $ di credito incluso, ~10 $/GB-mese di
memoria) e i quattro tipi di token dell'API.
**Comando che ha cambiato lo stato:** `npm install -g @railway/cli` → railway 5.48.0.
**Rotto / imprevisto:** il piano (§1) dichiara S0 "primo lavoro in assoluto" ma S0.4 ha
bisogno di `app-state.json`, che §9 dice uscire da S1: S0 non era avviabile. Aggirato
spezzandolo in S0a (senza stato) e S0b (con stato).
`core.autocrlf=true` avrebbe messo CRLF negli script destinati al container: aggiunto
`.gitattributes` e verificato che blob e file su disco sono identici (1741 byte).
`CLAUDE.md` §2 prescriveva commenti in italiano, in conflitto con la regola data
dall'utente in sessione: corretto il file invece di ignorare la contraddizione.
**Deciso:** repository `newsroom` invece di `boxing-agents`, per non cablare la nicchia
nel nome. S0 spezzato in due. Nessuna soglia preventiva su memoria e storage. Deploy con
`railway up` dalla cartella locale, senza GitHub, e con un project token invece di un
account token. Piano B (wiki dentro Postgres) rinviato al solo caso di NO-GO.
**Prossimo passo:** l'utente crea il progetto su Railway e mette un project token in
`.env`; poi `railway up` da `deploy/llmwiki/` e lettura dei log `[memory]`.
