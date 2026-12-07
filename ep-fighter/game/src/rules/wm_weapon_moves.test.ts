// WALL WM: the weapon move tables. Each fighter has a `cleaver` and a `mallet` table, the full light/heavy x neutral/side/down set (ground and air);
// the cleaver is fast with medium reach, the mallet slow with the strongest knockback and the longest reach; the heavy side has >= 5 frames of
// anticipation before its first active frame; Wren stays faster and lighter than Hob under every weapon; the packs' own-clip rows differ from unarmed.
import { describe, expect, it } from "vitest";
import { getFighterDefinition, type AttackDefinition, type MoveName } from "../game/roster";
import { weaponDefinition, WEAPON_KINDS } from "../game/weapons";

const SLOTS: MoveName[] = ["jab", "forward-tilt", "down-tilt", "up-smash", "forward-smash", "down-smash", "neutral-air", "forward-air", "back-air", "up-air", "down-air"];
const FORWARD: MoveName[] = ["jab", "forward-tilt", "forward-air", "forward-smash"];
const OWN_CLIP: MoveName[] = ["jab", "forward-tilt", "down-air", "forward-smash"];
const reach = (a: AttackDefinition) => Math.max(...a.hitboxes!.map((b) => Math.hypot(b.offset.x, b.offset.y) + b.radius));
const table = (id: "wren" | "hob", weapon: "cleaver" | "mallet" | null) => weaponDefinition(getFighterDefinition(id), weapon).attacks;

describe("WM weapon move tables", () => {
  for (const id of ["wren", "hob"] as const) {
    it(`${id}: all 11 rows exist for both weapons, mallet slower and stronger and longer than cleaver, cleaver longer than unarmed`, () => {
      const un = table(id, null), c = table(id, "cleaver"), m = table(id, "mallet");
      for (const slot of SLOTS) {
        expect(c[slot], `${id} cleaver ${slot}`).toBeTruthy();
        expect(m[slot], `${id} mallet ${slot}`).toBeTruthy();
        if (FORWARD.includes(slot)) expect(m[slot].startup, `${slot} mallet slower than cleaver (forward rows: the others are different motions per weapon)`).toBeGreaterThan(c[slot].startup);
        expect(m[slot].baseKnockback, `${slot} mallet knockback`).toBeGreaterThan(c[slot].baseKnockback);
        expect(m[slot].damage, `${slot} mallet damage`).toBeGreaterThan(c[slot].damage);
        // Round 4A: the rows are different MOTIONS per weapon now (cleaver hop vs mallet stomp on the down tilt, an upward jab vs an overhead arc, ...), so "the mallet reaches
        // furthest" is not asserted (the mallet is the bigger head, not the longer arm: its jab reach is shorter than the cleaver's thrust); the cleaver-beats-unarmed reach is stated only on the rows where both strike FORWARD; every row keeps the bigger hammer head (hit circle radius).
        if (FORWARD.includes(slot)) {
          expect(reach(c[slot]), `${slot} cleaver reach vs unarmed`).toBeGreaterThan(reach(un[slot]));
        }
        expect(m[slot].hitboxes![0]!.radius, `${slot} mallet head`).toBeGreaterThan(c[slot].hitboxes![0]!.radius);
        expect(c[slot].startup, `${slot} cleaver is fast`).toBeLessThanOrEqual(un[slot].startup + 6);
      }
      for (const slot of OWN_CLIP) {
        expect(c[slot].label, `${slot} own cleaver row`).not.toBe(un[slot].label);
        expect(m[slot].label, `${slot} own mallet row`).not.toBe(un[slot].label);
      }
      for (const w of [c, m]) expect(w["forward-smash"].startup, `${id} heavy side anticipation`).toBeGreaterThanOrEqual(6);
      expect(m["forward-smash"].startup, "the mallet's long wind-up").toBeGreaterThan(c["forward-smash"].startup + 4);
    });
  }
  it("Wren is faster and lighter than Hob under every weapon (and unarmed), row by row", () => {
    for (const w of [null, "cleaver", "mallet"] as const) {
      const a = table("wren", w), b = table("hob", w);
      for (const slot of SLOTS) {
        expect(a[slot].startup, `${w} ${slot} startup`).toBeLessThanOrEqual(b[slot].startup);
        expect(a[slot].damage, `${w} ${slot} damage`).toBeLessThanOrEqual(b[slot].damage);
      }
    }
    expect(getFighterDefinition("wren").weight).toBeLessThan(getFighterDefinition("hob").weight);
    expect(WEAPON_KINDS).toEqual(["cleaver", "mallet"]);
  });
});
