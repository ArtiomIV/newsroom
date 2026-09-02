# LOG — registro delle azioni

## 2026-09-02 — sessione #1
**Fatto:** letti `CLAUDE.md`, `docs/M0_PIANO_TECNICO.md` e `Ingresso/prompt_v3_agente_social.md`.
Creati `STATUS.md` e `LOG.md`, che non esistevano. `git init -b main` e primo commit
(`2f5b153`): struttura di §6, `.gitignore` con le quattro categorie annotate, `.env.example`,
`.gitattributes`, `README.md`. Piano tecnico spostato da root a `docs/`.
Scritti i file di deploy in `deploy/llmwiki/`: `Dockerfile`, `entrypoint.sh`,
`nginx.conf.template`, `test_accettazione.sh`.
Verificato via `curl -sIL` che il `.deb` v0.6.11 risponde 200.
Recuperate le tariffe Railway Hobby: 5 $/mese con 5 $ di credito incluso, memoria
~10 $/GB-mese, vCPU ~20 $/vCPU-mese, fatturati sull'uso reale.
**Rotto / imprevisto:** il piano (§1) dichiara S0 "primo lavoro in assoluto" ma S0.4 ha
bisogno di `app-state.json`, che §9 dice uscire da S1: S0 non era avviabile. Aggirato
spezzandolo in S0a (senza stato) e S0b (con stato).
`core.autocrlf=true` sul sistema avrebbe messo CRLF negli script destinati al container:
aggiunto `.gitattributes`, e verificato che il blob e il file su disco sono identici (1741 byte).
**Deciso:** repository `redazione` invece di `boxing-agents`, per non cablare la nicchia nel
nome. S0 spezzato in due. Nessuna soglia preventiva su memoria e storage: si misura prima.
Piano B (wiki dentro Postgres) rinviato al solo caso di NO-GO.
**Prossimo passo:** ottenere l'accesso a Railway — token per la CLI oppure deploy manuale
dell'utente — e far girare S0a per leggere la cifra di memoria.
