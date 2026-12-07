// WALL V2 (round 4B): the v2 stage is complete and alive. Every layer of art/stage_layout_v2.json (35 layers) is in the scene, in the layout's draw order, with its picture on disk
// (provenance: the EP/art file's sha256 and pixels), every animation kind (rotate, bob, path, sway, drift, pulse, flipbook, beam, particles) and every extra key (flip_x, start_frame,
// start_phase, phase, scale_to_ref) is read, every motion is a pure function of the MATCH clock (it repeats at its own period), and the lighthouse beam is drawn by code.
import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { SCENE, StageScene, particlePlacements, placeLayer, type SceneLayer } from "../game/stageScene";
import { readPng } from "../../scripts/lib/png.mjs";
import { decode } from "./stageRaster";
import { webpSize } from "./webp";
import { recordingContext } from "./mockctx";

const GAME = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const ART = resolve(GAME, "../art");
const layout = JSON.parse(readFileSync(join(ART, "stage_layout_v2.json"), "utf8")) as { draw_order: string[]; px_per_engine_unit: number; layers: { id: string; file: string | null; scale_to_ref?: number; scale?: number; flip_x?: boolean; frames?: number; anim?: Record<string, Record<string, unknown>> }[] };
const manifest = JSON.parse(readFileSync(join(GAME, "src/game/stageV2Manifest.generated.json"), "utf8")) as { files: Record<string, { source: string; sourceSha256: string; sha256: string }> };
const sha = (f: string) => createHash("sha256").update(readFileSync(f)).digest("hex");
const view = (cx = 0, zoom = 0.86) => ({ width: 1280, height: 720, camera: { x: cx, y: 110, zoom } });
const layer = (id: string): SceneLayer => SCENE.layers.find((l) => l.id === id)!;
const imageDir = join(GAME, "public/assets/knockoff");

