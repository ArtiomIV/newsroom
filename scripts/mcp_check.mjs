// Talks to the wiki over MCP the way a real client does: initialize, then tools/list,
// then an actual tool call. Exists because "the endpoint answers" proves nothing about
// MCP — the handshake and the tool round-trip are what a client will do on day one.
//
// Usage:  node scripts/mcp_check.mjs [toolName] [jsonArguments]
// Reads MCP_URL (or LLM_WIKI_BASE_URL) and MCP_TOKEN from the environment.

const base = process.env.MCP_URL ?? `${process.env.LLM_WIKI_BASE_URL ?? ""}/mcp`;
const token = process.env.MCP_TOKEN;
if (!token) {
  console.error("missing MCP_TOKEN");
  process.exit(2);
}

let sessionId;

// The transport may answer with plain JSON or with a server-sent-events stream, and the
// choice is the server's. Handling both here keeps the check honest either way.
async function rpc(method, params, id) {
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
    Authorization: `Bearer ${token}`,
  };
  if (sessionId) headers["Mcp-Session-Id"] = sessionId;

  const body = id === undefined ? { jsonrpc: "2.0", method, params } : { jsonrpc: "2.0", id, method, params };
  const response = await fetch(base, { method: "POST", headers, body: JSON.stringify(body) });

  const returned = response.headers.get("mcp-session-id");
  if (returned) sessionId = returned;
  if (id === undefined) return { status: response.status };

  const text = await response.text();
  if (!response.ok) return { status: response.status, error: text.slice(0, 300) };

  const line = text.split("\n").find((l) => l.startsWith("data:"));
  const payload = JSON.parse(line ? line.slice(5).trim() : text);
  return { status: response.status, payload };
}

const [toolName, toolArgs] = process.argv.slice(2);

const init = await rpc("initialize", {
  protocolVersion: "2025-06-18",
  capabilities: {},
  clientInfo: { name: "newsroom-check", version: "1.0.0" },
}, 1);
console.log(`1. initialize      HTTP ${init.status}  session ${sessionId ?? "(nessuna)"}`);
if (init.error) { console.error(init.error); process.exit(1); }
console.log(`   server: ${JSON.stringify(init.payload?.result?.serverInfo ?? init.payload)}`);

await rpc("notifications/initialized", {});

const tools = await rpc("tools/list", {}, 2);
const list = tools.payload?.result?.tools ?? [];
console.log(`2. tools/list      HTTP ${tools.status}  ${list.length} strumenti`);
list.forEach((t) => console.log(`   - ${t.name}: ${(t.description ?? "").split("\n")[0].slice(0, 80)}`));

if (toolName) {
  const call = await rpc("tools/call", { name: toolName, arguments: JSON.parse(toolArgs ?? "{}") }, 3);
  console.log(`3. tools/call ${toolName}  HTTP ${call.status}`);
  console.log(JSON.stringify(call.payload?.result ?? call.payload).slice(0, 1200));
}
