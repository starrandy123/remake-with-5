// WALL SEA (round 5): under the island the bottom of the view is cloud texture at every camera position. Over the 3 pinned CPU replays (unarmed / cleaver / mallet), at sampled frames
// (the camera eased as render.ts does, the stage painted by the renderer's own placeLayer: src/rules/stageRaster.ts), no 64 px tall band in the bottom 340 px of the BACKGROUND (fighters and VFX are not painted here)
// is a single colour (+-2 of 255 per channel) across 90% of the width.
import { describe, expect, it } from "vitest";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { clampCameraToBounds, stageCameraBounds } from "../game/render";
import { knockoffCameraTarget, mainPlatformFrame, stepKnockoffCamera, type Cam } from "../game/knockoffCamera";
import { cpuMatch } from "./harness";
import { newRegion, paintBackground } from "./stageRaster";

const GAME = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
/** The widest single-colour run share of every 64 px band (stepped 16 px) of a painted background. 1 = a band is one flat colour all the way across. */
export const flatBands = (px: Float32Array, w: number, h: number, band = 64): { y: number; share: number }[] => {
  const out: { y: number; share: number }[] = [];
  const q = (i: number): number => Math.round(px[i]! * 255);
  for (let y0 = 0; y0 + band <= h; y0 += 16) {
    // a column is flat when its `band` pixels sit within +-2 of one colour; the band is flat when 90% of the columns are flat AND within +-2 of one colour together
    let ref: [number, number, number] | null = null; let count = 0; let best = 0;
    const cols: [number, number, number][] = [];
    for (let x = 0; x < w; x += 2) {
      let flat = true; const c0: [number, number, number] = [q((y0 * w + x) * 3), q((y0 * w + x) * 3 + 1), q((y0 * w + x) * 3 + 2)];
      for (let y = y0; y < y0 + band && flat; y += 2) for (let k = 0; k < 3; k += 1) if (Math.abs(q((y * w + x) * 3 + k) - c0[k]!) > 2) { flat = false; break; }
      if (flat) cols.push(c0);
    }
    for (const c of cols) { ref = c; count = cols.filter((d) => Math.abs(d[0] - ref![0]) <= 2 && Math.abs(d[1] - ref![1]) <= 2 && Math.abs(d[2] - ref![2]) <= 2).length; best = Math.max(best, count); }
    out.push({ y: y0, share: best / Math.ceil(w / 2) });
  }
  return out;
};
const VIEWS: { w: number; h: number; frames: number }[] = [{ w: 1280, h: 720, frames: 8 }, { w: 390, h: 540, frames: 4 }]; // landscape, and an upright phone's game view (touchLayout(390, 844).gameHeight)
export const seaWorst = (): { worst: number; at: string; samples: number } => {
  let worst = 0, at = "", samples = 0;
  const dir = join(GAME, "public/assets/knockoff");
  for (const { w: VW, h: VH, frames } of VIEWS) for (const pin of [null, "cleaver", "mallet"] as const) {
    const m = cpuMatch("wren", "hob", 2);
    const g = m.game as any; // eslint-disable-line @typescript-eslint/no-explicit-any
    const bounds = (s: ReturnType<typeof m.step>) => stageCameraBounds(s.stage.blastZone);
    const targetOf = (s: ReturnType<typeof m.step>): Cam => clampCameraToBounds(knockoffCameraTarget(s.fighters, mainPlatformFrame(s.stage.platforms), VW, VH), bounds(s), VW, VH);
    let s = m.game.getSnapshot(); let cam = targetOf(s); const every = Math.floor(7000 / frames); const bandH = Math.min(340, VH);
    for (let i = 0; i < 7400; i += 1) {
      if (g.fighters[0].weapon !== pin) for (const k of [0, 1] as const) m.game.giveWeapon(k, pin);
      s = m.step(); cam = clampCameraToBounds(stepKnockoffCamera(cam, targetOf(s), 1 / 60, VW, VH), bounds(s), VW, VH);
      if (s.phase !== "playing" || i % every !== 150) continue;
      const region = newRegion(0, VH - bandH, VW, bandH); /* the bottom of the view (where the flat fill was) */ paintBackground(region, { width: VW, height: VH, camera: cam }, s.frame / 60, dir);
      samples += 1;
      for (const b of flatBands(region.px, VW, bandH)) if (b.share > worst) { worst = b.share; at = `view ${VW}x${VH} pin ${pin} frame ${s.frame} band y ${b.y} camera ${cam.x.toFixed(0)},${cam.y.toFixed(0)} z${cam.zoom.toFixed(2)}`; }
    }
  }
  return { worst, at, samples };
};
describe("SEA no flat band under the island", () => {
  it("over three replays no 64 px band of the background is one colour across 90% of the width", () => {
    const r = seaWorst();
    expect(r.samples, "frames sampled").toBeGreaterThanOrEqual(30);
    expect(r.worst, `a flat band: ${r.at}`).toBeLessThan(0.9);
  }, 600000);
});
