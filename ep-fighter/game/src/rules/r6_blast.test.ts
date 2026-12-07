// WALL BLAST (round 6): the blast frames of a big hit. They fire on every SIGNATURE hit and on every heavy hit on a victim at 100%+ and on nothing else; they are deterministic (the same
// fight draws the same operations); frames 0-1 drop the background to INK-navy with a ragged WHITE starburst (10-14 spikes, a white core, an INK edge, ~30% of the view's height) and NAVY
// speed wedges behind it, frames 2-4 shrink the burst and fly 6-10 white streaks; the camera punches in x1.06 and eases back over 10 f; the HUD is drawn after all of it.
import { describe, expect, it } from "vitest";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import data from "../game/vfx.json";
import { BLAST, Blast, blastFor } from "../game/blast";
import { artSlotOf, moveSlotName } from "../game/vfx";
import { cpuMatch } from "./harness";
import { moving, snap } from "./r4_util";
import { recordingContext } from "./mockctx";

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sigs = Object.keys(data.signatures as Record<string, unknown>);
const moveName = (slot: string): string => slot.replace(/_/g, "-");
const VIEW = { worldToScreen: (p: { x: number; y: number }) => ({ x: 640 + p.x * 0.86, y: 300 - p.y * 0.86 }), zoom: 0.86, width: 1280, height: 720 };
const hit = (extra: Record<string, unknown> = {}) => ({ type: "hit", slot: 0, target: 1, damage: 14, source: "melee", position: { x: 80, y: 0 }, velocity: { x: 900, y: 500 }, sound: "hit-heavy", ...extra });

const fire = (frame: number, pack: string, slot: string, percent: number, sound: string, extra: Record<string, unknown> = {}) => {
  const s = snap(frame, { 0: moving(pack, moveName(slot), 12), 1: { percent } }, [hit({ sound, ...extra }) as never]);
  return { s, fires: blastFor(s.events[0]!, s) };
};
const draw = (b: Blast, frame: number) => { const r = recordingContext(); b.draw(r.ctx, VIEW, frame, true); return r; };

