import { readFileSync } from "node:fs";

/** Width x height of a WebP from its header (VP8L lossless, VP8 and VP8X), without decoding. */
export const webpSize = (file: string): { w: number; h: number } => {
  const b = readFileSync(file);
  const kind = b.toString("latin1", 12, 16);
  if (kind === "VP8L") { const v = b.readUInt32LE(21); return { w: (v & 0x3fff) + 1, h: ((v >> 14) & 0x3fff) + 1 }; }
  if (kind === "VP8X") return { w: 1 + (b.readUIntLE(24, 3)), h: 1 + (b.readUIntLE(27, 3)) };
  if (kind === "VP8 ") return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
  throw new Error(`not a webp: ${file}`);
};

