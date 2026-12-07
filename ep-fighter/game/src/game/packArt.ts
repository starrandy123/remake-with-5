import frames from "./packFrames.generated.json";

/**
 * Our six fighter packs as the renderer reads them (scripts/import_knockoff_art.mjs writes packFrames.generated.json from EP/art/packs).
 * Every slot is one row of trimmed frames (`cw` x `ch` each, cut out of the 192 px cell at `ox`, `oy`; nothing is scaled).
 */
export interface PackSlot {
  frames: number;
  strike: number | null;
  loop: boolean;
  /** The right hand's socket in cell px (192 px cell, y down), one per frame; null on slots with no weapon in hand. */
  socketR: ([number, number] | null)[] | null;
  /** Per frame: the lowest opaque pixel row in cell px (the sole of the foot). */
  bottoms?: number[];
  /** AIR rows (round 4A): per frame, the cell row that lands on the body's bottom edge (hip socket + the standing hip height), instead of the sole. */
  anchor?: number[];
  /** The art builders' markers of a light / signature row (timing, sockets, travel): scripts/build_moves.mjs reads them. */
  
  fps?: number;
  cw: number;
  ch: number;
  ox: number;
  oy: number;
}
export interface PackData { fighter: string; weapon: string | null; stride_H: number; hipRestPx?: number; slots: Record<string, PackSlot> }
export const PACK_DATA = frames as unknown as {
  H_engine_units: number;
  pxPerH: number;
  spriteReferenceHeight: number;
  cell: number;
  packs: Record<string, PackData>;
};
/** World units of one source pixel of the art: one H (88 units) is `pxPerH` pixels. */
export const UNITS_PER_ART_PX = PACK_DATA.H_engine_units / PACK_DATA.pxPerH;

export const hasPack = (pack: string): boolean => pack in PACK_DATA.packs;

/** The base asks for up to 50 animation slots; a pack draws 19-21 of them and BORROWS the nearest for the rest (DESIGN section 11 and KNOCKOFF.md). */
const BORROW: Readonly<Record<string, readonly string[]>> = {
  apex: ["jump", "fall"], land: ["crouch"], walk: ["run"], dash: ["run"], turn: ["idle"], entrance: ["fall"], ledge: ["idle"], shield: ["idle"], taunt: ["victory", "idle"],
  item_hold: ["idle"], grab: ["item_pickup"], grab_hold: ["idle"], grabbed: ["hurt"], downed: ["hurt"], roll_back: ["roll_forward"],
  dash_attack: ["forward_tilt"], up_tilt: ["forward_tilt"], down_tilt: ["forward_tilt"],
  up_smash: ["forward_tilt"], down_smash: ["forward_tilt"], forward_smash: ["forward_tilt"],
  forward_air: ["neutral_air"], back_air: ["forward_air"], up_air: ["up_special", "down_air"], down_air: ["neutral_air"],
  neutral_special: ["jab"], side_special: ["forward_tilt"], up_special: ["neutral_air"], down_special: ["down_air"],
  forward_throw: ["item_attack"], back_throw: ["item_attack"], up_throw: ["item_attack"], down_throw: ["item_attack"],
  hit: ["hurt"], hurt: ["knockback"], knockback: ["hurt"],
};
/** The slot of `pack` that draws for the base's slot name `slot` (itself when the pack has it). */
export const resolvePackSlot = (pack: string, slot: string, visited: Set<string> = new Set()): string => {
  const data = PACK_DATA.packs[pack];
  if (!data) return slot;
  if (data.slots[slot]) return slot;
  visited.add(slot);
  for (const candidate of BORROW[slot] ?? []) {
    if (visited.has(candidate)) continue;
    const resolved = resolvePackSlot(pack, candidate, visited);
    if (data.slots[resolved]) return resolved;
  }
  return "idle";
};

/**
 * How many atlas frames of the run loop pass per world unit travelled: the loop's frames over the ground it covers (stride_H x H).
 * The renderer advances the run cursor by distance x this, so the feet never slide (wall RUN).
 */
export const runFramesPerUnit = (pack: string): number => {
  const data = PACK_DATA.packs[pack];
  if (!data) return 0;
  return data.slots.run!.frames / (data.stride_H * PACK_DATA.H_engine_units);
};
/** Atlas frames the run cursor advances for a fighter that moved `distanceUnits` along the ground. */
export const runCursorAdvance = (pack: string, distanceUnits: number): number => Math.abs(distanceUnits) * runFramesPerUnit(pack);

/** The right-hand socket of frame `index` as a world offset from the fighter's centre (x already multiplied by `facing`; y up). */
export const socketOffset = (pack: string, slot: string, index: number, facing: number, bodyHeight: number): { x: number; y: number } | null => {
  const data = PACK_DATA.packs[pack];
  const s = data?.slots[resolvePackSlot(pack, slot)];
  const p = s?.socketR?.[Math.max(0, Math.min(index, (s?.frames ?? 1) - 1))];
  if (!s || !p) return null;
  const u = UNITS_PER_ART_PX;
  const i = Math.min(index, s.frames - 1);
  const bottom = s.anchor?.[i] ?? s.bottoms?.[i] ?? PACK_DATA.cell - 8;
  // the renderer stands the opaque bottom of the frame on the body's bottom edge; the socket is measured from the cell
  return { x: (p[0] - PACK_DATA.cell / 2) * u * facing, y: -bodyHeight / 2 + (bottom - p[1]) * u };
};
