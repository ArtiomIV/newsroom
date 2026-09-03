// Push one text document into llm_wiki through the clip server, the same channel the
// agents will use later. Node instead of curl+jq: JSON escaping of real editorial text
// (quotes, newlines, accented Italian) is the one part a shell script gets wrong.
//
// Usage:  node scripts/push_document.mjs <file> [title]
// Reads LLM_WIKI_BASE_URL, LLM_WIKI_API_TOKEN and LLM_WIKI_PROJECT_PATH from the
// environment. Load them from .env first; they are never hardcoded here.

import { readFile } from "node:fs/promises";
import { basename } from "node:path";

const [file, titleArg] = process.argv.slice(2);
if (!file) {
  console.error("usage: node scripts/push_document.mjs <file> [title]");
  process.exit(2);
}

const base = requireEnv("LLM_WIKI_BASE_URL");
const token = requireEnv("LLM_WIKI_API_TOKEN");
// Optional: the server keeps a current project once it is set, so this is only
// needed until the project is configured. Discovered from the API error message.
const projectPath = process.env.LLM_WIKI_PROJECT_PATH;

function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    console.error(`missing environment variable ${name}`);
    process.exit(2);
  }
  return value;
}

const content = await readFile(file, "utf8");
const payload = { title: titleArg ?? basename(file).replace(/\.[^.]+$/, ""), content };
if (projectPath) payload.projectPath = projectPath;

const response = await fetch(`${base}/clip`, {
  method: "POST",
  headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  body: JSON.stringify(payload),
});

const body = await response.text();
console.log(`HTTP ${response.status}  ${body.slice(0, 400)}`);

// A 200 only means the clip was accepted. Whether the page was actually written is a
// separate question, and section 11 of the plan is explicit: always verify with
// GET /api/v1/projects/<id>/files. Never trust this response alone.
process.exit(response.ok ? 0 : 1);
