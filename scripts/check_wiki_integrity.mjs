#!/usr/bin/env node
// Three integrity checks on a llm_wiki project folder.
//
// Why this exists: the app writes data it cannot read back, and says nothing about it.
// A wikilink with a folder prefix does not resolve, a `related` written as a YAML list is
// silently ignored, and a link to a page that no longer exists just goes nowhere. None of
// the three produces an error anywhere. With a person watching, they get caught; an agent
// ingesting at night would pile up unreachable pages and the wiki would rot in silence.
//
// Usage: node scripts/check_wiki_integrity.mjs "<project folder>"
// Exit code 0 when clean, 1 when any check fails.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, basename } from "node:path";

const projectDir = process.argv[2];
if (!projectDir) {
  console.error('usage: node scripts/check_wiki_integrity.mjs "<project folder>"');
  process.exit(2);
}
const wikiDir = join(projectDir, "wiki");

/** Every .md file under the wiki folder, recursively. */
function markdownFiles(dir = wikiDir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...markdownFiles(full));
    else if (name.endsWith(".md")) out.push(full);
  }
  return out;
}

const files = markdownFiles();
const slugs = new Set(files.map((f) => basename(f, ".md")));

// The three aggregate pages are written by the app and are not vector-indexed; their links
// do not count towards the graph either, so they are checked but reported separately.
const AGGREGATE = new Set(["index", "log", "overview"]);

const brokenLinks = [];
const prefixedLinks = [];
const malformedRelated = [];

// Same slug in two folders. Links are written short, so `[[foo]]` becomes ambiguous and the
// graph splits in two halves; the app's merge step keys on the file path, so it never fuses
// them and never reports them either. Seen for real on 2026-09-10.
const duplicateSlugs = [];
const seen = new Map();
for (const file of files) {
  const slug = basename(file, ".md");
  const where = relative(projectDir, file).replace(/\\/g, "/");
  if (seen.has(slug)) duplicateSlugs.push(`${slug}: ${seen.get(slug)} e ${where}`);
  else seen.set(slug, where);
}

// A page nobody links to except index.md. It exists and it answers, but no chain of links
// reaches it, so the graph — one of the three search engines — never surfaces it. The app's
// own orphan check excludes the aggregate pages for exactly this reason.
const inboundLinks = new Map(files.map((f) => [basename(f, ".md"), 0]));

for (const file of files) {
  const rel = relative(projectDir, file).replace(/\\/g, "/");
  const slug = basename(file, ".md");
  const text = readFileSync(file, "utf8");
  const frontmatter = text.startsWith("---") ? text.slice(3, text.indexOf("\n---", 3)) : "";
  const targets = new Set();

  for (const match of text.matchAll(/\[\[([^\]]+)\]\]/g)) {
    const target = match[1].trim();
    if (target.includes("/")) {
      prefixedLinks.push(`${rel} -> [[${target}]]`);
      continue; // a prefixed link never resolves, so do not also count it as broken
    }
    const linked = target.split("|")[0].split("#")[0].trim();
    if (!slugs.has(linked)) brokenLinks.push(`${rel} -> [[${linked}]]`);
    else targets.add(linked);
  }

  // `related` must be inline on one line: `related: [a, b, c]`. Written as a YAML list the
  // parser ignores it without complaining and the page stays out of the graph.
  const relatedLine = frontmatter.match(/^related:(.*)$/m);
  if (relatedLine) {
    const value = relatedLine[1].trim();
    if (value === "" || !value.startsWith("[")) malformedRelated.push(`${rel}: related non in linea`);
    else if (value.includes("[[")) malformedRelated.push(`${rel}: related con doppie parentesi`);
    else {
      for (const entry of value.slice(1, -1).split(",")) {
        const linked = entry.trim().replace(/^["']|["']$/g, "");
        if (slugs.has(linked)) targets.add(linked);
      }
    }
  }

  // Links written on the aggregate pages do not count: the app excludes them too.
  if (AGGREGATE.has(slug)) continue;
  for (const target of targets) {
    if (target !== slug) inboundLinks.set(target, inboundLinks.get(target) + 1);
  }
}

const unreachable = [...inboundLinks]
  .filter(([slug, count]) => count === 0 && !AGGREGATE.has(slug))
  .map(([slug]) => slug);

function report(title, items) {
  if (items.length === 0) {
    console.log(`OK   ${title}: nessuno`);
    return 0;
  }
  console.log(`FAIL ${title}: ${items.length}`);
  for (const item of items) console.log(`       ${item}`);
  return 1;
}

console.log(`Pagine: ${files.length} (${[...AGGREGATE].filter((s) => slugs.has(s)).length} aggregate)`);
const failures =
  report("rinvii rotti", brokenLinks) +
  report("collegamenti con la cartella davanti", prefixedLinks) +
  report("related malformati", malformedRelated) +
  report("slug uguali in cartelle diverse", duplicateSlugs) +
  report("pagine raggiungibili solo dall'indice", unreachable);

process.exit(failures === 0 ? 0 : 1);
