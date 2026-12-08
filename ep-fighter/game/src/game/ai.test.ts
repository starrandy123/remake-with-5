import { describe, expect, it } from "vitest";
import type { MatchConfig } from "./contracts";
import {
  AI_DIFFICULTIES,
  createCpuController,
} from "./ai";
import { createGame } from "./engine";
import { DEFAULT_STAGE_ID } from "./stages";

const config: MatchConfig = {
  players: [
    { fighter: "wren", skin: "00", name: "CPU", slot: 0, cpu: true, cpuLevel: 3 },
    { fighter: "hob", skin: "00", name: "P2", slot: 1, cpu: false, cpuLevel: 1 },
  ],
  stocks: 3,
  items: false,
  itemFrequency: "medium",
  stage: DEFAULT_STAGE_ID,
};

describe("CpuController", () => {
  it("differentiates the reaction times of all three levels", () => {
    expect(AI_DIFFICULTIES[3].reactionFrames[1]).toBeLessThan(
      AI_DIFFICULTIES[1].reactionFrames[0],
    );
    expect(AI_DIFFICULTIES[3].mistakeChance).toBeLessThan(AI_DIFFICULTIES[2].mistakeChance);
    expect(AI_DIFFICULTIES[3].defendChance).toBeGreaterThan(AI_DIFFICULTIES[1].defendChance);
  });

  it("walks out of a warning or live hazard zone, away from its centre", () => {
    const game = createGame(config, {
      countdownFrames: 0,
      spawnPositions: [{ x: -30, y: 60 }, { x: 400, y: 60 }],
    });
    const base = game.step([createCpuController(0, 3).next(game.getSnapshot()), createCpuController(1, 1).next(game.getSnapshot())]);
    const withHazard = (state: "idle" | "warning" | "active") => ({
      ...base,
      phase: "playing" as const,
      stage: {
        ...base.stage,
        hazards: [{ id: "gate", area: { x: 0, y: 60, width: 60, height: 120 }, color: "#ff3b3b", state, progress: 0 }],
      },
    });
    // Left of the zone's centre: escape to the left.
    expect(createCpuController(0, 3).next(withHazard("warning")).direction.x).toBe(-1);
    expect(createCpuController(0, 1).next(withHazard("active")).direction.x).toBe(-1);
    // Level 1 does not read the warning yet; nobody reacts to an idle zone.
    const relaxed = createCpuController(0, 1, 7).next(withHazard("warning"));
    const unaware = createCpuController(0, 1, 7).next(withHazard("idle"));
    expect(relaxed.direction).toEqual(unaware.direction);
  });

  it("does not flee a hazard off the edge of the stage", () => {
    // Default stage: the main platform spans x -710 to 710.
    const game = createGame(config, {
      countdownFrames: 0,
      spawnPositions: [{ x: -650, y: 60 }, { x: 400, y: 60 }],
    });
    const base = game.step([createCpuController(0, 3).next(game.getSnapshot()), createCpuController(1, 1).next(game.getSnapshot())]);
    const near = (state: "idle" | "active") => ({
      ...base,
      phase: "playing" as const,
      stage: {
        ...base.stage,
        hazards: [{ id: "edge", area: { x: -600, y: 60, width: 60, height: 120 }, color: "#ff3b3b", state, progress: 0 }],
      },
    });
    // Running left would leave the stage: the CPU plays on instead of fleeing.
    expect(createCpuController(0, 3, 9).next(near("active")).direction)
      .toEqual(createCpuController(0, 3, 9).next(near("idle")).direction);
  });



  it("produces an autonomous duel that lands a hit", () => {
    const versusConfig: MatchConfig = {
      ...config,
      players: [
        { ...config.players[0], name: "CPU 1" },
        { ...config.players[1], cpu: true, cpuLevel: 3, name: "CPU 2" },
      ],
    };
    const game = createGame(versusConfig, { countdownFrames: 0, seed: 7 });
    const first = createCpuController(0, 3, 11);
    const second = createCpuController(1, 3, 29);
    let hitCount = 0;
    for (let frame = 0; frame < 1_800 && hitCount === 0; frame += 1) {
      const before = game.getSnapshot();
      const snapshot = game.step([first.next(before), second.next(before)]);
      hitCount += snapshot.events.filter((event) => event.type === "hit").length;
    }
    expect(hitCount).toBeGreaterThan(0);
  });
});

describe("CpuController against a player who stands still (phone walk, 7 Dec)", () => {
  const idle = () => ({ held: new Set<never>(), pressed: new Set<never>(), released: new Set<never>(), direction: { x: 0, y: 0 } });
  for (const level of [1, 2, 3] as const) {
    for (const seed of [1, 7, 42]) {
      it(`level ${level} (seed ${seed}) lands a hit on an idle player within 10 s of game time`, () => {
        const still: MatchConfig = {
          ...config,
          players: [
            { fighter: "wren", skin: "00", name: "P1", slot: 0, cpu: false, cpuLevel: 1 },
            { fighter: "hob", skin: "00", name: "CPU", slot: 1, cpu: true, cpuLevel: level },
          ],
        };
        const game = createGame(still, { countdownFrames: 0, seed });
        const cpu = createCpuController(1, level, seed);
        let damage = 0;
        for (let frame = 0; frame < 600 && damage === 0; frame += 1) {
          const snapshot = game.step([idle(), cpu.next(game.getSnapshot())]);
          damage = snapshot.fighters[0].percent;
        }
        expect(damage).toBeGreaterThan(0);
      });
    }
  }
});

describe("a still player is fought to the end (phone walk, 7 Dec: the CPU hovered for 90 s, then 5 min)", () => {
  const idle = () => ({ held: new Set<never>(), pressed: new Set<never>(), released: new Set<never>(), direction: { x: 0, y: 0 } });
  it("with items on, the CPU is never left standing wedged: every seeded match against an idle player finishes inside 5 minutes of game time", () => {
    const unfinished: string[] = [];
    for (let seed = 1; seed <= 24; seed += 1) {
      const wedge: MatchConfig = {
        ...config,
        items: true,
        players: [
          { fighter: "wren", skin: "00", name: "P1", slot: 0, cpu: false, cpuLevel: 1 },
          { fighter: "hob", skin: "00", name: "CPU", slot: 1, cpu: true, cpuLevel: 2 },
        ],
      };
      const game = createGame(wedge, { countdownFrames: 0, seed });
      const cpu = createCpuController(1, 2, seed * 7_919);
      let finished = false;
      let last = "";
      let stillFrames = 0;
      let longestStill = 0;
      for (let frame = 0; frame < 18_000 && !finished; frame += 1) {
        const snapshot = game.step([idle(), cpu.next(game.getSnapshot())]);
        finished = snapshot.phase === "finished";
        const me = snapshot.fighters[1];
        const key = `${me.position.x}|${me.position.y}|${me.state}`;
        stillFrames = key === last ? stillFrames + 1 : 0;
        last = key;
        longestStill = Math.max(longestStill, stillFrames);
      }
      // a body that stands in one state at one spot for 10 s while the match runs is wedged, not "thinking"
      if (!finished || longestStill >= 600) unfinished.push(`seed ${seed}: finished=${finished} longestStill=${longestStill}`);
    }
    expect(unfinished).toEqual([]);
  });
});
