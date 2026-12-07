import type { ActionName, FighterId, InputFrame, PlayerSlot } from "./contracts";
import type { FighterSnapshot, GameSnapshot } from "./engine";
import { getFighterDefinition } from "./roster";
import { hazardOverlaps } from "./stageMechanics.mjs";

export interface AIDifficulty {
  reactionFrames: [number, number];
  mistakeChance: number;
  defendChance: number;
  grabChance: number;
  specialChance: number;
  edgeGuardChance: number;
}

export const AI_DIFFICULTIES: Readonly<Record<1 | 2 | 3, AIDifficulty>> = {
  1: {
    reactionFrames: [18, 30],
    mistakeChance: 0.3,
    defendChance: 0.08,
    grabChance: 0.08,
    specialChance: 0.18,
    edgeGuardChance: 0.05,
  },
  2: {
    reactionFrames: [8, 14],
    mistakeChance: 0.13,
    defendChance: 0.32,
    grabChance: 0.18,
    specialChance: 0.28,
    edgeGuardChance: 0.3,
  },
  3: {
    reactionFrames: [3, 6],
    mistakeChance: 0.035,
    defendChance: 0.58,
    grabChance: 0.25,
    specialChance: 0.36,
    edgeGuardChance: 0.62,
  },
};

interface Intent {
  direction: { x: number; y: number };
  action: Exclude<ActionName, "pause"> | null;
  flickDirection: boolean;
  shieldFrames: number;
}

class AIRandom {
  private state: number;

  constructor(seed: number) {
    this.state = seed >>> 0 || 0x6d2b79f5;
  }

  next(): number {
    this.state = Math.imul(this.state ^ (this.state >>> 15), 1 | this.state);
    this.state ^= this.state + Math.imul(this.state ^ (this.state >>> 7), 61 | this.state);
    return ((this.state ^ (this.state >>> 14)) >>> 0) / 4_294_967_296;
  }
}

const clampAxis = (value: number): number => Math.max(-1, Math.min(1, value));

const directionActions = (direction: { x: number; y: number }): Set<ActionName> => {
  const held = new Set<ActionName>();
  if (direction.x < -0.2) held.add("left");
  if (direction.x > 0.2) held.add("right");
  if (direction.y < -0.35) held.add("down");
  if (direction.y > 0.35) held.add("up");
  return held;
};

const actionForDirection = (
  direction: { x: number; y: number },
): "left" | "right" | "up" | "down" | null => {
  if (Math.abs(direction.y) > Math.abs(direction.x) && Math.abs(direction.y) > 0.35) {
    return direction.y > 0 ? "up" : "down";
  }
  if (Math.abs(direction.x) > 0.2) return direction.x > 0 ? "right" : "left";
  return null;
};

export const projectileSpecialDirectionForFighter = (
  fighter: FighterId,
  toward: number,
): { x: number; y: number } | null => {
  const attacks = getFighterDefinition(fighter).attacks;
  if (attacks["neutral-special"].projectile) return { x: 0, y: 0 };
  if (attacks["side-special"].projectile) return { x: Math.sign(toward) || 1, y: 0 };
  if (attacks["up-special"].projectile) return { x: 0, y: 1 };
  if (attacks["down-special"].projectile) return { x: 0, y: -1 };
  return null;
};

export class CpuController {
  readonly slot: PlayerSlot;
  readonly level: 1 | 2 | 3;

  private random: AIRandom;
  private previousHeld = new Set<ActionName>();
  private nextDecisionFrame = 0;
  private throwHold = 0;
  /** Round 4A: the CPU uses the whole moveset: a round-robin over the grid rows (so every slot fires, deterministically), a chase dodge after a landed hit, the recovery off stage. */
  private used = new Map<string, number>();
  private lastMove: string | null = null;
  private lastJump = -1000;
  private frameNow = 0;
  private lastOpponentPercent = 0;
  private chaseIn = -1;
  private chaseCancel = 0;
  private chaseToward = 1;
  private intent: Intent = {
    direction: { x: 0, y: 0 },
    action: null,
    flickDirection: false,
    shieldFrames: 0,
  };

