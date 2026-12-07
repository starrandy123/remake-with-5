import type { AttackDefinition } from "./roster";

/**
 * Round 4A: a move row's art-driven data (scripts/build_moves.mjs writes it into weaponMoves.generated.json from the art's markers).
 * The row's own startup / active / recovery come from the art's active window; `starts[a]` is the sim frame on which art frame `a` begins
 * (the clip plays on the sim clock, no stretching); `hits` are the damage windows (sim frames, inclusive); the row's hitboxes carry a per-art-frame
 * `track` of offsets from the body centre (facing right, y up) that follow the striking socket.
 */
export interface MoveArtHit { art: number; start: number; end: number }
export interface MoveArt {
  slot: string;
  kind: "light" | "sig" | "old";
  name: string | null;
  frames: number;
  simPerArt: number;
  starts: number[];
  active: [number, number];
  hits: MoveArtHit[];
  /** A string: hit k >= alwaysLive is live only when the strike before it landed. */
  ordered: boolean;
  alwaysLive: number;
  /** Body travel the engine performs over sim frames [from, to): units (x forward, y up). */
  travel: { x: number; y: number; from: number; to: number } | null;
  bothSides: boolean;
  /** The clip's frames are anchored on their hip socket (an air row's constant lift). */
  anchored: boolean;
  pound?: { loop: [number, number]; loopStartSim: number; landStart: number; landStartSim: number; plungeUnitsPerFrame: number };
  recovery?: boolean;
}
export type MoveWithArt = AttackDefinition & { art?: MoveArt };
export type TrackedHitbox = { track?: ([number, number] | null)[] };

export const artOf = (move: AttackDefinition | undefined | null): MoveArt | null => (move as MoveWithArt | undefined)?.art ?? null;

/** The art frame showing on sim frame `f` of a move: the last frame whose start is <= f. */
export const artFrameAt = (art: MoveArt, f: number): number => {
  let a = 0;
  for (let i = 0; i < art.frames; i += 1) if (art.starts[i]! <= f) a = i; else break;
  return a;
};

/** The damage window (index into `art.hits`) that sim frame `f` falls in, or -1. */
export const hitWindowAt = (art: MoveArt, f: number): number => art.hits.findIndex((h) => f >= h.start && f <= h.end);
