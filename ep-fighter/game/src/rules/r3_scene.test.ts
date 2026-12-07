// WALL SC: the stage loader. The scene is DATA (stageScene.json): the playfield layers sit exactly on the platform rects of stages/isle/stage.json; the background
// layers parallax against the camera (sky fixed, rocks slow, clouds slower than the platforms); every animation kind (rotate, bob, path, sway, drift, pulse, flipbook)
// is a pure function of the MATCH CLOCK, so two evaluations at the same clock agree and a replay repeats.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { SCENE, placeLayer, type SceneData, type SceneLayer } from "../game/stageScene";
import { webpSize } from "./webp";

const GAME = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const stage = JSON.parse(readFileSync(join(GAME, "stages/isle/stage.json"), "utf8")) as { gameplay: { platforms: { id: string; x: number; y: number; width: number; height: number }[] } };
const view = (cx: number, cy = 110, zoom = 0.86) => ({ width: 1280, height: 720, camera: { x: cx, y: cy, zoom } });
const layer = (id: string): SceneLayer => SCENE.layers.find((l) => l.id === id)!;

describe("SC the stage loader", () => {
  it("the platform and the rafts sit exactly on the collision rects (top surface centre) and are as wide as them", () => {
    const rect = (id: string) => stage.gameplay.platforms.find((p) => p.id === id)!;
    const cases: [string, string][] = [["platform_main", "main"], ["raft_l", "left"], ["raft_r", "right"]];
    for (const [layerId, platformId] of cases) {
      const l = layer(layerId), r = rect(platformId);
      expect(l.x, `${layerId} x`).toBeCloseTo(r.x, 0);
      expect(l.y, `${layerId} y (top surface)`).toBeCloseTo(r.y + r.height / 2, 0);
      expect(l.parallax).toBe(1);
      const px = webpSize(join(GAME, "public/assets/knockoff", l.image!));
      const walkable = layerId === "platform_main" ? 1408 : 440; // art/stage_layout.json walkable_width_engine_units
      const widthUnits = px.w * l.unitsPerPx!;
      expect(widthUnits, `${layerId} drawn width`).toBeGreaterThanOrEqual(walkable);
      expect(widthUnits, `${layerId} drawn width`).toBeLessThanOrEqual(walkable * 1.2);
    }
  });
  it("parallax (stage v2): the sky is fixed, the far islands follow 5% of the camera, the sea 10%, the mid islands 20%, the banks 30%, all less than the platforms", () => {
    const shift = (id: string) => { const a = placeLayer(layer(id), 0, view(0), SCENE), b = placeLayer(layer(id), 0, view(400), SCENE); return a.x - b.x; };
    const platform = shift("platform_main");
    expect(platform).toBeCloseTo(400 * 0.86, 1);
    const far = shift("far_island_a"), sea = shift("cloud_sea"), mid = shift("mid_island_a"), banks = shift("cloud_banks");
    expect(layer("sky").parallax).toBe(0); expect(layer("sky").screen).toBe(true);
    expect(far / platform).toBeCloseTo(layer("far_island_a").parallax, 2);
    expect(far).toBeGreaterThan(0);
    expect(sea).toBeGreaterThan(far); expect(mid).toBeGreaterThan(sea); expect(banks).toBeGreaterThan(mid); expect(banks).toBeLessThan(platform);
    // order, back to front: sky, far islands, sea, mid islands, banks, the platforms
    const ids = SCENE.layers.map((l) => l.id);
    for (const [a, b] of [["sky", "far_island_a"], ["far_island_a", "cloud_sea"], ["cloud_sea", "mid_island_a"], ["mid_island_a", "cloud_banks"], ["cloud_banks", "platform_main"]] as const) expect(ids.indexOf(a), `${a} before ${b}`).toBeLessThan(ids.indexOf(b));
  });
  it("every animation kind is a function of the match clock alone", () => {
    const base: SceneLayer = { id: "t", parallax: 0.3, x: 100, y: 50, unitsPerPx: 1, image: "x" };
    const data: SceneData = { version: 1, referenceCamera: { x: 0, y: 110 }, layers: [] };
    const at = (anim: SceneLayer["anim"], t: number, extra: Partial<SceneLayer> = {}) => placeLayer({ ...base, anim, ...extra }, t, view(0), data);
    expect(at([{ type: "rotate", revPerSec: 0.5 }], 1).rotation).toBeCloseTo(Math.PI, 5);                   // half a turn in 1 s at 0.5 rev/s
    expect(at([{ type: "rotate", revPerSec: 1 / 6 }], 6).rotation).toBeCloseTo(2 * Math.PI, 5);              // one rev per 6 s
    expect(at([{ type: "bob", amp: 3, period: 3 }], 0.75).y - at([{ type: "bob", amp: 3, period: 3 }], 0).y).toBeCloseTo(3 * 0.86, 3); // quarter period = peak
    expect(at([{ type: "sway", deg: 4, period: 2 }], 0.5).rotation).toBeCloseTo((4 * Math.PI) / 180, 5);
    expect(at([{ type: "pulse", alpha: [0.2, 0.8], period: 4 }], 1).alpha).toBeCloseTo(0.8, 5);
    expect(at([{ type: "pulse", alpha: [0.2, 0.8], period: 4 }], 3).alpha).toBeCloseTo(0.2, 5);
    expect(at([{ type: "drift", pxPerSec: 4, loopWidth: 2048 }], 512).scroll).toBeCloseTo(0, 5);             // wraps at the loop width
    expect(at([{ type: "drift", pxPerSec: 4, loopWidth: 2048 }], 10).scroll).toBeCloseTo(40, 5);
    const path = (t: number) => at([{ type: "path", from: [-600, 400], to: [600, 400], duration: 60, wrap: true }], t, { parallax: 1 }).x;
    expect(path(30) - path(0)).toBeCloseTo(600 * 0.86, 1); expect(path(60)).toBeCloseTo(path(0), 3);        // halfway, then wrapped
    const fb = (t: number) => at([], t, { flipbook: { frames: 8, fps: 12 } }).frame;
    expect(fb(0)).toBe(0); expect(fb(1 / 12)).toBe(1); expect(fb(8 / 12)).toBe(0);
    // deterministic: the same clock gives the same placement
    expect(at([{ type: "bob", amp: 3, period: 3 }, { type: "sway", deg: 2, period: 2 }], 12.34)).toEqual(at([{ type: "bob", amp: 3, period: 3 }, { type: "sway", deg: 2, period: 2 }], 12.34));
  });
  it("the scene draws off the match clock, never wall time (stageScene.ts holds no Date / performance / Math.random)", () => {
    const src = readFileSync(join(GAME, "src/game/stageScene.ts"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    expect(src).not.toMatch(/Date\.now|performance\.now|Math\.random|requestAnimationFrame/);
  });
});