  constructor(slot: PlayerSlot, level: 1 | 2 | 3, seed = 0xa11ce) {
    this.slot = slot;
    this.level = level;
    this.random = new AIRandom(seed + slot * 97 + level * 7_919);
  }

  next(snapshot: GameSnapshot): InputFrame {
    if (snapshot.phase !== "playing") return this.buildFrame({ x: 0, y: 0 }, null, false);
    this.frameNow = snapshot.frame;
    const self = snapshot.fighters[this.slot];
    const opponent = snapshot.fighters[this.slot === 0 ? 1 : 0];
    if (self.state === "ko" || self.state === "victory") {
      return this.buildFrame({ x: 0, y: 0 }, null, false);
    }

    if (self.currentMove && self.currentMove !== this.lastMove) this.used.set(self.currentMove, (this.used.get(self.currentMove) ?? 0) + 1);
    this.lastMove = self.currentMove;
    // chase dodge: a dodge within 12 f after my hit lands, then an attack cancels it
    if (opponent.percent > this.lastOpponentPercent && self.currentMove !== null && self.hitstunFrames === 0 && this.level >= 2) {
      this.chaseIn = this.random.next() < 0.5 ? 2 : -1;
      this.chaseToward = opponent.position.x >= self.position.x ? 1 : -1;
    }
    this.lastOpponentPercent = opponent.percent;
    if (this.chaseIn >= 0) {
      this.chaseIn -= 1;
      if (this.chaseIn < 0) { this.chaseCancel = 6; return this.buildFrame({ x: this.chaseToward, y: 0 }, "dodge", false); }
    }
    if (this.chaseCancel > 0 && self.state === "dodge") {
      this.chaseCancel -= 1;
      if (this.chaseCancel === 3) return this.buildFrame({ x: this.chaseToward, y: 0 }, "attack", false);
    }
    if (this.needsRecovery(self)) {
      const recovery = this.recoveryIntent(self, snapshot.frame);
      return this.buildFrame(recovery.direction, recovery.action, recovery.flickDirection);
    }

    if (self.state === "hitstun") {
      const di = {
        x: self.position.x > 0 ? -0.85 : 0.85,
        y: self.velocity.y < 0 ? 0.65 : -0.15,
      };
      return this.buildFrame(di, null, false);
    }

    const escape = this.hazardEscape(self, snapshot);
    if (escape) return this.buildFrame(escape, null, false);

    const weapon = this.weaponAction(self, opponent, snapshot);
    if (weapon) return this.buildFrame(weapon.direction, weapon.action, false);

    let action: Intent["action"] = null;
    let flickDirection = false;
    if (snapshot.frame >= this.nextDecisionFrame) {
      this.intent = this.chooseIntent(self, opponent);
      const [minimum, maximum] = AI_DIFFICULTIES[this.level].reactionFrames;
      this.nextDecisionFrame =
        snapshot.frame + minimum + Math.floor(this.random.next() * (maximum - minimum + 1));
      action = this.intent.action;
      flickDirection = this.intent.flickDirection;
    }

    return this.buildFrame(this.intent.direction, action, flickDirection);
  }

