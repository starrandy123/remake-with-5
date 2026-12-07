// WALL PS: the render pack and the move table follow the weapon in hand: pickup -> `<fighter>-<weapon>`, throw and disarm -> `<fighter>`.
import { describe, expect, it } from "vitest";
import { createEmptyInput } from "../game/engine";
import { getFighterDefinition } from "../game/roster";
import { weaponDefinition } from "../game/weapons";
import { atlasRootFor, renderPackId } from "../game/fighterVisuals";
import { inp, matchAtPlayStart, place, runtime } from "./harness";

describe("PS the pack swap", () => {
  it("renderPackId / atlasRootFor name the six packs", () => {
    expect(["wren", "hob"].flatMap((f) => [renderPackId(f), renderPackId(f, "cleaver"), renderPackId(f, "mallet")]))
      .toEqual(["wren", "wren-cleaver", "wren-mallet", "hob", "hob-cleaver", "hob-mallet"]);
    expect(atlasRootFor("wren", "mallet")).toMatch(/characters\/open\/wren-mallet$/);
  });
  it("pickup, throw and disarm switch the pack and the move table together", () => {
    const { game } = matchAtPlayStart("hob", "wren");
    const w = game.plantWeapon("mallet", 0);
    expect(w).toBeGreaterThan(0);
    const f = runtime(game, 0);
    place(game, 0, 0);
    const unarmedStartup = getFighterDefinition("hob").attacks["forward-smash"].startup;
    expect(game.getSnapshot().fighters[0]!.renderPack).toBe("hob");
    game.step([inp({ pressed: ["grab"] }), createEmptyInput()]);
    let s = game.getSnapshot();
    expect(s.fighters[0]!.weapon).toBe("mallet");
    expect(s.fighters[0]!.renderPack).toBe("hob-mallet");
    expect(f.definition.attacks["forward-smash"].startup, "move table switched with the pack").toBeGreaterThan(unarmedStartup);
    expect(s.fighters[0]!.itemAction, "4 frame pickup state").toBe("pickup");
    for (let i = 0; i < 4; i += 1) game.step([createEmptyInput(), createEmptyInput()]); // the 4 frame pickup state ends
    // throw: hold, release
    for (let i = 0; i < 6; i += 1) game.step([inp({ held: ["grab"], pressed: i === 0 ? ["grab"] : [] }), createEmptyInput()]);
    expect(game.getSnapshot().fighters[0]!.throwCharge).toBeGreaterThan(0);
    s = game.step([createEmptyInput(), createEmptyInput()]);
    expect(s.fighters[0]!.weapon).toBeNull();
    expect(s.fighters[0]!.renderPack).toBe("hob");
    expect(f.definition.attacks["forward-smash"].startup).toBe(unarmedStartup);
    // disarm
    game.giveWeapon(1, "cleaver");
    expect(game.getSnapshot().fighters[1]!.renderPack).toBe("wren-cleaver");
    runtime(game, 1).weaponDamage = 1e6;
    (game as unknown as { applyLaunch: (...a: unknown[]) => void }).applyLaunch(runtime(game, 1), runtime(game, 0), 5, 40, 20, 8, 12, createEmptyInput());
    expect(game.getSnapshot().fighters[1]!.renderPack).toBe("wren");
    expect(runtime(game, 1).definition).toBe(weaponDefinition(runtime(game, 1).baseDefinition, null));
  });
});
