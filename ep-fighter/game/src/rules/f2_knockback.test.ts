// WALL F2: our knockback curve. A heavy side hit at 0% from centre stage never crosses a blast zone; at 150% and above
// it does (both fighters as attacker and as victim); a ~160% launch covers about 18 H in about 40 frames.
import { describe, expect, it } from "vitest";
import { H, inp, startedGame, place, runtime } from "./harness";

type Id = "wren" | "hob";
/** Heavy side hit on a victim at centre stage, `pre` percent before it. KO = a blast zone crossed WHILE in hitstun. */
const heavySide = (attacker: Id, victim: Id, pre: number, weapon: "cleaver" | "mallet" | null = null) => {
  const g = startedGame(attacker, victim);
  if (weapon) g.giveWeapon(0, weapon);
  place(g, 0, -50); place(g, 1, 0);
  runtime(g, 1).percent = pre;
  const bz = g.getSnapshot().stage.blastZone;
  let prev = ""; let hit = -1; let ko = -1; let d18 = -1;
  for (let i = 0; i < 240; i += 1) {
    const s = g.step([inp({ pressed: i === 0 ? ["special"] : [], x: 1 }), inp()]);
    const f = s.fighters[1]!;
    const was = prev; prev = f.state;
    if (hit < 0 && f.percent > pre) hit = i;
    if (hit < 0) continue;
    const d = Math.hypot(f.position.x, f.position.y - 44) / H;
    if (f.state === "hitstun" || (f.state === "ko" && was === "hitstun")) {
      if (d18 < 0 && d >= 18) d18 = i - hit;
      const p = f.position;
      if (ko < 0 && (p.x < bz.left || p.x > bz.right || p.y > bz.top || p.y < bz.bottom || f.state === "ko")) ko = i - hit;
    }
  }
  return { hit, ko, d18 };
};

describe("F2 knockback", () => {
  for (const attacker of ["wren", "hob"] as const) {
    for (const victim of ["wren", "hob"] as const) {
      it(`${attacker} heavy side on ${victim}: no KO at 0%, KO at 150% and 250%`, () => {
        expect(heavySide(attacker, victim, 0).hit).toBeGreaterThanOrEqual(0);
        expect(heavySide(attacker, victim, 0).ko).toBe(-1);
        expect(heavySide(attacker, victim, 150).ko).toBeGreaterThan(0);
        expect(heavySide(attacker, victim, 250).ko).toBeGreaterThan(0);
      });
    }
  }
  // round 2: the same wall holds for every weapon's heavy side
  for (const weapon of ["cleaver", "mallet"] as const) {
    for (const attacker of ["wren", "hob"] as const) {
      for (const victim of ["wren", "hob"] as const) {
        it(`${attacker}'s ${weapon} heavy side on ${victim}: no KO at 0%, KO at 150% and 250%`, () => {
          expect(heavySide(attacker, victim, 0, weapon).hit).toBeGreaterThanOrEqual(0);
          expect(heavySide(attacker, victim, 0, weapon).ko).toBe(-1);
          expect(heavySide(attacker, victim, 150, weapon).ko).toBeGreaterThan(0);
          expect(heavySide(attacker, victim, 250, weapon).ko).toBeGreaterThan(0);
        });
      }
    }
  }
  it("a launch at about 160% crosses about 18 H in about 40 frames (both fighters)", () => {
    for (const attacker of ["wren", "hob"] as const) {
      const r = heavySide(attacker, "hob", 160 - 20);
      expect(r.d18, `${attacker}: frames to 18 H`).toBeGreaterThanOrEqual(33);
      expect(r.d18, `${attacker}: frames to 18 H`).toBeLessThanOrEqual(46);
    }
  });
});
