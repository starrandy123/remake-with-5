#!/usr/bin/env node
// Round 3: imports the art builder's six fighter packs (EP/art/packs) with NO resampling and NO empty space:
//   per slot, the union bounding box of the frames' opaque pixels is cropped out of every frame (nothing is scaled), the frames
//   are tiled in ONE row, and the crop offset is written beside the frame count. The renderer puts the crop back where it was.
//   Also converts the stage layers, the pickup icons, the throw strips and the HUD heads to lossless WebP under public/assets/knockoff/.
// Writes src/game/packFrames.generated.json (frames, crops, strike frames, hand sockets, stride_H) and keeps the base's fighters/<id>/ pack
// (sprites + render.json + fighter.json) valid so `fighter:build` (sync) still runs; the base's own atlas build is NOT used (it downscales).
// usage: node scripts/import_knockoff_art.mjs
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { readPng, writePng } from "./lib/png.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const art = resolve(root, "../art");
const FIGHTERS = ["wren", "hob"];
const WEAPONS = ["cleaver", "mallet"];
const CELL = 192;
const AIR_SLOTS = ["neutral_air", "forward_air", "down_air", "up_special", "down_special"];
const FPS = { idle: 10, fall: 12, double_jump: 14, victory: 8, knockback: 16, hurt: 12, run: 14 };
const PX_PER_H = 80; // art/ART_NOTES.md: 40 px per Blender unit, H = 2 units; the atlas keeps it (no scaling)
const read = (p) => JSON.parse(readFileSync(p, "utf8"));
const r1 = (v) => Math.round(v * 10) / 10;
const pt = (p) => (p ? [r1(p[0]), r1(p[1])] : null);
/** Round 4A: frames.json (round 3 slots) + frames_lights.json (8 weapon rows x 3 states, supersede) + frames_sigs.json (14 signature clips, supersede).
 *  Returns { weapon, stride_H, slots: { slot: { frames, strike, loop, socketR, art } } }; `art` holds the markers of the fragment rows (timing, sockets, travel). */
const mergedFrames = (pack) => {
  const base = read(join(art, "packs", pack, "frames.json"));
  const slots = {};
  for (const [slot, s] of Object.entries(base.slots)) slots[slot] = { frames: s.frames, strike: s.strike ?? null, loop: !!s.loop, socketR: s.socketR ?? null, art: null };
  const lightsPath = join(art, "packs", pack, "frames_lights.json");
  if (existsSync(lightsPath)) {
    for (const [slot, s] of Object.entries(read(lightsPath).slots)) {
      slots[slot] = {
        frames: s.frames, strike: s.strike ?? null, loop: false, socketR: s.socketR ?? null,
        art: { kind: "light", fps: s.fps ?? 12, active: s.active, hits: s.hits, strikers: s.strikers, travel_H: s.travel_H, hip_travel_H: s.hip_travel_H,
          string: s.string ?? null, hop: s.hop ?? null, corkscrew: s.corkscrew ?? null, loop_range: s.loop_range ?? null, land_start: s.land_start ?? null,
          hip: s.hip.map(pt), handL: s.handL.map(pt), footR: s.footR.map(pt), footL: s.footL.map(pt), tip: s.tip ? s.tip.map(pt) : null },
      };
    }
  }
  const sigsPath = join(art, "packs", pack, "frames_sigs.json");
  if (existsSync(sigsPath)) {
    for (const [slot, c] of Object.entries(read(sigsPath).clips)) {
      slots[slot] = {
        frames: c.frames, strike: c.strike ?? null, loop: !!c.loop, socketR: c.socketR ?? null,
        art: { kind: "sig", name: c.name, fps: 12, active: c.active, hits: c.hits, anticipation: c.anticipation, travel_H: c.travel_H, both_sides: !!c.both_sides,
          hip_travel_H: c.hip_travel_H, tip: c.socketTip ? c.socketTip.map(pt) : null, socketStrike: c.socketStrike ? c.socketStrike.map(pt) : null },
      };
    }
  }
  // round 6: frames_move.json (the movement clips: run 12, jump_squat 3, jump 6, apex 4, fall 8, fast_fall 4, land 5, double_jump 8, hurt 6, knockback 10) supersedes the older rows; its strips are `sprites/mv_<slot>.png`
  const movePath = join(art, "packs", pack, "frames_move.json");
  if (existsSync(movePath)) {
    for (const [slot, c] of Object.entries(read(movePath).slots)) {
      slots[slot] = { frames: c.frames, strike: null, loop: !!c.loop, socketR: c.socketR ?? null, art: null, file: c.file, fps: c.fps, hipAir: c.ground === "air" && c.hip ? c.hip.map(pt) : null };
    }
  }
  return { weapon: base.weapon ?? null, stride_H: base.stride_H, slots };
};
const write = (p, o) => writeFileSync(p, `${JSON.stringify(o, null, 2)}\n`);

