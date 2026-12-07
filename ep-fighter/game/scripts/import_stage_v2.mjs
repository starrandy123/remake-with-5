#!/usr/bin/env node
// Round 4B: stage v2. Reads EP/art/stage_layout_v2.json and EP/art/stage_v2/*.png and
//   1. converts every v2 layer to lossless WebP at public/assets/stage_v2/<name>.webp (cwebp -lossless -exact, no resampling). NOT under public/assets/knockoff:
//      scripts/import_knockoff_art.mjs wipes that folder on every run,
//   2. writes the provenance rows (art/stage_v2/<name>.png, source + output sha256) into src/game/stageV2Manifest.generated.json (the wall V2 verifies every file),
//   3. writes src/game/stageScene.json from the layout (world units: x right, y UP, platform top at 0,0; 88 units = 1 H). The v1 backdrops (stage/bg_*) are not
//      referenced by it: the old stage is no longer reachable (the platform and the rafts, round 2-3 art, are still stage/platform_main and stage/raft).
// usage: node scripts/import_stage_v2.mjs   (idempotent; run after any change to art/stage_layout_v2.json or art/stage_v2/)
// The layout's conventions: pos_units from the platform centre-top; scale_to_ref x the camera zoom; parallax p: screen = pos - camera_dx * p; every motion off the match clock.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const art = resolve(root, "../art");
const K = join(root, "public/assets/stage_v2");
const MANIFEST = join(root, "src/game/stageV2Manifest.generated.json");
const layout = JSON.parse(readFileSync(join(art, "stage_layout_v2.json"), "utf8"));
const sha = (p) => createHash("sha256").update(readFileSync(p)).digest("hex");
const PX_PER_UNIT = layout.px_per_engine_unit; // 0.9091: ref px per engine unit
const U = 1 / PX_PER_UNIT; // engine units per ref px at zoom 1
const r2 = (v) => Math.round(v * 100) / 100;
const r4 = (v) => Math.round(v * 10000) / 10000;
const toX = (px) => r2((px - layout.platform_top_centre_px[0]) * U);
const toY = (px) => r2((layout.platform_top_centre_px[1] - px) * U);

const manifest = { generatedBy: "scripts/import_stage_v2.mjs", files: {} };
// 1-2: the pictures
const used = new Set(layout.layers.filter((l) => l.file && l.file.startsWith("stage_v2/")).map((l) => l.file.slice("stage_v2/".length)));
rmSync(K, { recursive: true, force: true }); mkdirSync(K, { recursive: true });
for (const file of used) {
  const name = file.replace(/\.png$/, ".webp"), out = join(K, name);
  const r = spawnSync("cwebp", ["-quiet", "-lossless", "-exact", "-q", "100", "-m", "2", "-metadata", "none", join(art, "stage_v2", file), "-o", out], { stdio: "inherit" });
  if (r.status !== 0) throw new Error(`cwebp failed for ${file}`);
  manifest.files[`stage_v2/${name}`] = { source: `art/stage_v2/${file}`, sourceSha256: sha(join(art, "stage_v2", file)), sha256: sha(out) };
}
manifest.files = Object.fromEntries(Object.entries(manifest.files).sort(([a2], [b2]) => (a2 < b2 ? -1 : 1)));
writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);

