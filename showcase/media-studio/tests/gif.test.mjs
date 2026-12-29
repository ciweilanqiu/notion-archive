import test from "node:test";
import assert from "node:assert/strict";
import { encodeGif } from "../gif.mjs";

function countImageDescriptors(bytes) {
  let count = 0;
  for (let i = 13 + 768; i < bytes.length - 1; i++) {
    if (bytes[i] === 0x2C) count++;
  }
  return count;
}

test("encodes a valid GIF89a stream with infinite looping", () => {
  const frame = new Uint8ClampedArray([
    255, 0, 0, 255, 0, 255, 0, 255,
    0, 0, 255, 255, 255, 255, 255, 0
  ]);
  const bytes = encodeGif({ width: 2, height: 2, frames: [frame, frame], delayMs: 120 });
  assert.equal(new TextDecoder().decode(bytes.slice(0, 6)), "GIF89a");
  assert.deepEqual([...bytes.slice(-1)], [0x3B]);
  assert.ok(new TextDecoder().decode(bytes).includes("NETSCAPE2.0"));
  assert.equal(countImageDescriptors(bytes), 2);
});

test("encodes larger frames without variable-width dictionary overflow", () => {
  const pixels = new Uint8ClampedArray(320 * 320 * 4);
  for (let i = 0; i < pixels.length; i += 4) { pixels[i] = (i / 4) & 255; pixels[i + 1] = (i / 16) & 255; pixels[i + 2] = (i / 64) & 255; pixels[i + 3] = 255; }
  const bytes = encodeGif({ width: 320, height: 320, frames: [pixels] });
  assert.equal(new TextDecoder().decode(bytes.slice(0, 6)), "GIF89a");
  assert.ok(bytes.length > 320 * 320);
});

test("rejects unsafe dimensions and excessive frame counts", () => {
  const frame = new Uint8ClampedArray(4);
  assert.throws(() => encodeGif({ width: 1024, height: 1, frames: [frame] }), RangeError);
  assert.throws(() => encodeGif({ width: 1, height: 1, frames: Array(51).fill(frame) }), RangeError);
});

test("rejects frames with an unexpected pixel length", () => {
  assert.throws(() => encodeGif({ width: 2, height: 2, frames: [new Uint8Array(8)] }), TypeError);
});