const webp = (png, out) => {
  mkdirSync(dirname(out), { recursive: true });
  const r = spawnSync("cwebp", ["-quiet", "-lossless", "-exact", "-q", "100", "-m", "2", "-metadata", "none", png, "-o", out], { stdio: "inherit" });
  if (r.status !== 0) throw new Error(`cwebp failed for ${png}`);
};
const tmpDir = join(root, "node_modules/.cache/knockoff-art"); mkdirSync(tmpDir, { recursive: true });

import { createHash } from "node:crypto";
const sha = (path) => createHash("sha256").update(readFileSync(path)).digest("hex");
/** Pixels of a WebP as RGBA (ffmpeg), for the manifest-only reconciliation. */
const decodeWebp = (file) => { const r = spawnSync("ffmpeg", ["-v", "error", "-i", file, "-f", "rawvideo", "-pix_fmt", "rgba", "-"], { maxBuffer: 1 << 28 }); if (r.status !== 0) throw new Error(`cannot decode ${file}`); return r.stdout; };
const MANIFEST = join(root, "src/game/artManifest.generated.json");
if (process.argv.includes("--manifest-only")) {
  // Re-derives the provenance manifest from what is on disk: an atlas whose pixels equal the EP/art strip's crop gets that strip's sha256; one that no longer matches
  // (the art builder replaced the source after the import) is recorded with sourceSha256 null. Used once, when EP/art moved under an import.
  const data = read(join(root, "src/game/packFrames.generated.json"));
  const files = {};
  for (const [pack, p] of Object.entries(data.packs)) for (const [slot, d] of Object.entries(p.slots)) {
    const out = join(root, "public/assets/characters/open", pack, "00", `${slot}.webp`);
    const src = d.src ? join(art, "packs", pack, d.src) : join(art, "packs", pack, "sprites", `${slot}.png`);
    let sourceSha256 = null;
    if (existsSync(src)) {
      const png = readPng(src);
      if (png.w === d.frames * CELL && png.h === CELL) {
        const px = decodeWebp(out); let ok = true;
        for (let i = 0; i < d.frames && ok; i++) for (let y = 0; y < d.ch && ok; y++) for (let x = 0; x < d.cw; x++) {
          const a = ((d.oy + y) * png.w + i * CELL + d.ox + x) * 4, b = (y * d.frames * d.cw + i * d.cw + x) * 4;
          if (png.px[a + 3] !== px[b + 3] || (png.px[a + 3] > 0 && (png.px[a] !== px[b] || png.px[a + 1] !== px[b + 1] || png.px[a + 2] !== px[b + 2]))) { ok = false; break; }
        }
        if (ok) sourceSha256 = sha(src);
      }
    }
    files[`characters/open/${pack}/00/${slot}.webp`] = { source: `art/packs/${pack}/${d.src ?? `sprites/${slot}.png`}`, sourceSha256, sha256: sha(out) };
  }
  for (const dir of ["stage", "icons", "hud"]) for (const name of readdirSync(join(root, "public/assets/knockoff", dir))) {
    const src = join(art, dir, name.replace(/\.webp$/, ".png")); const out = join(root, "public/assets/knockoff", dir, name);
    files[`knockoff/${dir}/${name}`] = { source: `art/${dir}/${name.replace(/\.webp$/, ".png")}`, sourceSha256: existsSync(src) ? sha(src) : null, sha256: sha(out) };
  }
  write(MANIFEST, { generatedBy: "scripts/import_knockoff_art.mjs", files });
  console.log(`manifest: ${Object.keys(files).length} files, ${Object.values(files).filter((f) => f.sourceSha256).length} with a verified source`);
  process.exit(0);
}
// ---- the packs ---------------------------------------------------------------------------------------------------------------------
const packs = {};
const manifest = {};
let decodedBytes = 0;
const atlasRoot = join(root, "public/assets/characters/open");
// check every strip against its frames.json BEFORE anything is deleted: the art builder may be mid-render
for (const f of FIGHTERS) for (const pack of [f, ...WEAPONS.map((w) => `${f}-${w}`)]) {
  const fr = mergedFrames(pack);
  for (const [slot, s] of Object.entries(fr.slots)) {
    const png = join(art, "packs", pack, s.file ?? `sprites/${slot}.png`);
    if (!existsSync(png)) throw new Error(`${pack}/${slot}: no strip in EP/art (the art builder is mid-render?)`);
    const { w, h } = readPng(png);
    if (w !== CELL * s.frames || h !== CELL) throw new Error(`${pack}/${slot}: strip is ${w}x${h}, frames.json says ${s.frames} frames of ${CELL}: EP/art is mid-update, nothing imported`);
  }
}
for (const dir of readdirSync(atlasRoot)) if (statSync(join(atlasRoot, dir)).isDirectory()) rmSync(join(atlasRoot, dir), { recursive: true, force: true });
for (const f of FIGHTERS) for (const pack of [f, ...WEAPONS.map((w) => `${f}-${w}`)]) {
  const frames = mergedFrames(pack);
  const slots = {};
  for (const [slot, s] of Object.entries(frames.slots)) {
    const strip = readPng(join(art, "packs", pack, s.file ?? `sprites/${slot}.png`));
    const n = s.frames;
    if (strip.w !== CELL * n || strip.h !== CELL) throw new Error(`${pack}/${slot}: ${strip.w}x${strip.h} is not ${n} frames of ${CELL}`);
    let x0 = CELL, y0 = CELL, x1 = -1, y1 = -1;
    const bottoms = new Array(n).fill(0);
    for (let i = 0; i < n; i++) for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) {
      if (strip.px[(y * strip.w + i * CELL + x) * 4 + 3] > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (y + 1 > bottoms[i]) bottoms[i] = y + 1; }
    }
    if (x1 < 0) { x0 = 0; y0 = 0; x1 = 0; y1 = 0; }
    // the 6 UNARMED signature clips ship no striking-limb socket (socketTip is null: only the right hand's): the limb's extremity is read from the pixels -
    // per frame, the opaque pixel farthest from the centroid in the strike's direction (forward_smash: +x, up_smash: up, down_smash: either side), so a trailing scarf never counts
    if (s.art?.kind === "sig" && !s.art.tip && !s.art.socketStrike) {
      s.art.ext = [];
      for (let i = 0; i < n; i++) {
        let cx = 0, cy = 0, c = 0;
        for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) if (strip.px[(y * strip.w + i * CELL + x) * 4 + 3] > 0) { cx += x; cy += y; c++; }
        let best = null, bd = -1;
        if (c) { cx /= c; cy /= c; for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) if (strip.px[(y * strip.w + i * CELL + x) * 4 + 3] > 0) { const d = slot === "up_smash" ? (cy - y) : slot === "forward_smash" ? (x - cx) : Math.abs(x - cx) + 0.5 * (y - cy); if (d > bd) { bd = d; best = [x + 0.5, y + 0.5]; } } }
        s.art.ext.push(best ? [r1(best[0]), r1(best[1])] : null);
      }
    }
    const cw = x1 - x0 + 1, ch = y1 - y0 + 1, out = Buffer.alloc(n * cw * ch * 4);
    for (let i = 0; i < n; i++) for (let y = 0; y < ch; y++) strip.px.copy(out, (y * n * cw + i * cw) * 4, (( y0 + y) * strip.w + i * CELL + x0) * 4, ((y0 + y) * strip.w + i * CELL + x0 + cw) * 4);
    const png = join(tmpDir, `${pack}_${slot}.png`); writePng(png, n * cw, ch, out);
    const outFile = join(atlasRoot, pack, "00", `${slot}.webp`);
    webp(png, outFile); rmSync(png);
    manifest[`characters/open/${pack}/00/${slot}.webp`] = { source: `art/packs/${pack}/${s.file ?? `sprites/${slot}.png`}`, sourceSha256: sha(join(art, "packs", pack, s.file ?? `sprites/${slot}.png`)), sha256: sha(outFile) };
    slots[slot] = { frames: n, strike: s.strike ?? null, loop: !!s.loop, socketR: s.socketR ?? null, bottoms, fps: s.fps ?? FPS[slot] ?? 12, cw, ch, ox: x0, oy: y0, ...(s.file ? { src: s.file } : {}), ...(s.hipAir ? { airHip: s.hipAir } : {}), ...(s.art ? { art: s.art } : {}) };
    decodedBytes += n * cw * ch * 4;
  }
  // AIR rows carry a constant lift in the cell (the feet are not on the cell's floor): the renderer anchors every frame on its per-frame hip socket,
  // at the height the hip stands above the sole when the fighter stands (the jab's first frame). `anchor` = the cell row that lands on the body's bottom edge.
  const jab = slots.jab;
  const hipRestPx = r1(jab.bottoms[0] - jab.art.hip[0][1]);
  // round 6: the movement clips that fly (jump, apex, fall, fast fall, double jump, the tumble) stand on their hip socket too
  for (const sl of Object.values(slots)) if (sl.airHip) { sl.anchor = sl.airHip.map((h) => r1(h[1] + hipRestPx)); delete sl.airHip; }
  for (const slot of AIR_SLOTS) if (slots[slot]?.art?.hip) slots[slot].anchor = slots[slot].art.hip.map((h) => r1(h[1] + hipRestPx));
  packs[pack] = { fighter: f, weapon: frames.weapon ?? null, stride_H: frames.stride_H, hipRestPx, slots };
}
// the reference height the renderer divides by: the atlas's pixels per H x the base's art-to-body ratio 1.17 (roster.ts); nothing is scaled
const spriteReferenceHeight = +(PX_PER_H * 1.17).toFixed(2);
// the art builders' markers (sockets, hits, travel) feed scripts/build_moves.mjs and the walls only: they are NOT shipped in the bundle (entry budget)
write(join(root, "src/game/packArtMarkers.generated.json"), Object.fromEntries(Object.entries(packs).map(([pk, d]) => [pk, Object.fromEntries(Object.entries(d.slots).filter(([, sl]) => sl.art).map(([k, sl]) => [k, sl.art]))])));
for (const d of Object.values(packs)) for (const sl of Object.values(d.slots)) delete sl.art;
write(join(root, "src/game/packFrames.generated.json"), {
  generatedBy: "scripts/import_knockoff_art.mjs from EP/art/packs/*/frames.json + frames_lights.json + frames_sigs.json", H_engine_units: 88, pxPerH: PX_PER_H, spriteReferenceHeight, cell: CELL, packs,
});