// 3: the scene
const FRONT = new Set(["petals", "wisp"]); // over the playfield, under the HUD
// the playfield: the collision rects of stages/isle/stage.json (the layout's raft numbers are the art frame's, the game's rects win)
const stage = JSON.parse(readFileSync(join(root, "stages/isle/stage.json"), "utf8"));
const rect = (id) => stage.gameplay.platforms.find((p) => p.id === id);
const layers = [];
for (const id of layout.draw_order) {
  const l = layout.layers.find((x) => x.id === id);
  const a = l.anim ?? {};
  const fs = l.frame_size ?? l.size ?? [1, 1];
  const scale = (l.scale_to_ref ?? 1) * (l.scale ?? 1);
  const unitsPerPx = r4(scale * U);
  const out = { id: l.id, depth: FRONT.has(l.id) ? "front" : "back", parallax: l.parallax };
  if (l.file) out.image = l.file.startsWith("stage_v2/") ? `../stage_v2/${l.file.slice(9).replace(/\.png$/, ".webp")}` : `stage/${l.file.slice(6).replace(/\.png$/, ".webp")}`;
  if (l.id === "sky") { out.screen = true; layers.push(out); continue; }
  const anchor = l.anchor_px ? [r4(l.anchor_px[0] / fs[0]), r4(l.anchor_px[1] / fs[1])] : [0.5, 0.5];
  if (l.id === "sun_rays") { out.screen = true; out.screenAt = l.pos_px; out.anchor = anchor; out.unitsPerPx = scale; }
  else if (l.id === "lighthouse_beam") {
    const b = a.beam; out.kind = "beam";
    out.beam = { pivot: [toX(b.origin[0]), toY(b.origin[1])], length: r2(b.length * U), spreadDeg: b.width_deg, baseDeg: b.heading_deg, sweepDeg: b.sweep_deg, period: b.period_s, color: b.colour, alpha: b.alpha };
  } else {
    let [x, y] = [l.pos_units[0], l.pos_units[1]];
    if (l.id === "platform_main") { x = rect("main").x; y = rect("main").y + rect("main").height / 2; }
    if (l.id === "raft_l") { x = rect("left").x; y = rect("left").y + rect("left").height / 2; }
    if (l.id === "raft_r") { x = rect("right").x; y = rect("right").y + rect("right").height / 2; }
    Object.assign(out, { x, y, anchor, unitsPerPx });
    if (l.id === "platform_main") out.unitsPerPx = 0.7333;
    if (l.id === "raft_l" || l.id === "raft_r") out.unitsPerPx = 0.7333;
  }
  if (l.flip_x) out.flipX = true;
  if ((l.alpha ?? 1) !== 1) out.alpha = l.alpha;
  if (l.loop_x) out.tileX = fs[0];
  if (a.particles) {
    const p = a.particles; out.kind = "particles"; out.frames = l.frames; out.frameSize = fs;
    out.particles = { count: p.count, seed: 4242, speed: p.speed, fall: p.fall_px_per_s, wobble: p.wobble_px, spin: p.spin_deg_per_s, size: scale, area: [1280, 480] };
  }
  const anim = [];
  const sizeOf = scale; // ref px per source px
  if (a.rotate) anim.push({ type: "rotate", pivot: [r4(a.rotate.pivot[0] / fs[0]), r4(a.rotate.pivot[1] / fs[1])], revPerSec: a.rotate.rev_per_s });
  if (a.sway) anim.push({ type: "sway", deg: a.sway.deg, period: a.sway.period_s, pivot: [r4(a.sway.pivot[0] / fs[0]), r4(a.sway.pivot[1] / fs[1])], phase: a.sway.phase ?? 0 });
  if (a.pulse) anim.push({ type: "pulse", alpha: [a.pulse.alpha_min, a.pulse.alpha_max], period: a.pulse.period_s, phase: a.pulse.phase ?? 0 });
  if (a.drift) anim.push({ type: "drift", pxPerSec: a.drift.px_per_s, loopWidth: a.drift.loop_w });
  if (a.bob) anim.push({ type: "bob", amp: r2(a.bob.amp_px / sizeOf), period: a.bob.period_s });
  if (a.path) anim.push({ type: "path", from: [toX(a.path.from[0]), toY(a.path.from[1])], to: [toX(a.path.to[0]), toY(a.path.to[1])], duration: a.path.duration_s, wrap: a.path.wrap, startPhase: a.path.start_phase ?? 0 });
  if (a.flipbook) { out.flipbook = { frames: a.flipbook.frames, fps: a.flipbook.fps, start: a.flipbook.start_frame ?? 0 }; }
  if (anim.length) out.anim = anim;
  if (l.id === "cloud_sea") out.extendDown = true;
  layers.push(out);
}
// round 5: the sea under the island. cloud_sea.webp's lower third is one flat fill (and extendDown stretched its last row), so four more copies of the same picture
// (the layout's own cloud art, no new pixels) are stacked beneath it at their own parallax, drift and size (the deeper ones for an upright phone, whose view reaches far below the island): every camera position shows cloud texture at the bottom of the view.
{
  const at = layers.findIndex((l) => l.id === "cloud_sea");
  const sea = layers[at];
  const low = (id, parallax, y, unitsPerPx, pxPerSec, flipX, extendDown) => ({ ...sea, id, parallax, y, unitsPerPx, anim: [{ type: "drift", pxPerSec, loopWidth: 2048 }], ...(flipX ? { flipX: true } : {}), ...(extendDown ? { extendDown: true } : { extendDown: undefined }) });
  layers.splice(at + 1, 0, low("cloud_sea_low_a", 0.14, -70, 1.15, 6, true, false), low("cloud_sea_low_b", 0.18, -250, 1.3, 9, false, false), low("cloud_sea_low_c", 0.22, -640, 2.4, 12, true, false), low("cloud_sea_low_d", 0.26, -1150, 3.2, 15, false, true));
}
// the rafts and the platform come from stage/ (round 2-3 art, unchanged): same loader
writeFileSync(join(root, "src/game/stageScene.json"), `${JSON.stringify({ version: 2, source: "art/stage_layout_v2.json", referenceCamera: { x: 0, y: 110 }, layers }, null, 1)}\n`);
console.log(`stage v2: ${layers.length} layers, ${used.size} pictures`);
