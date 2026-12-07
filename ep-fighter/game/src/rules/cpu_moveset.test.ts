// WALL CPU (round 4A): in a 120 s CPU vs CPU replay with weapons spawning, every slot (art slot) fires at least once, per fighter, and every pack
// in play fires at least its light rows; the counts are written to node_modules/.cache/cpu_slot_counts.txt (the report's table).
import { describe, expect, it } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { cpuMatch } from "./harness";

export const SLOTS = ["jab", "forward_tilt", "down_tilt", "up_smash", "forward_smash", "down_smash", "neutral_air", "forward_air", "down_air", "up_special", "down_special"];
export const replayCounts = (level: 1 | 2 | 3 = 2, pin: "cleaver" | "mallet" | null | undefined = undefined) => {
  const m = cpuMatch("wren", "hob", level);
  const bySlot: Record<string, number> = {}; const byPack: Record<string, Record<string, number>> = {};
  const events: Record<string, number> = {};
  for (let i = 0; i < 7200 + 400; i += 1) {
    if (pin !== undefined) for (const slot of [0, 1] as const) if ((m.game as any).fighters[slot].weapon !== pin) m.game.giveWeapon(slot, pin); // eslint-disable-line @typescript-eslint/no-explicit-any
    const s = m.step();
    for (const e of s.events) {
      events[e.type] = (events[e.type] ?? 0) + 1;
      if (e.type === "attack" && e.artSlot && e.pack) { bySlot[e.artSlot] = (bySlot[e.artSlot] ?? 0) + 1; (byPack[e.pack] ??= {})[e.artSlot] = (byPack[e.pack]![e.artSlot] ?? 0) + 1; }
    }
  }
  return { bySlot, byPack, events };
};
describe("CPU the CPU uses the whole moveset", () => {
  it("120 s CPU vs CPU with weapons spawning: every slot fires; the new events fire", () => {
    const r = replayCounts();
    mkdirSync("node_modules/.cache", { recursive: true });
    writeFileSync("node_modules/.cache/cpu_slot_counts.txt", JSON.stringify(r, null, 1));
    for (const slot of SLOTS) expect(r.bySlot[slot] ?? 0, `slot ${slot} never fired: ${JSON.stringify(r.bySlot)}`).toBeGreaterThan(0);
    // per fighter (its three weapon states together): every slot fires at least once; the per-pack table is in the cache file
    for (const f of ["wren", "hob"]) for (const slot of SLOTS) {
      const n = Object.entries(r.byPack).filter(([p]) => p === f || p.startsWith(`${f}-`)).reduce((a, [, c]) => a + (c[slot] ?? 0), 0);
      expect(n, `${f}/${slot}`).toBeGreaterThan(0);
    }
    for (const ev of ["recovery", "chase-dodge", "pound-land"]) expect(r.events[ev] ?? 0, `${ev} never fired: ${JSON.stringify(r.events)}`).toBeGreaterThan(0);
  }, 120000);
});

describe("CPU per pack", () => {
  // three deterministic replays, each fighter's weapon state pinned per run (unarmed / cleaver / mallet): every one of the 11 slots of every one of the 6 packs fires
  it("every slot of every pack fires in its replay", () => {
    const misses: string[] = []; const table: Record<string, Record<string, number>> = {};
    for (const pin of [null, "cleaver", "mallet"] as const) {
      const r = replayCounts(2, pin);
      for (const f of ["wren", "hob"]) { const pack = pin ? `${f}-${pin}` : f; table[pack] = r.byPack[pack] ?? {}; for (const slot of SLOTS) if (!(table[pack]![slot] > 0)) misses.push(`${pack}/${slot}`); }
    }
    writeFileSync("node_modules/.cache/cpu_pack_counts.txt", JSON.stringify(table));
    expect(misses, `slots that never fired: ${misses.join(", ")}`).toEqual([]);
  }, 240000);
});
