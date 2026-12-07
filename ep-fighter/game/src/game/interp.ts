import type { FighterSnapshot, GameSnapshot, PlatformSnapshot, ProjectileSnapshot, ItemSnapshot, WeaponSnapshot } from "./engine";

/**
 * Round 6: render interpolation (Glenn Fiedler, "Fix Your Timestep!", gafferongames.com, the "free the physics" ending).
 * The sim steps at a fixed 60 Hz and the renderer draws the state `alpha` (= accumulator / FIXED_DT) of the way from the previous step to the newest one,
 * so a 120 Hz or an uneven display sees every body move by the same amount each display frame. The sim is never touched: this is a pure view of two snapshots.
 * A body that teleported between the two steps (a respawn, a KO, a long jump of position) is drawn at its new place without a lerp.
 */
export const INTERPOLATE = true;
/** A body that moved further than this between two sim steps was teleported (units; the fastest launch is ~40 per step). */
export const TELEPORT_UNITS = 120;

type V = { x: number; y: number };
const mix = (a: V, b: V, t: number): V => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
const far = (a: V, b: V): boolean => Math.hypot(b.x - a.x, b.y - a.y) > TELEPORT_UNITS;

/** True when a fighter must be drawn where it is, not between: it reappeared, was knocked out, or jumped further than any body moves in one step. */
export const fighterTeleported = (prev: FighterSnapshot, cur: FighterSnapshot, events: GameSnapshot["events"]): boolean =>
  far(prev.position, cur.position) ||
  cur.respawnFrames > prev.respawnFrames ||
  cur.state === "respawn" !== (prev.state === "respawn") ||
  cur.state === "entrance" !== (prev.state === "entrance") ||
  events.some((e) => (e.type === "respawn" || e.type === "ko") && e.slot === cur.slot);

const byId = <T extends { id: number }>(list: readonly T[]): Map<number, T> => new Map(list.map((x) => [x.id, x]));

/** The state `alpha` (0..1) of the way from `prev` to `cur`; everything but positions (and platform positions) is `cur`'s. */
export const interpolateSnapshot = (prev: GameSnapshot | null, cur: GameSnapshot, alpha: number): GameSnapshot => {
  if (!INTERPOLATE || !prev || prev === cur || prev.phase !== "playing" || cur.phase !== "playing" || cur.frame <= prev.frame) return cur;
  const t = Math.min(1, Math.max(0, alpha));
  if (t >= 1) return cur;
  const fighters = cur.fighters.map((f, i) => {
    const p = prev.fighters[i]!;
    if (fighterTeleported(p, f, cur.events)) return f;
    return { ...f, position: mix(p.position, f.position, t) };
  }) as GameSnapshot["fighters"];
  const lerpList = <T extends { id: number; position: V }>(now: readonly T[], before: readonly T[]): T[] => {
    const old = byId(before as unknown as { id: number }[]) as unknown as Map<number, T>;
    return now.map((x) => { const o = old.get(x.id); return o && !far(o.position, x.position) ? { ...x, position: mix(o.position, x.position, t) } : x; });
  };
  const oldPlatforms = new Map(prev.stage.platforms.map((p) => [p.id, p] as const));
  const platforms = cur.stage.platforms.map((p): PlatformSnapshot => {
    const o = oldPlatforms.get(p.id);
    if (!o || (o.position.x === p.position.x && o.position.y === p.position.y) || far(o.position, p.position)) return p;
    const position = mix(o.position, p.position, t);
    return { ...p, position, x: position.x, y: position.y };
  });
  return {
    ...cur,
    fighters,
    projectiles: lerpList<ProjectileSnapshot>(cur.projectiles, prev.projectiles),
    items: lerpList<ItemSnapshot>(cur.items, prev.items),
    weapons: lerpList<WeaponSnapshot>(cur.weapons, prev.weapons),
    stage: { ...cur.stage, platforms },
  };
};

/** One display frame of the fixed-step loop (main.ts runs exactly this): how many sim steps to take, and the alpha left over. */
export const advanceAccumulator = (accumulator: number, elapsedSeconds: number, fixedDt: number, maxSteps = 6): { steps: number; accumulator: number; alpha: number } => {
  let acc = Math.min(accumulator + elapsedSeconds, fixedDt * maxSteps);
  let steps = 0;
  while (acc >= fixedDt) { acc -= fixedDt; steps += 1; }
  return { steps, accumulator: acc, alpha: acc / fixedDt };
};
