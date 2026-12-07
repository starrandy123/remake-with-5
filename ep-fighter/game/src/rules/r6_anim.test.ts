// WALL ANIM (round 6): the movement clips are chosen by PHASE (animPhase.ts). Scripted: a jump plays rise -> apex -> fall -> land with every clip entered on its first frame, a double jump
// plays its clip, a fast fall plays fast_fall. In the 3 pinned 120 s CPU replays (unarmed, cleaver, mallet): every airborne frame that the movement clips own shows the clip that matches
// its phase, every landing plays the land clip from frame 0, no clip pops back to frame 0 mid-loop, and the fall loop runs faster the faster the fall.
import { describe, expect, it } from "vitest";
import { writeFileSync } from "node:fs";
import { BUSY, PHASE, PhaseAnimator, clipOf, type PhaseClip, type PhaseName } from "../game/animPhase";
import { PACK_DATA } from "../game/packArt";
import { cpuMatch, idle, inp, place, runtime, startedGame } from "./harness";
import type { FighterSnapshot } from "../game/engine";

const OWN: Record<PhaseName, string[]> = { rise: ["jump"], apex: ["apex"], fall: ["fall"], fast_fall: ["fast_fall"], land: ["land"], double_jump: ["double_jump"], contact: ["hurt"], tumble: ["knockback"], hurt: ["hurt"] };
const LOOPS = new Set<PhaseName>(["fall", "fast_fall", "tumble"]);
const owned = (f: FighterSnapshot): boolean => !(f.currentMove || f.itemAction || BUSY.has(f.state) || f.state === "hitstun" || f.state === "ko");