  /**
   * Weapons (round 2): walk to a weapon lying near on the same level and press pick up / throw over it; holding one, charge a throw
   * (hold the button for a few frames, then let go) at a target in range. Null when the CPU has nothing to do with a weapon.
   */
  private weaponAction(
    self: FighterSnapshot,
    opponent: FighterSnapshot,
    snapshot: GameSnapshot,
  ): { direction: { x: number; y: number }; action: Intent["action"] } | null {
    const H = 88;
    const dx = opponent.position.x - self.position.x;
    const dy = opponent.position.y - self.position.y;
    const toward = dx === 0 ? self.facing : Math.sign(dx);
    if (self.weapon) {
      if (this.throwHold > 0) {
        this.throwHold -= 1;
        return { direction: { x: toward, y: 0 }, action: this.throwHold > 0 ? "grab" : null };
      }
      const inRange = Math.abs(dx) > 4 * H && Math.abs(dx) < 10 * H && Math.abs(dy) < 1.5 * H;
      if (inRange && self.grounded && self.state !== "attack" && this.random.next() < 0.02) {
        this.throwHold = 8 + Math.floor(this.random.next() * 24);
        return { direction: { x: toward, y: 0 }, action: "grab" };
      }
      return null;
    }
    this.throwHold = 0;
    if (!self.grounded || self.state === "attack" || Math.abs(dx) < 2.5 * H) return null;
    let best: { x: number; y: number } | null = null;
    let bestDistance = Infinity;
    for (const w of snapshot.weapons) {
      if (w.mode !== "ground" && !(w.mode === "landed" && w.owner === self.slot)) continue;
      const distance = Math.abs(w.position.x - self.position.x);
      if (Math.abs(w.position.y - self.position.y) > 1.6 * H) continue;
      if (distance < bestDistance) { best = w.position; bestDistance = distance; }
    }
    if (!best) return null;
    if (bestDistance <= 0.55 * H) return { direction: { x: 0, y: 0 }, action: "grab" };
    return { direction: { x: Math.sign(best.x - self.position.x), y: 0 }, action: null };
  }

  /**
   * Walks out of a hazard zone (with a margin) away from its centre. Level 1
   * only notices a live zone; higher levels already react to the warning.
   * Fleeing never runs off the main stage; with no room, it stays put rather
   * than crossing the zone.
   */
  private hazardEscape(self: FighterSnapshot, snapshot: GameSnapshot): { x: number; y: number } | null {
    const margin = 40;
    const { width, height } = getFighterDefinition(self.fighter).size;
    const main = snapshot.stage.platforms.find(({ id }) => id === "main");
    for (const hazard of snapshot.stage.hazards) {
      if (hazard.state === "idle" || (hazard.state === "warning" && this.level === 1)) continue;
      const { area } = hazard;
      if (!hazardOverlaps(area, self.position, width / 2 + margin, height / 2 + margin)) continue;
      const away = self.position.x === area.x
        ? (self.position.x > 0 ? -1 : 1)
        : Math.sign(self.position.x - area.x);
      const ahead = self.position.x + away * 120;
      if (main && (ahead < main.x - main.width / 2 || ahead > main.x + main.width / 2)) return null;
      return { x: away, y: 0 };
    }
    return null;
  }

  reset(seed = 0xa11ce): void {
    this.random = new AIRandom(seed + this.slot * 97 + this.level * 7_919);
    this.previousHeld.clear();
    this.nextDecisionFrame = 0;
    this.throwHold = 0;
    this.intent = {
      direction: { x: 0, y: 0 },
      action: null,
      flickDirection: false,
      shieldFrames: 0,
    };
  }

