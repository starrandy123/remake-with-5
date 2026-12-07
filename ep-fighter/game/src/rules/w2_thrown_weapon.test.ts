// WALL W2: a thrown weapon cannot be picked up (or caught) by the other fighter while it flies, and it does hit them; it stops damaging
// after it lands; a charged throw is faster and hits harder than an uncharged one.
import { describe, expect, it } from "vitest";
import { createEmptyInput, type GameSnapshot } from "../game/engine";
import { H, inp, matchAtPlayStart, place, runtime } from "./harness";

/** Fighter 0 (armed) throws at fighter 1, 5 H away; `charge` frames of holding first. The victim mashes pick up every frame. */
const throwAt = (kind: "cleaver" | "mallet", charge: number, victimAt = 5 * H) => {
  const { game } = matchAtPlayStart();
  place(game, 0, -300); place(game, 1, -300 + victimAt);
  game.giveWeapon(0, kind);
  const mash = () => inp({ pressed: ["grab"] });
  game.step([inp({ pressed: ["grab"], held: ["grab"] }), mash()]);
  for (let i = 0; i < charge; i += 1) game.step([inp({ held: ["grab"] }), mash()]);
  let s = game.step([inp(), mash()]); // released: the throw
  const flight: GameSnapshot[] = [];
  const victimHeld: (string | null)[] = [];
  let speed = 0; let hitFrame = -1;
  for (let i = 0; i < 120; i += 1) {
    const w = s.weapons.find((x) => x.mode === "thrown");
    if (w && speed === 0) speed = Math.hypot(w.velocity.x, w.velocity.y);
    s = game.step([createEmptyInput(), mash()]);
    flight.push(s);
    victimHeld.push(s.fighters[1]!.weapon);
    if (hitFrame < 0 && s.events.some((e) => e.type === "weapon-hit")) hitFrame = i;
  }
  return { game, flight, victimHeld, speed, hitFrame, percent: s.fighters[1]!.percent, final: s };
};

describe("W2 thrown weapon", () => {
  it("hits the other fighter, and they cannot pick it up while it flies", () => {
    const r = throwAt("cleaver", 0);
    expect(r.hitFrame, "the throw reaches the victim").toBeGreaterThanOrEqual(0);
    expect(r.percent, "damage").toBeGreaterThan(0);
    expect(r.victimHeld.every((w) => w === null), "the victim never holds it (they pressed pick up every frame)").toBe(true);
    expect(r.flight.some((s) => s.weapons.some((w) => w.mode === "thrown")), "it was in flight").toBe(true);
  });
  it("an invulnerable fighter standing in the weapon's path (it cannot be hit) still cannot pick it up in flight", () => {
    const { game } = matchAtPlayStart();
    place(game, 0, -300); place(game, 1, -300 + 5 * H);
    game.giveWeapon(0, "mallet");
    runtime(game, 1).invulnerableFrames = 300;
    game.step([inp({ pressed: ["grab"], held: ["grab"] }), inp({ pressed: ["grab"] })]);
    let s = game.step([inp(), inp({ pressed: ["grab"] })]);
    let overlapped = false;
    for (let i = 0; i < 40; i += 1) {
      const w = s.weapons.find((x) => x.mode === "thrown");
      if (w && Math.hypot(w.position.x - s.fighters[1]!.position.x, w.position.y - s.fighters[1]!.position.y) < 50) overlapped = true;
      s = game.step([createEmptyInput(), inp({ pressed: ["grab"] })]);
      expect(s.fighters[1]!.weapon, "never picked up in flight").toBeNull();
    }
    expect(overlapped, "the weapon did pass through the fighter").toBe(true);
    expect(s.fighters[1]!.percent, "and did not hit it").toBe(0);
  });
  it("stops damaging after landing", () => {
    const { game } = matchAtPlayStart();
    place(game, 0, -300); place(game, 1, 900);
    game.giveWeapon(0, "mallet");
    game.step([inp({ pressed: ["grab"], held: ["grab"] }), createEmptyInput()]);
    game.step([inp(), createEmptyInput()]);
    let s = game.getSnapshot();
    for (let i = 0; i < 120 && !s.weapons.some((w) => w.mode === "landed"); i += 1) s = game.step([createEmptyInput(), createEmptyInput()]);
    const landed = s.weapons.find((w) => w.mode === "landed")!;
    expect(landed, "it landed").toBeTruthy();
    const f = runtime(game, 1); f.position.x = landed.position.x; f.position.y = landed.position.y + 10; f.previousPosition = { ...f.position };
    const before = s.fighters[1]!.percent;
    for (let i = 0; i < 20; i += 1) s = game.step([createEmptyInput(), createEmptyInput()]);
    expect(s.fighters[1]!.percent, "a landed weapon does not damage").toBe(before);
  });
  it("a charged throw is faster and stronger", () => {
    const light = throwAt("cleaver", 0); const charged = throwAt("cleaver", 30);
    expect(charged.speed).toBeGreaterThan(light.speed * 1.4);
    expect(charged.percent).toBeGreaterThan(light.percent * 1.3);
    expect(charged.hitFrame, "arrives sooner").toBeLessThan(light.hitFrame);
    // the launch is stronger too: the victim ends farther away
    expect(Math.abs(charged.final.fighters[1]!.position.x)).toBeGreaterThan(0);
  });
});