describe("V2 the stage v2 is complete and animates off the match clock", () => {
  it("every layer of the layout is in the scene, in the layout's draw order, none of the v1 backdrops is", () => {
    const ids = SCENE.layers.map((l) => l.id).filter((id) => !/^cloud_sea_low_/.test(id)); // round 5: two extra copies of the cloud sea (wall SEA)
    expect(layout.layers.length, "layout layers").toBe(36);
    expect(ids, "scene layers = layout draw order").toEqual(layout.draw_order);
    for (const l of layout.layers) expect(ids, `layer ${l.id}`).toContain(l.id);
    expect(SCENE.layers.filter((l) => /bg_(sky|rocks|clouds)/.test(l.image ?? "")), "v1 backdrops reachable").toEqual([]);
  });

  it("every picture is on disk, is the EP/art file (sha256 + pixels, nothing resampled) and is read at its scale_to_ref", () => {
    for (const l of layout.layers) {
      if (!l.file) continue;
      const s = layer(l.id); expect(s.image, `${l.id} image`).toBeTruthy();
      const file = join(imageDir, s.image!);
      expect(existsSync(file), `${l.id}: ${s.image} missing`).toBe(true);
      if (l.file.startsWith("stage_v2/")) {
        const row = manifest.files[s.image!.replace("../", "")]; expect(row, `${s.image} has no provenance row`).toBeDefined();
        const src = join(ART, l.file);
        expect(row!.sourceSha256, `${l.id} source`).toBe(sha(src)); expect(row!.sha256, `${l.id} is not the file the importer wrote`).toBe(sha(file));
        const png = readPng(src), out = decode(file); expect([out.w, out.h], `${l.id} size`).toEqual([png.w, png.h]);
        let bad = 0; for (let i = 0; i < png.w * png.h; i += 61) { const a = i * 4; if (png.px[a + 3] !== out.px[a + 3] || (png.px[a + 3] > 0 && (png.px[a] !== out.px[a] || png.px[a + 1] !== out.px[a + 1] || png.px[a + 2] !== out.px[a + 2]))) bad += 1; }
        expect(bad, `${l.id}: pixels differ from ${l.file}`).toBe(0);
      } else expect(webpSize(file).w, `${l.id}`).toBeGreaterThan(0);
      if (!s.screen) { const want = ((l.scale_to_ref ?? 1) * (l.scale ?? 1)) / layout.px_per_engine_unit; expect(s.unitsPerPx!, `${l.id} scale_to_ref`).toBeCloseTo(want, 3); }
      if (l.flip_x) expect(s.flipX, `${l.id} flip_x`).toBe(true);
    }
  });

  it("every animation kind and extra key of the layout is in the scene (rotate, bob, path, sway, drift, pulse, flipbook, beam, particles; phase, start_frame, start_phase)", () => {
    const kinds = new Set<string>(); let phase = 0, startFrame = 0, startPhase = 0;
    for (const l of layout.layers) for (const [k, v] of Object.entries(l.anim ?? {})) { kinds.add(k); if (v.phase) phase += 1; if (v.start_frame) startFrame += 1; if (v.start_phase) startPhase += 1; }
    expect([...kinds].sort()).toEqual(["beam", "bob", "drift", "flipbook", "particles", "path", "pulse", "rotate", "sway"]);
    for (const l of layout.layers) {
      const s = layer(l.id), a = l.anim ?? {};
      if (a.rotate) expect(s.anim?.some((x) => x.type === "rotate"), `${l.id} rotate`).toBe(true);
      if (a.bob) expect(s.anim?.some((x) => x.type === "bob"), `${l.id} bob`).toBe(true);
      if (a.path) expect(s.anim?.some((x) => x.type === "path"), `${l.id} path`).toBe(true);
      if (a.sway) expect(s.anim?.some((x) => x.type === "sway"), `${l.id} sway`).toBe(true);
      if (a.drift) expect(s.anim?.some((x) => x.type === "drift") && s.tileX, `${l.id} drift`).toBeTruthy();
      if (a.pulse) expect(s.anim?.some((x) => x.type === "pulse"), `${l.id} pulse`).toBe(true);
      if (a.flipbook) expect(s.flipbook, `${l.id} flipbook`).toMatchObject({ frames: (a.flipbook as { frames: number }).frames, fps: (a.flipbook as { fps: number }).fps, start: (a.flipbook as { start_frame?: number }).start_frame ?? 0 });
      if (a.beam) expect(s.kind, `${l.id} beam`).toBe("beam");
      if (a.particles) expect(s.kind, `${l.id} particles`).toBe("particles");
    }
    expect(phase + startFrame + startPhase, "layout uses phase / start_frame / start_phase").toBeGreaterThan(4);
    // the extra keys are read: a sway's phase shifts the swing, a flipbook's start_frame the first frame, a path's start_phase the first position
    expect(placeLayer(layer("lantern_r"), 0, view(), SCENE).rotation).not.toBeCloseTo(placeLayer(layer("lantern_l"), 0, view(), SCENE).rotation, 4);
    expect(placeLayer(layer("waterfall_b"), 0, view(), SCENE).frame).toBe(4); expect(placeLayer(layer("waterfall_a"), 0, view(), SCENE).frame).toBe(0);
    expect(placeLayer(layer("gull_2"), 0, view(), SCENE).x).not.toBeCloseTo(placeLayer(layer("gull_1"), 0, view(), SCENE).x, 1);
  });

  it("every animation is a pure function of the match clock and repeats at its own period (the film and a replay repeat)", () => {
    const at = (id: string, t: number, cx = 0) => placeLayer(layer(id), t, view(cx), SCENE);
    for (const id of ["windmill_blades"]) expect(at(id, 6).rotation - at(id, 0).rotation).toBeCloseTo(Math.PI * 2, 2);          // 1 rev per 6 s
    expect(at("sun_rays", 120).rotation).toBeCloseTo(at("sun_rays", 0).rotation + Math.PI * 2, 1);                              // 1 turn per 120 s (screen layer: placeLayer carries the rotate)
    expect(at("lantern_l", 2).rotation).toBeCloseTo(at("lantern_l", 0).rotation, 6); expect(at("lantern_l", 0.5).rotation).not.toBeCloseTo(0, 3);
    expect(at("lantern_glow_l", 2).alpha).toBeCloseTo(at("lantern_glow_l", 0).alpha, 6); expect(at("lantern_glow_l", 0.5).alpha).not.toBeCloseTo(at("lantern_glow_l", 0).alpha, 3);
    expect(at("roots_b", 4.3).rotation).toBeCloseTo(at("roots_b", 0).rotation, 6);
    expect(at("sky_boat", 60).x).toBeCloseTo(at("sky_boat", 0).x, 3); expect(at("sky_boat", 30).x).toBeGreaterThan(at("sky_boat", 0).x);  // crosses in 60 s and wraps
    expect(at("sky_boat", 0.75).y).toBeGreaterThan(at("sky_boat", 2.25).y);                                                          // the 3 s bob
    for (const id of ["gull_1", "gull_2", "gull_3", "gull_4"]) { const d = (layer(id).anim!.find((a) => a.type === "path") as { duration: number }).duration; expect(at(id, d).x).toBeCloseTo(at(id, 0).x, 3); }
    expect(at("waterfall_a", 8 / 12).frame).toBe(at("waterfall_a", 0).frame); expect(at("banner", 6 / 8).frame).toBe(at("banner", 0).frame);
    expect(at("cloud_sea", 512).scroll).toBeCloseTo(0, 5); expect(at("cloud_sea", 10).scroll).toBeCloseTo(40, 5);                // 4 px/s, wraps at 2048
    expect(at("wisp", 26).alpha).toBeCloseTo(at("wisp", 0).alpha, 6); expect(at("wisp", 6.5).alpha).toBeCloseTo(1, 3); expect(at("wisp", 19.5).alpha).toBeCloseTo(0, 3);            // fades in and out every 26 s
    for (const l of SCENE.layers) expect(placeLayer(l, 33.3, view(120)), l.id).toEqual(placeLayer(l, 33.3, view(120)));
    const petals = layer("petals"); expect(particlePlacements(petals, 12.5, view())).toEqual(particlePlacements(petals, 12.5, view()));
    expect(particlePlacements(petals, 12.5, view()).length).toBe(14); expect(particlePlacements(petals, 3, view())[0]!.x).not.toBe(particlePlacements(petals, 9, view())[0]!.x);
    const src = readFileSync(join(GAME, "src/game/stageScene.ts"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    expect(src).not.toMatch(/Date\.now|performance\.now|Math\.random|requestAnimationFrame/);
  });

  it("the scene draws EVERY layer (all 36, the lighthouse beam and the petals included) and the beam is a code-drawn wedge that sweeps", () => {
    const g = globalThis as unknown as { Image?: unknown };
    const before = g.Image;
    class FakeImage { complete = true; decoding = ""; naturalWidth = 0; naturalHeight = 0; private _src = ""; set src(v: string) { this._src = v; const f = join(imageDir, v.split("assets/knockoff/")[1] ?? ""); const { w, h } = webpSize(f); this.naturalWidth = w; this.naturalHeight = h; } get src() { return this._src; } decode() { return Promise.resolve(); } }
    g.Image = FakeImage;
    try {
      const scene = new StageScene(); void scene.prepare();
      expect(scene.ready, "scene ready").toBe(true);
      const drawn = new Map<string, number>();
      const counter = (id: string) => ({ drawImage: () => drawn.set(id, (drawn.get(id) ?? 0) + 1) });
      for (const l of SCENE.layers) {
        const rec = recordingContext();
        const ctx = new Proxy(rec.ctx as object, { get: (t, n: string) => (n === "drawImage" ? counter(l.id).drawImage : (t as Record<string, unknown>)[n]) }) as CanvasRenderingContext2D;
        // one layer at a time through the scene's own drawing code
        (scene as unknown as { draw: (c: CanvasRenderingContext2D, v: ReturnType<typeof view>, t: number, d: "back" | "front") => void }).draw.call(new (class extends StageScene { constructor() { super({ ...SCENE, layers: [l] }); (this as unknown as { images: Map<string, unknown> }).images = (scene as unknown as { images: Map<string, unknown> }).images; } })(), ctx, view(), 7, l.depth ?? "back");
        if (l.kind === "beam") expect(rec.log.some((e) => e.startsWith("arc(")) && rec.fills.has("rgba(245,193,61,0.2)"), "the beam is a flat 0.2 SUN wedge").toBe(true);
        if (l.kind === "particles") expect(drawn.get(l.id) ?? 0, `${l.id} draws its sprites`).toBe(14);
      }
      for (const l of SCENE.layers.filter((x) => x.kind !== "beam")) expect(drawn.get(l.id) ?? 0, `layer ${l.id} was never drawn`).toBeGreaterThan(0);
      // the beam sweeps: two clocks, two angles
      const arcs = (t: number) => { const rec = recordingContext(); (new StageScene() as unknown as { drawBeam: (c: CanvasRenderingContext2D, l: SceneLayer, v: ReturnType<typeof view>, t: number) => void }).drawBeam(rec.ctx, layer("lighthouse_beam"), view(), t); return rec.log.filter((e) => e.startsWith("arc(")); };
      expect(arcs(0)).not.toEqual(arcs(2)); expect(arcs(8)).toEqual(arcs(0)); expect(arcs(0)).toEqual(arcs(0));
    } finally { g.Image = before; }
  });
});
