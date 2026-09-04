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

`{id}` in the routes below is a project UUID, an absolute project path, or the literal
`current` — which resolves to the app's active project and is normally the right choice.

## Reading

| Route | Notes |
|---|---|
| `GET /projects` | `{ projects: [...], currentProject: {...} }`. Each project carries `id`, `name`, `path`, `current`. |
| `GET /projects/{id}/files?root=wiki&recursive=true&maxFiles=N` | `root` is `wiki`, `sources` or `all`. **The result is a nested tree, not a flat list:** directory nodes carry `children` and `isDir: true`, file nodes carry `path` and `size`. A `truncated` flag reports clipping. |
| `GET /projects/{id}/files/content?path=wiki/...` | `{ path, content }` with the full markdown, frontmatter included. Only public paths — `wiki/`, `raw/sources/` — are allowed; internal app state is not reachable. |
| `GET /projects/{id}/graph?q=…&nodeType=…&limit=N` | `{ nodes, edges }`. All parameters optional. |
| `GET /projects/{id}/reviews?status=unresolved&type=…&limit=N` | `status` is `unresolved` (default), `resolved` or `all`. `type` filters on `missing-page`, `duplicate`, `contradiction`, `confirm`, `suggestion`. The app writes these itself while ingesting: it is the fastest read on ingest quality. |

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

## Writing

| Route | Notes |
|---|---|
| `POST <base URL>/clip` — `{"title":…,"content":…,"projectPath":…}` | **On the root, outside `/api/v1`.** The only way to add a document; MCP has no equivalent. `projectPath` is only needed until the app has an active project. A 200 means *accepted*, never *ingested* — see below. |
| `POST /projects/{id}/sources/rescan` | Runs the app's Source Watch rules over the sources folder. Also answers `ok: true` when it ingests nothing at all. |
| `POST /projects/{id}/pages/embed` — `{"path":…,"force":…}` | Rebuilds the vector index for **one existing page** under `wiki/`. Returns `pageId`, `revision`, `chunks`, `vectorsWritten`, `status`. Useful when pages arrived by a route that skipped embedding, or after the embedding configuration changed: it costs embedding calls only, not a full ingest. |

### Verifying a write

`POST /clip` returning 200 and `rescan` returning `{"ok": true}` both mean *accepted*. When
the app's window or its configured model is not working, the queue is marked as seen and
**nothing is ingested, with no error in any log** — and those documents are never revisited,
not even after a restart.

Always poll `GET /projects/{id}/files?root=wiki&recursive=true` until the new page appears.
Budget **60–180 seconds** per document.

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
