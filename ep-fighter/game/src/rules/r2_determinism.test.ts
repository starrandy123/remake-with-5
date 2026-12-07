// WALL R2: determinism. A 1,800-frame input script, run twice, gives the same state hash (a Math.random in the sim breaks it).
import { describe, expect, it } from "vitest";
import type { ActionName } from "../game/contracts";
import { createGame } from "../game/engine";
import { cpuMatch, inp, matchConfig, stateHash, type Game } from "./harness";

/** A fixed pseudo-random input script (an LCG, never Math.random). */
const script = (seed: number) => {
  let x = seed >>> 0;
  const next = () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 4294967296; };
  return () => {
    const mk = () => {
      const pressed: ActionName[] = [];
      const r = next();
      if (r < 0.04) pressed.push("jump"); else if (r < 0.08) pressed.push("attack"); else if (r < 0.11) pressed.push("special"); else if (r < 0.14) pressed.push("dodge");
      return inp({ pressed, x: next() < 0.4 ? -1 : next() < 0.6 ? 1 : 0, y: next() < 0.15 ? -1 : 0 });
    };
    return [mk(), mk()] as [ReturnType<typeof inp>, ReturnType<typeof inp>];
  };
};
const run = (cpu: boolean): string => {
  let hash = "";
  if (cpu) {
    const m = cpuMatch("wren", "hob", 3);
    for (let i = 0; i < 1800; i += 1) hash = stateHash(m.step());
    return hash;
  }
  const g: Game = createGame(matchConfig("wren", "hob", false));
  const frames = script(12345);
  for (let i = 0; i < 1800; i += 1) hash = stateHash(g.step(frames()));
  return hash;
};

describe("R2 determinism", () => {
  it("scripted inputs: two runs, one hash", () => { expect(run(false)).toBe(run(false)); });
  it("CPU vs CPU: two runs, one hash", () => { expect(run(true)).toBe(run(true)); });
});
