import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { analyzeFreshness, buildKnowledgeGraph, diffLines, MAX_DIFF_CELLS } from "./engine.mjs";

const root = resolve("showcase/knowledge-lab");
for (const file of ["index.html", "styles.css", "app.js", "engine.mjs", "README.md"]) {
  assert.ok(existsSync(resolve(root, file)), "Missing Knowledge Lab file: " + file);
}
const html = readFileSync(resolve(root, "index.html"), "utf8");
const app = readFileSync(resolve(root, "app.js"), "utf8");
const css = readFileSync(resolve(root, "styles.css"), "utf8");
const readme = readFileSync(resolve(root, "README.md"), "utf8");
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
assert.equal(ids.length, new Set(ids).size, "Duplicate Knowledge Lab HTML IDs detected");
for (const id of [
  "fileInput", "clearDocs", "graphSvg", "graphSearch", "downloadGraph", "graphDetail",
  "leftDoc", "rightDoc", "leftText", "rightText", "loadSelected", "runDiff",
  "diffOutput", "radarRows", "radarFresh", "radarAging", "radarStale", "radarUnknown", "exportRadar"
]) assert.ok(ids.includes(id), "Missing required control: " + id);
assert.match(html, /Knowledge Graph Explorer/);
assert.match(html, /Document Diff Studio/);
assert.match(html, /Staleness Radar/);
assert.match(html, /type="module"/);
assert.match(app, /MAX_TOTAL_BYTES/);
assert.match(app, /file\.text\(\)/);
assert.match(app, /createElementNS/);
assert.doesNotMatch(app, /\bfetch\s*\(/, "Knowledge Lab must not upload documents through fetch");
assert.match(css, /prefers-reduced-motion/);
assert.match(readme, /Browser-only/);
assert.match(readme, /Tidak ada upload/);

const docs = [
  { id: "intro", path: "intro.md", content: "---\nupdated: 2026-12-20\n---\n# Intro\n\nSee [[Guide]] and [reference](./reference.md).\n\n[Missing](./missing.md)" },
  { id: "guide", path: "reference.md", content: "---\nupdated: 2026-08-01\n---\n# Guide\n\nBack to [Intro](intro.md)" },
  { id: "orphan", path: "orphan.md", content: "# Orphan note" },
  { id: "unknown", path: "unknown.md", content: "# Undated" }
];
const graph = buildKnowledgeGraph(docs);
assert.equal(graph.nodes.length, 4);
assert.equal(graph.edges.length, 2);
assert.ok(graph.edges.some(edge => edge.source === "intro" && edge.target === "guide"));
assert.equal(graph.unresolved.length, 1);
assert.equal(graph.unresolved[0].target, "./missing.md");

const radar = analyzeFreshness(docs, graph, Date.parse("2026-12-29T00:00:00Z"));
assert.equal(radar.find(item => item.id === "intro").status, "fresh");
assert.equal(radar.find(item => item.id === "guide").status, "stale");
assert.equal(radar.find(item => item.id === "orphan").orphan, true);
assert.equal(radar.find(item => item.id === "unknown").status, "unknown");
assert.equal(radar.find(item => item.id === "intro").brokenLinks, 1);

const diff = diffLines("alpha\nold line\nomega", "alpha\nnew line\nomega\nend");
assert.equal(diff.filter(line => line.type === "removed").length, 1);
assert.equal(diff.filter(line => line.type === "added").length, 2);
assert.equal(diff.filter(line => line.type === "equal").length, 2);
assert.throws(() => diffLines("a\nb\nc", "a\nb\nc", 4), /terlalu besar/);
assert.ok(MAX_DIFF_CELLS >= 1000000);

console.log("Knowledge Lab validation passed: unique controls, local-only file handling, no network upload, graph/backlink resolution, broken-link detection, freshness classification, orphan hints, bounded LCS diff.");
