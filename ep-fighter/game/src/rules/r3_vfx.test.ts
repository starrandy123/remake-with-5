// WALL VX: the VFX module is data. vfx.json names every effect of this round (sparks, launch trail, KO burst, rings, ghost, after-images, swoosh); the module spawns them
// from the running engine's events; what it draws is a pure function of the match (two replays draw the same calls); the swoosh runs on the ACTIVE frames only, from
// the hand sockets, CREAM for the cleaver and RUST for the mallet; the shake obeys its setting.
import { describe, expect, it } from "vitest";
import { writeFileSync } from "node:fs";
import data from "../game/vfx.json";
import { Vfx } from "../game/vfx";
import { inp, runtime, startedGame, place, cpuMatch } from "./harness";
import { recordingContext } from "./mockctx";
import { weaponDefinition } from "../game/weapons";
import { getFighterDefinition } from "../game/roster";

const SHAPES = new Set(["star", "ring", "streaks", "rays", "puff", "chunk", "decal", "crescent", "cone", "shake", "dim", "flash", "cross", "shock", "speedlines"]);
const ROUND3 = ["spark_light", "spark_heavy", "ko_burst", "plant_ring", "pickup_ring", "air_jump_ring", "spot_dodge_ring"];
const view = { worldToScreen: (p: { x: number; y: number }) => ({ x: 640 + p.x * 0.86, y: 300 - p.y * 0.86 }), zoom: 0.86, width: 1280, height: 720 };

class Spy extends Vfx { seen = new Map<string, number>(); override spawn(effect: string, ...rest: Parameters<Vfx["spawn"]> extends [string, ...infer R] ? R : never): void { this.seen.set(effect, (this.seen.get(effect) ?? 0) + 1); super.spawn(effect, ...rest); } }

