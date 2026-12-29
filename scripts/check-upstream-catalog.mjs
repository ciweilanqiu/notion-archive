import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const manifest = JSON.parse(readFileSync("projects/opensource/manifest.json", "utf8"));
const gitmodules = readFileSync(".gitmodules", "utf8");
const allowed = new Set(["MIT", "Apache-2.0", "BSD-3-Clause", "AGPL-3.0"]);
const errors = [];
if (manifest.projects.length !== 15) errors.push(`expected 15 projects, got ${manifest.projects.length}`);
const seen = new Set();
for (const project of manifest.projects) {
  if (!allowed.has(project.license)) errors.push(`${project.repository}: unapproved or missing SPDX license ${project.license}`);
  if (!/^[0-9a-f]{40}$/.test(project.pinned_commit)) errors.push(`${project.repository}: invalid pinned commit`);
  if (seen.has(project.submodule_path)) errors.push(`${project.repository}: duplicate submodule path`);
  seen.add(project.submodule_path);
  const section = `[submodule "${project.submodule_path}"]`;
  const escapedPath = project.submodule_path.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const escapedRepo = project.repository.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (!gitmodules.includes(section) || !new RegExp(`path = ${escapedPath}\\n\\s*url = https://github.com/${escapedRepo}\\.git`).test(gitmodules)) {
    errors.push(`${project.repository}: .gitmodules entry missing or inconsistent`);
  }
  let treeEntry = "";
  try {
    treeEntry = execFileSync("git", ["ls-tree", "HEAD", project.submodule_path], { encoding: "utf8" }).trim();
  } catch (error) {
    errors.push(`${project.repository}: unable to inspect git tree (${error.message})`);
    continue;
  }
  const match = treeEntry.match(/^160000 commit ([0-9a-f]{40})\t/);
  if (!match) errors.push(`${project.repository}: submodule gitlink missing from HEAD`);
  else if (match[1] !== project.pinned_commit) errors.push(`${project.repository}: gitlink SHA differs from manifest`);
}
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`Validated ${manifest.projects.length} upstream projects, licenses, submodule URLs, and pinned gitlinks.`);