describe("BLAST the big hit's frames", () => {
  it("every signature hit fires at any damage; a heavy hit fires from 100%; light hits, projectiles and armored hits never", () => {
    expect(sigs.length, "the 18 signatures + recovery / pound rows").toBeGreaterThanOrEqual(18);
    for (const key of sigs) { const [pack, slot] = key.split(":") as [string, string]; for (const percent of [0, 40]) expect(fire(5000, pack, slot, percent, "hit-light").fires, `${key} at ${percent}%`).toBe(true); }
    const nonSig = ["wren", "jab"] as const; // a plain light row is no signature
    expect(sigs.includes(`${nonSig[0]}:${nonSig[1]}`)).toBe(false);
    expect(fire(5000, "wren", "jab", 99, "hit-heavy").fires, "heavy at 99%").toBe(false);
    expect(fire(5000, "wren", "jab", 100, "hit-heavy").fires, "heavy at 100%").toBe(true);
    expect(fire(5000, "wren", "jab", 250, "hit-light").fires, "light hit at 250%").toBe(false);
    expect(fire(5000, "wren", "jab", 250, "hit-medium").fires, "medium hit at 250%").toBe(false);
    expect(fire(5000, "wren", "jab", 250, "hit-heavy", { source: "projectile" }).fires, "a projectile").toBe(false);
    expect(fire(5000, "wren-mallet", sigs.find((k) => k.startsWith("wren-mallet:"))!.split(":")[1]!, 250, "hit-heavy", { armored: true }).fires, "an armored hit").toBe(false);
  });

  for (const pin of [null, "cleaver", "mallet"] as const) {
    it(`replay (${pin ?? "unarmed"}): fires on exactly the signature / heavy-at-100 hits, and twice the same`, () => {
      const run = () => {
        const m = cpuMatch("wren", "hob", 2); const g = m.game as any; // eslint-disable-line @typescript-eslint/no-explicit-any
        const b = new Blast(); const seen = new Set<string>(); const fired: number[] = []; const wanted: number[] = []; const ops: string[] = [];
        for (let i = 0; i < 4200; i += 1) {
          if (g.fighters[0].weapon !== pin) for (const k of [0, 1] as const) m.game.giveWeapon(k, pin);
          const s = m.step(); if (s.phase !== "playing") continue;
          for (const e of s.events) if (e.type === "hit" && e.slot !== undefined && e.target !== undefined && !e.armored && (!e.source || e.source === "melee")) {
            const a = s.fighters[e.slot]!, v = s.fighters[e.target]!;
            const sig = a.currentMove ? `${a.renderPack}:${artSlotOf(a)}` in (data.signatures as Record<string, unknown>) : false;
            if (a.currentMove && (sig || (e.sound === "hit-heavy" && v.percent >= 100))) wanted.push(e.frame);
          }
          b.consume(s);
          for (const ev of (b as unknown as { events: Array<{ start: number; slot: number }> }).events) if (!seen.has(`${ev.start}:${ev.slot}`)) { seen.add(`${ev.start}:${ev.slot}`); fired.push(ev.start); }
          const r = recordingContext(); b.draw(r.ctx, VIEW, s.frame, true); if (r.log.length) ops.push(`${s.frame}:${r.log.join("|")}`);
        }
        return { fired, wanted, ops };
      };
      const a = run(), c = run();
      writeFileSync(`node_modules/.cache/blast_${pin ?? "unarmed"}.txt`, `fired ${a.fired.length} (frames ${a.fired.slice(0, 12).join(",")}), wanted ${a.wanted.length}, drawn frames ${a.ops.length}\n`);
      expect(a.wanted.length, "the replay has blast-worthy hits").toBeGreaterThan(2);
      // a hit inside the 10 f cooldown of the previous one on the same victim is not shown twice; every wanted hit is a fire or inside a cooldown
      for (const f of a.wanted) expect(a.fired.some((x) => f - x >= 0 && f - x < BLAST.cooldownFrames) || a.fired.includes(f), `hit at ${f} fired`).toBe(true);
      for (const f of a.fired) expect(a.wanted.includes(f), `fire at ${f} is a wanted hit`).toBe(true);
      expect(a.fired, "deterministic").toEqual(c.fired); expect(a.ops, "deterministic draws").toEqual(c.ops);
    }, 240000);
  }

  it("frames 0-1: a ragged white starburst (10-14 spikes, white core, INK edge, ~30% of the height) with NAVY wedges behind; frames 2-4: it shrinks and 6-10 white streaks fly", () => {
    const heights: number[] = [];
    for (const seed of [3, 11, 29, 57, 101, 233]) {
      const b = new Blast(); b.consume(snap(seed, { 0: moving("wren-cleaver", "forward-smash", 12), 1: { percent: 160 } }, [hit({ frame: seed }) as never]));
      expect(b.silhouette(seed)).not.toBeNull(); expect(b.silhouette(seed + 1)).not.toBeNull(); expect(b.silhouette(seed + 2)).toBeNull();
      const prev = { h: Infinity };
      for (let k = 0; k < 6; k += 1) {
        const { log, fills, strokes } = draw(b, seed + k);
        if (k >= BLAST.burstFrames) { expect(log, `k=${k}: no burst after the 5th frame`).toEqual([]); continue; }
        // the star is the longest beginPath..closePath run of lineTo's
        const runs: string[][] = []; let cur: string[] = [];
        for (const l of log) { if (l.startsWith("beginPath")) cur = []; if (l.startsWith("lineTo") || l.startsWith("moveTo")) cur.push(l); if (l.startsWith("closePath")) runs.push(cur); }
        const star = runs.sort((x, y) => y.length - x.length)[0]!; const points = star.map((l) => l.replace(/^[a-zA-Z]+\(|\)$/g, "").split(",").map(Number) as [number, number]);
        expect(points.length % 2, "an even point count (spike, notch)").toBe(0); const spikes = points.length / 2;
        expect(spikes, `k=${k} spikes`).toBeGreaterThanOrEqual(10); expect(spikes).toBeLessThanOrEqual(14);
        const ys = points.map((p) => p[1]), height = Math.max(...ys) - Math.min(...ys);
        if (k < 2) heights.push(height / 720);
        expect(height, `k=${k}: the burst shrinks`).toBeLessThanOrEqual(prev.h + 1e-6); prev.h = height;
        expect(fills.has("#ffffff"), "white burst + core").toBe(true); expect(strokes.has("#141018"), "an INK edge").toBe(true);
        expect(log.some((l) => l.startsWith("arc(")), "a white core").toBe(true);
        const wedges = log.filter((l) => l.startsWith("closePath")).length - 1;
        if (k < BLAST.silhouetteFrames) { expect(fills.has("#23304d"), `k=${k} NAVY wedges`).toBe(true); expect(wedges, "wedges").toBeGreaterThanOrEqual(8); }
        else {
          expect(fills.has("#23304d"), `k=${k} no wedges`).toBe(false);
          const streaks = log.filter((l, i) => l.startsWith("stroke(") && log[i - 3]?.startsWith("beginPath")).length;
          const lines = log.filter((l) => l.startsWith("lineTo")).length - points.length + 1;
          expect(lines, `k=${k} streaks`).toBeGreaterThanOrEqual(12); expect(lines).toBeLessThanOrEqual(20);
          void streaks;
        }
      }
    }
    const mean = heights.reduce((a, x) => a + x, 0) / heights.length;
    expect(mean, `the burst covers ~30% of the view height (mean ${(mean * 100).toFixed(0)}%)`).toBeGreaterThan(0.24); expect(mean).toBeLessThan(0.34);
  });

  it("the burst is centred 0.35 of its radius past the contact point, along the hit, away from the attacker", () => {
    const b = new Blast(); b.consume(snap(700, { 0: moving("wren-cleaver", "forward-smash", 12), 1: { percent: 160 } }, [hit({ frame: 700, velocity: { x: 900, y: 0 } }) as never]));
    const { log } = draw(b, 700); const core = log.find((l) => l.startsWith("arc("))!.slice(4, -1).split(",").map(Number) as [number, number, number];
    const contact = VIEW.worldToScreen({ x: 80, y: 0 }); const R = BLAST.burstHeight * 720 * 0.5;
    expect(core[0] - contact.x, "pushed along +x (the hit's direction)").toBeCloseTo(BLAST.push * R, 0); expect(Math.abs(core[1] - contact.y)).toBeLessThan(1);
  });

  it("the camera punches in x1.06 on contact and eases back to 1 over 10 f", () => {
    const b = new Blast(); b.consume(snap(400, { 0: moving("wren-cleaver", "forward-smash", 12), 1: { percent: 160 } }, [hit({ frame: 400 }) as never]));
    expect(b.punchZoom(400)).toBeCloseTo(1.06, 5);
    let last = 2; for (let k = 0; k <= 12; k += 1) { const z = b.punchZoom(400 + k); expect(z).toBeLessThanOrEqual(last + 1e-9); last = z; }
    expect(b.punchZoom(410)).toBe(1); expect(b.punchZoom(399)).toBe(1);
  });

  it("the background drops to INK-navy and the fighters are flat on frames 0-1 only; the HUD is drawn after the blast and is the last thing drawn", () => {
    expect(BLAST.bg.toLowerCase()).toBe("#1b1e30");
    const src = readFileSync(join(SRC, "game/render.ts"), "utf8");
    const rb = src.indexOf("this.blast.draw("), rh = src.indexOf("this.hud.draw(");
    expect(rb).toBeGreaterThan(0); expect(rh).toBeGreaterThan(rb);
    // frames 0-1: the burst is drawn BEFORE the world (whose flat branch draws the two silhouettes), so the fighters stay on top of it; frames 2-4 after the world
    const early = src.indexOf("if (this.blastFlat) this.blast.draw("), world = src.indexOf("this.drawWorld(snapshot, !nativeStageReady");
    expect(early, "the burst of the flat frames is drawn before the silhouettes").toBeGreaterThan(0); expect(early).toBeLessThan(world);
    expect(src).toMatch(/if \(!this\.blastFlat\) this\.blast\.draw\(/);
    expect(src.indexOf("this.blast.draw(", src.indexOf("if (!this.blastFlat) this.blast.draw(") + 40), "no later draw").toBe(-1);
    expect(src).toMatch(/BLAST\.rim\.victim : BLAST\.rim\.attacker/);
    expect(BLAST.rim.victim).toEqual({ color: "INK", px: 2 }); expect(BLAST.rim.attacker).toEqual({ color: "CREAM", px: 3 });
    expect(src.slice(rh, src.indexOf("}", rh))).not.toMatch(/this\.(blast|vfx|scene)\.draw|fillRect/);
    expect(src).toMatch(/victim \? "#F2E6C9" : "#141018", 1\)/);
    void moveSlotName;
  });
});
