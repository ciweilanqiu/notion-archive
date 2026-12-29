const LIMITS = { maxFrames: 50, maxDimension: 512 };

function paletteIndex(r, g, b, a) {
  if (a < 128) return 0;
  const quantized = (r >> 5) * 32 + (g >> 5) * 4 + (b >> 6);
  return Math.round(quantized * 254 / 255) + 1;
}

function buildPalette() {
  const palette = new Uint8Array(256 * 3);
  for (let i = 1; i < 256; i++) {
    const q = Math.round((i - 1) * 255 / 254);
    palette[i * 3] = Math.round(((q >> 5) & 7) * 255 / 7);
    palette[i * 3 + 1] = Math.round(((q >> 2) & 7) * 255 / 7);
    palette[i * 3 + 2] = Math.round((q & 3) * 255 / 3);
  }
  return palette;
}

function lzwEncode(indices) {
  const output = [];
  let bitBuffer = 0;
  let bitCount = 0;
  const codeSize = 9;
  const clearCode = 256;
  const endCode = 257;

  const writeCode = code => {
    bitBuffer |= code << bitCount;
    bitCount += codeSize;
    while (bitCount >= 8) {
      output.push(bitBuffer & 255);
      bitBuffer >>>= 8;
      bitCount -= 8;
    }
  };

  // Literal-only LZW keeps a fixed 9-bit width. A clear code every 200
  // pixels resets the decoder dictionary before it reaches the 9-bit limit.
  // This trades compression ratio for a small, dependency-free, predictable encoder.
  for (let i = 0; i < indices.length; i++) {
    if (i % 200 === 0) writeCode(clearCode);
    writeCode(indices[i]);
  }
  writeCode(endCode);
  if (bitCount) output.push(bitBuffer & 255);
  return Uint8Array.from(output);
}

function push16(out, value) {
  out.push(value & 255, (value >> 8) & 255);
}

function appendSubBlocks(out, bytes) {
  for (let offset = 0; offset < bytes.length; offset += 255) {
    const chunk = bytes.subarray(offset, Math.min(offset + 255, bytes.length));
    out.push(chunk.length, ...chunk);
  }
  out.push(0);
}

export function encodeGif({ width, height, frames, delayMs = 100, repeat = 0 }) {
  if (!Number.isInteger(width) || !Number.isInteger(height) ||
      width < 1 || height < 1 || width > LIMITS.maxDimension || height > LIMITS.maxDimension) {
    throw new RangeError("GIF dimensions must be between 1 and 512 pixels.");
  }
  if (!Array.isArray(frames) || frames.length < 1 || frames.length > LIMITS.maxFrames) {
    throw new RangeError("GIF export needs between 1 and 50 frames.");
  }

  const pixelCount = width * height;
  const palette = buildPalette();
  const out = [];
  out.push(71, 73, 70, 56, 57, 97); // GIF89a
  push16(out, width);
  push16(out, height);
  out.push(0xF7, 0, 0); // global 256-color table
  out.push(...palette);

  // Netscape loop extension: repeat=0 means loop forever.
  out.push(0x21, 0xFF, 0x0B, 78, 69, 84, 83, 67, 65, 80, 69, 50, 46, 48);
  out.push(0x03, 0x01);
  push16(out, Math.max(0, Math.min(65535, repeat)));
  out.push(0);

  const delay = Math.max(2, Math.min(65535, Math.round(delayMs / 10)));
  for (const frame of frames) {
    const rgba = frame.data || frame;
    if (!rgba || rgba.length !== pixelCount * 4) {
      throw new TypeError("Every GIF frame must contain width × height × 4 RGBA values.");
    }
    const indices = new Uint8Array(pixelCount);
    for (let p = 0, i = 0; p < pixelCount; p++, i += 4) {
      indices[p] = paletteIndex(rgba[i], rgba[i + 1], rgba[i + 2], rgba[i + 3]);
    }

    // Graphic control extension, disposal=1, transparent palette index=0.
    out.push(0x21, 0xF9, 0x04, 0x05);
    push16(out, delay);
    out.push(0, 0);

    // Image descriptor.
    out.push(0x2C);
    push16(out, 0);
    push16(out, 0);
    push16(out, width);
    push16(out, height);
    out.push(0);
    out.push(8); // LZW minimum code size
    appendSubBlocks(out, lzwEncode(indices));
  }

  out.push(0x3B);
  return Uint8Array.from(out);
}
