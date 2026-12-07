// WALL SWOOSH (round 4B): the weapon's swoosh is a tapered CRESCENT along the weapon tip's path over the active frames (the sockets are in the pack data), at least 0.25 H thick at its
// middle, fading in over ~4 f, CREAM for the cleaver and RUST for the mallet; drawn as a closed filled shape with an edge, not a flat pill or a stroked line. It exists on active frames only.
import { describe, expect, it } from "vitest";
import data from "../game/vfx.json";
import { Vfx, arcPath, ribbonOf } from "../game/vfx";
import { weaponDefinition } from "../game/weapons";
import { getFighterDefinition } from "../game/roster";
import { inp, place, startedGame } from "./harness";
import { recordingContext } from "./mockctx";

const H = 88;
const view = { worldToScreen: (p: { x: number; y: number }) => ({ x: 640 + p.x * 0.86, y: 300 - p.y * 0.86 }), zoom: 0.86, width: 1280, height: 720 };

const swing = (weapon: "cleaver" | "mallet", fighter: "wren" | "hob", move: string) => {
  const g = startedGame(fighter, fighter === "wren" ? "hob" : "wren"); place(g, 0, -200); place(g, 1, 600); g.giveWeapon(0, weapon);
  for (let i = 0; i < 60; i += 1) g.step([inp(), inp()]);
  const v = new Vfx(); const def = weaponDefinition(getFighterDefinition(fighter), weapon).attacks[move as never] as { startup: number; active: number };
  const log: { frame: number; moveFrame: number; ribbons: ReturnType<Vfx["swooshRibbons"]>; active: boolean }[] = [];
  const press = move === "forward-tilt" ? [inp({ x: 1, pressed: ["attack"] }), inp()] : [inp({ pressed: ["attack"] }), inp()];
  let s = g.step(press as never); v.consume(s);
  const rec = recordingContext();
  for (let i = 0; i < 60; i += 1) {
    s = g.step([inp({ x: move === "forward-tilt" ? 1 : 0 }), inp()]); v.consume(s);
    const f = s.fighters[0]!; const active = f.currentMove === move && f.moveFrame >= def.startup && f.moveFrame < def.startup + def.active;
    log.push({ frame: s.frame, moveFrame: f.moveFrame, ribbons: v.swooshRibbons(0), active }); v.drawFront(rec.ctx, view);
  }
  return { log, rec, def, v };
};

describe("SWOOSH a tapered crescent along the tip's path", () => {
  it("the ribbon of a path is thin at both ends and full width in the middle (pure function)", () => {
    const pts = Array.from({ length: 21 }, (_, i) => ({ x: i * 4, y: Math.sin(i / 3) * 10 }));
    const r = ribbonOf(pts, 30); const max = Math.max(...r.map((p) => p.w));
    expect(max).toBeCloseTo(30, 0); expect(r[0]!.w).toBeLessThan(0.05 * max); expect(r[20]!.w).toBeLessThan(0.05 * max); expect(r[10]!.w).toBeCloseTo(max, 1);
    // the tip's path as one clean arc around the shoulder, a spiral for a spin
    const arc = arcPath([{ x: -60, y: 60 }, { x: -10, y: 50 }, { x: 40, y: 30 }], { x: 0, y: 9 });
    const ang = (p: { x: number; y: number }) => Math.atan2(p.y - 9, p.x); expect(arc.length).toBeGreaterThanOrEqual(10); expect(ang(arc[0]!)).toBeCloseTo(ang({ x: -60, y: 60 }), 1); expect(ang(arc.at(-1)!)).toBeCloseTo(ang({ x: 40, y: 30 }), 1);
    const spin = arcPath(Array.from({ length: 24 }, (_, i) => ({ x: Math.cos((i / 23) * 4 * Math.PI) * 70, y: Math.sin((i / 23) * 4 * Math.PI) * 70 })), { x: 0, y: 0 });
    expect(Math.abs(Math.atan2(spin.at(-1)!.y, spin.at(-1)!.x) - Math.atan2(spin[0]!.y, spin[0]!.x))).toBeLessThan(0.5); expect(spin.length).toBeGreaterThan(30);
  });

  for (const [weapon, colour, fighter] of [["cleaver", "#f2e6c9", "wren"], ["mallet", "#d2582c", "hob"]] as const) {
    it(`the ${weapon}'s swoosh: a ${colour} filled crescent at least 0.25 H thick in the middle, fading in over 4 f, only on active frames, gone within 6 f after`, () => {
      const { log, rec, def } = swing(weapon, fighter, "forward-tilt");
      const withRibbon = log.filter((l) => l.ribbons.length > 0);
      expect(withRibbon.length, "a ribbon exists while the weapon swings").toBeGreaterThan(0);
      const firstActive = log.findIndex((l) => l.active);
      for (const l of log.slice(0, firstActive)) expect(l.ribbons, `no ribbon before the active frames (move frame ${l.moveFrame})`).toEqual([]);
      expect(def.startup).toBeGreaterThan(0);
      const best = withRibbon.reduce((a, b) => (b.ribbons[0]!.points.length > a.ribbons[0]!.points.length ? b : a));
      const pts = best.ribbons[0]!.points, max = Math.max(...pts.map((p) => p.w));
      expect(pts.length, "a path, not a point").toBeGreaterThanOrEqual(6);
      expect(max, "thickness at the middle").toBeGreaterThanOrEqual(0.25 * H);
      expect(pts[0]!.w, "thin start").toBeLessThan(0.1 * max); expect(pts.at(-1)!.w, "thin end").toBeLessThan(0.1 * max);
      expect(pts[Math.floor(pts.length / 2)]!.w, "full in the middle").toBeGreaterThan(0.8 * max);
      // fades IN: the first frame is under a third of full, it is full by the 4th frame of the strike
      const first = withRibbon[0]!.ribbons[0]!.alpha, fourth = withRibbon[Math.min(3, withRibbon.length - 1)]!.ribbons[0]!.alpha;
      expect(first, "alpha on the strike's first frame").toBeLessThanOrEqual(0.3); expect(fourth, "alpha by frame 4").toBeGreaterThanOrEqual(0.99 * 1 * Math.min(1, 4 / 4) - 0.01);
      // gone within 6 frames after the last active frame
      const lastActive = Math.max(...log.filter((l) => l.active).map((l) => l.frame)); const after = log.find((l) => l.frame === lastActive + 7)!;
      expect(after.ribbons, "gone 7 frames after the active window").toEqual([]);
      // drawn as a filled, edged crescent in the weapon's colour
      expect(rec.fills.has(colour), `${weapon} fill ${colour}`).toBe(true); expect(rec.log.filter((l) => l === "closePath()").length).toBeGreaterThan(0); expect(rec.log.filter((l) => l === "fill()").length).toBeGreaterThan(0);
      expect(rec.strokes.has("#141018"), "ink edge").toBe(true);
    });
  }

  it("the swoosh data: the cleaver CREAM, the mallet RUST, an unarmed strike a thinner CREAM streak, 4 f fade-in, 6 f fade-out", () => {
    expect(data.swoosh.weapons.cleaver.color).toBe("CREAM"); expect(data.swoosh.weapons.mallet.color).toBe("RUST");
    expect(data.swoosh.width).toBeGreaterThanOrEqual(0.25); expect(data.swoosh.fadeInFrames).toBe(4); expect(data.swoosh.fadeFrames).toBe(6);
    expect(data.swoosh.unarmed.color).toBe("CREAM"); expect(data.swoosh.unarmed.widthH).toBeLessThan(data.swoosh.width);
  });
});
