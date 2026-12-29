import fs from "node:fs";
import assert from "node:assert/strict";

const html = fs.readFileSync(new URL("./index.html", import.meta.url), "utf8");
const required = [
  "Ruang Command Center", "Repository pulse", "Automation & delivery",
  "Backlog & portfolio", "Open PR age", "GitHub REST API", "Daily Refresh",
  "projects/opensource/manifest.json", "prefers-reduced-motion"
];
for (const marker of required) assert.ok(html.includes(marker), `Missing dashboard feature: ${marker}`);
for (const id of ["stars","forks","watchers","issues","prs","projectsCount","chart","health","runs","activity","issueList","pullRequestList","projectGrid"]) {
  assert.match(html, new RegExp(`id=["']${id}["']`), `Missing dashboard mount: ${id}`);
}
assert.ok(html.includes("function renderPullRequests"), "Dashboard should render pull request age");
assert.ok(html.includes("new Date(a.created_at)-new Date(b.created_at)"), "Pull requests should be sorted oldest first");
assert.ok(html.includes("days>=7"), "Dashboard should flag PRs open for at least seven days");
assert.ok(html.includes("setInterval(load,300000)"), "Dashboard should refresh periodically");
assert.ok(html.includes("rel=\"noreferrer\""), "External links should use noreferrer");
console.log("Ruang Command Center validation passed.");
