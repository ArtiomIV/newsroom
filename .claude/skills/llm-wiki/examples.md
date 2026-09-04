# Recipes: from a question to an answer

Patterns, not scripts. Over MCP the tool names below are the calls; over HTTP the equivalent
routes are in `api-reference.md`. Every number in this file was measured against a running
instance, not taken from documentation.

---

## "What does the wiki say about X?"

The most common ask, and the one most often answered badly.

1. **Search first.** `llm_wiki_search` with the question as `query` and `top_k` around 5.
   Never start by listing files.
2. **Sort the results yourself** — see below, the API does not return them in score order.
3. Read the top pages, then **follow their `related` links** before answering. A page is a
   node, not an article: the answer often lives one hop away.
4. **Cite the page `path`** you used, and the `sources` entry it came from when a human will
   act on the answer.
5. If nothing matches, say so. Do not fill the gap from general knowledge — a confident
   answer that is not in the wiki is worse than "the wiki does not cover this".

### Reading the scores

With `mode: hybrid` the score is **Reciprocal Rank Fusion with k=60**: a page ranked *r* in
one list contributes `1/(60+r)`, and the contributions add up across lists. Verified on a
live instance, to the decimal:

| Observed score | What it means |
|---|---|
| `0.032787` = `2/61` | rank 1 in **both** the keyword and the vector list — the strongest possible signal |
| `0.016393` = `1/61` | rank 1 in one list only |
| `0.015625` = `1/64` | rank 4 in one list only |

So **absolute values are tiny and that is normal.** Do not apply a fixed threshold, and do
not compare scores across modes: in `keyword` mode the scale is additive and runs into the
hundreds. What matters is the *gap* between the top result and the rest.

`vectorScore`, when present, is a plain similarity in `[0, 1]` and is far easier to reason
about than the fused score. **A result with no `vectorScore` was not matched semantically**
— it arrived through the keyword or graph path.

### The trap: results are not sorted

Measured on a real query: the highest-scoring result was returned **eighth**, behind a first
result scoring lower. The response groups results by how they were found, not by score.

**Always sort by `score` descending yourself before deciding what to read.** Reading "the
first result" reads the wrong page.

---

## "Read me the page about X"

1. If the user named a slug rather than a path, `llm_wiki_search` with `top_k: 1` to resolve
   it — page paths are not guessable from titles.
2. `llm_wiki_read_file` with the `path` from the search result.
3. Return the markdown. The YAML frontmatter carries `type`, `related` and `sources`: read
   it, do not strip it silently.

---

## "What links to X?" / "Show me the neighborhood of X"

**Do not use the `q` filter for this.** It selects nodes matching the text and returns only
the edges *between matched nodes* — asked for two matching nodes on a real graph, it
returned **zero edges**. It answers "which nodes mention this word", not "what connects to
this one".

For a neighborhood, pull the graph and filter it yourself:

1. `llm_wiki_graph` with a generous `limit` — a graph of a few dozen nodes is well under a
   megabyte, so one call is cheaper than several filtered ones.
2. Find the node whose `id` matches the page stem.
3. Keep every edge where that id is either endpoint; the other endpoint is a neighbour.

The frontmatter route works too and is often enough: a page's `related` list is the same
information, already scoped to that page.

---

## "I added documents, index them"

1. Drop the files in the project's sources folder, or `POST /clip` for a single document.
2. `llm_wiki_rescan_sources`.
3. **Verify.** `rescan` answers `{"ok": true}` even when it ingested nothing at all. Poll
   `llm_wiki_files` until the new pages appear — **60–180 seconds** per document — and if
   they do not, check the app's model configuration before suspecting anything else.
4. Then read `llm_wiki_reviews`: the app files its own `missing-page`, `duplicate` and
   `contradiction` items while ingesting. It is the fastest honest read on how the ingest
   went, and it is written by the app, not by you.

---

## "Is the wiki healthy?"

`llm_wiki_status` first, then one search whose answer you already know.

| Symptom | Meaning |
|---|---|
| `mcpEnabled: false` | *Enable MCP access* is off. `status` still answers; every other tool fails. |
| `enabled: false` | The local HTTP API is off. Nothing works, including HTTP. |
| search returns `vectorHits: 0` | The vector index is missing or the embedding configuration changed. Pages are intact, retrieval has silently degraded to keywords. **Report this rather than answering as if it were normal.** |
| every tool returns a connection error | The app is not running. Its API only exists while the app is open. |
| `401` on every call | Wrong or unsubstituted token. |
| an invalid-URL error rather than a `401` | The base URL was never substituted — the client is dialling a literal `${…}` string. |

---

## On Windows

- **Always use forward slashes in API paths**: `wiki/concepts/foo.md`, never backslashes.
  The server stores and expects that form.
- **A filesystem path used as a project id must have its colon percent-encoded**:
  `C:/Users/me/wiki` becomes `C%3A/Users/me/wiki`. `encodeURIComponent` does this correctly.
  If a path-as-id returns 404, fall back to the project UUID from `llm_wiki_projects` —
  UUIDs need no encoding and behave the same everywhere.
- **In PowerShell, `curl` is an alias for `Invoke-WebRequest`**, which takes different
  arguments and will fail confusingly. Call `curl.exe` explicitly, or use the MCP tools and
  avoid the shell entirely.
- Line continuation is a backtick in PowerShell, not a backslash.

None of this applies when calling from a real HTTP client — `fetch`, `requests`, `httpx` —
or through MCP, where there is no shell in the path at all. **Prefer those.**