// ---- the base's own pack folders stay valid (sync build) -------------------------------------------------------------------------
for (const f of FIGHTERS) {
  const dir = join(root, "fighters", f);
  rmSync(join(dir, "sprites"), { recursive: true, force: true });
  cpSync(join(art, "packs", f, "sprites"), join(dir, "sprites"), { recursive: true });
  const slots = Object.keys(packs[f].slots);
  const render = {
    displayName: f === "wren" ? "Wren" : "Hob", author: "Knockoff Isle (Blender, code)", sourcePage: "https://github.com/ep3-knockoff-isle/art",
    license: "CC0-1.0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/", defaultFps: 12, preferredScale: 1,
    spriteStrips: { directory: "sprites", frameWidth: CELL, frameHeight: CELL, fps: Object.fromEntries(slots.filter((s) => FPS[s]).map((s) => [s, FPS[s]])) },
  };
  write(join(dir, "render.json"), render);
  const fj = read(join(dir, "fighter.json"));
  fj.gameplay.spriteReferenceHeight = spriteReferenceHeight;
  fj.visual.attribution = `Our own art: ${render.displayName} rendered by art/render_strips.py (Blender 5.2.2 headless, no image textures, no downloads)`;
  fj.visual.sourcePage = render.sourcePage;
  fj.visual.license = { id: "CC0-1.0", url: render.licenseUrl };
  fj.visual.keyFrames = Object.fromEntries(Object.entries(packs[f].slots).filter(([, s]) => s.strike !== null).map(([k, s]) => [k, s.strike]));
  write(join(dir, "fighter.json"), fj);
}
// the base's consolidated metadata and portraits held the borrowed Buckle atlases: ours replace them
write(join(atlasRoot, "2d-animation-metadata.json"), {
  version: 1, cellSize: CELL, columns: 8,
  fighters: Object.fromEntries(FIGHTERS.map((f) => [f, Object.fromEntries(Object.entries(packs[f].slots).map(([slot, d]) => [slot, { frameCount: d.frames, fps: d.fps, columns: d.frames, cellSize: d.cw, sourceAction: slot, coverage: "direct", productionReady: true }]))])),
});
for (const f of FIGHTERS) {
  const sel = join(root, "public/assets/ui/fighters", f, "select"); rmSync(sel, { recursive: true, force: true }); mkdirSync(sel, { recursive: true });
  cpSync(join(art, "hud", `head_${f}.png`), join(sel, "00.png"));
}

