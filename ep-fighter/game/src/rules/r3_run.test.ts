// WALL RUN: the run loop's frames per metre match the art builder's stride (frames.json stride_H) within 10%, for both fighters and every weapon pack, measured on
// the running engine: a fighter runs flat out, and the cursor advance the renderer uses (runCursorAdvance, called by characterAssets.frameIndexFor) is summed over the ground covered.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { inp, startedGame, runtime, place, H } from "./harness";
import { runCursorAdvance } from "../game/packArt";

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ART = resolve(SRC, "../../art");

const runFlatOut = (fighter: "wren" | "hob", pack: string) => {
  const g = startedGame(fighter, fighter === "wren" ? "hob" : "wren");
  place(g, 0, -600); place(g, 1, 700);
  let frames = 0, dist = 0, last = runtime(g, 0).position.x;
  for (let i = 0; i < 100; i += 1) {
    const s = g.step([inp({ x: 1, held: ["right"] }), inp()]);
    const f = s.fighters[0]!;
    const dx = f.position.x - last; last = f.position.x;
    if (i > 40 && f.grounded && f.state === "run") { frames += runCursorAdvance(pack, dx); dist += Math.abs(dx); }
  }
  return { frames, dist };
};

describe("RUN feet never slide", () => {
  for (const fighter of ["wren", "hob"] as const) {
    for (const weapon of ["", "-cleaver", "-mallet"]) {
      it(`${fighter}${weapon}: run-loop frames per unit of ground = loop frames / (stride_H x H) within 10%, flat out`, () => {
        const { frames, dist } = runFlatOut(fighter, `${fighter}${weapon}`);
        expect(dist, "the fighter must actually have run").toBeGreaterThan(5 * H);
        const art = JSON.parse(readFileSync(join(ART, "packs", `${fighter}${weapon}`, "frames.json"), "utf8")) as { stride_H: number; slots: { run: { frames: number } } };
        // round 6: the movement fragment (frames_move.json) replaces the run strip (12 frames over the same stride)
        const move = JSON.parse(readFileSync(join(ART, "packs", `${fighter}${weapon}`, "frames_move.json"), "utf8")) as { slots: { run: { frames: number } } };
        const expected = (move.slots.run?.frames ?? art.slots.run.frames) / (art.stride_H * H);
        const measured = frames / dist;
        expect(Math.abs(measured / expected - 1), `${fighter}${weapon}: ${measured.toFixed(4)} frames per unit vs ${expected.toFixed(4)} from the art`).toBeLessThan(0.1);
      });
    }
  }
  it("the renderer drives the run loop by the ground (characterAssets calls runCursorAdvance, not a frame rate)", () => {
    const src = readFileSync(join(SRC, "game/characterAssets.ts"), "utf8");
    expect(src).toMatch(/runCursorAdvance\(fighter\.renderPack/);
    expect(src).toMatch(/hasPack\(fighter\.renderPack\)\) \{[\s\S]{0,400}runCursorAdvance/);
  });
});
