import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import assert from "node:assert/strict";

const root = resolve("showcase/interactive-hub");
for (const file of ["index.html", "styles.css", "app.js", "README.md"]) {
  assert.ok(existsSync(resolve(root, file)), "Missing required file: " + file);
}
const html = readFileSync(resolve(root, "index.html"), "utf8");
const js = readFileSync(resolve(root, "app.js"), "utf8");
const css = readFileSync(resolve(root, "styles.css"), "utf8");
const readme = readFileSync(resolve(root, "README.md"), "utf8");

const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
assert.equal(ids.length, new Set(ids).size, "Duplicate HTML IDs detected");
const idSet = new Set(ids);
for (const id of [
  "gifGrid", "gifSearch", "gifFilter", "gifSort", "pomoDisplay",
  "stopwatchDisplay", "countdownDisplay", "jsonInput", "base64Input",
  "urlInput", "hashInput", "colorPicker", "contrastFg", "markdownInput",
  "notesInput", "imageCanvas", "drawCanvas", "unitType", "diceRoll",
  "coinFlip", "typingInput", "toneStart"
]) {
  assert.ok(idSet.has(id), "Required interactive control is missing: " + id);
}
assert.match(js, /FHXojHUYbrxKdh0dFJ/);
assert.match(js, /crypto\.subtle\.digest/);
assert.match(js, /ruang-hub-gif-favorites/);
assert.match(js, /createObjectURL/);
assert.match(css, /prefers-reduced-motion/);
assert.match(readme, /\| 42 \| Theme switcher \|/);
assert.ok(js.includes("https://giphy.com/embed/"), "GIPHY embed host not configured");
console.log("Interactive Hub validation passed: files, unique IDs, required controls, GIF embeds, local utilities, and documentation.");