// ---- stage layers, icons, throw strips, HUD heads: lossless WebP, no scaling ----------------------------------------------------------
const K = join(root, "public/assets/knockoff"); rmSync(K, { recursive: true, force: true });
const copyAll = (srcDir, dstDir, only) => { for (const name of readdirSync(srcDir)) if (name.endsWith(".png") && (!only || only.test(name))) { const { w, h } = readPng(join(srcDir, name)); decodedBytes += w * h * 4; { const o = join(K, dstDir, name.replace(/\.png$/, ".webp")); webp(join(srcDir, name), o); manifest[`knockoff/${dstDir}/${name.replace(/\.png$/, ".webp")}`] = { source: `art/${dstDir}/${name}`, sourceSha256: sha(join(srcDir, name)), sha256: sha(o) }; } } };
copyAll(join(art, "stage"), "stage", /^(platform_main|raft)\.png$/); // round 5: the v1 backdrops (bg_*) no longer ship
 copyAll(join(art, "icons"), "icons"); copyAll(join(art, "hud"), "hud");
write(MANIFEST, { generatedBy: "scripts/import_knockoff_art.mjs", files: manifest });
spawnSync("node", ["scripts/build_ui_thumbnails.mjs", ...FIGHTERS], { cwd: root, stdio: "inherit" });
if (spawnSync("node", ["scripts/build_moves.mjs"], { cwd: root, stdio: "inherit" }).status !== 0) throw new Error("build_moves.mjs failed");
console.log(`atlases: ${Object.keys(packs).length} packs, ${(decodedBytes / 1048576).toFixed(1)} MB decoded (packs + stage + icons + HUD)`);
