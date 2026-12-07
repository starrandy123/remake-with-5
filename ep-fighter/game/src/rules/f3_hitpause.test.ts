// WALL F3: hit-pause exists on every hit row and is longer on heavies than on lights; and a real hit freezes the victim that long.
import { describe, expect, it } from "vitest";
import { getFighterDefinition, type MoveName } from "../game/roster";
import { weaponDefinition } from "../game/weapons";
import { inp, startedGame, place } from "./harness";

const LIGHT: MoveName[] = ["jab", "forward-tilt", "down-tilt", "neutral-air", "forward-air", "back-air"];
const HEAVY: MoveName[] = ["up-smash", "forward-smash", "down-smash", "up-air", "down-air"];

describe("F3 hit-pause", () => {
  for (const id of ["wren", "hob"] as const) {
    it(`${id}: every row has hit-pause, heavies longer than lights`, () => {
      const attacks = getFighterDefinition(id).attacks;
      for (const m of [...LIGHT, ...HEAVY]) expect(attacks[m].hitstop, `${id} ${m}`).toBeGreaterThan(0);
      const maxLight = Math.max(...LIGHT.map((m) => attacks[m].hitstop));
      for (const m of HEAVY) expect(attacks[m].hitstop, `${id} ${m} vs lights`).toBeGreaterThan(maxLight);
    });
  }
  for (const id of ["wren", "hob"] as const) {
    for (const weapon of ["cleaver", "mallet"] as const) {
      it(`${id} ${weapon}: every row has hit-pause, heavies longer than lights`, () => {
        const attacks = weaponDefinition(getFighterDefinition(id), weapon).attacks;
        for (const m of [...LIGHT, ...HEAVY]) expect(attacks[m].hitstop, `${id} ${weapon} ${m}`).toBeGreaterThan(0);
        const maxLight = Math.max(...LIGHT.map((m) => attacks[m].hitstop));
        for (const m of HEAVY) expect(attacks[m].hitstop, `${id} ${weapon} ${m} vs lights`).toBeGreaterThan(maxLight);
      });
    }
  }
  it("a landed jab pauses the victim for its row's frames (tint flag), a heavy longer", () => {
    const tintFrames = (pressed: "attack" | "special", x: number): number => {
      const g = startedGame("hob", "wren");
      place(g, 0, -50); place(g, 1, 0);
      let n = 0;
      for (let i = 0; i < 60; i += 1) {
        const s = g.step([inp({ pressed: i === 0 ? [pressed] : [], x }), inp()]);
        if (s.fighters[1]!.hitTint) n += 1;
      }
      return n;
    };
    const light = tintFrames("attack", 0);
    const heavy = tintFrames("special", 1);
    expect(light).toBeGreaterThan(0);
    expect(heavy).toBeGreaterThan(light);
  });
});
