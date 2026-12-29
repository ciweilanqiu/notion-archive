import test from "node:test";
import assert from "node:assert/strict";
import { encodeGif } from "../gif.mjs";

function read16(bytes, offset) {
  return bytes[offset] | (bytes[offset + 1] << 8);
}

function readBlocks(bytes, offset) {
  const parts = [];
  let cursor = offset;
  while (cursor < bytes.length) {
    const size = bytes[cursor++];
    if (size === 0) break;
    parts.push(bytes.subarray(cursor, cursor + size));
    cursor += size;
  }
  return { data: Buffer.concat(parts), next: cursor };
}

// The encoder emits literal 9-bit codes only and periodically resets the
// dictionary. This decoder intentionally validates that contract, rather
// than accepting arbitrary/variable-width LZW streams.
function decodeLiteralLzw(data) {
  const codes = [];
  let bit = 0;
  while (bit + 9 <= data.length * 8) {
    let code = 0;
    for (let n = 0; n < 9; n++) {
      const at = bit + n;
      code |= ((data[at >> 3] >> (at & 7)) & 1) << n;
    }
    bit += 9;
    codes.push(code);
    if (code === 257) break;
  }
  const pixels = [];
  let sawClear = false;
  let sawEnd = false;
  for (const code of codes) {
    if (code === 256) { sawClear = true; continue; }
    if (code === 257) { sawEnd = true; break; }
    if (!sawClear || code > 255) throw new Error("Invalid literal LZW code sequence.");
    pixels.push(code);
  }
  if (!sawClear || !sawEnd) throw new Error("GIF LZW stream has no clear/end code.");
  return pixels;
}

function inspectGif(bytes) {
  assert.equal(new TextDecoder().decode(bytes.slice(0, 6)), "GIF89a");
  const width = read16(bytes, 6);
  const height = read16(bytes, 8);
  const packed = bytes[10];
  const globalTableBytes = (packed & 0x80) ? 3 * (2 ** ((packed & 0x07) + 1)) : 0;
  let cursor = 13 + globalTableBytes;
  const frames = [];
  let repeat = null;
  while (cursor < bytes.length) {
    const marker = bytes[cursor++];
    if (marker === 0x3B) break;
    if (marker === 0x21) {
      const label = bytes[cursor++];
      if (label === 0xF9) {
        assert.equal(bytes[cursor++], 4);
        const control = bytes[cursor++];
        const delay = read16(bytes, cursor);
        const transparentIndex = bytes[cursor + 2];
        cursor += 4;
        assert.equal(bytes[cursor++], 0);
        frames.push({ control, delay, transparentIndex, pixels: null });
      } else if (label === 0xFF) {
        const size = bytes[cursor++];
        const application = new TextDecoder().decode(bytes.subarray(cursor, cursor + size));
        cursor += size;
        const block = readBlocks(bytes, cursor);
        cursor = block.next;
        if (application === "NETSCAPE2.0" && block.data.length >= 3 && block.data[0] === 1) {
          repeat = read16(block.data, 1);
        }
      } else {
        throw new Error("Unexpected GIF extension type: " + label);
      }
      continue;
    }
    if (marker === 0x2C) {
      const frameWidth = read16(bytes, cursor + 4);
      const frameHeight = read16(bytes, cursor + 6);
      const descriptorPacked = bytes[cursor + 8];
      cursor += 9;
      if (descriptorPacked & 0x80) cursor += 3 * (2 ** ((descriptorPacked & 0x07) + 1));
      const minimumCodeSize = bytes[cursor++];
      const block = readBlocks(bytes, cursor);
      cursor = block.next;
      const frame = frames[frames.length - 1];
      assert.ok(frame, "Each image must have a graphic-control extension.");
      frame.width = frameWidth;
      frame.height = frameHeight;
      frame.minimumCodeSize = minimumCodeSize;
      frame.pixels = decodeLiteralLzw(block.data);
      continue;
    }
    throw new Error("Unexpected GIF block marker: " + marker);
  }
  assert.equal(bytes[bytes.length - 1], 0x3B, "GIF trailer must be present.");
  return { width, height, repeat, frames };
}

const testFrame = () => new Uint8ClampedArray([
  255, 0, 0, 255,   // red
  0, 255, 0, 255,   // green
  0, 0, 255, 255,   // blue
  255, 255, 255, 0  // transparent
]);

test("encodes GIF89a with correct dimensions, frames and repeat=0", () => {
  const frame = testFrame();
  const bytes = encodeGif({ width: 2, height: 2, frames: [frame, frame], delayMs: 120, repeat: 0 });
  const decoded = inspectGif(bytes);
  assert.equal(decoded.width, 2);
  assert.equal(decoded.height, 2);
  assert.equal(decoded.repeat, 0, "repeat=0 requests infinite looping.");
  assert.equal(decoded.frames.length, 2);
  assert.deepEqual(decoded.frames.map(x => x.delay), [12, 12]);
  assert.ok(decoded.frames.every(x => x.width === 2 && x.height === 2));
});

test("preserves binary transparency and decodes literal LZW pixel indices", () => {
  const decoded = inspectGif(encodeGif({ width: 2, height: 2, frames: [testFrame()] }));
  const frame = decoded.frames[0];
  assert.ok(frame.control & 0x01, "Graphic-control transparency flag must be set.");
  assert.equal(frame.transparentIndex, 0);
  assert.deepEqual(frame.pixels, [225, 29, 4, 0]);
  assert.equal(frame.pixels.length, decoded.width * decoded.height);
});

test("encodes large frames with periodic dictionary resets", () => {
  const pixels = new Uint8ClampedArray(320 * 320 * 4);
  for (let i = 0; i < pixels.length; i += 4) {
    pixels[i] = (i / 4) & 255;
    pixels[i + 1] = (i / 16) & 255;
    pixels[i + 2] = (i / 64) & 255;
    pixels[i + 3] = 255;
  }
  const decoded = inspectGif(encodeGif({ width: 320, height: 320, frames: [pixels] }));
  assert.equal(decoded.frames.length, 1);
  assert.equal(decoded.frames[0].pixels.length, 320 * 320);
});

test("rejects unsafe dimensions and excessive frame counts", () => {
  const frame = new Uint8ClampedArray(4);
  assert.throws(() => encodeGif({ width: 1024, height: 1, frames: [frame] }), RangeError);
  assert.throws(() => encodeGif({ width: 1, height: 1, frames: Array(51).fill(frame) }), RangeError);
});

test("rejects frames with an unexpected pixel length", () => {
  assert.throws(() => encodeGif({ width: 2, height: 2, frames: [new Uint8Array(8)] }), TypeError);
});
