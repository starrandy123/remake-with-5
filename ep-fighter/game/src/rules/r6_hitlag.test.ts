// WALL HITLAG (round 6, Sakurai's hitstop principle): during the hit-pause the VICTIM vibrates (alternating +-2 px on a light hit, +-4 px on a heavy one, along the hit direction, decaying),
// the ATTACKER holds its strike frame exactly, the victim's hurt clip is on its contact frame through the pause, and the launch EASES OUT of the pause (the drawn body starts at a fifth of
// its speed and catches the real one with no jump in position or speed). Measured on the 3 pinned CPU replays and on the pure functions the renderer calls (hitfeel.ts, animPhase.ts).
import { describe, expect, it } from "vitest";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { HITLAG, HitFeel, easeLag, vibration } from "../game/hitfeel";
import { PhaseAnimator } from "../game/animPhase";
import { cpuMatch } from "./harness";

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), "..");

describe("HITLAG the pause is felt", () => {
  it("the victim's vibration alternates +-2 px (light) / +-4 px (heavy) along the hit direction and decays", () => {
    for (const [heavy, px] of [[false, 2], [true, 4]] as const) {
      const dir = { x: 0.6, y: 0.8 };
      const mags = Array.from({ length: 8 }, (_, k) => vibration(k, heavy, dir));
      expect(Math.hypot(mags[0]!.x, mags[0]!.y), `${heavy ? "heavy" : "light"} starts at ${px} px`).toBeCloseTo(px, 5);
      for (let k = 1; k < 8; k += 1) {
        expect(Math.sign(mags[k]!.x) * Math.sign(mags[k - 1]!.x), `k=${k} alternates`).toBe(-1);
        expect(Math.hypot(mags[k]!.x, mags[k]!.y), `k=${k} decays`).toBeLessThanOrEqual(Math.hypot(mags[k - 1]!.x, mags[k - 1]!.y) + 1e-9);
        expect(Math.abs(mags[k]!.x * dir.y + mags[k]!.y * dir.x), `k=${k} stays on the hit's line (screen y is flipped)`).toBeLessThan(1e-9);
        expect(Math.hypot(mags[k]!.x, mags[k]!.y), `k=${k} never above ${px} px`).toBeLessThanOrEqual(px + 1e-9);
      }
    }
    expect(vibration(-1, true, { x: 1, y: 0 })).toEqual({ x: 0, y: 0 });
  });

  it("the launch eases out of the pause: starts at a fifth of its speed, no jump in position or speed, ends exactly on the real body", () => {
    const N = HITLAG.easeFrames;
    // the real body moves 1 unit a frame; the drawn one is `k - easeLag(k)` frames in
    const v = Array.from({ length: N + 3 }, (_, k) => (k + 1 - easeLag(k + 1)) - (k - easeLag(k)));
    expect(v[0]!, "the first frame out of the pause draws well under half the speed").toBeLessThan(0.45);
    for (let k = 1; k < v.length; k += 1) expect(Math.abs(v[k]! - v[k - 1]!), `speed step ${k}`).toBeLessThan(0.4);
    for (const x of v) { expect(x).toBeGreaterThan(0); expect(x).toBeLessThan(1.5); }
    expect(easeLag(0)).toBe(0); expect(easeLag(N)).toBe(0); expect(Math.max(...Array.from({ length: N }, (_, k) => easeLag(k))), "never trails more than 1.2 frames of travel").toBeLessThan(1.2);
  });

  for (const pin of [null, "cleaver", "mallet"] as const) {
    it(`replay (${pin ?? "unarmed"}): attacker holds its frame, victim on its contact clip, shaken only while paused, eased after`, () => {
      const m = cpuMatch("wren", "hob", 2); const g = m.game as any; // eslint-disable-line @typescript-eslint/no-explicit-any
      const feel = new HitFeel(); const an = new PhaseAnimator();
      let hits = 0, pausedFrames = 0, shaken = 0, eased = 0; const bad: string[] = [];
      const hold = new Map<number, { frame: number; art: number | null; move: string | null; run: number }>(); const pending = new Map<number, string>();
      let prevSnap: ReturnType<typeof m.step> | null = null;
      for (let i = 0; i < 4200; i += 1) {
        if (g.fighters[0].weapon !== pin) for (const k of [0, 1] as const) m.game.giveWeapon(k, pin);
        const s = m.step(); if (s.phase !== "playing") continue;
        feel.consume(s);
        for (const e of s.events) if (e.type === "hit" && e.target !== undefined && !e.armored) hits += 1;
        for (const f of s.fighters) {
          const clip = an.step(f, s.frame, f.renderPack);
          const shake = feel.shake(f.slot, s.frame, f.hitTint !== null), px = Math.hypot(shake.x, shake.y);
          if (f.hitTint !== null && f.state === "hitstun") {
            pausedFrames += 1;
            if (clip?.phase !== "contact" || clip.index !== 0) bad.push(`${s.frame}: victim ${f.slot} paused on ${clip?.phase} ${clip?.index}`);
            if (px > 0) shaken += 1;
            if (px > HITLAG.heavyPx + 1e-9) bad.push(`${s.frame}: shake ${px}`);
            // the attacker holds: the other fighter's strike frame does not advance while this one is paused
            const a = s.fighters[f.slot === 0 ? 1 : 0]; const h = hold.get(f.slot);
            // the victim's pause is the attacker's + 1 frame (KNOCKOFF.md: attacker hitstop, victim hitstop + 1): the attacker may resume on the victim's LAST paused frame only
            const late = pending.get(f.slot); if (late) { bad.push(late); pending.delete(f.slot); }
            // (the strike frame the engine names settles on the first paused frame after contact; from the second paused frame on it must not move)
            if (a.currentMove && h && h.move === a.currentMove && h.frame === s.frame - 1 && h.run >= 2 && h.art !== a.artFrame) pending.set(f.slot, `${s.frame}: attacker ${a.slot} moved ${h.art} -> ${a.artFrame} during the pause`);
            hold.set(f.slot, { frame: s.frame, art: a.artFrame, move: a.currentMove, run: h && h.frame === s.frame - 1 ? h.run + 1 : 1 });
          } else { pending.delete(f.slot); if (px > 0) bad.push(`${s.frame}: fighter ${f.slot} shaken outside a pause`); }
          const e = feel.easing(f.slot, s.frame); if (e.x || e.y) { eased += 1; if (f.hitTint !== null) bad.push(`${s.frame}: eased during the pause`); }
        }
        prevSnap = s;
      }
      void prevSnap;
      writeFileSync(`node_modules/.cache/hitlag_${pin ?? "unarmed"}.txt`, `hits ${hits}, paused victim frames ${pausedFrames}, shaken ${shaken}, eased ${eased}\n`);
      expect(hits, "the replay has hits").toBeGreaterThan(5);
      expect(pausedFrames, "paused frames seen").toBeGreaterThan(10);
      expect(shaken, "the victim shakes through the pause").toBeGreaterThan(pausedFrames * 0.8);
      expect(eased, "launches ease out").toBeGreaterThan(5);
      expect(bad.slice(0, 4), `${bad.length} violations`).toEqual([]);
    }, 240000);
  }

  it("render.ts draws the shaken place and the eased body", () => {
    const src = readFileSync(join(SRC, "game/render.ts"), "utf8");
    expect(src).toMatch(/this\.hitFeel\.shake\(fighter\.slot, this\.simFrame, fighter\.hitTint !== null\)/);
    expect(src).toMatch(/this\.hitFeel\.easing\(f\.slot, raw\.frame\)/);
  });
});
