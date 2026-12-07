// WALL CAMU (round 5): the upright camera (a phone's game view, 390 x 540 above the controls) is a fighting-game camera: in the 3 pinned 120 s CPU replays a fighter is >= 40 CSS px tall in >= 80%
// of the frames, and every living fighter is on screen or has its off-screen bubble in every frame. The camera is the renderer's (eased as render.ts does).
import { describe, expect, it } from "vitest";
import { writeFileSync } from "node:fs";
import { clampCameraToBounds, stageCameraBounds } from "../game/render";
import { knockoffCameraTarget, mainPlatformFrame, stepKnockoffCamera, type Cam } from "../game/knockoffCamera";
import { offscreenFighters } from "../game/bubbles";
import { touchLayout } from "../ui/touchControls";
import { cpuMatch } from "./harness";

const VW = 390, VH = touchLayout(390, 844).gameHeight;
describe("CAMU the upright camera", () => {
  it("fighter >= 40 CSS px in >= 80% of frames; every living fighter on screen or bubbled", () => {
    const heights: number[] = []; let hidden = 0, frames = 0;
    for (const pin of [null, "cleaver", "mallet"] as const) {
      const m = cpuMatch("wren", "hob", 2); const g = m.game as any; // eslint-disable-line @typescript-eslint/no-explicit-any
      const bounds = (s: ReturnType<typeof m.step>) => stageCameraBounds(s.stage.blastZone);
      const targetOf = (s: ReturnType<typeof m.step>): Cam => clampCameraToBounds(knockoffCameraTarget(s.fighters, mainPlatformFrame(s.stage.platforms), VW, VH), bounds(s), VW, VH);
      let s = m.game.getSnapshot(); let cam = targetOf(s);
      for (let i = 0; i < 7600; i += 1) {
        if (g.fighters[0].weapon !== pin) for (const k of [0, 1] as const) m.game.giveWeapon(k, pin);
        s = m.step(); cam = clampCameraToBounds(stepKnockoffCamera(cam, targetOf(s), 1 / 60, VW, VH), bounds(s), VW, VH);
        if (s.phase !== "playing") continue;
        frames += 1; heights.push(88 * cam.zoom);
        const bubbles = offscreenFighters({ width: VW, height: VH, camera: cam }, s.fighters);
        for (const f of s.fighters) {
          if (f.respawnFrames > 0 || f.state === "ko") continue;
          const x = VW / 2 + (f.position.x - cam.x) * cam.zoom, y = VH * 0.42 - (f.position.y - cam.y) * cam.zoom;
          if ((x < 0 || x > VW || y < 0 || y > VH) && !bubbles.some((b) => b.slot === f.slot)) hidden += 1;
        }
      }
    }
    const sorted = [...heights].sort((a, b) => a - b); const median = sorted[Math.floor(sorted.length / 2)]!;
    const share = heights.filter((h) => h >= 40).length / heights.length;
    writeFileSync("node_modules/.cache/camu.txt", `frames ${frames}, median fighter height ${median.toFixed(1)} px, >= 40 px in ${(share * 100).toFixed(0)}% of frames, hidden fighter frames ${hidden}\n`);
    expect(share, `fighter >= 40 px in ${(share * 100).toFixed(0)}% of frames (median ${median.toFixed(1)})`).toBeGreaterThanOrEqual(0.8);
    expect(hidden, "frames with a living fighter neither on screen nor bubbled").toBe(0);
  }, 240000);
});
