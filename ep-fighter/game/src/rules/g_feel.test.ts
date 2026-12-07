// WALL G: the feel numbers measured on the running engine (SPECS.md second pass): the air jump rises about 1.0 H in 13 f then hangs ~5 f flat at its apex,
// a fast fall is 0.17 H/f, hit-pause is 3 f on lights and 6 f on heavies.
import { describe, expect, it } from "vitest";
import { inp, startedGame, runtime, place, H } from "./harness";

const airJump = (fighter: "wren" | "hob") => {
  const g = startedGame(fighter === "wren" ? "wren" : "hob", fighter === "wren" ? "hob" : "wren");
  place(g, 0, -900, 700);
  runtime(g, 0).grounded = false; runtime(g, 0).supportPlatform = null; runtime(g, 0).velocity.y = 0; runtime(g, 0).jumpsRemaining = 2;
  const y0 = runtime(g, 0).position.y;
  const ys: number[] = [];
  g.step([inp({ pressed: ["jump"] }), inp()]);
  for (let i = 0; i < 60; i += 1) { ys.push(runtime(g, 0).position.y - y0); g.step([inp(), inp()]); }
  const rise = Math.max(...ys);
  const first = ys.findIndex((y) => y >= rise - 0.5);          // frames until the apex is reached
  const flat = ys.filter((y, i) => i > 0 && i < first + 12 && Math.abs(y - ys[i - 1]!) < 0.05).length; // frames at a standstill: the flat apex
  return { rise: rise / H, framesToApex: first + 1, flat };
};

describe("G feel", () => {
  for (const f of ["wren", "hob"] as const) {
    it(`${f}: an air jump rises about 1.0 H in about 13 f, then a flat apex of about 5 f`, () => {
      const m = airJump(f);
      expect(m.rise).toBeGreaterThan(0.9); expect(m.rise).toBeLessThan(1.12);
      expect(m.framesToApex).toBeGreaterThanOrEqual(11); expect(m.framesToApex).toBeLessThanOrEqual(15);
      // the measured spec (SPECS.md second pass): a flat apex of about 5 f, written here independently of feel.json so a data edit cannot move the goalpost
      expect(m.flat).toBeGreaterThanOrEqual(4); expect(m.flat).toBeLessThanOrEqual(7);
    });
    it(`${f}: a fast fall is 0.17 H/f (within 15%)`, () => {
      const g = startedGame(f, f === "wren" ? "hob" : "wren");
      place(g, 0, 0, 1000);
      runtime(g, 0).grounded = false; runtime(g, 0).supportPlatform = null; runtime(g, 0).velocity.y = 0;
      for (let i = 0; i < 40; i += 1) g.step([inp(), inp()]);
      g.step([inp({ y: -1, pressed: ["down"] }), inp()]); g.step([inp({ y: -1 }), inp()]);
      const y1 = runtime(g, 0).position.y; g.step([inp({ y: -1 }), inp()]);
      const speed = (y1 - runtime(g, 0).position.y) / H;
      expect(speed).toBeGreaterThan(0.17 * 0.85); expect(speed).toBeLessThan(0.17 * 1.15);
    });
  }
});
