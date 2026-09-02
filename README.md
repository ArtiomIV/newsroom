# redazione

Sistema multi-agente per la presenza social di tre account della stessa nicchia
(promotion di pugilato, palestra territoriale, atleta PRO) su Instagram, Facebook e TikTok.

Il pugilato e' la prima istanza, non il prodotto: la nicchia vive in `config/`, mai nel codice.

- **Cosa costruire:** [docs/M0_PIANO_TECNICO.md](docs/M0_PIANO_TECNICO.md)
- **Come lavorare:** [CLAUDE.md](CLAUDE.md)
- **A che punto siamo:** [STATUS.md](STATUS.md) · [LOG.md](LOG.md)

## Stato

Modulo 0 — knowledge base. Task in corso: **S0**, verificare se `llm_wiki` regge su Railway.
Nessun agente esiste ancora: la knowledge base viene prima.

## Avvio

Non c'e' ancora codice Python da avviare. L'unica cosa deployabile e'
[deploy/llmwiki/](deploy/llmwiki/): immagine Docker che fa girare llm_wiki su Railway
dietro uno schermo virtuale.

```bash
cp .env.example .env      # poi riempi i valori: .env non e' versionato
railway up --service llmwiki   # dalla cartella deploy/llmwiki/

# test di accettazione, dal tuo PC contro il dominio Railway
LLM_WIKI_BASE_URL=https://<dominio> LLM_WIKI_API_TOKEN=<token> \
  ./deploy/llmwiki/test_accettazione.sh [project_id]
```

## Costi previsti

Budget totale 40-60 €/mese, token inclusi. Railway Hobby: 5 $/mese con 5 $ di credito
incluso, memoria a ~10 $/GB-mese. Postgres ~3 $/mese. Quanto costa llm_wiki e' la
domanda aperta del task S0: se si stabilizza sopra 2 GB non e' sostenibile.
