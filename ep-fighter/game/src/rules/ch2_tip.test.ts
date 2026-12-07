// WALL CH2: on every ACTIVE frame of every row of every state, the striking socket (the weapon's tip; an unarmed fighter's striking hand / foot) is inside, or within
// 0.15 H of, an active hitbox of the running engine. The socket is re-derived here from the art's markers (not read from the move table).
import { describe, expect, it } from "vitest";
import MARK from "../game/packArtMarkers.generated.json";
import { ROWS, STATES, AIR_ROWS, packOf, rowOf, setup, start, idle, strikePoint, artOf } from "./ch_choreo";

describe("CH2 the striking socket is inside an active hitbox on every active frame", () => {
  for (const fighter of ["wren", "hob"] as const) for (const w of STATES) {
    it(`${packOf(fighter, w)}: all rows`, () => {
      for (const row of ROWS) {
        const move = rowOf(fighter, w, row), art = artOf(move)!;
        const g = setup(fighter, w, row);
        start(g, row);
        let checked = 0;
        for (let i = 0; i < 400; i += 1) {
          const s = g.step(idle());
          const f = s.fighters[0]!;
          if (!f.currentMove) break;
          const boxes = (g as any).debugActiveHitboxes().filter((b: any) => b.slot === 0); // eslint-disable-line @typescript-eslint/no-explicit-any
          if (!boxes.length) continue;
          const sock = strikePoint(packOf(fighter, w), art.slot, f.artFrame!, art.hits.map((h) => h.art), AIR_ROWS.has(row));
          expect(sock, `${packOf(fighter, w)}/${row} frame ${f.artFrame}: no socket`).toBeTruthy();
          const tip = { x: f.position.x + sock![0], y: f.position.y + sock![1] };
          const best = Math.min(...boxes.map((b: any) => Math.hypot(b.position.x - tip.x, b.position.y - tip.y) - b.radius)); // eslint-disable-line @typescript-eslint/no-explicit-any
          expect(best, `${packOf(fighter, w)}/${row} art frame ${f.artFrame}: socket ${best.toFixed(1)} units outside every hitbox (limit ${0.15 * 88})`).toBeLessThanOrEqual(0.15 * 88);
          checked += 1;
        }
        expect(checked, `${packOf(fighter, w)}/${row} had no active frames`).toBeGreaterThan(0);
      }
    }, 60000);
  }
});

describe("CH2 the unarmed signatures use the art\'s own striking-limb socket (no pixel fallback)", () => {
  it("socketStrike exists on every active frame of the six unarmed signature clips", () => {
    for (const f of ["wren", "hob"]) for (const slot of ["up_smash", "forward_smash", "down_smash"]) {
      const a = (MARK as any)[f][slot]; // eslint-disable-line @typescript-eslint/no-explicit-any
      for (let i = a.active[0]; i <= a.active[1]; i += 1) expect(a.socketStrike?.[i], `${f}/${slot} frame ${i} has no socketStrike`).toBeTruthy();
    }
  });
});
