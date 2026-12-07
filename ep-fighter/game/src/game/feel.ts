import raw from "./feel.json";

/** Knockoff Isle's global rule numbers. The JSON holds every number with its `source`; this file flattens them. */
type Leaf<T> = { value: T; source: string };
const v = <T>(leaf: Leaf<T>): T => leaf.value;

export const FEEL = {
  H: v(raw.H),
  jump: {
    maxJumps: v(raw.jump.maxJumps),
    startupFrames: v(raw.jump.startupFrames),
    landingFrames: v(raw.jump.landingFrames),
    airJumpRiseH: v(raw.jump.airJumpRiseH),
    apexHangFrames: v(raw.jump.apexHangFrames),
    fastFallHPerFrame: v(raw.jump.fastFallHPerFrame),
    maxFallHPerFrame: v(raw.jump.maxFallHPerFrame),
  },
  dodge: {
    startupFrames: v(raw.dodge.startupFrames),
    groundSpotInvulnFrames: v(raw.dodge.groundSpotInvulnFrames),
    groundDashInvulnFrames: v(raw.dodge.groundDashInvulnFrames),
    groundDashDistanceH: v(raw.dodge.groundDashDistanceH),
    airSpotInvulnFrames: v(raw.dodge.airSpotInvulnFrames),
    airDirInvulnFrames: v(raw.dodge.airDirInvulnFrames),
    airDirDistanceH: v(raw.dodge.airDirDistanceH),
    recoveryFrames: v(raw.dodge.recoveryFrames),
    groundCooldownFrames: v(raw.dodge.groundCooldownFrames),
    airCooldownFrames: v(raw.dodge.airCooldownFrames),
    landingWindowFrames: v(raw.dodge.landingWindowFrames),
    landingCooldownFrames: v(raw.dodge.landingCooldownFrames),
  },
  gravityCancel: {
    spotWindowFrames: v(raw.gravityCancel.spotWindowFrames),
    directionalWindowFrames: v(raw.gravityCancel.directionalWindowFrames),
  },
  knockback: {
    redStartPercent: v(raw.knockback.redStartPercent),
    redStepMultiplier: v(raw.knockback.redStepMultiplier),
    redRampPer100: v(raw.knockback.redRampPer100),
    launchDecayHPerFrame: v(raw.knockback.launchDecayHPerFrame),
    stunWhileSpeedH: v(raw.knockback.stunWhileSpeedH),
    hitstunGravityScale: v(raw.knockback.hitstunGravityScale),
    knockbackScaleMax: v(raw.knockback.knockbackScaleMax),
  },
  hitPause: {
    lightFrames: v(raw.hitPause.lightFrames),
    heavyFrames: v(raw.hitPause.heavyFrames),
  },
  match: {
    stocks: v(raw.match.stocks),
    timeLimitSeconds: v(raw.match.timeLimitSeconds),
    respawnInvulnFrames: v(raw.match.respawnInvulnFrames),
    respawnHeightH: v(raw.match.respawnHeightH),
    respawnHoverFrames: v(raw.match.respawnHoverFrames),
  },
  choreo: {
    airActionCap: v(raw.choreo.airActionCap),
    recoverySpentLift: v(raw.choreo.recoverySpentLift),
    chaseWindowFrames: v(raw.choreo.chaseWindowFrames),
    chaseInvulnFrames: v(raw.choreo.chaseInvulnFrames),
    chaseCancelFrames: v(raw.choreo.chaseCancelFrames),
    dashJumpFrames: v(raw.choreo.dashJumpFrames),
    poundChargeFrames: v(raw.choreo.poundChargeFrames),
    poundChargeDamage: v(raw.choreo.poundChargeDamage),
    poundChargeSpeed: v(raw.choreo.poundChargeSpeed),
  },
  damageColorStops: v(raw.damageColorStops) as unknown as ReadonlyArray<readonly [number, string]>,
} as const;

/** Our launch speed in H per frame (the one place the knockback curve is written). */
export const redMultiplier = (percent: number): number => {
  const k = FEEL.knockback;
  if (percent < k.redStartPercent) return 1;
  return Math.min(
    k.knockbackScaleMax + 10,
    1 + k.redStepMultiplier + k.redRampPer100 * (percent - k.redStartPercent) / 100,
  );
};

export const launchSpeedHPerFrame = (percentAfterHit: number, baseHundredths: number, growthHundredths: number): number =>
  Math.max(0, (baseHundredths + growthHundredths * Math.max(0, percentAfterHit) / 100) / 100) *
  redMultiplier(Math.max(0, percentAfterHit));
