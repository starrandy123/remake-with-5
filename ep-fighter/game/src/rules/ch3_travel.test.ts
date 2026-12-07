// WALL CH3: a row marked travel / rise / plunge / slide moves the fighter its table distance +-15% (the engine's, measured in the running game), and the clip's own
// in-cell travel (the art's hip_travel_H) stays under 0.3 H.
import { describe, expect, it } from "vitest";
import { PACK_DATA } from "../game/packArt";
import MARK from "../game/packArtMarkers.generated.json";
import { runtime } from "./harness";
import { ROWS, STATES, packOf, rowOf, setup, start, idle, artOf } from "./ch_choreo";

describe("CH3 body travel is the engine's, and the clip stays in its cell", () => {
  it("in-cell hip travel < 0.3 H on every row of every pack", () => {
    for (const [pack, d] of Object.entries(PACK_DATA.packs)) for (const [slot, s] of Object.entries(d.slots)) {
      const t = (MARK as any)[pack]?.[slot]?.hip_travel_H; // eslint-disable-line @typescript-eslint/no-explicit-any
      if (t === undefined) continue;
      const m = Array.isArray(t) ? Math.hypot(t[0], t[1]) : Math.abs(t);
      expect(m, `${pack}/${slot} hip travel ${m} H`).toBeLessThan(0.3);
    }
  });
  for (const fighter of ["wren", "hob"] as const) for (const w of STATES) {
    it(`${packOf(fighter, w)}: travel rows move the table distance +-15%`, () => {
      let rows = 0;
      for (const row of ROWS) {
        const art = artOf(rowOf(fighter, w, row))!;
        const g = setup(fighter, w, row);
        const f = runtime(g, 0);
        start(g, row);
        if (art.pound) {
          // the plunge: its speed over the loop's frames equals the table's y (H) within 15%
          let v = 0;
          for (let i = 0; i < 60 && f.action; i += 1) { g.step(idle()); if (f.action?.poundPhase === "plunge") { v = -f.velocity.y; break; } }
          const per = v * (1 / 60) * 1; // units per frame
          expect(Math.abs(per / art.pound.plungeUnitsPerFrame - 1), `${packOf(fighter, w)}/${row} plunge ${per} vs ${art.pound.plungeUnitsPerFrame}`).toBeLessThan(0.15);
          rows += 1; continue;
        }
        if (!art.travel) continue;
        let p0: { x: number; y: number } | null = null, p1: { x: number; y: number } | null = null;
        for (let i = 0; i < 400 && f.action; i += 1) {
          const before = { ...f.position };
          g.step(idle());
          if (!f.action) break;
          if (!p0 && f.action.frame >= art.travel.from) p0 = before;
          if (f.action.frame >= art.travel.to) { p1 = { ...f.position }; break; }
        }
        expect(p0 && p1, `${packOf(fighter, w)}/${row} never reached its travel window`).toBeTruthy();
        const dx = p1!.x - p0!.x, dy = p1!.y - p0!.y;
        if (art.travel.x) expect(Math.abs(dx / art.travel.x - 1), `${packOf(fighter, w)}/${row} dx ${dx.toFixed(1)} vs ${art.travel.x}`).toBeLessThan(0.15);
        if (art.travel.y) expect(Math.abs(dy / art.travel.y - 1), `${packOf(fighter, w)}/${row} dy ${dy.toFixed(1)} vs ${art.travel.y}`).toBeLessThan(0.15);
        rows += 1;
      }
      expect(rows).toBeGreaterThan(3);
    }, 60000);
  }
});
