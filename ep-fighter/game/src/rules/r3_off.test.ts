// WALL OFF: in a 60 s CPU-vs-CPU replay, in EVERY frame where a living fighter is outside the camera's view, the off-screen bubble for it is drawn: at the nearest
// screen edge, inside the screen, with an arrow toward the fighter. The camera is the renderer's (CAM wall's stepping); who is outside is decided here from the
// screen coordinates alone, independently of bubbles.ts.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { clampCameraToBounds, stageCameraBounds } from "../game/render";
import { knockoffCameraTarget, mainPlatformFrame, stepKnockoffCamera, type Cam } from "../game/knockoffCamera";
import type { GameSnapshot } from "../game/engine";
import { offscreenFighters } from "../game/bubbles";
import { cpuMatch } from "./harness";

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const VW = 1280, VH = 720;
const targetOf = (s: GameSnapshot): Cam => clampCameraToBounds(knockoffCameraTarget(s.fighters, mainPlatformFrame(s.stage.platforms), VW, VH), stageCameraBounds(s.stage.blastZone), VW, VH);

describe("OFF a living fighter outside the view always has its bubble", () => {
  it("60 s replay: every outside frame draws the bubble, at the screen edge, pointing at the fighter", () => {
    const m = cpuMatch("wren", "hob", 3);
    let s = m.game.getSnapshot(); let cam = targetOf(s);
    let outsideFrames = 0, frames = 0, missing = 0, misplaced = 0;
    for (let i = 0; i < 240 + 3600; i += 1) {
      s = m.step();
      cam = clampCameraToBounds(stepKnockoffCamera(cam, targetOf(s), 1 / 60, VW, VH), stageCameraBounds(s.stage.blastZone), VW, VH);
      if (s.phase !== "playing") continue;
      frames += 1;
      const view = { width: VW, height: VH, camera: cam };
      const bubbles = offscreenFighters(view, s.fighters);
      let any = false;
      for (const f of s.fighters) {
        if (f.respawnFrames > 0 || f.state === "ko") continue;
        const x = VW / 2 + (f.position.x - cam.x) * cam.zoom, y = VH * 0.42 - (f.position.y - cam.y) * cam.zoom;
        const outside = x < 0 || x > VW || y < 0 || y > VH;
        if (!outside) continue;
        any = true;
        const b = bubbles.find((q) => q.slot === f.slot);
        if (!b) { missing += 1; continue; }
        if (b.x < 0 || b.x > VW || b.y < 0 || b.y > VH) misplaced += 1;
        const towards = Math.cos(b.angle) * (x - b.x) + Math.sin(b.angle) * (y - b.y);
        if (towards < 0) misplaced += 1; // the arrow must point toward the fighter
      }
      if (any) outsideFrames += 1;
    }
    expect(frames).toBeGreaterThan(3000);
    expect(outsideFrames, "the replay must have fighters outside the view at least once (else the wall proves nothing)").toBeGreaterThan(0);
    expect(missing, `${missing} outside fighter-frames drew no bubble`).toBe(0);
    expect(misplaced, `${misplaced} bubbles off the screen or pointing away`).toBe(0);
  });
  it("the renderer draws what bubbles.ts returns (render.ts calls offscreenFighters and the head image)", () => {
    const src = readFileSync(join(SRC, "game/render.ts"), "utf8");
    expect(src).toMatch(/offscreenFighters\(\{ width: this\.width, height: this\.height, camera: this\.camera \}, snapshot\.fighters\)/);
    expect(src).toMatch(/this\.hud\.headFor\(/);
  });
});
