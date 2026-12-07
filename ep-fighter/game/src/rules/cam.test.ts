// WALL CAM: the camera frames the whole island. At the start, and in at least 90% of the frames of a 60 s CPU-vs-CPU replay (camera eased
// frame by frame, exactly as the renderer does it), the main platform is wholly on screen and a fighter is 0.09-0.13 of the screen's height.
import { describe, expect, it } from "vitest";
import { clampCameraToBounds, stageCameraBounds } from "../game/render";
import { knockoffCameraTarget, mainPlatformFrame, stepKnockoffCamera, type Cam } from "../game/knockoffCamera";
import type { GameSnapshot } from "../game/engine";
import { cpuMatch } from "./harness";

const VW = 1280, VH = 720, ANCHOR = 0.42;
const targetOf = (s: GameSnapshot): Cam =>
  clampCameraToBounds(knockoffCameraTarget(s.fighters, mainPlatformFrame(s.stage.platforms), VW, VH), stageCameraBounds(s.stage.blastZone), VW, VH);
const toScreen = (c: Cam, x: number, y: number) => ({ x: VW / 2 + (x - c.x) * c.zoom, y: VH * ANCHOR - (y - c.y) * c.zoom });
const measure = (c: Cam, s: GameSnapshot) => {
  const p = mainPlatformFrame(s.stage.platforms);
  const a = toScreen(c, p.left, p.top), b = toScreen(c, p.right, p.bottom);
  const platformOn = a.x >= 0 && b.x <= VW && a.y >= 0 && b.y <= VH;
  const heightFrac = s.fighters[0]!.size.height * c.zoom / VH;
  const alive = s.fighters.filter((f) => f.respawnFrames <= 0 && f.state !== "ko");
  const fightersOn = alive.every((f) => { const q = toScreen(c, f.position.x, f.position.y); return q.x >= 0 && q.x <= VW && q.y >= 0 && q.y <= VH; });
  return { platformOn, heightFrac, fightersOn };
};

describe("CAM the island is framed", () => {
  it("frame 0: the main platform is wholly on screen and a fighter is 0.09-0.13 of the height", () => {
    const m = cpuMatch();
    const s = m.game.getSnapshot();
    const r = measure(targetOf(s), s);
    expect(r.platformOn, "platform on screen at frame 0").toBe(true);
    expect(r.heightFrac).toBeGreaterThanOrEqual(0.09);
    expect(r.heightFrac).toBeLessThanOrEqual(0.13);
    expect(r.fightersOn).toBe(true);
  });
  it("60 s CPU vs CPU: platform on screen and fighter height in range in >= 90% of frames, both fighters in frame in >= 90% (a fighter flung past the camera bounds leaves it)", () => {
    const m = cpuMatch("wren", "hob", 2);
    let s = m.game.getSnapshot();
    let cam = targetOf(s);
    let n = 0, platform = 0, height = 0, fighters = 0, both = 0;
    const heights: number[] = [];
    for (let i = 0; i < 240 + 3600; i += 1) {
      s = m.step();
      cam = clampCameraToBounds(stepKnockoffCamera(cam, targetOf(s), 1 / 60, VW, VH), stageCameraBounds(s.stage.blastZone), VW, VH);
      if (s.phase !== "playing") continue;
      const r = measure(cam, s);
      n += 1; heights.push(r.heightFrac);
      if (r.platformOn) platform += 1;
      if (r.heightFrac >= 0.09 && r.heightFrac <= 0.13) height += 1;
      if (r.fightersOn) fighters += 1;
      if (r.platformOn && r.heightFrac >= 0.09 && r.heightFrac <= 0.13) both += 1;
    }
    const pct = (k: number) => (100 * k / n).toFixed(1);
    console.log(`CAM ${n} frames: platform on ${pct(platform)}%, height in range ${pct(height)}%, fighters on ${pct(fighters)}%, height min ${Math.min(...heights).toFixed(3)} max ${Math.max(...heights).toFixed(3)}`);
    expect(platform / n, "platform wholly on screen").toBeGreaterThanOrEqual(0.9);
    expect(height / n, "fighter height 0.09-0.13").toBeGreaterThanOrEqual(0.9);
    expect(fighters / n, "both fighters on screen").toBeGreaterThanOrEqual(0.9);
  });
});
