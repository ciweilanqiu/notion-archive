import { readdir, readFile, mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { extname, join, relative, resolve, sep, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const OUTPUT = resolve(process.argv[2] || join(ROOT, "_site", "data", "documents.json"));
const COLLECTIONS = ["cloudflare", "projects", "docs", "documents", "memories", "profile", "workspace", "media", "showcase"];
const ROOT_FILES = ["README.md", "SOURCES.md", "CONTRIBUTING.md"];
const IGNORED = new Set(["node_modules", ".git", "raw", "vendor", "dist", "build"]);
const documents = [];
function categoryFor(path) {
  const first = path.split("/")[0];
  const map = { cloudflare:"Cloudflare", projects:"Projects", docs:"Guides", documents:"Workspace", memories:"Memories", profile:"Workspace", workspace:"Workspace", media:"Media", showcase:"Showcase" };
  return map[first] || "General";
}
function titleFor(content, path) {
  const match = content.match(/^\s*#\s+(.+)$/m);
  return (match ? match[1] : path.split("/").pop().replace(/\.md$/i, "").replace(/[-_]/g, " ")).replace(/[\x60*_]/g, "").trim();
}
function summarize(content) {
  return content.replace(/^---[\s\S]*?---\s*/m, "").replace(/\x60{3}[\s\S]*?\x60{3}/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_~|]/g, " ").replace(/\s+/g, " ").trim().slice(0, 280);
}
async function walk(dir) {
  const out = [];
  let entries;
  try { entries = await readdir(dir, { withFileTypes: true }); } catch { return out; }
  for (const entry of entries) {
    if (entry.name.startsWith(".") || IGNORED.has(entry.name)) continue;
    const absolute = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...await walk(absolute));
    else if (entry.isFile() && extname(entry.name).toLowerCase() === ".md") out.push(absolute);
  }
  return out;
}
const files = [];
for (const collection of COLLECTIONS) files.push(...await walk(join(ROOT, collection)));
for (const name of ROOT_FILES) files.push(join(ROOT, name));
const seenHashes = new Map();
for (const file of [...new Set(files)].sort()) {
  const content = await readFile(file, "utf8");
  const path = relative(ROOT, file).split(sep).join("/");
  if (!content.trim()) continue;
  const hash = createHash("sha256").update(content).digest("hex");
  const duplicateOf = seenHashes.get(hash) || null;
  if (!duplicateOf) seenHashes.set(hash, path);
  const text = content.replace(/\u0000/g, "");
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const headings = [...text.matchAll(/^(#{1,4})\s+(.+)$/gm)].map(m => ({ level:m[1].length, title:m[2].replace(/[\x60*_]/g, "").trim() }));
  documents.push({ id:path, path, title:titleFor(text,path), category:categoryFor(path), description:summarize(text), words,
    readingMinutes:Math.max(1,Math.ceil(words/220)), headings, hash, duplicateOf, content:text });
}
const categories = [...new Set(documents.map(d => d.category))].sort();
const payload = { schemaVersion:1, generatedAt:new Date().toISOString(), documentCount:documents.length,
  totalWords:documents.reduce((sum,d)=>sum+d.words,0), categories, documents };
await mkdir(dirname(OUTPUT), { recursive:true });
await writeFile(OUTPUT, JSON.stringify(payload), "utf8");
console.log("Archive index built: " + documents.length + " documents, " + payload.totalWords + " words, " + categories.length + " categories.");
