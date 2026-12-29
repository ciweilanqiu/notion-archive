import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.cwd();
const ignored = new Set([".git", "node_modules", "_site", "dist", "coverage", ".deno", "upstream", "integrations/open-bsp-api"]);
const manifests = [];
const lockfiles = [];

function walk(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!ignored.has(entry.name)) walk(join(directory, entry.name));
      continue;
    }
    if (!entry.isFile()) continue;
    const path = join(directory, entry.name);
    if (["package.json", "deno.json"].includes(entry.name)) manifests.push(path);
    if (["deno.lock", "package-lock.json", "npm-shrinkwrap.json"].includes(entry.name)) lockfiles.push(path);
  }
}

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    throw new Error("Invalid JSON in " + relative(root, path) + ": " + error.message);
  }
}

walk(root);
const lockPaths = new Set(lockfiles);
let dependencyDeclarations = 0;
const errors = [];

for (const path of manifests) {
  const manifest = readJson(path);
  const directory = path.slice(0, path.lastIndexOf("/"));
  if (path.endsWith("package.json")) {
    const sections = ["dependencies", "devDependencies", "optionalDependencies"];
    const count = sections.reduce((sum, name) => sum + Object.keys(manifest[name] || {}).length, 0);
    dependencyDeclarations += count;
    if (count > 0) {
      const supported = ["package-lock.json", "npm-shrinkwrap.json", "pnpm-lock.yaml", "yarn.lock"];
      if (!supported.some(name => existsSync(join(directory, name)))) {
        errors.push(relative(root, path) + " declares packages but has no recognized lockfile.");
      }
    }
  } else {
    const imports = manifest.imports || {};
    const scopes = manifest.scopes || {};
    const count = Object.keys(imports).length + Object.values(scopes).reduce(
      (sum, value) => sum + (value && typeof value === "object" ? Object.keys(value).length : 0), 0,
    );
    dependencyDeclarations += count;
    if (count > 0 && !lockPaths.has(join(directory, "deno.lock"))) {
      errors.push(relative(root, path) + " declares Deno imports but has no sibling deno.lock.");
    }
  }
}

for (const path of lockfiles) readJson(path);

if (errors.length) {
  for (const error of errors) console.error("ERROR: " + error);
  process.exit(1);
}

console.log("Dependency manifest audit passed.");
console.log("Manifests parsed: " + manifests.length);
console.log("Lockfiles parsed: " + lockfiles.length);
console.log("Dependency declarations found: " + dependencyDeclarations);
console.log("No missing lockfiles or malformed JSON manifests were detected.");
