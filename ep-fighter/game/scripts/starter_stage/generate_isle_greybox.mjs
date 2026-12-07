#!/usr/bin/env node
// Knockoff Isle grey-box stage art, drawn by code (no model, no download). CC0 like the rest of this repo's procedural art.
// Writes stages/isle/assets/{backdrop,arena}.webp + preview.png via cwebp. Geometry is read from stage.json.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { spawnSync } from "node:child_process";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../stages/isle");
const stage = JSON.parse(readFileSync(resolve(root, "stage.json"), "utf8"));
const { art } = stage.render;
const W = art.width, Hh = art.height, unit = art.worldUnitsPerPixel;
const toPx = (x, y) => [art.originPx.x + x / unit, art.originPx.y - y / unit];

const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const t = Buffer.from(type); const l = Buffer.alloc(4); l.writeUInt32BE(data.length); const c = Buffer.alloc(4); c.writeUInt32BE(crc(Buffer.concat([t, data]))); return Buffer.concat([l, t, data, c]); };
const png = (px) => {
  const raw = Buffer.alloc((W * 3 + 1) * Hh);
  for (let y = 0; y < Hh; y++) { raw[y * (W * 3 + 1)] = 0; px.copy(raw, y * (W * 3 + 1) + 1, y * W * 3, (y + 1) * W * 3); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(Hh, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
};
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const backdrop = () => {
  const px = Buffer.alloc(W * Hh * 3);
  const top = hex("#141018"), bot = hex("#27506a");
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
    const t = y / Hh; const o = (y * W + x) * 3;
    for (let c = 0; c < 3; c++) px[o + c] = Math.round(top[c] + (bot[c] - top[c]) * t);
  }
  return px;
};
const rect = (px, x0, y0, x1, y1, col) => {
  for (let y = Math.max(0, Math.round(y0)); y < Math.min(Hh, Math.round(y1)); y++)
    for (let x = Math.max(0, Math.round(x0)); x < Math.min(W, Math.round(x1)); x++) { const o = (y * W + x) * 3; px[o] = col[0]; px[o + 1] = col[1]; px[o + 2] = col[2]; }
};
const arena = backdrop();
for (const p of stage.gameplay.platforms) {
  const [l, t] = toPx(p.x - p.width / 2, p.y + p.height / 2);
  const [r, b] = toPx(p.x + p.width / 2, p.y - p.height / 2);
  rect(arena, l, t, r, b, p.kind === "ground" ? hex("#4a4552") : hex("#5c5668"));
  rect(arena, l, t, r, t + 8, hex("#1FA39A")); // lit lip: the surface a fighter stands on
}
mkdirSync(resolve(root, "assets"), { recursive: true });
const write = (name, px) => { writeFileSync(resolve(root, "assets", name + ".png"), png(px)); };
write("backdrop_src", backdrop()); write("arena_src", arena); write("preview", arena);
for (const [src, out] of [["backdrop_src", "backdrop.webp"], ["arena_src", "arena.webp"]]) {
  const r = spawnSync("cwebp", ["-quiet", "-lossless", "-metadata", "none", resolve(root, "assets", src + ".png"), "-o", resolve(root, "assets", out)]);
  if (r.status !== 0) { console.error("cwebp failed", String(r.stderr)); process.exit(1); }
  spawnSync("rm", ["-f", resolve(root, "assets", src + ".png")]);
}
console.log("isle grey-box art written");
