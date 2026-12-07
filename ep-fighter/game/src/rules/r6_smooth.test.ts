// WALL SMOOTH (round 6): the renderer draws between the two newest sim steps (interp.ts, Fiedler's "Fix Your Timestep!"), so a fighter running at a constant speed moves the same
// number of screen px per second on every display frame, whatever the display's rhythm: alternating 8.3 / 16.7 ms frames, a steady 120 Hz, a steady 60 Hz. The wall drives main.ts's
// own accumulator (advanceAccumulator) and render.ts's own camera pipeline (target, clamp, the damped follow, clamp) and measures the fighter's screen displacement per display
// frame divided by that frame's duration: its coefficient of variation must be < 0.1. A teleport (a respawn) is drawn without a lerp.
import { describe, expect, it } from "vitest";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { FIXED_DT } from "../game/engine";
import { advanceAccumulator, interpolateSnapshot, INTERPOLATE } from "../game/interp";
import { clampCameraToBounds, stageCameraBounds } from "../game/render";
import { knockoffCameraTarget, mainPlatformFrame, stepKnockoffCamera, type Cam } from "../game/knockoffCamera";
import { inp, place, runtime, startedGame, idle } from "./harness";

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const W = 1280, HGT = 720, ANCHOR = 0.42;

const drive = (schedule: (i: number) => number, ms = 1300) => {
  const g = startedGame("wren", "hob");
  place(g, 0, -690); place(g, 1, 690);
  let cur = g.getSnapshot(), prev = cur;
  const bounds = stageCameraBounds(cur.stage.blastZone);
  const targetOf = (s: typeof cur): Cam => clampCameraToBounds(knockoffCameraTarget(s.fighters, mainPlatformFrame(s.stage.platforms), W, HGT), bounds, W, HGT);
  let cam = targetOf(cur);
  let acc = 0, stepCount = 0;
  const v: number[] = []; let lastX: number | null = null, lastCamX = cam.x;
  const camV: number[] = [];
  for (let i = 0, t = 0; t < ms; i += 1) {
    t += schedule(i);
    const dt = schedule(i) / 1000;
    const adv = advanceAccumulator(acc, dt, FIXED_DT);
    acc = adv.accumulator;
    for (let s = 0; s < adv.steps; s += 1) { prev = cur; cur = g.step([inp({ x: 1, held: ["right"] }), idle()[1]]); stepCount += 1; }
    const view = interpolateSnapshot(prev, cur, adv.alpha);
    cam = clampCameraToBounds(stepKnockoffCamera(cam, targetOf(view), dt, W, HGT), bounds, W, HGT);
    const sx = W / 2 + (view.fighters[0].position.x - cam.x) * cam.zoom;
    if (lastX !== null && view.fighters[0].state === "run" && prev.fighters[0].velocity.x === cur.fighters[0].velocity.x && Math.abs(cur.fighters[0].velocity.x) > 500) v.push((sx - lastX) / dt);
    camV.push((cam.x - lastCamX) / dt); lastCamX = cam.x;
    lastX = sx;
  }
  return { v, steps: stepCount, runSpeed: runtime(g, 0).velocity.x };
};
const cv = (a: number[]): number => { const m = a.reduce((s, x) => s + x, 0) / a.length; return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / a.length) / Math.abs(m); };

describe("SMOOTH the renderer draws between sim steps", () => {
  const cases: Array<[string, (i: number) => number]> = [
    ["uneven display: alternating 8.3 / 16.7 ms", (i) => (i % 2 === 0 ? 8.3333 : 16.6667)],
    ["120 Hz", () => 8.3333],
    ["60 Hz", () => 16.6667],
    ["a stutter: 16.7, 16.7, 33.3, 8.3, 8.3", (i) => [16.6667, 16.6667, 33.3333, 8.3333, 8.3333][i % 5]!],
  ];
  const out: string[] = [];
  for (const [name, sched] of cases) {
    it(`${name}: a runner's screen speed per display frame has CV < 0.1`, () => {
      const r = drive(sched);
      expect(INTERPOLATE, "interpolation is on").toBe(true);
      expect(r.v.length, "the fighter ran at a constant speed").toBeGreaterThan(40);
      const c = cv(r.v); out.push(`${name}: CV ${c.toFixed(4)} over ${r.v.length} display frames`);
      writeFileSync("node_modules/.cache/smooth.txt", out.join("\n") + "\n");
      expect(c, `${name}: CV ${c.toFixed(3)}`).toBeLessThan(0.1);
    });
  }
  it("a respawn / teleport is drawn at its new place, never lerped across the stage", () => {
    const g = startedGame("wren", "hob");
    const a = g.getSnapshot();
    const b = { ...a, frame: a.frame + 1, fighters: [{ ...a.fighters[0], position: { x: a.fighters[0].position.x + 900, y: a.fighters[0].position.y + 500 } }, a.fighters[1]] } as unknown as typeof a;
    expect(interpolateSnapshot(a, b, 0.5).fighters[0].position).toEqual(b.fighters[0].position);
    const c = { ...b, fighters: [{ ...b.fighters[0], position: { x: a.fighters[0].position.x + 10, y: a.fighters[0].position.y } }, a.fighters[1]] } as unknown as typeof a;
    expect(interpolateSnapshot(a, c, 0.5).fighters[0].position.x).toBeCloseTo(a.fighters[0].position.x + 5, 5);
  });
  it("main.ts hands the renderer the previous step and alpha = accumulator / FIXED_DT; render.ts draws the interpolated state and the camera follows it", () => {
    const main = readFileSync(join(SRC, "main.ts"), "utf8"), render = readFileSync(join(SRC, "game/render.ts"), "utf8");
    expect(main).toMatch(/prev: prevSnapshot, alpha: Math\.min\(1, accumulator \/ FIXED_DT\)/);
    expect(render).toMatch(/interpolateSnapshot\(interp\.prev, raw, interp\.alpha\)/);
    expect(render.indexOf("interpolateSnapshot(")).toBeLessThan(render.indexOf("this.updateCamera(snapshot, dt)"));
    expect(readFileSync(join(SRC, "game/knockoffCamera.ts"), "utf8")).toMatch(/smoothDamp\(camera\.x/);
  });
});
