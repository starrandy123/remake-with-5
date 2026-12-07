// WALL CH1: every row of every state has its OWN clip (no borrowing): the row's art slot exists in the pack, is not another row's, and resolves to itself.
// Allowed borrows only: back_air = forward_air mirrored (no engine row draws it), roll_back, walk / dash (all outside the 11 rows).
import { describe, expect, it } from "vitest";
import { PACK_DATA, resolvePackSlot } from "../game/packArt";
import { ROWS, STATES, artOf, packOf, rowOf } from "./ch_choreo";

describe("CH1 every row of every state has its own clip", () => {
  for (const fighter of ["wren", "hob"] as const) for (const w of STATES) {
    it(`${packOf(fighter, w)}: 11 rows, 11 distinct own clips`, () => {
      const pack = packOf(fighter, w);
      const slots = ROWS.map((row) => {
        const art = artOf(rowOf(fighter, w, row));
        expect(art, `${pack} ${row} has no art block`).toBeTruthy();
        const slot = art!.slot;
        expect(PACK_DATA.packs[pack]!.slots[slot], `${pack} has no strip for ${slot}`).toBeTruthy();
        expect(resolvePackSlot(pack, slot), `${pack}/${slot} borrows another clip`).toBe(slot);
        expect(art!.frames, `${pack}/${slot} frame count`).toBe(PACK_DATA.packs[pack]!.slots[slot]!.frames);
        return slot;
      });
      expect(new Set(slots).size, `rows share a clip: ${slots}`).toBe(11);
    });
  }
});
