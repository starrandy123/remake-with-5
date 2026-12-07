// Shared helpers of the choreography walls CH1-CH3 (round 4A).
import { createEmptyInput } from "../game/engine";
import { PACK_DATA } from "../game/packArt";
import MARK from "../game/packArtMarkers.generated.json";
import { weaponDefinition } from "../game/weapons";
import { getFighterDefinition, type MoveName } from "../game/roster";
import { artOf } from "../game/moveArt";
import { inp, place, runtime, startedGame, type Game } from "./harness";

export const ROWS: MoveName[] = ["jab", "forward-tilt", "down-tilt", "up-smash", "forward-smash", "down-smash", "neutral-air", "forward-air", "back-air", "up-air", "down-air"];
export const AIR_ROWS = new Set<MoveName>(["neutral-air", "forward-air", "back-air", "up-air", "down-air"]);
export const STATES = [null, "cleaver", "mallet"] as const;
export type State = (typeof STATES)[number];
export const packOf = (fighter: string, w: State) => (w ? `${fighter}-${w}` : fighter);
export const rowOf = (fighter: "wren" | "hob", w: State, row: MoveName) => weaponDefinition(getFighterDefinition(fighter), w).attacks[row];
export { artOf };

/** A game with fighter 0 (facing right) in `fighter`'s `w` state and the other far away, ready to start `row` (in the air for an air row). */
export const setup = (fighter: "wren" | "hob", w: State, row: MoveName, y = 900): Game => {
  const g = startedGame(fighter, fighter === "wren" ? "hob" : "wren");
  if (w) g.giveWeapon(0, w);
  const f = runtime(g, 0);
  place(g, 0, 0); place(g, 1, 1100);
  f.facing = 1;
  if (AIR_ROWS.has(row)) { place(g, 0, 0, y); f.grounded = false; f.supportPlatform = null; f.velocity = { x: 0, y: 0 }; f.state = "fall"; }
  return g;
};
export const start = (g: Game, row: MoveName): void => { (g as any).startMove(runtime(g, 0), row, inp()); }; // eslint-disable-line @typescript-eslint/no-explicit-any
export const idle = () => [createEmptyInput(), createEmptyInput()] as [ReturnType<typeof createEmptyInput>, ReturnType<typeof createEmptyInput>];

/** Independent re-derivation of the striking socket of art frame `a` (offset from the body centre, facing right) straight from the art's markers. */
export const strikePoint = (pack: string, slot: string, a: number, hitsArt: number[], air: boolean): [number, number] | null => {
  const sd = PACK_DATA.packs[pack]!.slots[slot] as any; // eslint-disable-line @typescript-eslint/no-explicit-any
  const art = (MARK as any)[pack]?.[slot];
  const U = PACK_DATA.H_engine_units / PACK_DATA.pxPerH;
  let p: [number, number] | null;
  if (!art || art.kind === "old") p = sd.socketR?.[a] ? [96 + (sd.socketR[a][0] - 96) * 1.9, sd.socketR[a][1]] : null;
  else if (art.kind === "light" && !PACK_DATA.packs[pack]!.weapon) {
    let k = 0; hitsArt.forEach((h, i) => { if (a >= h) k = i; });
    const name = art.strikers[String(hitsArt[k])];
    p = name === "handR" ? sd.socketR[a] : art[name]?.[a];
  } else if (art.kind === "sig" && !PACK_DATA.packs[pack]!.weapon) p = (art.socketStrike ?? art.ext)?.[a];
  else p = art.tip?.[a];
  if (!p) return null;
  const anchor = air && sd.anchor ? sd.anchor[a] : sd.bottoms[a];
  return [(p[0] - 96) * U, -44 + (anchor - p[1]) * U];
};
