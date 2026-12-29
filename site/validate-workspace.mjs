import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const html = readFileSync(new URL("./workspace.html", import.meta.url), "utf8");
const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
if (scripts.length !== 1) throw new Error("Workspace must contain exactly one inline script.");
const dir = mkdtempSync(join(tmpdir(), "ruang-workspace-"));
try {
  const file = join(dir, "workspace.js");
  writeFileSync(file, scripts[0][1], "utf8");
  const result = spawnSync(process.execPath, ["--check", file], { stdio: "inherit" });
  if (result.status !== 0) process.exit(result.status === null ? 1 : result.status);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
const required = [
  ["search index", "data/documents.json"],
  ["category filters", 'id="filters"'],
  ["document reader", 'id="reader"'],
  ["private local notes", 'id="noteForm"'],
  ["bookmarks", 'id="favs"'],
  ["recent documents", 'id="recent"'],
  ["saved searches", 'id="searches"'],
  ["document tasks", 'id="tasks"'],
  ["JSON backup", "ruang-workspace-backup.json"],
  ["Markdown import", 'id="mdFile"'],
  ["Markdown table parser", "<table><thead><tr>"],
  ["internal Markdown document links", "data-doc="],
  ["previous and next reader navigation", 'id="prevDoc"'],
  ["shareable document link control", 'id="copyLink"'],
  ["copy code block controls", "data-copy-code"],
  ["PWA manifest", 'rel="manifest"'],
  ["service worker registration", "serviceWorker.register"],
  ["reduced motion", "prefers-reduced-motion"],
  ["accessible command palette", 'role="dialog" aria-modal="true"']
];
for (const [name, marker] of required) {
  if (!html.includes(marker)) throw new Error("Missing workspace requirement: " + name);
}
if (/<script\s+src=/i.test(html) || /<link[^>]+href=["']https?:/i.test(html)) {
  throw new Error("Unexpected external runtime dependency in workspace.");
}
console.log("Workspace validation passed: " + required.length + " feature checks and inline JavaScript syntax.");
