// WALL AIR (round 4A): the rules that make it combat (DESIGN 13): recovery once per air time then half lift; 3 air actions; a hit taken out of air jumps grants one;
// the chase dodge (12 f after landing a hit: no cooldown, ~9 f invulnerable, attack cancel within 20 f); the dash jump (9 f); strings (later hits only if the earlier landed);
// the ground pound (plunges until landing or a hit). Each rule has its own plant in check_rules.mjs.
import { describe, expect, it } from "vitest";
import { createEmptyInput } from "../game/engine";
import { inp, place, runtime, startedGame, type Game } from "./harness";
import { artOf, rowOf, setup, start, idle } from "./ch_choreo";

const air = (y = 900): Game => { const g = startedGame("wren", "hob"); const f = runtime(g, 0); place(g, 0, 0, y); place(g, 1, 1100); f.grounded = false; f.supportPlatform = null; f.velocity = { x: 0, y: 0 }; f.state = "fall"; f.jumpsRemaining = 0; f.facing = 1; return g; };
const run = (g: Game, n: number, i = () => inp()) => { const ev: any[] = []; for (let k = 0; k < n; k += 1) ev.push(...g.step([i(), createEmptyInput()]).events); return ev; }; // eslint-disable-line @typescript-eslint/no-explicit-any
const finish = (g: Game) => { for (let k = 0; k < 300 && runtime(g, 0).action; k += 1) g.step(idle()); };
const recoverRise = (g: Game): number => { const y0 = runtime(g, 0).position.y; g.step([inp({ pressed: ["special"] }), createEmptyInput()]); const f = runtime(g, 0); let top = y0; for (let k = 0; k < 300 && f.action; k += 1) { g.step(idle()); top = Math.max(top, f.position.y); } return top - y0; };

