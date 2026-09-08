# LLM Wiki HTTP API — endpoint contract

Read this when talking to the wiki **over HTTP**. Over MCP the tool schemas already describe
every call shape, and this file adds nothing.

Every route below was read from the app's own client — `mcp-server/dist/src/api-client.js`
inside the installed application — and then exercised against a running instance. Where the
upstream documentation and the shipped code disagreed, the code won.

## Base and authentication

```
base:   <base URL>/api/v1
header: Authorization: Bearer <token>
```

`<base URL>` is `http://127.0.0.1:19828` for a local app, or the public origin when the app
runs behind a reverse proxy. **The base URL must not already contain `/api/v1`.**

`GET <base URL>/health` is the only route that needs no token. Everything under `/api/v1`
returns `401 {"error":"unauthorized"}` without one.

**A deployment that also exposes MCP over HTTP usually has two tokens**, one per channel, so
that revoking an agent's access does not touch the wiki API. Sending the MCP token to a
route under `/api/v1` produces a `401` that looks exactly like a wrong token — check which
one you are holding before blaming the credential.

`{id}` in the routes below is a project UUID, an absolute project path, or the literal
`current` — which resolves to the app's active project and is normally the right choice.

## Reading

| Route | Notes |
|---|---|
| `GET /projects` | `{ projects: [...], currentProject: {...} }`. Each project carries `id`, `name`, `path`, `current`. |
| `GET /projects/{id}/files?root=wiki&recursive=true&maxFiles=N` | `root` is `wiki`, `sources` or `all`. **The result is a nested tree, not a flat list:** directory nodes carry `children` and `isDir: true`, file nodes carry `path` and `size`. See the `maxFiles` note below. |
| `GET /projects/{id}/files/content?path=wiki/...` | `{ path, content }` with the full markdown, frontmatter included. Only public paths — `wiki/`, `raw/sources/` — are allowed; internal app state is not reachable. |
| `GET /projects/{id}/graph?q=…&nodeType=…&limit=N` | `{ nodes, edges }`. All parameters optional. |
| `GET /projects/{id}/reviews?status=unresolved&type=…&limit=N` | `status` is `unresolved` (default), `resolved` or `all`. `type` filters on `missing-page`, `duplicate`, `contradiction`, `confirm`, `suggestion`. The app writes these itself while ingesting: it is the fastest read on ingest quality. |

### The `maxFiles` trap

**`maxFiles` counts every node in the tree, directories included, and a value below that
total returns `413` instead of a truncated answer.** Measured on a tree of 25 files in 14
directories: `maxFiles=38` → `413`, `maxFiles=39` → `200` with all 25 files and
`truncated: false`. A value far above the tree size is accepted without complaint.

So this parameter is not a page size and cannot be used to paginate — there is no cursor
either. Leave it unset, or set it generously; narrow with `root=` when the tree is large.
Upstream documentation describes 413 as the response to *exceeding* the cap, which is the
opposite of the observed behaviour.

## Searching

```http
POST /projects/{id}/search
{ "query": "…", "topK": 5, "includeContent": false }
```

Returns `{ results, mode, tokenHits, vectorHits }`. `mode` should be `hybrid`; **`vectorHits`
at zero means vector retrieval is not working**, not that the wiki is empty. Each result
carries the page `path`, a score, a vector score and a snippet.

```http
POST /projects/{id}/chat
{ "message": "…", "mode": "standard", "sessionId": "…", "topK": 5,
  "wiki": true, "web": false, "includeContent": false }
```

`mode` is `fast`, `standard`, `deep` or `local_first`. **This one costs a model call** — it
runs the app's own agent. Prefer `search` plus a read when facts are enough. Replies stream
as server-sent events; a client that expects plain JSON must handle `data:` lines.

The response carries `events` (`agentStart`, `turnStart`, … `done`), a `message` with the
answer, the `mode` and a `session_id` usable to continue the exchange.

**Check `agent.chat` in the status payload before relying on this route.** On older builds
chat lived only in the desktop window and the route answered `501`; upstream documentation
still says so. On 0.6.11 it answers `200` — verified — so a skill that refuses to call it is
leaving a working tool unused.

## Writing

| Route | Notes |
|---|---|
| `POST <base URL>/clip` — `{"title":…,"content":…,"projectPath":…}` | **On the root, outside `/api/v1`.** The only way to add a document; MCP has no equivalent. `projectPath` is only needed until the app has an active project. A 200 means *accepted*, never *ingested* — see below. |
| `POST /projects/{id}/sources/rescan` | Runs the app's Source Watch rules over the sources folder. Answers `{ ok, projectId, result: { changedTasks: [...], queue: {...} } }` — **`changedTasks` is nested under `result`**, and lists what this rescan detected as created, modified or deleted. It answers `ok: true` with an empty list both when nothing changed and when the watcher is misconfigured; Source Watch filters exclude some extensions by default. Ingest then runs asynchronously. |
| `POST /projects/{id}/pages/embed` — `{"path":…,"force":…}` | Rebuilds the vector index for **one existing page** under `wiki/`. Returns `pageId`, `revision`, `chunks`, `vectorsWritten`, `status`. Useful when pages arrived by a route that skipped embedding, or after the embedding configuration changed: it costs embedding calls only, not a full ingest. |

### Verifying a write

`POST /clip` returning 200 and `rescan` returning `{"ok": true}` both mean *accepted*. When
the app's window or its configured model is not working, the queue is marked as seen and
**nothing is ingested, with no error in any log** — and those documents are never revisited,
not even after a restart.

Always poll `GET /projects/{id}/files?root=wiki&recursive=true` until the new page appears.
Budget **60–180 seconds** per document.

## Limits and failure codes

| Code | Cause | What to do |
|---|---|---|
| `401` | missing, wrong or unsubstituted token | check the environment before blaming the token |
| `413` | `maxFiles` below the number of nodes in the tree | raise it, or narrow with `root=` |
| `429` | rate limited — upstream documents a global ceiling around 120 requests/second | back off at least a second, then retry once |
| `503` | either the local HTTP API is disabled (`enabled: false`), or too many concurrent requests — upstream documents 64 in flight | back off at least two seconds; if it persists, check the switch in Settings |

## Diagnosing

`llm_wiki_status` over MCP, or `GET /health` plus `GET /projects` over HTTP, answer the
first question. The status payload reports:

| Field | Meaning |
|---|---|
| `enabled` | *Enable local HTTP API* in Settings → API + MCP |
| `mcpEnabled` | *Enable MCP access*. When false, the status tool still answers while every other tool returns a disabled error |
| `authRequired`, `allowUnauthenticated`, `authConfigured`, `tokenSource` | how the token is expected and where it came from |
| `allowLanAccess` | whether the API listens beyond loopback. Harmless behind a reverse proxy; on a laptop it exposes the whole knowledge base to the local network |
| `version`, `projects`, `currentProject`, `sessionProject` | app version, what exists, what is active, what this session pinned |
