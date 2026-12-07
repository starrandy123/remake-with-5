// WALL TRAIL (round 4B): the launch trail is ONE continuous smoke ribbon, not spaced dots: one point every frame while the launch is strong (no gaps), tapering from 0.35 H at the
// victim to 0 at the tail, fading to nothing over 18 frames, and coloured by the damage tier in the palette (CREAM / SUN / RUST / PLUM / NAVY); it draws as a closed filled polygon.
import { describe, expect, it } from "vitest";
import data from "../game/vfx.json";
import { Vfx } from "../game/vfx";
import { cpuMatch } from "./harness";
import { recordingContext } from "./mockctx";
import { snap } from "./r4_util";

const H = 88;
const view = { worldToScreen: (p: { x: number; y: number }) => ({ x: 640 + p.x * 0.86, y: 300 - p.y * 0.86 }), zoom: 0.86, width: 1280, height: 720 };
const pal = data.palette as Record<string, string>;
/** A launch: the victim flies at `speed` H/frame for `n` frames in hit-stun, then lands. */
const launch = (percent: number, n = 30, speed = 0.55, after = 0) => {
  const v = new Vfx(); const widths: number[][] = []; const counts: number[] = [];
  for (let i = 0; i < n + after; i += 1) {
    const flying = i < n;
    v.consume(snap(6000 + i, { 1: { percent, position: { x: i * speed * H * 0.7, y: i * speed * H * 0.7 }, velocity: flying ? { x: speed * H * 60 * 0.7, y: speed * H * 60 * 0.7 } : { x: 0, y: 0 }, hitstunFrames: flying ? 20 : 0, fighter: "hob" } }));
    const r = v.trailRibbon(1); counts.push(r.length); widths.push(r.map((p) => p.w));
  }
  return { v, widths, counts };
};

describe("TRAIL the launch trail is a continuous tapering smoke ribbon", () => {
  it("one point a frame while the launch is strong: the ribbon grows by exactly one point per frame (no gaps) up to 18, then holds", () => {
    const { counts } = launch(120, 30, 0.55, 22);
    for (let i = 1; i < 18; i += 1) expect(counts[i]! - counts[i - 1]!, `frame ${i}`).toBe(1);
    expect(Math.max(...counts)).toBe(18);
    expect(counts.slice(18, 30).every((c) => c === 18), "holds at 18 while the launch is strong").toBe(true);
    // then it is gone 18 frames after the last point
    expect(counts[counts.length - 1], "faded away").toBeLessThan(2);
  });

  it("it tapers from 0.35 H at the victim to 0 at the tail and fades to 0 alpha over 18 frames", () => {
    const { v } = launch(120, 40);
    const r = v.trailRibbon(1);
    expect(r[0]!.w).toBeGreaterThan(0.33 * H); expect(r[0]!.w).toBeLessThanOrEqual(0.351 * H);
    for (let i = 1; i < r.length; i += 1) expect(r[i]!.w, `point ${i}`).toBeLessThan(r[i - 1]!.w);
    expect(r[r.length - 1]!.w, "tail").toBeLessThan(0.05 * H); expect(r[r.length - 1]!.alpha, "tail alpha").toBeLessThan(0.1);
    expect(r[0]!.alpha).toBeGreaterThan(0.8);
    for (let i = 1; i < r.length; i += 1) expect(r[i]!.age).toBe(r[i - 1]!.age + 1);
    expect(data.trails.lifeFrames).toBe(18); expect(data.trails.widthH).toBeCloseTo(0.35, 5);
  });

  it("the points follow the victim with no spacing gaps (consecutive points are one frame of travel apart, never dots a few frames apart)", () => {
    const { v } = launch(60, 30, 0.55); const r = v.trailRibbon(1);
    const step = 0.55 * H * 0.7 * Math.SQRT2; for (let i = 1; i < r.length; i += 1) expect(Math.hypot(r[i]!.x - r[i - 1]!.x, r[i]!.y - r[i - 1]!.y)).toBeCloseTo(step, 0);
  });

  it("it is coloured by the damage tier in the palette, and drawn as a closed filled ribbon", () => {
    const tiers = data.trails.tiers as { minPercent: number; color: string; edge: string }[];
    expect(tiers.map((t) => t.color)).toEqual(["CREAM", "SUN", "RUST", "PLUM", "NAVY"]);
    for (const [percent, tier] of [[0, 0], [49, 0], [60, 1], [130, 2], [160, 3], [260, 4], [400, 4]] as const) {
      const { v } = launch(percent, 20); const rec = recordingContext(); v.drawFront(rec.ctx, view);
      expect(rec.fills.has(pal[tiers[tier]!.color]!.toLowerCase()), `${percent}% fills ${tiers[tier]!.color}`).toBe(true);
      expect(rec.log.includes("closePath()") && rec.log.includes("fill()"), "a closed filled ribbon").toBe(true);
      expect(rec.log.filter((l) => l.startsWith("lineTo(")).length, "one edge point per ribbon point, both sides").toBeGreaterThanOrEqual(20);
    }
  });

  it("a real 140 s CPU match with the damage pushed up flies fighters and draws a ribbon of 8+ points at some launch", () => {
    const m = cpuMatch("wren", "hob", 3); const v = new Vfx(); let best = 0;
    for (let i = 0; i < 240 + 60 * 140; i += 1) { const s = m.step(); if (i % 500 === 400) { m.game.debugSet(0, 220); m.game.debugSet(1, 230); } v.consume(s); for (const f of s.fighters) best = Math.max(best, v.trailRibbon(f.slot).length); }
    expect(best, "longest trail ribbon seen").toBeGreaterThanOrEqual(8);
  });
});