describe("AIR rules", () => {
  it("recovery: once per air time at full lift, a second is spent and rises half as far", () => {
    const g = air();
    const rec: boolean[] = []; const tally = (ev: any[]) => ev.filter((e) => e.type === "recovery").forEach((e) => rec.push(e.spent)); // eslint-disable-line @typescript-eslint/no-explicit-any
    const f = runtime(g, 0);
    const rise = () => {
      tally(run(g, 1, () => inp({ pressed: ["special"] })));
      const T = artOf(rowOf("wren", null, "up-air"))!.travel!; const from = T.from; let y0 = NaN, y1 = NaN;
      for (let k = 0; k < 300 && f.action; k += 1) { const before = f.position.y; tally(g.step(idle()).events); if (!f.action) break; if (Number.isNaN(y0) && f.action.frame >= from) y0 = before; y1 = f.position.y; if (f.action.frame >= T.to) break; }
      finish(g);
      return y1 - y0;
    };
    const first = rise(); const second = rise();
    expect(rec, "recovery events: [first full, second spent]").toEqual([false, true]);
    expect(second / first, `second rise ${second.toFixed(0)} vs first ${first.toFixed(0)}`).toBeGreaterThan(0.4);
    expect(second / first).toBeLessThan(0.6);
  });
  it("at most 3 air actions (2 jumps + 1 recovery) until the ground", () => {
    const g = air(); const f = runtime(g, 0); f.jumpsRemaining = 3;
    const ev: any[] = []; // eslint-disable-line @typescript-eslint/no-explicit-any
    ev.push(...run(g, 1, () => inp({ pressed: ["special"] }))); finish(g);   // 1: recovery
    for (let k = 0; k < 2; k += 1) { ev.push(...run(g, 1, () => inp({ pressed: ["jump"] }))); run(g, 6); }   // 2, 3: jumps
    ev.push(...run(g, 1, () => inp({ pressed: ["jump"] }))); run(g, 6);        // a 4th: refused
    ev.push(...run(g, 1, () => inp({ pressed: ["special"] }))); finish(g);     // a 4th: refused
    expect(ev.filter((e) => e.type === "air-jump-puff").length, "jumps").toBe(2);
    expect(ev.filter((e) => e.type === "recovery").length, "recoveries").toBe(1);
    expect(f.airActions).toBe(3);
  });
  it("a hit taken out of air jumps grants one air jump", () => {
    const g = air(); const f = runtime(g, 0); f.airActions = 3; f.jumpsRemaining = 0;
    const o = runtime(g, 1); place(g, 1, 60, 900); o.grounded = false; o.supportPlatform = null; o.facing = -1; o.velocity = { x: 0, y: 0 };
    const ev: any[] = []; // eslint-disable-line @typescript-eslint/no-explicit-any
    for (let k = 0; k < 40; k += 1) { place(g, 0, 0, 900); place(g, 1, 60, 900); ev.push(...g.step([inp(), inp({ pressed: k === 0 ? ["attack"] : [] })]).events); }
    expect(ev.some((e) => e.type === "air-jump-granted" && e.slot === 0), "air-jump-granted event").toBe(true);
    expect(f.jumpsRemaining).toBeGreaterThanOrEqual(1);
    expect(f.airActions, "the cap leaves room for the granted jump").toBeLessThan(3);
  });
  const hitJab = () => {
    const g = startedGame("wren", "hob"); place(g, 0, 0); place(g, 1, 70); runtime(g, 0).facing = 1;
    let hitAt = -1;
    for (let k = 0; k < 120 && hitAt < 0; k += 1) { const s = g.step([inp({ pressed: k === 0 ? ["attack"] : [], x: k === 0 ? 0 : 0 }), createEmptyInput()]); if (s.events.some((e) => e.type === "hit" && e.slot === 0)) hitAt = k; }
    expect(hitAt, "the jab landed").toBeGreaterThanOrEqual(0);
    return g;
  };
  it("chase dodge: within 12 f after a landed hit: no cooldown, ~9 f invulnerable, an attack cancels it", () => {
    const g = hitJab(); const f = runtime(g, 0);
    const ev: any[] = []; let inv = 0; // eslint-disable-line @typescript-eslint/no-explicit-any
    let cd0 = -1;
    for (let k = 0; k < 8 && !ev.some((e) => e.type === "chase-dodge"); k += 1) { ev.push(...g.step([inp({ pressed: ["dodge"] }), createEmptyInput()]).events); cd0 = f.dodgeCooldownFrames; }
    for (let k = 0; k < 14; k += 1) { const t = g.step(k === 5 ? [inp({ pressed: ["attack"] }), createEmptyInput()] : idle()); ev.push(...t.events); if (t.fighters[0]!.intangible) inv += 1; }
    expect(ev.some((e) => e.type === "chase-dodge"), "chase-dodge event").toBe(true);
    expect(cd0, "no cooldown").toBe(0);
    expect(inv, "invulnerable frames").toBeGreaterThanOrEqual(3);
    expect(ev.some((e) => e.type === "attack"), "attack cancel within 20 f").toBe(true);
    const late = hitJab(); run(late, 90);
    expect(run(late, 1, () => inp({ pressed: ["dodge"] })).some((e) => e.type === "chase-dodge"), "no chase dodge long after the hit").toBe(false);
  });
  it("dash jump: a jump within 9 f of the ground dodge-dash keeps its speed; later it does not", () => {
    const go = (wait: number) => {
      const g = startedGame("wren", "hob"); place(g, 1, 1500); const f = runtime(g, 0);
      run(g, 1, () => inp({ pressed: ["dodge"], x: 1 }));
      for (let k = 0; k < 60 && f.dodgeFrames > 0; k += 1) g.step(idle());
      run(g, wait);
      const ev = run(g, 6, () => inp({ pressed: ["jump"], held: ["jump"] }));
      return ev.some((e) => e.type === "dash-jump");
    };
    expect(go(2), "jump 2 f after the dash").toBe(true);
    expect(go(14), "jump 14 f after the dash").toBe(false);
  });
  it("strings: a later hit comes only if the earlier landed", () => {
    const art = artOf(rowOf("wren", "cleaver", "jab"))!;
    const count = (late: boolean) => {
      const g = setup("wren", "cleaver", "jab"); const f = runtime(g, 0);
      if (!late) place(g, 1, 80, f.position.y);
      start(g, "jab"); let hits = 0;
      for (let k = 0; k < 200 && f.action; k += 1) {
        if (late && f.action.frame >= art.hits[2]!.start - 1) place(g, 1, 45, f.position.y);
        hits += g.step(idle()).events.filter((e) => e.type === "hit" && e.slot === 0).length;
      }
      return hits;
    };
    expect(count(false), "victim in reach all along: the whole string").toBeGreaterThanOrEqual(2);
    expect(count(true), "victim arrives for the third swing only: it does not land").toBe(0);
  });
  it("ground pound: plunges until landing or a hit", () => {
    const g = air(700); const f = runtime(g, 0);
    const ev = run(g, 1, () => inp({ pressed: ["special"], y: -1 }));
    let plunged = 0, landed = false;
    for (let k = 0; k < 300 && f.action; k += 1) { const s = g.step([inp({ held: ["special"], y: -1 }), createEmptyInput()]); ev.push(...s.events); if (f.action?.poundPhase === "plunge") { plunged += 1; if (!f.grounded) expect(f.velocity.y, "plunging").toBeLessThan(-400); } if (s.events.some((e) => e.type === "pound-land")) landed = true; }
    expect(plunged, "plunge frames").toBeGreaterThan(20);
    expect(landed, "pound-land on landing").toBe(true);
    // a hit ends the plunge before the ground
    const h = air(700); place(h, 1, 0, 400); runtime(h, 1).grounded = false; runtime(h, 1).supportPlatform = null;
    let ended = false; const evh = run(h, 1, () => inp({ pressed: ["special"], y: -1 }));
    for (let k = 0; k < 120; k += 1) { const s = h.step([inp({ held: ["special"], y: -1 }), createEmptyInput()]); evh.push(...s.events); if (runtime(h, 0).action?.poundPhase === "land" && !runtime(h, 0).grounded) ended = true; }
    expect(ended, "a landed hit ends the plunge in the air").toBe(true);
    expect(evh.some((e) => e.type === "pound-land" && runtime(h, 0).position.y > 300), "no pound-land before the ground").toBe(false);
  });
});
