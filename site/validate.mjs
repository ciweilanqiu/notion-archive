import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");
const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
if (scripts.length !== 1) throw new Error("Expected one inline script; found " + scripts.length);
const dir = mkdtempSync(join(tmpdir(), "ruang-archive-"));
try {
  const file = join(dir, "archive.js");
  writeFileSync(file, scripts[0][1], "utf8");
  const result = spawnSync(process.execPath, ["--check", file], { stdio: "inherit" });
  if (result.status !== 0) process.exit(result.status === null ? 1 : result.status);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
const checks = [
  ["archive cards", (html.match(/class="card"/g) || []).length >= 20],
  ["live search", html.includes('id="search"')],
  ["category filters", html.includes('id="filters"')],
  ["local bookmarks", html.includes("ruang-bookmarks")],
  ["bookmark export", html.includes("ruang-archive-bookmarks.json")],
  ["theme persistence", html.includes("ruang-theme")],
  ["command palette", html.includes('id="palette"')],
  ["mobile layout", html.includes("@media(max-width:560px)")],
  ["reduced motion", html.includes("prefers-reduced-motion")],
  ["accessible dialog", html.includes('role="dialog" aria-modal="true"')]
];
for (const item of checks) {
  if (!item[1]) throw new Error("Missing requirement: " + item[0]);
}
if (/<script\s+src=/i.test(html) || /<link[^>]+href=["']https?:/i.test(html)) {
  throw new Error("External runtime dependency detected");
}
console.log("Archive portal validation passed: " + checks.length + " feature checks and inline JavaScript syntax.");
