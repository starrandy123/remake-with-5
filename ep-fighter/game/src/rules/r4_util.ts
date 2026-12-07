// Shared helpers of the round 4B walls: synthetic snapshots cut from a real one (so every field the modules read exists).
import type { FighterSnapshot, GameEvent, GameSnapshot } from "../game/engine";
import { startedGame } from "./harness";

let cached: GameSnapshot | null = null;
export const realSnapshot = (): GameSnapshot => { cached ??= startedGame("wren", "hob").getSnapshot(); return cached; };
export const PACKS = ["wren", "wren-cleaver", "wren-mallet", "hob", "hob-cleaver", "hob-mallet"] as const;
export const packParts = (pack: string): { fighter: "wren" | "hob"; weapon: "cleaver" | "mallet" | null } => {
  const [fighter, weapon] = pack.split("-") as ["wren" | "hob", ("cleaver" | "mallet")?];
  return { fighter, weapon: weapon ?? null };
};
/** A snapshot at `frame` whose fighter `slot` is patched; `events` are the frame's events. */
export const snap = (frame: number, patches: Partial<Record<0 | 1, Partial<FighterSnapshot>>> = {}, events: Partial<GameEvent>[] = []): GameSnapshot => {
  const base = realSnapshot();
  return { ...base, frame, events: events.map((e) => ({ frame, ...e }) as GameEvent), fighters: base.fighters.map((f, i) => ({ ...f, ...(patches[i as 0 | 1] ?? {}) })) as GameSnapshot["fighters"] };
};
/** Fighter 0 as the pack's fighter in the pack's weapon state, in `move` at `moveFrame`. */
export const moving = (pack: string, move: string | null, moveFrame: number, extra: Partial<FighterSnapshot> = {}): Partial<FighterSnapshot> => {
  const { fighter, weapon } = packParts(pack);
  return { fighter, weapon, renderPack: pack, currentMove: move as FighterSnapshot["currentMove"], moveFrame, hitstunFrames: 0, state: move ? "attack" : "idle", ...extra } as Partial<FighterSnapshot>;
};
