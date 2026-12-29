import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const file = resolve(process.argv[2] || "_site/data/documents.json");
const data = JSON.parse(readFileSync(file, "utf8"));
if (!Array.isArray(data.documents) || data.documents.length < 20) {
  throw new Error("Expected at least 20 indexed Markdown documents.");
}
if (!Array.isArray(data.categories) || data.categories.length < 2) {
  throw new Error("Expected at least two document categories.");
}
const seen = new Set();
for (const doc of data.documents) {
  if (!doc.id || !doc.path || !doc.title || !doc.content) {
    throw new Error("Indexed document is missing required fields.");
  }
  if (doc.path.split("/").includes("raw")) {
    throw new Error("Raw Notion exports must not be included in the public search index.");
  }
  if (!/^[a-f0-9]{64}$/.test(doc.hash || "")) {
    throw new Error("Invalid content hash for " + doc.path);
  }
  if (seen.has(doc.id)) throw new Error("Duplicate document id: " + doc.id);
  seen.add(doc.id);
}
if (data.documentCount !== data.documents.length) {
  throw new Error("Document count metadata does not match document rows.");
}
console.log("Generated index validation passed: " + data.documentCount + " documents, " + data.categories.length + " categories.");
