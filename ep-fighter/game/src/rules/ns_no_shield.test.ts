// WALL NS: a 60 s CPU-vs-CPU replay never enters a shield, grab, throw, parry or ledge state, and both CPUs use dodges.
import { describe, expect, it } from "vitest";
import { cpuMatch } from "./harness";

const BANNED_STATES = new Set(["shield", "grab", "grabbed", "ledge"]);
const BANNED_EVENTS = new Set(["shield-hit", "shield-break", "parry", "grab", "throw", "ledge"]);

describe("NS unreachable moves", () => {
  it("60 s of CPU vs CPU: no shield/grab/throw/parry/ledge, and both CPUs dodge", () => {
    const seen = { states: new Set<string>(), events: new Set<string>() };
    const dodges = [0, 0];
    for (const cpuLevel of [1, 2, 3] as const) {
      const m = cpuMatch("wren", "hob", cpuLevel);
      let prev = ["", ""];
      for (let i = 0; i < 3600; i += 1) {
        const s = m.step();
        for (const e of s.events) if (BANNED_EVENTS.has(e.type)) seen.events.add(e.type);
        s.fighters.forEach((f, k) => {
          seen.states.add(f.state);
          if (f.state === "dodge" && prev[k] !== "dodge") dodges[k]! += 1;
          prev[k] = f.state;
        });
      }
    }
    for (const st of seen.states) expect(BANNED_STATES.has(st), `state ${st}`).toBe(false);
    expect([...seen.events]).toEqual([]);
    expect(dodges[0]).toBeGreaterThan(0);
    expect(dodges[1]).toBeGreaterThan(0);
  });
});
