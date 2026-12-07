// WALL F1: frame counts equal the table (jumps, landing, dodge invulnerability, cooldowns, gravity-cancel windows).
// The numbers are read from game/feel.json AND from the table written out here; the running engine must produce them.
import { describe, expect, it } from "vitest";
import { inp, startedGame, runtime, type Game } from "./harness";

const TABLE = {
  airJumps: 2, jumpStartup: 2, landing: 4,
  invuln: { groundSpot: 16, groundDash: 12, airSpot: 20, airDir: 12 },
  cooldown: { ground: 60, air: 163, landing: 75 },
  gcWindow: { spot: 18, directional: 3 },
};
const step = (g: Game, p1: ReturnType<typeof inp>) => g.step([p1, inp()]);
const idleFor = (g: Game, n: number) => { for (let i = 0; i < n; i += 1) step(g, inp()); };

/** Lifts fighter 0 into the air (jump), returns when it is airborne and rising. */
const airborne = (g: Game) => {
  step(g, inp({ pressed: ["jump"], held: ["jump"] }));
  for (let i = 0; i < 6; i += 1) step(g, inp());
};
const countDodge = (g: Game, x: number, y: number) => {
  let invuln = 0;
  let s = step(g, inp({ pressed: ["dodge"], x, y }));
  const cooldownAtStart = s.fighters[0]!.dodgeCooldownFrames;
  for (let i = 0; i < 60; i += 1) { s = step(g, inp()); if (s.fighters[0]!.intangible) invuln += 1; }
  return { invuln, cooldownAtStart };
};

describe("F1 frame table", () => {
  it("jump startup is 2 frames", () => {
    const g = startedGame();
    let squat = 0;
    let s = step(g, inp({ pressed: ["jump"], held: ["jump"] }));
    for (let i = 0; i < 8; i += 1) { if (s.fighters[0]!.state === "jump-squat") squat += 1; s = step(g, inp({ held: ["jump"] })); }
    expect(squat).toBe(TABLE.jumpStartup);
  });

  it("exactly 2 air jumps, then none until a landing", () => {
    const g = startedGame();
    let puffs = 0;
    step(g, inp({ pressed: ["jump"], held: ["jump"] }));
    for (let i = 0; i < 60; i += 1) {
      const s = step(g, inp({ pressed: i % 4 === 0 ? ["jump"] : [] }));
      puffs += s.events.filter((e) => e.type === "air-jump-puff" && e.slot === 0).length;
      if (s.fighters[0]!.grounded && i > 5) break;
    }
    expect(puffs).toBe(TABLE.airJumps);
  });

  it("landing is a 4-frame state", () => {
    const g = startedGame();
    airborne(g);
    let landed = false; let crouch = 0;
    for (let i = 0; i < 120; i += 1) {
      const s = step(g, inp());
      if (!landed && s.events.some((e) => e.type === "land" && e.slot === 0)) landed = true;
      if (landed && s.fighters[0]!.state === "crouch") crouch += 1;
      if (landed && s.fighters[0]!.state === "idle") break;
    }
    expect(landed).toBe(true);
    expect(crouch).toBe(TABLE.landing);
  });

  it("dodge invulnerability 16 / 12 / 20 / 12 and cooldowns 60 / 163", () => {
    const gs = startedGame(); const a = countDodge(gs, 0, 0);
    const gd = startedGame(); const b = countDodge(gd, 1, 0);
    const ga = startedGame(); airborne(ga); const c = countDodge(ga, 0, 0);
    const gv = startedGame(); airborne(gv); const d = countDodge(gv, 1, 0);
    expect([a.invuln, b.invuln, c.invuln, d.invuln]).toEqual([TABLE.invuln.groundSpot, TABLE.invuln.groundDash, TABLE.invuln.airSpot, TABLE.invuln.airDir]);
    expect(a.cooldownAtStart).toBe(TABLE.cooldown.ground);
    expect(b.cooldownAtStart).toBe(TABLE.cooldown.ground);
    expect(c.cooldownAtStart).toBe(TABLE.cooldown.air);
    expect(d.cooldownAtStart).toBe(TABLE.cooldown.air);
  });

  it("landing within 75 frames after an air dodge sets the cooldown to 75", () => {
    const g = startedGame();
    airborne(g);
    step(g, inp({ pressed: ["dodge"], x: 1 }));
    let landed = -1;
    for (let i = 0; i < 160; i += 1) {
      const s = step(g, inp());
      if (s.events.some((e) => e.type === "land" && e.slot === 0)) { landed = s.fighters[0]!.dodgeCooldownFrames; break; }
    }
    expect(landed).toBe(TABLE.cooldown.landing);
  });

  const gravityCancel = (x: number, y: number, offset: number): boolean => {
    const g = startedGame();
    airborne(g); runtime(g, 0).position.y += 400; // high enough that nothing lands first
    step(g, inp({ pressed: ["dodge"], x, y }));
    for (let i = 1; i < offset; i += 1) step(g, inp());
    const s = step(g, inp({ pressed: ["attack"] }));
    return s.fighters[0]!.currentMove !== null;
  };
  it("gravity cancel: attack works up to 18 frames after an aerial spot dodge, not 19", () => {
    expect(gravityCancel(0, 0, TABLE.gcWindow.spot)).toBe(true);
    expect(gravityCancel(0, 0, TABLE.gcWindow.spot + 1)).toBe(false);
  });
  it("gravity cancel: attack works up to 3 frames after an aerial directional dodge, not 4", () => {
    expect(gravityCancel(1, 0, TABLE.gcWindow.directional)).toBe(true);
    expect(gravityCancel(1, 0, TABLE.gcWindow.directional + 1)).toBe(false);
  });
  it("gravity is off during the cancelled attack and the ground version is thrown", () => {
    const g = startedGame();
    airborne(g); runtime(g, 0).position.y += 400;
    step(g, inp({ pressed: ["dodge"] }));
    idleFor(g, 2);
    const s = step(g, inp({ pressed: ["attack"] }));
    expect(s.fighters[0]!.currentMove).toBe("jab");
    const y = s.fighters[0]!.position.y;
    idleFor(g, 4);
    expect(Math.abs(g.getSnapshot().fighters[0]!.position.y - y)).toBeLessThan(1);
  });
});
