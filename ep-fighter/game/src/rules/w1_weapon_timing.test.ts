// WALL W1: weapon timing. The first weapon (the cleaver) plants at the stage centre at 2.0 s of play; spawns alternate cleaver / mallet at
// 8-14 s intervals (seeded); a ground weapon lives 30 s and blinks for its last 2.5 s; a thrown weapon can be picked up again by its thrower
// for 11 frames after it lands (not by the other fighter) and vanishes 10 frames after that.
import { describe, expect, it } from "vitest";
import { createEmptyInput } from "../game/engine";
import { idle, inp, matchAtPlayStart, place, runtime } from "./harness";

describe("W1 weapon timing", () => {
  it("first plant at 2.0 s at the centre, then alternating cleaver / mallet every 8-14 s", () => {
    const { game, p0 } = matchAtPlayStart();
    const lands: { kind: string; at: number; x: number }[] = [];
    const spawns: { kind: string; x: number }[] = [];
    for (let i = 0; i < 90 * 60; i += 1) {
      const s = game.step(idle());
      for (const e of s.events) {
        if (e.type === "weapon-land") lands.push({ kind: e.weapon!, at: e.frame - p0, x: e.position!.x });
        if (e.type === "weapon-spawn") spawns.push({ kind: e.weapon!, x: e.position!.x });
      }
      // somebody always picks the weapon up (the test removes it), so the cap on weapons on the ground never holds the schedule
      (game as unknown as { weapons: unknown[] }).weapons = (game as unknown as { weapons: { mode: string }[] }).weapons.filter((w) => w.mode !== "ground");
    }
    expect(lands.length).toBeGreaterThanOrEqual(6);
    expect(lands[0]!.kind).toBe("cleaver");
    expect(lands[0]!.x).toBe(0);
    expect(Math.abs(lands[0]!.at - 120), `first plant at ${lands[0]!.at} f`).toBeLessThanOrEqual(2);
    lands.forEach((l, i) => expect(l.kind, `weapon ${i}`).toBe(i % 2 === 0 ? "cleaver" : "mallet"));
    for (let i = 1; i < lands.length; i += 1) {
      const gap = lands[i]!.at - lands[i - 1]!.at;
      expect(gap, `gap ${i}`).toBeGreaterThanOrEqual(8 * 60 - 1);
      expect(gap, `gap ${i}`).toBeLessThanOrEqual(14 * 60 + 1);
    }
    expect(new Set(lands.slice(1).map((l) => l.x)).size, "later spawns use the centre or a soft platform").toBeGreaterThan(1);
  });

  it("a ground weapon lives 30 s and blinks for its last 2.5 s", () => {
    const { game } = matchAtPlayStart();
    let landFrame = -1; let blinkFrame = -1; let vanishFrame = -1; let seenBeforeBlink = false;
    for (let i = 0; i < 40 * 60 && vanishFrame < 0; i += 1) {
      const s = game.step(idle());
      for (const e of s.events) {
        if (e.type === "weapon-land" && landFrame < 0) landFrame = e.frame;
        if (e.type === "weapon-vanish" && landFrame >= 0 && vanishFrame < 0) vanishFrame = e.frame;
      }
      const w = s.weapons.find((x) => x.mode === "ground");
      if (w && landFrame >= 0 && blinkFrame < 0) { if (w.blinking) blinkFrame = s.frame; else seenBeforeBlink = true; }
    }
    expect(seenBeforeBlink).toBe(true);
    expect(vanishFrame - landFrame, "life").toBeGreaterThanOrEqual(30 * 60 - 1);
    expect(vanishFrame - landFrame, "life").toBeLessThanOrEqual(30 * 60 + 1);
    expect(vanishFrame - blinkFrame, "blink span").toBeGreaterThanOrEqual(2.5 * 60 - 1);
    expect(vanishFrame - blinkFrame, "blink span").toBeLessThanOrEqual(2.5 * 60 + 1);
  });

  /** Fighter 0 throws a cleaver; returns the game when it has just landed (mode "landed", age 0). */
  const throwAndLand = () => {
    const { game } = matchAtPlayStart();
    place(game, 0, -300); place(game, 1, 600);
    game.giveWeapon(0, "cleaver");
    game.step([inp({ pressed: ["grab"], held: ["grab"] }), createEmptyInput()]);
    game.step([inp(), createEmptyInput()]); // released: thrown
    let s = game.getSnapshot();
    for (let i = 0; i < 200 && !s.weapons.some((w) => w.mode === "landed"); i += 1) {
      // keep the other fighter out of the way (it is not what this test measures)
      place(game, 1, 1700, 400); runtime(game, 1).velocity = { x: 0, y: 0 };
      s = game.step(idle());
    }
    return { game, landing: s.weapons.find((w) => w.mode === "landed")! };
  };
  /** After landing, the thrower (or the other fighter) presses pick up with the weapon `after` frames after landing. */
  const pickAfter = (after: number, who: 0 | 1) => {
    const { game, landing } = throwAndLand();
    for (let i = 1; i < after; i += 1) game.step(idle());
    const f = runtime(game, who);
    f.position.x = landing.position.x; f.position.y = landing.position.y + 20; f.previousPosition.x = f.position.x; f.previousPosition.y = f.position.y;
    f.velocity = { x: 0, y: 0 };
    const pressed = who === 0 ? [inp({ pressed: ["grab"] }), createEmptyInput()] as const : [createEmptyInput(), inp({ pressed: ["grab"] })] as const;
    const s = game.step([pressed[0], pressed[1]]);
    return s.fighters[who]!.weapon;
  };
  it("the thrower may pick it up again for 11 frames after it lands, not the 12th", () => {
    expect(pickAfter(11, 0)).toBe("cleaver");
    expect(pickAfter(12, 0)).toBeNull();
  });
  it("the other fighter cannot pick a landed throw up at all", () => {
    expect(pickAfter(1, 1)).toBeNull();
  });
  it("a landed throw vanishes 10 frames after the re-pick window (21 frames after landing)", () => {
    const { game } = throwAndLand();
    let gone = -1;
    for (let i = 1; i <= 40 && gone < 0; i += 1) {
      const s = game.step(idle());
      if (!s.weapons.some((w) => w.mode === "landed")) gone = i;
    }
    expect(gone).toBe(21);
  });
});