  private chooseIntent(
    self: FighterSnapshot,
    opponent: FighterSnapshot,
  ): Intent {
    const difficulty = AI_DIFFICULTIES[this.level];
    const dx = opponent.position.x - self.position.x;
    const dy = opponent.position.y - self.position.y;
    const horizontalDistance = Math.abs(dx);
    const distance = Math.hypot(dx, dy);
    const toward = dx === 0 ? self.facing : Math.sign(dx);
    const opponentThreatening =
      opponent.currentMove !== null &&
      distance < (this.level === 3 ? 185 : 140) &&
      opponent.hitstunFrames === 0;

    if (this.random.next() < difficulty.mistakeChance) {
      return {
        direction: { x: this.random.next() < 0.5 ? -toward : 0, y: 0 },
        action: this.random.next() < 0.35 ? "jump" : null,
        flickDirection: false,
        shieldFrames: 0,
      };
    }

    if (opponentThreatening && this.random.next() < difficulty.defendChance) {
      // The dodge button replaces the shield: a spot dodge, or (better CPUs) a dodge away.
      const awayDodge = this.level >= 2 && this.random.next() < 0.44;
      return {
        direction: awayDodge ? { x: -toward, y: 0 } : { x: 0, y: 0 },
        action: "dodge",
        flickDirection: false,
        shieldFrames: 0,
      };
    }

    const opponentOffstage = Math.abs(opponent.position.x) > 720 || opponent.position.y < -25;
    if (
      opponentOffstage &&
      self.grounded &&
      this.random.next() < difficulty.edgeGuardChance
    ) {
      const edgeX = opponent.position.x < 0 ? -680 : 680;
      const edgeDelta = edgeX - self.position.x;
      if (Math.abs(edgeDelta) > 65) {
        return {
          direction: { x: Math.sign(edgeDelta), y: 0 },
          action: null,
          flickDirection: false,
          shieldFrames: 0,
        };
      }
      return {
        direction: { x: toward, y: -0.75 },
        action: this.random.next() < 0.5 ? "attack" : "special",
        flickDirection: true,
        shieldFrames: 0,
      };
    }

    // every grid row in turn: the row used least so far (ties in grid order), on the ground or in the air, so a whole replay shows the whole moveset
    if (distance < 150 && this.level >= 2) {
      const ground = [
        { move: "jab", direction: { x: 0, y: 0 }, action: "attack" as const },
        { move: "forward-tilt", direction: { x: toward, y: 0 }, action: "attack" as const },
        { move: "down-tilt", direction: { x: 0, y: -1 }, action: "attack" as const },
        { move: "up-smash", direction: { x: 0, y: 1 }, action: "special" as const },
        { move: "forward-smash", direction: { x: toward, y: 0 }, action: "special" as const },
        { move: "down-smash", direction: { x: 0, y: -1 }, action: "special" as const },
      ];
      const airRows = [
        { move: "neutral-air", direction: { x: 0, y: 0 }, action: "attack" as const },
        { move: "forward-air", direction: { x: toward, y: 0 }, action: "attack" as const },
        { move: "back-air", direction: { x: 0, y: -1 }, action: "attack" as const },
        { move: "up-air", direction: { x: 0, y: 0 }, action: "special" as const },
        { move: "down-air", direction: { x: 0, y: -1 }, action: "special" as const },
      ];
      const least = <T extends { move: string }>(rows: T[]): T => rows.reduce((best, r) => ((this.used.get(r.move) ?? 0) < (this.used.get(best.move) ?? 0) ? r : best), rows[0]!);
      const g = least(ground), a = least(airRows);
      if (self.grounded) {
        if ((this.used.get(a.move) ?? 0) < (this.used.get(g.move) ?? 0) && this.frameNow - this.lastJump > 150) { this.lastJump = this.frameNow; return { direction: { x: toward, y: 0.7 }, action: "jump", flickDirection: false, shieldFrames: 0 }; }
        return { direction: g.direction, action: g.action, flickDirection: false, shieldFrames: 0 };
      }
      return { direction: a.direction, action: a.action, flickDirection: false, shieldFrames: 0 };
    }

    if (distance < 82) {
      const vertical = dy > 42 ? 0.8 : dy < -38 ? -0.8 : 0;
      // Uncharged smashes KO from about 90% (heavies) to 120%; start fishing a little before.
      const useSmash = this.level >= 2 && opponent.percent > 90 && this.random.next() < 0.5;
      return {
        direction: { x: vertical === 0 ? toward : 0, y: vertical },
        action: "attack",
        flickDirection: useSmash,
        shieldFrames: 0,
      };
    }

    if (distance < 190) {
      if (!self.grounded && Math.abs(dy) < 115) {
        return {
          direction: { x: toward, y: dy > 45 ? 0.75 : dy < -50 ? -0.75 : 0 },
          action: "attack",
          flickDirection: false,
          shieldFrames: 0,
        };
      }
      if (this.random.next() < difficulty.specialChance) {
        return {
          direction: { x: toward, y: dy > 80 ? 0.7 : 0 },
          action: "special",
          flickDirection: false,
          shieldFrames: 0,
        };
      }
      return {
        direction: { x: toward, y: 0 },
        action: "attack",
        flickDirection: this.level === 3 && opponent.percent > 105,
        shieldFrames: 0,
      };
    }

    const rangedSpecialDirection = projectileSpecialDirectionForFighter(self.fighter, toward);
    if (
      rangedSpecialDirection &&
      horizontalDistance < 620 &&
      this.random.next() < difficulty.specialChance
    ) {
      return {
        direction: rangedSpecialDirection,
        action: "special",
        flickDirection: false,
        shieldFrames: 0,
      };
    }

    const platformDelta = dy > 105 ? 0.72 : 0;
    return {
      direction: { x: toward, y: platformDelta },
      action: platformDelta > 0 && self.grounded && this.random.next() < 0.42 ? "jump" : null,
      flickDirection: false,
      shieldFrames: 0,
    };
  }

