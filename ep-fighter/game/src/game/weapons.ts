import raw from "./weapons.json";
// the move tables (tracks per art frame) are a separate chunk, loaded before the app starts (entry budget)
const moves = (await import("./weaponMoves.generated.json")).default;
import type { AttackDefinition, FighterDefinition, MoveName } from "./roster";
import { FEEL } from "./feel";

/** Knockoff Isle round 2: the weapon pickups, the throw and the disarm. Every number lives in weapons.json with its source. */
export type WeaponKind = "cleaver" | "mallet";
export const WEAPON_KINDS: readonly WeaponKind[] = ["cleaver", "mallet"];
type Leaf<T> = { value: T; source: string };
const v = <T>(leaf: Leaf<T>): T => leaf.value;
const FPS = 60;

export const WEAPON = {
  spawn: {
    firstPlantFrame: Math.round(v(raw.spawn.firstPlantSeconds) * FPS),
    intervalMinFrames: Math.round(v(raw.spawn.intervalMinSeconds) * FPS),
    intervalMaxFrames: Math.round(v(raw.spawn.intervalMaxSeconds) * FPS),
    fallFromH: v(raw.spawn.fallFromH),
    fallSpeedHPerFrame: v(raw.spawn.fallSpeedHPerFrame),
    maxOnGround: v(raw.spawn.maxOnGround),
    softPlatformChance: v(raw.spawn.softPlatformChance),
    alternate: v(raw.spawn.alternate) as readonly WeaponKind[],
  },
  ground: {
    lifeFrames: Math.round(v(raw.ground.lifeSeconds) * FPS),
    blinkFrames: Math.round(v(raw.ground.blinkLastSeconds) * FPS),
    pickupRadius: v(raw.ground.pickupRadiusH) * FEEL.H,
    pickupFrames: v(raw.ground.pickupFrames),
  },
  throw: {
    chargeMaxFrames: v(raw.throw.chargeMaxFrames),
    speed: v(raw.throw.speedHPerFrame) * FEEL.H,
    chargedSpeedMultiplier: v(raw.throw.chargedSpeedMultiplier),
    gravity: v(raw.throw.gravityHPerFrame2) * FEEL.H,
    spin: v(raw.throw.spinRadiansPerFrame),
    radius: v(raw.throw.radiusH) * FEEL.H,
    damage: v(raw.throw.damage) as Readonly<Record<WeaponKind, number>>,
    chargedDamageMultiplier: v(raw.throw.chargedDamageMultiplier),
    baseKnockback: v(raw.throw.baseKnockback) as Readonly<Record<WeaponKind, number>>,
    knockbackGrowth: v(raw.throw.knockbackGrowth) as Readonly<Record<WeaponKind, number>>,
    chargedKnockbackMultiplier: v(raw.throw.chargedKnockbackMultiplier),
    launchAngle: v(raw.throw.launchAngleDegrees),
    hitstun: v(raw.throw.hitstunFrames),
    hitstop: v(raw.throw.hitstopFrames),
    repickFrames: v(raw.throw.repickFrames),
    vanishAfterRepickFrames: v(raw.throw.vanishAfterRepickFrames),
    maxFlightFrames: v(raw.throw.maxFlightFrames),
  },
  disarm: {
    damageThreshold: v(raw.disarm.damageThreshold),
    forceThreshold: v(raw.disarm.forceThreshold),
    /** One force unit, in H per frame of launch speed. */
    forceUnitHPerFrame: v(raw.disarm.forceUnitHPerFrame),
  },
} as const;

/** The force of a hit in force units (launch speed in H/frame divided by one force unit). */
export const hitForce = (launchSpeedHPerFrame: number): number => launchSpeedHPerFrame / WEAPON.disarm.forceUnitHPerFrame;

/** X x Y of the disarm rule: X = damage taken while holding / 70, Y = force / 65. A fighter drops its weapon at X x Y >= 1. */
export const disarmProduct = (damageWhileHolding: number, force: number): number =>
  (damageWhileHolding / WEAPON.disarm.damageThreshold) * (force / WEAPON.disarm.forceThreshold);
export const isDisarmed = (damageWhileHolding: number, force: number): boolean => disarmProduct(damageWhileHolding, force) >= 1;

/** The render pack of a fighter holding a weapon (or none): THE one place of the name. */
export const renderPackId = (fighter: string, weapon: WeaponKind | null | "none" = null): string =>
  weapon && weapon !== "none" ? `${fighter}-${weapon}` : fighter;

/** Atlas slots that a weapon pack pins to a frame (the signature heavy side: 5 frames of anticipation before the strike). */
export const WEAPON_KEY_FRAMES: Readonly<Partial<Record<string, number>>> = { forward_smash: 5 };

type WeaponRows = Record<string, Record<WeaponKind | "unarmed", Partial<Record<MoveName, AttackDefinition>>>>;
const cache = new Map<string, FighterDefinition>();
/** The fighter's definition with the weapon's move table laid over the unarmed one (rows not listed keep the unarmed row). */
export const weaponDefinition = (base: FighterDefinition, weapon: WeaponKind | null): FighterDefinition => {
  const state = weapon ?? "unarmed";
  const key = `${base.id}:${state}`;
  const hit = cache.get(key);
  if (hit) return hit;
  // round 4A: the unarmed table is an overlay too (the art-driven fields: timing, hitboxes that follow the striking socket, the art block)
  const rows = (moves as unknown as WeaponRows)[base.id]?.[state] ?? {};
  const attacks = { ...base.attacks } as Record<MoveName, AttackDefinition>;
  for (const [name, row] of Object.entries(rows)) {
    const merged = { ...base.attacks[name as MoveName], ...row } as AttackDefinition & { dropMovement?: boolean };
    if (merged.dropMovement) { delete merged.movement; delete merged.airMovement; delete merged.dropMovement; }
    attacks[name as MoveName] = merged;
  }
  const next = { ...base, attacks } as FighterDefinition;
  cache.set(key, next);
  return next;
};
