// WALL FL: the match flow of DESIGN section 2, on the running engine. Both fighters DROP IN from above in the first second and land with the 4 f squash; then 3, 2, 1 at
// 60 f a digit (measured: about 1 s); GO at frame 240; a respawn drops in at top centre and is invulnerable for 2 s; a pick up / throw press during the 4 f pickup is buffered.
import { describe, expect, it } from "vitest";
import { createGame, COUNTDOWN_FRAMES, DROP_IN } from "../game/engine";
import { inp, idle, matchConfig, startedGame, runtime, place, H, matchAtPlayStart } from "./harness";

describe("FL the match flow", () => {
  it("both fighters start in the air above the island, fall, land together at about 1 s, squash 4 f, and stand until GO", () => {
    const g = createGame(matchConfig());
    const first = g.getSnapshot();
    const rest = (g as unknown as { dropRest: { y: number }[] }).dropRest.map((r) => r.y);
    for (const [i, f] of first.fighters.entries()) { expect(f.position.y, `fighter ${i} starts above its place`).toBeGreaterThan(rest[i]! + 3 * H); expect(f.grounded).toBe(false); }
    let landFrame = -1, squash = 0;
    for (let i = 0; i < 120; i += 1) {
      const s = g.step(idle());
      if (landFrame < 0 && s.events.some((e) => e.type === "land")) landFrame = s.frame;
      if (landFrame >= 0 && s.fighters.every((f) => f.state === "crouch")) squash += 1;
      if (i === 20) for (const f of s.fighters) expect(f.position.y, "still falling at 20 f").toBeGreaterThan(rest[0]! + 0.3 * H);
    }
    expect(landFrame, "land frame").toBeGreaterThanOrEqual(DROP_IN.frames - 2); expect(landFrame).toBeLessThanOrEqual(DROP_IN.frames + 2);
    expect(landFrame / 60, "landed by 1.2 s").toBeLessThanOrEqual(1.2);
    expect(squash).toBe(DROP_IN.squashFrames);
    const s = g.getSnapshot();
    for (const [i, f] of s.fighters.entries()) { expect(f.position.y).toBeCloseTo(rest[i]!, 3); expect(f.grounded).toBe(true); }
  });
  it("3 - 2 - 1 are one second apart (60 f), then GO exactly at the end of the countdown", () => {
    const g = createGame(matchConfig());
    const digits: [number, number][] = []; let go = -1;
    for (let i = 0; i < COUNTDOWN_FRAMES + 5; i += 1) {
      const s = g.step(idle());
      for (const e of s.events) { if (e.type === "countdown") digits.push([e.value ?? 0, s.frame]); if (e.type === "match-start") go = s.frame; }
    }
    expect(digits.map((d) => d[0])).toEqual([3, 2, 1]);
    expect(digits[1]![1] - digits[0]![1]).toBe(60); expect(digits[2]![1] - digits[1]![1]).toBe(60);
    expect(Math.abs(go - digits[2]![1] - 60), "GO one second after the 1 (+-1 f)").toBeLessThanOrEqual(1);
    expect(go).toBe(COUNTDOWN_FRAMES);
  });
  it("a KO respawns the fighter at top centre, 5 H above the platform, invulnerable for 2 s (120 f)", () => {
    const g = startedGame("wren", "hob");
    place(g, 1, 0, -1500); runtime(g, 1).grounded = false; runtime(g, 1).supportPlatform = null; // below the blast zone
    let respawned = false, invulnerable = 0, spot: { x: number; y: number } | null = null;
    for (let i = 0; i < 400; i += 1) {
      const s = g.step(idle());
      if (s.events.some((e) => e.type === "respawn" && e.slot === 1)) { respawned = true; spot = { ...s.fighters[1]!.position }; }
      if (respawned && s.fighters[1]!.invulnerableFrames > 0) invulnerable += 1;
    }
    expect(respawned).toBe(true);
    expect(Math.abs(spot!.x)).toBeLessThan(2 * H);
    expect(spot!.y).toBeGreaterThan(4 * H); expect(spot!.y).toBeLessThan(7 * H);
    expect(invulnerable, "invulnerable frames after the respawn").toBeGreaterThanOrEqual(100);
    expect(invulnerable).toBeLessThanOrEqual(125);
  });
  it("a pick up / throw press made during the 4 f pickup state is buffered, not lost", () => {
    const { game } = matchAtPlayStart();
    const f = runtime(game, 0);
    game.plantWeapon("cleaver", f.position.x + 10);
    game.step([inp({ pressed: ["grab"], held: ["grab"] }), inp()]);                       // the pickup starts
    expect(f.itemAction).toBe("pickup"); expect(f.weapon).toBe("cleaver");
    game.step([inp({ pressed: ["grab"], held: ["grab"] }), inp()]);                       // pressed again DURING the pickup state
    for (let i = 0; i < 6; i += 1) game.step([inp({ held: ["grab"] }), inp()]);          // the pickup ends, the button still held
    expect(f.throwCharge, "the buffered press must have started the charge").toBeGreaterThanOrEqual(0);
    const without = matchAtPlayStart(); const w = runtime(without.game, 0);
    without.game.plantWeapon("cleaver", w.position.x + 10);
    without.game.step([inp({ pressed: ["grab"], held: ["grab"] }), inp()]);
    for (let i = 0; i < 6; i += 1) without.game.step([inp({ held: ["grab"] }), inp()]);   // held but never pressed again: no charge
    expect(w.throwCharge, "control: no second press, no charge").toBeLessThan(0);
  });
});
