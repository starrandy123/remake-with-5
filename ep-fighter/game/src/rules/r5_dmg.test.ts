// WALL DMG (round 5): each hit index of a move lands at most once per target per move instance; damage never decreases except at a respawn;
// no fighter gains more than 60 % in any 60 frames. Three pinned 120 s CPU replays (unarmed / cleaver / mallet). The log summary goes to node_modules/.cache/dmg_log.txt.
import { describe, expect, it } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { cpuMatch } from "./harness";

describe("DMG damage rate", () => {
  it("a hit index lands once per target per move; damage never falls except at a respawn; <= 60 gained in 60 frames", () => {
    const problems: string[] = []; const summary: string[] = [];
    for (const pin of [null, "cleaver", "mallet"] as const) {
      const m = cpuMatch("wren", "hob", 2);
      const g = m.game as any; // eslint-disable-line @typescript-eslint/no-explicit-any
      const ids = new WeakMap<object, number>(); let nextId = 1; const landed = new Set<string>(); let hits = 0;
      const orig = g.resolveAttackHit.bind(g);
      g.resolveAttackHit = (attacker: any, target: any, move: any, name: string, ...rest: unknown[]) => { // eslint-disable-line @typescript-eslint/no-explicit-any
        const a = attacker.action;
        if (a && rest[2] === "melee") {
          if (!ids.has(a)) ids.set(a, nextId++);
          const key = `${ids.get(a)}:${attacker.slot}->${target.slot}:${name}:strike${a.lastStrike}`;
          hits += 1;
          if (a.lastStrike >= 0 && landed.has(key)) problems.push(`pin ${pin} frame ${g.frame}: ${key} landed twice`);
          landed.add(key);
        }
        return orig(attacker, target, move, name, ...rest);
      };
      const hist: number[][] = [[], []]; let prev = [0, 0]; let prevStocks = [3, 3]; let maxGain = 0; let drops = 0;
      for (let i = 0; i < 7600; i += 1) {
        if (pin !== undefined) for (const s of [0, 1] as const) if (g.fighters[s].weapon !== pin) m.game.giveWeapon(s, pin);
        const s = m.step();
        s.fighters.forEach((f, k) => {
          const respawned = f.stocks < prevStocks[k]! || f.state === "ko" || f.percent === 0;
          if (f.percent < prev[k]! - 1e-6 && !respawned) { drops += 1; problems.push(`pin ${pin} frame ${s.frame}: fighter ${k} damage fell ${prev[k]!.toFixed(1)} -> ${f.percent.toFixed(1)}`); }
          hist[k]!.push(respawned ? 0 : f.percent - prev[k]!); if (hist[k]!.length > 60) hist[k]!.shift();
          const gain = hist[k]!.reduce((x, y) => x + y, 0); if (gain > maxGain) maxGain = gain;
          if (gain > 60) problems.push(`pin ${pin} frame ${s.frame}: fighter ${k} gained ${gain.toFixed(1)} in 60 frames`);
          prev[k] = f.percent; prevStocks[k] = f.stocks;
        });
      }
      summary.push(`pin ${pin}: ${hits} melee hits, max gain in 60 f = ${maxGain.toFixed(1)}, drops = ${drops}`);
    }
    mkdirSync("node_modules/.cache", { recursive: true });
    writeFileSync("node_modules/.cache/dmg_log.txt", summary.join("\n") + "\n");
    expect(problems.slice(0, 5), problems.slice(0, 5).join(" | ")).toEqual([]);
  }, 240000);
});