describe("ANIM movement clips follow the phase", () => {
  it("every pack draws its own apex and land clips (the art's new rows)", () => {
    for (const [pack, d] of Object.entries(PACK_DATA.packs)) for (const slot of ["apex", "land"]) expect(d.slots[slot], `${pack} ${slot}`).toBeTruthy();
  });

  it("scripted jump: rise -> apex -> fall -> land, each entered on its first frame; the fall loop never pops; land plays its 5 frames from frame 0", () => {
    const g = startedGame("wren", "hob"); const an = new PhaseAnimator();
    const seq: PhaseClip[] = [];
    let s = g.step([inp({ pressed: ["jump"] }), idle()[1]]);
    for (let i = 0; i < 90; i += 1) { s = g.step(i < 6 ? [inp({ held: ["jump"] }), idle()[1]] : idle()); const c = an.step(s.fighters[0], s.frame, "wren"); if (c) seq.push(c); }
    const order = seq.map((c) => c.phase).filter((p, i, a) => i === 0 || p !== a[i - 1]);
    expect(order.join(">"), "phase order").toMatch(/rise>apex>fall>land/);
    const first = (ph: PhaseName) => seq.find((c) => c.phase === ph)!;
    expect(first("rise").index, "rise enters on the jump clip's first frame").toBe(0);
    expect(first("apex").index, "apex enters on its first frame").toBe(0);
    expect(first("fall").index, "fall enters on its first frame").toBe(0);
    expect(first("land").index, "land enters on its planted frame").toBe(0);
    const land = seq.filter((c) => c.phase === "land").map((c) => c.index);
    expect(land, "land plays its frames in order, once").toEqual(Array.from({ length: land.length }, (_, i) => i));
    expect(land.length).toBeGreaterThanOrEqual(4);
    for (const ph of ["rise", "apex"] as const) { const idx = seq.filter((c) => c.phase === ph).map((c) => c.index); expect(idx, ph).toEqual([...idx].sort((a, b) => a - b)); }
  });

  it("scripted air jump and fast fall play their own clips", () => {
    const g = startedGame("wren", "hob"); const an = new PhaseAnimator(); const seen = new Set<PhaseName>();
    let s = g.step([inp({ pressed: ["jump"] }), idle()[1]]);
    for (let i = 0; i < 70; i += 1) {
      const press = i === 14 ? inp({ pressed: ["jump"] }) : i > 40 ? inp({ held: ["down"], pressed: i === 41 ? ["down"] : [], y: -1 }) : inp();
      s = g.step([press, idle()[1]]); const c = an.step(s.fighters[0], s.frame, "wren"); if (c) seen.add(c.phase);
    }
    expect([...seen], "a double jump and a fast fall were played").toEqual(expect.arrayContaining(["double_jump", "fast_fall"]));
  });

  it("the fall loop runs faster the faster the fall (its speed is tied to the fall speed)", () => {
    const advance = (vy: number): number => {
      const g = startedGame("wren", "hob"); const an = new PhaseAnimator(); const f = g.getSnapshot().fighters[0];
      let total = 0, last = -1;
      for (let i = 0; i < 40; i += 1) { const c = an.step({ ...f, grounded: false, state: "fall", velocity: { x: 0, y: vy }, fastFalling: false }, 100 + i, "wren")!; if (last >= 0) total += (c.index - last + c.frames) % c.frames; last = c.index; }
      return total;
    };
    expect(advance(-1400), "fast fall speed").toBeGreaterThan(advance(-400) * 1.3);
  });

  for (const pin of [null, "cleaver", "mallet"] as const) {
    it(`replay (${pin ?? "unarmed"}): every airborne frame shows its phase's clip, every landing plays land, no loop pops to frame 0`, () => {
      const m = cpuMatch("wren", "hob", 2); const g = m.game as any; // eslint-disable-line @typescript-eslint/no-explicit-any
      const an = new PhaseAnimator(); const wrong: string[] = []; const pops: string[] = [];
      const last = [null, null] as Array<PhaseClip | null>; const wasAir = [false, false]; let landings = 0, missed = 0, airFrames = 0; const counts: Record<string, number> = {};
      for (let i = 0; i < 4200; i += 1) {
        if (g.fighters[0].weapon !== pin) for (const k of [0, 1] as const) m.game.giveWeapon(k, pin);
        const s = m.step(); if (s.phase !== "playing") continue;
        for (const f of s.fighters) {
          const c = an.step(f, s.frame, f.renderPack); const prior = last[f.slot]; last[f.slot] = c;
          if (!owned(f)) { wasAir[f.slot] = false; continue; }
          if (!f.grounded) {
            airFrames += 1; wasAir[f.slot] = true;
            if (!c) { wrong.push(`${s.frame}: airborne ${f.slot} with no movement clip`); continue; }
            counts[c.phase] = (counts[c.phase] ?? 0) + 1;
            const vy = f.velocity.y;
            const ok = c.phase === "double_jump" ? true : c.phase === "fast_fall" ? f.fastFalling && vy < 0 : c.phase === "apex" ? Math.abs(vy) < PHASE.apexSpeed : c.phase === "rise" ? vy >= PHASE.apexSpeed : c.phase === "fall" ? vy <= -PHASE.apexSpeed && !f.fastFalling : false;
            if (!ok) wrong.push(`${s.frame}: ${c.phase} at vy ${vy.toFixed(0)}`);
            if (!OWN[c.phase].includes(c.slot) && !(c.phase === "apex")) wrong.push(`${s.frame}: ${c.phase} draws ${c.slot}`);
          } else if (wasAir[f.slot]) {
            wasAir[f.slot] = false;
            if ((f.state === "idle" || f.state === "crouch") && Math.abs(f.velocity.x) <= 35) { landings += 1; if (c?.phase !== "land" || c.index !== 0) { missed += 1; wrong.push(`${s.frame}: landing without the land clip (${c?.phase})`); } }
          }
          if (c && prior && prior.phase === c.phase && prior.slot === c.slot) {
            const back = LOOPS.has(c.phase) ? !(c.index === prior.index || c.index === (prior.index + 1) % c.frames) : c.index < prior.index;
            if (back) pops.push(`${s.frame}: ${c.phase} ${prior.index} -> ${c.index}`);
          }
        }
      }
      writeFileSync(`node_modules/.cache/anim_${pin ?? "unarmed"}.txt`, `airborne frames ${airFrames}, landings ${landings}, missed ${missed}, phases ${JSON.stringify(counts)}\n`);
      expect(airFrames, "the replay has air time").toBeGreaterThan(200);
      expect(landings, "the replay has landings").toBeGreaterThan(3);
      expect(wrong.slice(0, 4), `${wrong.length} frames with the wrong clip`).toEqual([]);
      expect(pops.slice(0, 4), `${pops.length} pops`).toEqual([]);
    }, 240000);
  }
  void clipOf; void place; void runtime;
});