  private needsRecovery(self: FighterSnapshot): boolean {
    return Math.abs(self.position.x) > 740 || self.position.y < -60;
  }

  private recoveryIntent(self: FighterSnapshot, frame: number): Intent {
    const centerDirection = self.position.x > 0 ? -1 : 1;
    // Out of jumps and low: the heavy attack in the air is the rising recovery (up-air slot).
    if ((self.jumpsRemaining === 0 || self.position.y < -200) && self.airActions < 3 && self.position.y < -60 && frame >= this.nextDecisionFrame) {
      this.nextDecisionFrame = frame + (this.level === 1 ? 25 : 12);
      return { direction: { x: centerDirection * 0.3, y: 0 }, action: "special", flickDirection: false, shieldFrames: 0 };
    }
    if (self.jumpsRemaining > 0 && self.velocity.y < 65 && frame >= this.nextDecisionFrame) {
      this.nextDecisionFrame = frame + (this.level === 1 ? 18 : 9);
      return { direction: { x: centerDirection, y: 0.7 }, action: "jump", flickDirection: false, shieldFrames: 0 };
    }
    return {
      direction: { x: centerDirection, y: 0 },
      action: null,
      flickDirection: false,
      shieldFrames: 0,
    };
  }

  private buildFrame(
    rawDirection: { x: number; y: number },
    action: Intent["action"],
    flickDirection: boolean,
  ): InputFrame {
    const direction = { x: clampAxis(rawDirection.x), y: clampAxis(rawDirection.y) };
    const held = directionActions(direction);
    if (action) held.add(action);
    const pressed = new Set<ActionName>();
    const released = new Set<ActionName>();
    for (const heldAction of held) {
      if (!this.previousHeld.has(heldAction)) pressed.add(heldAction);
    }
    for (const previousAction of this.previousHeld) {
      if (!held.has(previousAction)) released.add(previousAction);
    }
    if (action) pressed.add(action);
    if (flickDirection) {
      const directionAction = actionForDirection(direction);
      if (directionAction) pressed.add(directionAction);
    }
    this.previousHeld = new Set(held);
    return { held, pressed, released, direction };
  }
}

export function createCpuController(
  slot: PlayerSlot,
  level: 1 | 2 | 3,
  seed?: number,
): CpuController {
  return new CpuController(slot, level, seed);
}

/** One-shot helper. Keep a CpuController instance for reaction timing and clean key edges. */
export function aiInput(
  snapshot: GameSnapshot,
  slot: PlayerSlot,
  level: 1 | 2 | 3,
  seed = snapshot.frame + 1,
): InputFrame {
  return new CpuController(slot, level, seed).next(snapshot);
}