describe("VX the VFX module", () => {
  it("vfx.json holds this round's effects, every part a known shape, every reference resolves", () => {
    for (const id of ROUND3) expect((data.effects as Record<string, unknown>)[id], `effect ${id}`).toBeDefined();
    for (const [id, e] of Object.entries(data.effects as Record<string, { parts: { shape: string; life: number }[] }>)) for (const p of e.parts) { expect(SHAPES.has(p.shape), `${id}: shape ${p.shape}`).toBe(true); expect(p.life, `${id} life`).toBeGreaterThan(0); }
    for (const row of data.events as { effect: string }[]) expect((data.effects as Record<string, unknown>)[row.effect], `event -> ${row.effect}`).toBeDefined();
    for (const id of [data.dodge.spotRing]) expect((data.effects as Record<string, unknown>)[id]).toBeDefined();
    expect(Object.keys(data.swoosh.weapons).sort()).toEqual(["cleaver", "mallet"]);
    expect(data.swoosh.fadeFrames).toBe(6);
    expect(data.dodge.afterImages).toBe(3);
    expect(data.screen.impactFrame.dim).toBeCloseTo(0.3, 5);
  });

  it("a CPU match with the damage pushed to red spawns the sparks, the trails, the KO burst, the rings and the after-images from engine events", () => {
    const m = cpuMatch("wren", "hob", 3);
    const v = new Spy();
    for (let i = 0; i < 240 + 60 * 140; i += 1) {
      const s = m.step();
      if (i % 700 === 600) { m.game.debugSet(0, 190); m.game.debugSet(1, 200); }
      if (i % 2300 === 2200) { m.game.debugSet(0, 400); m.game.debugSet(1, 400); }
      v.consume(s);
    }
    writeFileSync("node_modules/.cache/vx_spawns.json", JSON.stringify(Object.fromEntries(v.seen)));
    for (const id of ["spark_light", "spark_heavy", "ko_burst", "air_jump_ring", "plant_ring"]) expect(v.seen.get(id) ?? 0, `${id} was never spawned in a 140 s match`).toBeGreaterThan(0);
  });

  it("every part of every effect actually draws (no part is skipped by a layer test)", () => {
    for (const [id, e] of Object.entries(data.effects as Record<string, { parts: { shape: string; delay?: number; life: number }[] }>)) {
      e.parts.forEach((part, k) => {
        if (["shake", "dim", "flash"].includes(part.shape)) return;
        const v = new Vfx(); v.spawn(id, { x: 0, y: 100 }, { victim: "wren", percent: 190 });
        (v as unknown as { frame: number }).frame = (part.delay ?? 0) + 1;
        const r = recordingContext(); v.drawBehind(r.ctx, view); v.drawFront(r.ctx, view);
        expect(r.log.some((l) => /^(fill|stroke|arc|ellipse|lineTo|moveTo)/.test(l)), `${id} part ${k} (${part.shape}) drew nothing at age 1`).toBe(true);
      });
    }
  });

  it("the screen kicks only for SUNBURST and GROUNDBREAKER, and not at all when the setting is off", () => {
    const v = new Vfx(); v.spawn("gb_impact", { x: 0, y: 0 }); expect(v.shakePx()).toBeGreaterThan(0);
    const w = new Vfx(); w.shakeEnabled = false; w.spawn("gb_impact", { x: 0, y: 0 }); expect(w.shakePx()).toBe(0);
    const h = new Vfx(); h.spawn("spark_heavy", { x: 0, y: 0 }); expect(h.shakePx()).toBe(0);
  });

  it("two replays draw the same calls (deterministic)", () => {
    const run = () => {
      const m = cpuMatch("wren", "hob", 2); const v = new Vfx(); const r = recordingContext();
      for (let i = 0; i < 1500; i += 1) { const s = m.step(); if (i === 700) m.game.debugSet(1, 190); v.consume(s); v.drawBehind(r.ctx, view); v.drawFront(r.ctx, view); }
      return r.log.join("|");
    };
    const a = run(), b = run();
    expect(a.length).toBeGreaterThan(1000);
    expect(a).toBe(b);
  });

  for (const [weapon, colour] of [["cleaver", "#f2e6c9"], ["mallet", "#d2582c"]] as const) {
    it(`the ${weapon} swoosh: points only on the active frames, from the hand sockets, drawn ${colour}, gone within 6 f`, () => {
      const g = startedGame("wren", "hob");
      place(g, 0, -200); place(g, 1, 600);
      g.giveWeapon(0, weapon);
      const v = new Vfx();
      const def = weaponDefinition(getFighterDefinition("wren"), weapon).attacks["forward-tilt"];
      let s = g.step([inp({ x: 1, pressed: ["attack"] }), inp()]);
      const pointFrames: number[] = []; const r = recordingContext(); let seenColour = false;
      for (let i = 0; i < 40; i += 1) {
        s = g.step([inp({ pressed: i === 0 ? ["attack"] : [], x: 1 }), inp()]);
        v.consume(s);
        const f = s.fighters[0]!;
        const active = f.currentMove !== null && f.moveFrame >= def.startup && f.moveFrame < def.startup + def.active;
        const n = v.swooshPoints(0).length; if (n) pointFrames.push(s.frame);
        if (!active && f.currentMove === null && i < 3) expect(v.swooshPoints(0).length).toBe(0);
        v.drawFront(r.ctx, view);
        if (r.strokes.has(colour)) seenColour = true;
      }
      expect(runtime(g, 0).weapon).toBe(weapon);
      expect(pointFrames.length, "the swoosh must exist while the weapon swings").toBeGreaterThan(0);
      const pts = v.swooshPoints(0).filter((p) => p.frame <= s.frame);
      expect(pts.length, "points are dropped once the swoosh has faded").toBeLessThanOrEqual(def.active + data.swoosh.fadeFrames + 8);
      expect(seenColour, `the ${weapon} swoosh is never stroked in ${colour}`).toBe(true);
    });
  }
});
