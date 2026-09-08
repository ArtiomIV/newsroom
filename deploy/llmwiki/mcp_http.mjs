// Makes llm_wiki's bundled MCP server reachable over the network.
//
// The bundled server speaks stdio only: a client has to spawn it as a child process and
// talk through pipes, which no remote agent can do. This file is the missing half. It
// listens for HTTP, and for each MCP session it spawns the official server and pumps
// JSON-RPC messages between the two transports. It parses nothing and knows no MCP
// semantics: whatever the official server supports keeps working after an upgrade.
//
// Nothing inside llm_wiki is modified. We read its SDK and run its binary, both by
// absolute path, and both paths are checked at startup so a moved file fails loudly
// instead of leaving a dead endpoint behind.

import { createServer } from "node:http";
import { existsSync } from "node:fs";
import { randomUUID, timingSafeEqual } from "node:crypto";

const LLM_WIKI_DIR = "/usr/lib/LLM Wiki/mcp-server";
const SDK = `${LLM_WIKI_DIR}/node_modules/@modelcontextprotocol/sdk/dist/esm`;
const OFFICIAL_SERVER = `${LLM_WIKI_DIR}/dist/src/index.js`;

const PORT = Number(process.env.MCP_HTTP_PORT ?? 19830);
// The wiki's own token never leaves the container: it is handed to the child process
// only. Remote clients authenticate with MCP_TOKEN, so revoking their access does not
// touch the wiki's API.
const MCP_TOKEN = process.env.MCP_TOKEN ?? "";
// No /api/v1 here: the bundled client prepends it, and a base that already carries it
// produces /api/v1/api/v1/... Its own default is the bare origin, so we match it.
const WIKI_API = process.env.LLM_WIKI_API_BASE_URL ?? "http://127.0.0.1:19828";
const WIKI_TOKEN = process.env.LLM_WIKI_API_TOKEN ?? "";
// A child costs about 80 MB, and memory is the single line that decides this project's
// hosting bill. Clients rarely close a session cleanly, so we expire idle ones instead
// of trusting them to.
const IDLE_TIMEOUT_MS = Number(process.env.MCP_IDLE_TIMEOUT_MS ?? 10 * 60 * 1000);

function requirePath(path, what) {
  if (!existsSync(path)) {
    console.error(`[mcp-http] ERROR: ${what} not found at ${path}`);
    console.error("[mcp-http] an llm_wiki upgrade probably moved it. Not starting.");
    process.exit(1);
  }
}

if (!MCP_TOKEN) {
  console.error("[mcp-http] MCP_TOKEN is empty, not starting.");
  process.exit(1);
}
requirePath(OFFICIAL_SERVER, "bundled MCP server");
requirePath(`${SDK}/server/streamableHttp.js`, "MCP SDK streamable HTTP transport");

const { StreamableHTTPServerTransport } = await import(`${SDK}/server/streamableHttp.js`);
const { StdioClientTransport } = await import(`${SDK}/client/stdio.js`);

// One child per session. The MCP handshake is per-connection state, so sharing a single
// child between clients would mean intercepting `initialize` and faking replies. A
// process per session costs ~40 MB and keeps this file a pure message pump.
const sessions = new Map();

function touch(sessionId) {
  const session = sessions.get(sessionId);
  if (!session) return;
  clearTimeout(session.idleTimer);
  session.idleTimer = setTimeout(() => {
    console.log(`[mcp-http] session ${sessionId} idle, closing`);
    session.transport.close().catch(() => {});
  }, IDLE_TIMEOUT_MS);
}

// Two header names for one secret. Some clients reserve `Authorization` for their own
// OAuth flow and refuse to let the user set it, which would lock them out of a server
// that accepts nothing else. Those clients accept a custom header, but not always an
// arbitrary name: `x-api-key` is the one that gets through, so that is the name we take.
// It holds this bridge's MCP_TOKEN and nothing else — despite the name it is not an
// Anthropic API key. The token never goes in the URL: nginx logs URLs, and a logged
// token is a leaked token.
function presentedToken(req) {
  const apiKey = req.headers["x-api-key"];
  if (typeof apiKey === "string" && apiKey !== "") return apiKey;
  const header = req.headers.authorization ?? "";
  return header.replace(/^Bearer\s+/i, "");
}

function authorized(req) {
  const given = Buffer.from(presentedToken(req));
  const expected = Buffer.from(MCP_TOKEN);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

async function openSession() {
  const child = new StdioClientTransport({
    command: "node",
    args: [OFFICIAL_SERVER],
    env: { PATH: process.env.PATH, LLM_WIKI_API_BASE_URL: WIKI_API, LLM_WIKI_API_TOKEN: WIKI_TOKEN },
    stderr: "pipe",
  });
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: () => randomUUID(),
    onsessioninitialized: (id) => {
      sessions.set(id, { transport, child, idleTimer: null });
      console.log(`[mcp-http] session ${id} open (${sessions.size} active)`);
    },
  });

  transport.onmessage = (message) => child.send(message);
  child.onmessage = (message) => transport.send(message);
  child.stderr?.on("data", (b) => console.error(`[mcp-server] ${b.toString().trim()}`));

  const close = () => {
    const session = transport.sessionId ? sessions.get(transport.sessionId) : undefined;
    if (session) clearTimeout(session.idleTimer);
    if (transport.sessionId) sessions.delete(transport.sessionId);
    child.close().catch(() => {});
    console.log(`[mcp-http] session closed (${sessions.size} active)`);
  };
  transport.onclose = close;
  child.onclose = close;

  await child.start();
  return transport;
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString();
  return raw ? JSON.parse(raw) : undefined;
}

createServer(async (req, res) => {
  if (!authorized(req)) {
    res.writeHead(401, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "unauthorized" }));
    return;
  }

  try {
    const sessionId = req.headers["mcp-session-id"];
    const known = sessionId ? sessions.get(sessionId) : undefined;
    if (sessionId && !known) {
      res.writeHead(404, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "unknown session" }));
      return;
    }
    const body = req.method === "POST" ? await readBody(req) : undefined;
    const transport = known ? known.transport : await openSession();
    await transport.handleRequest(req, res, body);
    if (transport.sessionId) touch(transport.sessionId);
  } catch (error) {
    console.error(`[mcp-http] ${error.stack ?? error}`);
    if (!res.headersSent) {
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "internal error" }));
    }
  }
}).listen(PORT, "127.0.0.1", () => {
  console.log(`[mcp-http] listening on 127.0.0.1:${PORT}, wiki API at ${WIKI_API}`);
});
