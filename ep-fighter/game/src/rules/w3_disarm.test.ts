// WALL W3: the disarm rule. A fighter drops its weapon when X x Y >= 1: X = damage taken while holding it / 70, Y = the hit's force / 65
// (force unit: 0.005 H per frame of launch speed, see weapons.json). Just under 1 keeps it, at or over drops it; a pickup resets X.
import { describe, expect, it } from "vitest";
import { launchSpeedHPerFrame } from "../game/feel";
import { disarmProduct, hitForce } from "../game/weapons";
import { createEmptyInput } from "../game/engine";
import { matchAtPlayStart, runtime, inp, place } from "./harness";

const DAMAGE = 12; const BASE = 22; const GROWTH = 10;
/** Hits fighter 1 (holding a cleaver, having already taken `before` damage while holding) with one real launch; returns whether it still holds it. */
const holdsAfter = (before: number) => {
  const { game } = matchAtPlayStart();
  game.giveWeapon(1, "cleaver");
  const victim = runtime(game, 1); const attacker = runtime(game, 0);
  victim.weaponDamage = before;
  (game as unknown as { applyLaunch: (...a: unknown[]) => void }).applyLaunch(victim, attacker, DAMAGE, 40, BASE, GROWTH, 20, createEmptyInput());
  return game.getSnapshot().fighters[1]!.weapon !== null;
};
/** The damage held so far that makes the product exactly `target` for that hit. */
const beforeFor = (target: number) => {
  const force = hitForce(launchSpeedHPerFrame(DAMAGE, BASE, GROWTH));
  return target * 70 * 65 / force - DAMAGE;
};

describe("W3 disarm", () => {
  it("the product is X x Y with X = damage/70 and Y = force/65", () => {
    expect(disarmProduct(70, 65)).toBe(1);
    expect(disarmProduct(35, 65)).toBeCloseTo(0.5, 10);
    expect(disarmProduct(70, 32.5)).toBeCloseTo(0.5, 10);
  });
  it("just under 1 keeps the weapon, at 1 and over drops it (on the running engine)", () => {
    expect(holdsAfter(beforeFor(0.97))).toBe(true);
    expect(holdsAfter(beforeFor(0.995))).toBe(true);
    expect(holdsAfter(beforeFor(1.005))).toBe(false);
    expect(holdsAfter(beforeFor(1.5))).toBe(false);
  });
  it("a dropped weapon falls to the ground as a pickup, and a pickup resets the count", () => {
    const { game } = matchAtPlayStart();
    game.giveWeapon(1, "mallet");
    const victim = runtime(game, 1); victim.weaponDamage = beforeFor(2);
    place(game, 1, 0);
    (game as unknown as { applyLaunch: (...a: unknown[]) => void }).applyLaunch(victim, runtime(game, 0), DAMAGE, 40, BASE, GROWTH, 20, createEmptyInput());
    let s = game.getSnapshot();
    expect(s.fighters[1]!.weapon).toBeNull();
    expect(s.events.some((e) => e.type === "weapon-disarm")).toBe(true);
    for (let i = 0; i < 90 && !s.weapons.some((w) => w.mode === "ground"); i += 1) s = game.step([createEmptyInput(), createEmptyInput()]);
    expect(s.weapons.some((w) => w.mode === "ground" && w.kind === "mallet")).toBe(true);
    // fighter 0 picks it up: its count starts from 0
    const w = s.weapons.find((x) => x.mode === "ground")!;
    const f0 = runtime(game, 0); f0.position = { x: w.position.x, y: w.position.y + 20 }; f0.previousPosition = { ...f0.position }; f0.grounded = true;
    game.step([inp({ pressed: ["grab"] }), createEmptyInput()]);
    expect(runtime(game, 0).weapon).toBe("mallet");
    expect(runtime(game, 0).weaponDamage).toBe(0);
  });
});
