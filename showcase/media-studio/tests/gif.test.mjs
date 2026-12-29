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
  const tableBytes = (packed & 0x80) ? 3 * (2 ** ((packed & 0x07) + 1)) : 0;
  let cursor = 13 + tableBytes;
  const frames = [];
  let repeat = null;
  let sawTrailer = false;

  while (cursor < bytes.length) {
    const marker = bytes[cursor++];
    if (marker === 0x3B) { sawTrailer = true; break; }
    if (marker === 0x21) {
      const label = bytes[cursor++];
      if (label === 0xF9) {
        assert.equal(bytes[cursor++], 4);
        const control = bytes[cursor++];
        const delay = read16(bytes, cursor);
        const transparentIndex = bytes[cursor + 2];
        cursor += 3;
        assert.equal(bytes[cursor++], 0, "Graphic-control extension terminator must be present.");
        frames.push({ control, delay, transparentIndex });
      } else if (label === 0xFF) {
        const size = bytes[cursor++];
        const appName = new TextDecoder().decode(bytes.subarray(cursor, cursor + size));
        cursor += size;
        const block = readBlocks(bytes, cursor);
        cursor = block.next;
        if (appName === "NETSCAPE2.0" && block.data.length >= 3 && block.data[0] === 1) {
          repeat = read16(block.data, 1);
        }
      } else {
        throw new Error("Unexpected GIF extension label: " + label);
      }
      continue;
    }
    if (marker === 0x2C) {
      const frameWidth = read16(bytes, cursor + 4);
      const frameHeight = read16(bytes, cursor + 6);
      const descriptor = bytes[cursor + 8];
      cursor += 9;
      if (descriptor & 0x80) cursor += 3 * (2 ** ((descriptor & 0x07) + 1));
      const minimumCodeSize = bytes[cursor++];
      const block = readBlocks(bytes, cursor);
      cursor = block.next;
      const frame = frames[frames.length - 1];
      assert.ok(frame, "Every frame needs a preceding graphic-control extension.");
      frame.width = frameWidth;
      frame.height = frameHeight;
      frame.minimumCodeSize = minimumCodeSize;
      frame.pixels = decodeLiteralLzw(block.data);
      continue;
    }
    throw new Error("Unexpected GIF block marker: " + marker);
  }

  assert.equal(sawTrailer, true, "GIF trailer must be present.");
  assert.equal(cursor, bytes.length, "No trailing bytes should follow the GIF trailer.");
  return { width, height, repeat, frames };
}

function frameOf(pixels) {
  return new Uint8ClampedArray(pixels.flat());
}

test("writes a valid GIF89a file with multiple frames and infinite-loop metadata", () => {
  const frame = frameOf([
    [255, 0, 0, 255], [0, 255, 0, 255],
    [0, 0, 255, 255], [255, 255, 255, 0]
  ]);
  const decoded = inspectGif(encodeGif({ width: 2, height: 2, frames: [frame, frame], delayMs: 120, repeat: 0 }));
  assert.equal(decoded.width, 2);
  assert.equal(decoded.height, 2);
  assert.equal(decoded.repeat, 0, "Netscape repeat=0 means play forever.");
  assert.equal(decoded.frames.length, 2);
  assert.deepEqual(decoded.frames.map(frame => frame.delay), [12, 12]);
  assert.ok(decoded.frames.every(frame => frame.width === 2 && frame.height === 2));
});

test("preserves transparent pixels and decodes the actual LZW pixel stream", () => {
  const frame = frameOf([
    [255, 0, 0, 255], [0, 255, 0, 255],
    [0, 0, 255, 255], [255, 255, 255, 0]
  ]);
  const decoded = inspectGif(encodeGif({ width: 2, height: 2, frames: [frame] }));
  const output = decoded.frames[0];
  assert.ok(output.control & 0x01, "Transparency flag must be enabled.");
  assert.equal(output.transparentIndex, 0);
  assert.deepEqual(output.pixels, [224, 29, 4, 0]);
  assert.equal(output.pixels.length, decoded.width * decoded.height);
});

test("decodes all pixels from a 320 by 320 frame across repeated LZW dictionary resets", () => {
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
  assert.ok(decoded.frames[0].pixels.every(value => value >= 1));
});

test("rejects unsafe dimensions and excessive frame counts", () => {
  const frame = new Uint8ClampedArray(4);
  assert.throws(() => encodeGif({ width: 1024, height: 1, frames: [frame] }), RangeError);
  assert.throws(() => encodeGif({ width: 1, height: 1, frames: Array(51).fill(frame) }), RangeError);
});

test("rejects frames with an unexpected pixel length", () => {
  assert.throws(() => encodeGif({ width: 2, height: 2, frames: [new Uint8Array(8)] }), TypeError);
});
