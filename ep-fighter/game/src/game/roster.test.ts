import { describe, expect, it } from "vitest";
import {
  FIGHTER_IDS,
  OPEN_2D_FIGHTER_IDS,
  OPEN_3D_FIGHTER_IDS,
  OPEN_FIGHTER_IDS,
  ROSTER,
  getFighterDefinition,
} from "./roster";
import { OPEN_FIGHTER_PACKS } from "./generated/openFighterRegistry";

describe("roster", () => {
  it("is generated entirely from open fighter packs", () => {
    const expected3D = OPEN_FIGHTER_PACKS.filter(({ kind }) => kind === "2d" && false).map(({ id }) => id);
    const expected2D = OPEN_FIGHTER_PACKS.filter(({ kind }) => kind === "2d").map(({ id }) => id);
    expect(OPEN_3D_FIGHTER_IDS).toEqual(expected3D);
    expect(OPEN_2D_FIGHTER_IDS).toEqual(expected2D);
    expect(OPEN_FIGHTER_IDS).toEqual(OPEN_FIGHTER_PACKS.map(({ id }) => id));
    expect([...OPEN_FIGHTER_IDS].sort()).toEqual([...expected3D, ...expected2D].sort());
    const orders = OPEN_FIGHTER_PACKS.map(({ order }) => order);
    expect(orders).toEqual([...orders].sort((left, right) => left - right));
    expect(FIGHTER_IDS).toEqual(OPEN_FIGHTER_IDS);
    expect(new Set(FIGHTER_IDS).size).toBe(FIGHTER_IDS.length);
  });

  it.each(FIGHTER_IDS)("provides a complete competitive kit for %s", (id) => {
    const fighter = getFighterDefinition(id);
    expect(fighter).toBe(ROSTER[id]);
    expect(Object.keys(fighter.attacks)).toHaveLength(17);
    expect(fighter.attacks.jab.damage).toBeGreaterThan(0);
    expect(fighter.attacks["dash-attack"].movement?.x).toBeGreaterThan(0);
    expect(fighter.attacks["forward-tilt"].startup).toBeGreaterThan(0);
    expect(fighter.attacks["forward-smash"].chargeable).toBe(true);
    expect(fighter.attacks["neutral-air"].active).toBeGreaterThan(0);
    expect(fighter.fastFallSpeed).toBeGreaterThan(fighter.maxFallSpeed);
    expect(Object.keys(fighter.throws)).toEqual(["forward", "back", "up", "down"]);
  });

});
