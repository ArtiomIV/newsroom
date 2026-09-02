# newsroom

A multi-agent system that runs the social presence of three linked accounts in the same
niche — a boxing promotion, a neighbourhood gym, and a pro athlete — across Instagram,
Facebook and TikTok.

Boxing is the first instance, not the product. The niche lives in `config/`, never in
the code: moving to another niche means editing configuration files and repopulating the
wiki, with zero lines of code touched.

**Publishing can be bought; knowledge has to be built.** Plenty of tools schedule posts.
None of them knows who our athlete is fighting on October 12th, how the gym's voice
differs from the promotion's, or that dawn training reels outperform statements. That
knowledge is the only real asset here, and it is what this repository builds first.

- **What to build:** [docs/M0_PIANO_TECNICO.md](docs/M0_PIANO_TECNICO.md) (Italian)
- **How to work on it:** [CLAUDE.md](CLAUDE.md) (Italian)
- **Where we are:** [STATUS.md](STATUS.md) · [LOG.md](LOG.md)

## Status

Module 0 — the knowledge base. Current task: **S0**, finding out whether `llm_wiki` can
run on Railway. No agent exists yet: the knowledge base has to be populated and queryable
before the first one is written.

## Running it

There is no Python code to run yet. The only deployable piece is
[deploy/llmwiki/](deploy/llmwiki/): a Docker image that runs
[nashsu/llm_wiki](https://github.com/nashsu/llm_wiki) behind a virtual screen. The image
downloads the upstream prebuilt `.deb`; it does not build or fork their source.

```bash
cp .env.example .env      # then fill in the values: .env is never committed

cd deploy/llmwiki && railway up     # deploys this directory, no GitHub needed

# acceptance test, from your laptop against the Railway domain
LLM_WIKI_BASE_URL=https://<domain> LLM_WIKI_API_TOKEN=<token> \
  ./deploy/llmwiki/acceptance_test.sh [project_id]
```

## Remote screen

llm_wiki serves no web UI: every HTTP path answers JSON, because the frontend lives inside
the Tauri webview. To see the actual window running on the server, the image ships x11vnc
and noVNC behind the same public domain, at `/vnc/vnc.html`.

The VNC server starts only when `VNC_PASSWORD` is set, and the VNC port never leaves
localhost — only the websocket proxy can reach it. An empty variable means no remote
desktop at all, which is the safe default for a session holding API keys.

## Layout

| Path | What lives there |
|---|---|
| `config/` | The niche: brands, voice, competitors, agent cadences and spend caps |
| `migrations/` | Numbered `.sql` files, applied by a ~30-line runner. No ORM, no framework |
| `kb/` | The only layer that talks to Postgres and to the wiki |
| `collectors/` | Deterministic jobs, no LLM: post metrics and competitor snapshots |
| `storage/` | Google Drive (archive) and Cloudflare R2 (publishable files) |
| `deploy/` | Service definitions, one directory per Railway service |

## Cost

Total budget €40-60/month including tokens. Railway Hobby is $5/month with $5 of usage
credit included, memory billed at roughly $10 per GB-month. Postgres runs around
$3/month. What llm_wiki costs is the open question task S0 answers — by measuring it,
not by guessing in advance.

## Language conventions

Repository name, code, identifiers, comments and this README are in English.
Working documents — the technical plan, `CLAUDE.md`, `STATUS.md`, `LOG.md` — are in Italian.
