import { calculateImageGeometry } from "./image-geometry.mjs";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import assert from "node:assert/strict";

const root = resolve("showcase/interactive-hub");
for (const file of ["index.html", "styles.css", "app.js", "README.md"]) {
  assert.ok(existsSync(resolve(root, file)), "Missing required file: " + file);
}
const html = readFileSync(resolve(root, "index.html"), "utf8");
const js = readFileSync(resolve(root, "app.js"), "utf8");
const liveJs = readFileSync(resolve(root, "live-motion.js"), "utf8");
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
  "coinFlip", "typingInput", "toneStart", "profileName", "tzAdd", "presenceStatus", "alwaysIdle", "rpcGenerate", "embedLoad", "iconPicker", "decorApply", "botRun", "profileLogs", "universeCanvas", "particleSpeed", "particleCount", "particleMode", "audioCanvas", "audioStart", "pulseClock", "motionFeed"
]) {
  assert.ok(idSet.has(id), "Required interactive control is missing: " + id);
}
assert.match(js, /FHXojHUYbrxKdh0dFJ/);
assert.match(js, /crypto\.subtle\.digest/);
assert.match(js, /ruang-hub-gif-favorites/);
assert.match(js, /createObjectURL/);
assert.match(css, /prefers-reduced-motion/);
assert.match(readme, /Profile & Presence Studio/);
assert.ok(js.includes("https://giphy.com/embed/"), "GIPHY embed host not configured");
console.log("Interactive Hub validation passed: files, unique IDs, required controls, GIF embeds, local utilities, and documentation.");

const normal = calculateImageGeometry(800, 600, 1024, 0, false);
assert.deepEqual(normal, { canvasWidth: 1024, canvasHeight: 768, drawWidth: 1024, drawHeight: 768, cropSide: null });
for (const rotation of [90, 270]) {
  const rotated = calculateImageGeometry(800, 600, 1024, rotation, false);
  assert.deepEqual(rotated, { canvasWidth: 1024, canvasHeight: 1365, drawWidth: 1365, drawHeight: 1024, cropSide: null });
}
const halfTurn = calculateImageGeometry(800, 600, 1024, 180, false);
assert.deepEqual(halfTurn, normal);
const square = calculateImageGeometry(800, 600, 1024, 90, true);
assert.deepEqual(square, { canvasWidth: 1024, canvasHeight: 1024, drawWidth: 1024, drawHeight: 1024, cropSide: 600 });
assert.throws(() => calculateImageGeometry(0, 600, 1024, 0, false), /positive/);
console.log("Image geometry tests passed: 0°, 90°, 180°, 270°, square crop, and invalid dimensions.");

assert.match(html, /data-tab="profile"/);
assert.match(js, /ruang-profile-studio-v1/);
assert.match(js, /Intl\.DateTimeFormat/);
assert.match(js, /Always Idle/);
assert.match(js, /youtube-nocookie\.com/);
assert.match(js, /RPC preview generated/);
assert.match(js, /Bot command:/);
assert.match(js, /ruang-profile-onboarding/);
console.log("Profile & Presence validation passed: timezone, profile, presence, RPC preview, safe embeds, icons, badges, decor, bot, logs and favorites.");

assert.match(html, /data-tab="live"/);
assert.match(html, /live-motion\.js/);
assert.match(readme, /Live Motion Studio/);
console.log("Live Motion Studio validation passed: canvas, audio, session and activity controls.");

assert.match(liveJs, /requestAnimationFrame/);
assert.match(liveJs, /AudioContext/);
assert.match(liveJs, /visibilitychange/);
assert.match(liveJs, /prefers-reduced-motion/);
assert.doesNotMatch(liveJs, /getUserMedia/);
assert.match(css, /orbitSpin/);
console.log("Live Motion runtime validation passed: animation lifecycle, reduced motion, local audio, and no microphone capture.");
