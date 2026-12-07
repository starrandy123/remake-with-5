import { describe, expect, it } from "vitest";
import type {
  ActionName,
  FighterId,
  InputFrame,
  MatchConfig,
} from "./contracts";
import {
  ASDI_DISTANCE,
  AUTO_CANCEL_LANDING_FRAMES,
  aerialAutoCancelled,
  aerialLandingLagFrames,
  landingLagFramesForAttack,
  moveFrameWindowActive,
  SDI_DISTANCE,
  SAME_MOVE_LOCK_BREAK_LAUNCH_MULTIPLIER,
  STANDARD_PROJECTILE_LIFETIME_MULTIPLIER,
  calculateMeleeKnockback,
  comboStarterBaseKnockbackScale,
  competitiveHitboxesForMove,
  createEmptyInput,
  createGame,
  decayMeleeLaunchVelocity,
  defensiveMoveActiveAtFrame,
  effectiveJumpSquatFrames,
  effectiveProjectileLifetime,
  meleeClankOutcome,
  meleeHitstunFrames,
  meleeLaunchVelocity,
  type GameEvent,
  type GameSnapshot,
} from "./engine";
import {
  FIGHTER_IDS,
  getFighterDefinition,
  type AttackDefinition,
  type MoveName,
} from "./roster";
import { DEFAULT_STAGE_ID, stageSurfaceYAt } from "./stages";

const config: MatchConfig = {
  players: [
    { fighter: "wren", skin: "00", name: "P1", slot: 0, cpu: false, cpuLevel: 1 },
    { fighter: "hob", skin: "00", name: "P2", slot: 1, cpu: false, cpuLevel: 1 },
  ],
  stocks: 3,
  items: false,
  itemFrequency: "medium",
  stage: DEFAULT_STAGE_ID,
};

const matchConfig = (
  first: FighterId = "wren",
  second: FighterId = "hob",
): MatchConfig => ({
  ...config,
  players: [
    { fighter: first, skin: "00", name: "P1", slot: 0, cpu: false, cpuLevel: 1 },
    { fighter: second, skin: "00", name: "P2", slot: 1, cpu: false, cpuLevel: 1 },
  ],
});

const input = ({
  held = [],
  pressed = [],
  released = [],
  direction = { x: 0, y: 0 },
  analog = false,
}: {
  held?: ActionName[];
  pressed?: ActionName[];
  released?: ActionName[];
  direction?: { x: number; y: number };
  analog?: boolean;
} = {}): InputFrame => ({
  held: new Set(held),
  pressed: new Set(pressed),
  released: new Set(released),
  direction,
  analog,
});

const idlePair = (): [InputFrame, InputFrame] => [
  createEmptyInput(),
  createEmptyInput(),
];

const settle = (game: ReturnType<typeof createGame>, frames = 30): void => {
  for (let frame = 0; frame < frames; frame += 1) game.step(idlePair());
};

const approachLeftLedge = (
  game: ReturnType<typeof createGame>,
  fighterInput = createEmptyInput(),
): GameSnapshot => {
  const snapshot = game.getSnapshot();
  const ledge = snapshot.stage.ledges.find(({ side }) => side === "left");
  if (!ledge) throw new Error("The test stage needs a left ledge");
  const fighter = snapshot.fighters[0];
  const runtime = (game as unknown as {
    fighters: [{
      position: { x: number; y: number };
      previousPosition: { x: number; y: number };
      velocity: { x: number; y: number };
      grounded: boolean;
      supportPlatform: string | null;
      state: string;
      ledge: "left" | "right" | null;
      ledgeCooldownFrames: number;
      hitstunFrames: number;
    }, unknown];
  }).fighters[0];
  runtime.position = {
    x: ledge.position.x - fighter.size.width * 0.28 - 50,
    y: ledge.position.y - fighter.size.height / 2,
  };
  runtime.previousPosition = { ...runtime.position };
  runtime.velocity = { x: 0, y: -30 };
  runtime.grounded = false;
  runtime.supportPlatform = null;
  runtime.state = "fall";
  runtime.ledge = null;
  runtime.ledgeCooldownFrames = 0;
  runtime.hitstunFrames = 0;
  return game.step([fighterInput, createEmptyInput()]);
};

describe("combat math", () => {
  it("scales launch and hitstun with percent", () => {
    const low = calculateMeleeKnockback({
      damage: 8,
      postHitPercent: 0,
      weight: 100,
      baseKnockback: 30,
      knockbackGrowth: 0.8,
    });
    const high = calculateMeleeKnockback({
      damage: 8,
      postHitPercent: 150,
      weight: 100,
      baseKnockback: 30,
      knockbackGrowth: 0.8,
    });
    expect(high).toBeGreaterThan(low);
    expect(meleeHitstunFrames(high)).toBeGreaterThan(meleeHitstunFrames(low));
  });

  it("creates and decays directional launch velocity", () => {
    const launch = meleeLaunchVelocity(100, 45);
    const decayed = decayMeleeLaunchVelocity(launch);
    expect(Math.hypot(decayed.x, decayed.y)).toBeLessThan(Math.hypot(launch.x, launch.y));
    expect(decayed.x).toBeGreaterThan(0);
    expect(decayed.y).toBeGreaterThan(0);
  });


  it("resolves clanks from the authored damage window", () => {
    expect(meleeClankOutcome(10, 10)).toBe("both");
    expect(meleeClankOutcome(20, 5)).toBe("second");
    expect(meleeClankOutcome(5, 20)).toBe("first");
  });
});

describe("authored move contracts", () => {
  it.each(FIGHTER_IDS)("builds finite hitboxes for %s", (fighter) => {
    const definition = getFighterDefinition(fighter);
    for (const [name, attack] of Object.entries(definition.attacks)) {
      const hitboxes = competitiveHitboxesForMove(name as keyof typeof definition.attacks, attack, 0);
      expect(hitboxes.length).toBeGreaterThan(0);
      expect(hitboxes.every(({ radius }) => Number.isFinite(radius) && radius > 0)).toBe(true);
    }
  });

  it("expands ordinary projectile lifetimes but preserves mechanically timed ones", () => {
    const ordinary = {
      kind: "blaster" as const,
      speed: 600,
      gravity: 0,
      lifetimeFrames: 60,
      radius: 12,
    };
    const timed = { ...ordinary, kind: "ground-wave" as const, restsOnGround: true };
    expect(effectiveProjectileLifetime(ordinary)).toBe(
      Math.round(ordinary.lifetimeFrames * STANDARD_PROJECTILE_LIFETIME_MULTIPLIER),
    );
    expect(effectiveProjectileLifetime(timed)).toBe(timed.lifetimeFrames);
  });

  it("widens defensive move timing around active frames", () => {
    const move = {
      startup: 8,
      active: 3,
      counters: false,
      absorbsProjectiles: false,
      reflectsProjectiles: true,
    };
    expect(defensiveMoveActiveAtFrame(4, move)).toBe(true);
    expect(defensiveMoveActiveAtFrame(16, move)).toBe(false);
  });

  it("caps authored jump squat for responsive input", () => {
    expect(effectiveJumpSquatFrames(2)).toBe(2);
    expect(effectiveJumpSquatFrames(8)).toBe(4);
  });
});

describe("open match runtime", () => {
  it("starts with only open fighter packs and finite positions", () => {
    const snapshot = createGame(config, { countdownFrames: 0 }).getSnapshot();
    expect(snapshot.phase).toBe("playing");
    expect(snapshot.fighters.map(({ fighter }) => fighter)).toEqual([
      "wren",
      "hob",
    ]);
    expect(snapshot.fighters.every(({ position }) =>
      Number.isFinite(position.x) && Number.isFinite(position.y)
    )).toBe(true);
  });

  it("accepts movement and jump input on the first playable frame", () => {
    const game = createGame(config, { countdownFrames: 0 });
    const start = game.getSnapshot().fighters[0];
    const move = createEmptyInput();
    move.held.add("right");
    move.pressed.add("right");
    move.direction.x = 1;
    let snapshot = game.step([move, createEmptyInput()]);
    for (let frame = 0; frame < 8; frame += 1) {
      const held = createEmptyInput();
      held.held.add("right");
      held.direction.x = 1;
      snapshot = game.step([held, createEmptyInput()]);
    }
    expect(snapshot.fighters[0].position.x).toBeGreaterThan(start.position.x);

    const jump = createEmptyInput();
    jump.held.add("jump");
    jump.pressed.add("jump");
    snapshot = game.step([jump, createEmptyInput()]);
    expect(snapshot.events.some(({ type }) => type === "jump") ||
      snapshot.fighters[0].state === "jump-squat").toBe(true);
  });
});



describe("landing and movement techniques", () => {

  const landingLag = (shieldBeforeLanding: boolean): {
    lagFrames: number;
    landing: GameEvent | undefined;
  } => {
    const game = createGame(matchConfig(), {
      countdownFrames: 0,
      spawnPositions: [{ x: -220, y: 135 }, { x: 320, y: 60 }],
    });
    game.step([
      input({ held: ["attack"], pressed: ["attack"] }),
      createEmptyInput(),
    ]);
    let snapshot = game.getSnapshot();
    if (shieldBeforeLanding) {
      for (let frame = 0; frame < 40; frame += 1) {
        const fighter = snapshot.fighters[0];
        if (fighter.velocity.y < 0 && fighter.position.y < 92) break;
        snapshot = game.step(idlePair());
      }
      game.step([
        input({ held: ["dodge"], pressed: ["dodge"] }),
        createEmptyInput(),
      ]);
    }
    let landing: GameEvent | undefined;
    for (let frame = 0; frame < 60 && !landing; frame += 1) {
      snapshot = game.step(idlePair());
      landing = snapshot.events.find(({ type, slot }) => type === "land" && slot === 0);
    }
    let lagFrames = 0;
    while (game.getSnapshot().fighters[0].state === "crouch" && lagFrames < 30) {
      game.step(idlePair());
      lagFrames += 1;
    }
    return { lagFrames, landing };
  };


  it("has no L-cancel: shield timed before contact leaves aerial landing lag alone", () => {
    const normal = landingLag(false);
    const shielded = landingLag(true);
    expect(shielded.landing).toBeDefined();
    expect(shielded.lagFrames).toBe(normal.lagFrames);
  });
});

describe("input buffering", () => {

  it("expires a buffered action that arrives too early", () => {
    const game = createGame(matchConfig(), {
      countdownFrames: 0,
      spawnPositions: [{ x: -300, y: 60 }, { x: 300, y: 60 }],
    });
    settle(game);
    game.step([
      input({ held: ["attack"], pressed: ["attack"] }),
      createEmptyInput(),
    ]);
    game.step([
      input({ held: ["special"], pressed: ["special"] }),
      createEmptyInput(),
    ]);
    const events: GameEvent[] = [];
    for (let frame = 0; frame < 24; frame += 1) events.push(...game.step(idlePair()).events);
    expect(events.some(({ type, move }) =>
      type === "attack" && move === "neutral-special"
    )).toBe(false);
    expect(game.getSnapshot().fighters[0].currentMove).toBeNull();
  });
});

type LaunchProbe = {
  position: { x: number; y: number };
  previousPosition: { x: number; y: number };
  velocity: { x: number; y: number };
  launchVelocity: { x: number; y: number };
  grounded: boolean;
  supportPlatform: string | null;
  hitstopFrames: number;
  hitstunFrames: number;
  techable: boolean;
  state: string;
  definition: { size: { width: number; height: number } };
};

type LaunchInternals = {
  fighters: [LaunchProbe, LaunchProbe];
  applyLaunch: (
    target: LaunchProbe,
    attacker: LaunchProbe,
    damage: number,
    angle: number,
    baseKnockback: number,
    growth: number,
    hitstun: number,
    targetInput: InputFrame,
  ) => void;
};

const launchScenario = (): {
  game: ReturnType<typeof createGame>;
  internals: LaunchInternals;
} => {
  const game = createGame(matchConfig(), {
    countdownFrames: 0,
    spawnPositions: [{ x: -80, y: 60 }, { x: 80, y: 420 }],
  });
  return { game, internals: game as unknown as LaunchInternals };
};

describe("directional influence and teching", () => {
  it("rotates launch with DI chosen during hitstop without changing speed", () => {
    const { game, internals } = launchScenario();
    const [attacker, target] = internals.fighters;
    internals.applyLaunch(target, attacker, 6, 0, 45, 0.8, 8, createEmptyInput());
    const speed = Math.hypot(target.launchVelocity.x, target.launchVelocity.y);
    target.hitstopFrames = 2;
    const heldUp = input({ held: ["up"], direction: { x: 0, y: 1 } });
    game.step([createEmptyInput(), heldUp]);
    game.step([createEmptyInput(), heldUp]);

    expect(Math.hypot(target.launchVelocity.x, target.launchVelocity.y)).toBeCloseTo(speed, 6);
    expect(target.launchVelocity.y).toBeGreaterThan(speed * 0.3);
    expect(target.launchVelocity.x).toBeGreaterThan(0);
  });

  it("applies one SDI pulse on a direction edge without repeating a held input", () => {
    const { game, internals } = launchScenario();
    const [attacker, target] = internals.fighters;
    internals.applyLaunch(target, attacker, 6, 0, 45, 0.8, 8, createEmptyInput());
    target.position = { x: 80, y: 420 };
    target.previousPosition = { ...target.position };
    target.velocity = { x: 0, y: 0 };
    target.launchVelocity = { x: 0, y: 0 };
    target.grounded = false;
    target.supportPlatform = null;
    target.hitstopFrames = 4;

    game.step(idlePair());
    const beforePulse = target.position.x;
    game.step([
      createEmptyInput(),
      input({ held: ["right"], pressed: ["right"], direction: { x: 1, y: 0 } }),
    ]);
    expect(target.position.x - beforePulse).toBeCloseTo(SDI_DISTANCE, 6);
    const afterPulse = target.position.x;
    game.step([
      createEmptyInput(),
      input({ held: ["right"], direction: { x: 1, y: 0 } }),
    ]);
    expect(target.position.x).toBeCloseTo(afterPulse, 6);
  });

  it("applies held ASDI once as hitstop ends", () => {
    const { game, internals } = launchScenario();
    const [attacker, target] = internals.fighters;
    internals.applyLaunch(target, attacker, 6, 0, 45, 0.8, 8, createEmptyInput());
    target.position = { x: 80, y: 420 };
    target.previousPosition = { ...target.position };
    target.velocity = { x: 0, y: 0 };
    target.launchVelocity = { x: 0, y: 0 };
    target.grounded = false;
    target.supportPlatform = null;
    target.hitstopFrames = 2;
    const heldRight = input({ held: ["right"], direction: { x: 1, y: 0 } });

    const startX = target.position.x;
    game.step([createEmptyInput(), heldRight]);
    expect(target.position.x).toBeCloseTo(startX, 6);
    game.step([createEmptyInput(), heldRight]);
    expect(target.position.x - startX).toBeCloseTo(ASDI_DISTANCE, 6);
    const afterAsdi = target.position.x;
    game.step(idlePair());
    expect(target.position.x).toBeCloseTo(afterAsdi, 6);
  });


});


describe("hit integration, recovery, and knockouts", () => {
  const jabHitAt = (percent: number): {
    event: GameEvent;
    snapshot: GameSnapshot;
  } => {
    const game = createGame(matchConfig(), {
      countdownFrames: 0,
      spawnPositions: [{ x: -40, y: 60 }, { x: 40, y: 60 }],
    });
    settle(game);
    const internals = game as unknown as {
      fighters: [unknown, { percent: number }];
    };
    internals.fighters[1].percent = percent;
    game.step([
      input({ held: ["attack"], pressed: ["attack"] }),
      createEmptyInput(),
    ]);
    for (let frame = 0; frame < 16; frame += 1) {
      const snapshot = game.step(idlePair());
      const event = snapshot.events.find(({ type, target, move }) =>
        type === "hit" && target === 1 && move === "jab"
      );
      if (event) return { event, snapshot };
    }
    throw new Error("The calibration strike did not connect");
  };

  it("applies damage, hitstop, hitstun, and directional launch on contact", () => {
    const { event, snapshot } = jabHitAt(0);
    expect(event.damage).toBeGreaterThan(0);
    expect(Math.hypot(event.velocity?.x ?? 0, event.velocity?.y ?? 0)).toBeGreaterThan(0);
    expect(snapshot.fighters[1].percent).toBeGreaterThan(0);
    expect(snapshot.fighters[1].velocity.x).toBeGreaterThan(0);
    expect(snapshot.fighters.some(({ hitstunFrames }) => hitstunFrames > 0)).toBe(true);
  });

  it("makes the same normal attack launch farther at high percent", () => {
    const fresh = jabHitAt(0).event;
    const critical = jabHitAt(150).event;
    const freshSpeed = Math.hypot(fresh.velocity?.x ?? 0, fresh.velocity?.y ?? 0);
    const criticalSpeed = Math.hypot(critical.velocity?.x ?? 0, critical.velocity?.y ?? 0);
    expect(criticalSpeed).toBeGreaterThan(freshSpeed * 1.4);
  });


  it("removes a stock and emits a knockout beyond the blast zone", () => {
    const game = createGame(matchConfig(), { countdownFrames: 0 });
    const internals = game as unknown as {
      fighters: [{ position: { x: number; y: number } }, unknown];
    };
    internals.fighters[0].position.x = game.getSnapshot().stage.blastZone.right + 1;
    const snapshot = game.step(idlePair());
    expect(snapshot.fighters[0]).toMatchObject({ stocks: 2, state: "ko" });
    expect(snapshot.events).toEqual(expect.arrayContaining([
      expect.objectContaining({ type: "ko", slot: 0 }),
    ]));
  });


});

describe("authored move data", () => {
  it("uses a pack's authored hitbox chain for live collisions", () => {
    const definition = getFighterDefinition("wren");
    const original = definition.attacks.jab;
    // Push the only bubble far behind the attacker: an opponent in front must
    // no longer be hit, proving authored hitboxes replace the derived chain.
    definition.attacks.jab = {
      ...original,
      hitboxes: [{ offset: { x: -90, y: 10 }, radius: 12, kind: "sweet", priority: 2 }],
    };
    try {
      const game = createGame(matchConfig(), {
        countdownFrames: 0,
        spawnPositions: [{ x: -30, y: 60 }, { x: 30, y: 60 }],
      });
      settle(game);
      const attackerX = game.getSnapshot().fighters[0].position.x;
      game.step([input({ held: ["attack"], pressed: ["attack"] }), createEmptyInput()]);
      const seen = [];
      for (let frame = 0; frame < original.startup + original.active + 2; frame += 1) {
        seen.push(...game.debugActiveHitboxes());
        game.step(idlePair());
      }
      expect(seen.length).toBeGreaterThan(0);
      expect(seen.every((hitbox) => hitbox.slot === 0 && hitbox.move === "jab")).toBe(true);
      expect(seen[0]!.position.x).toBeCloseTo(attackerX - 90, 0);
      expect(seen[0]).toMatchObject({ radius: 12, kind: "sweet", priority: 2 });
      expect(game.getSnapshot().fighters[1].percent).toBe(0);
    } finally {
      definition.attacks.jab = original;
    }
  });

  it("reports no hitboxes outside a move's active frames", () => {
    const game = createGame(matchConfig(), { countdownFrames: 0 });
    settle(game);
    expect(game.debugActiveHitboxes()).toEqual([]);
  });
});

describe("authored move timing", () => {
  /** Temporarily replaces one fighter's move, restoring it afterwards. */
  const withMove = <T>(
    fighter: FighterId,
    move: MoveName,
    changes: Partial<AttackDefinition>,
    run: () => T,
  ): T => {
    const definition = getFighterDefinition(fighter);
    const original = definition.attacks[move];
    definition.attacks[move] = { ...original, ...changes };
    try {
      return run();
    } finally {
      definition.attacks[move] = original;
    }
  };

  /**
   * P2 (george) starts a slow jab that never becomes active in time; P1
   * (kaykit-knight) jabs into it. Returns P2's state once P1's jab is over.
   */
  const jabIntoSlowMove = () => {
    const game = createGame(matchConfig(), {
      countdownFrames: 0,
      spawnPositions: [{ x: -30, y: 60 }, { x: 30, y: 60 }],
    });
    settle(game);
    game.step([createEmptyInput(), input({ held: ["attack"], pressed: ["attack"] })]);
    game.step([input({ held: ["attack"], pressed: ["attack"] }), createEmptyInput()]);
    const events: GameEvent[] = [];
    for (let frame = 0; frame < 14; frame += 1) events.push(...game.step(idlePair()).events);
    return { target: game.getSnapshot().fighters[1], events };
  };
  const slowJab: Partial<AttackDefinition> = { startup: 40, active: 1, recovery: 4 };

  it("uses authored landing lag and the auto-cancel windows", () => {
    const nair = getFighterDefinition("wren").attacks["neutral-air"];
    expect(landingLagFramesForAttack({ ...nair, landingLag: 21 })).toBe(21);
    expect(landingLagFramesForAttack(nair)).toBe(landingLagFramesForAttack({ ...nair }));
    const window = { autoCancel: { before: 3, after: 20 } };
    expect(aerialAutoCancelled(window, 2)).toBe(true);
    expect(aerialAutoCancelled(window, 3)).toBe(false);
    expect(aerialAutoCancelled(window, 19)).toBe(false);
    expect(aerialAutoCancelled(window, 20)).toBe(true);
    expect(aerialAutoCancelled({}, 0)).toBe(false);
    expect(AUTO_CANCEL_LANDING_FRAMES).toBeLessThan(landingLagFramesForAttack(nair));
  });

  it("lands an aerial with its own lag, or the auto-cancel landing inside its window", () => {
    const nair = getFighterDefinition("wren").attacks["neutral-air"];
    const shortLag = { ...nair, landingLag: 6, autoCancel: { after: 10 } };
    expect(aerialLandingLagFrames(shortLag, 12)).toBe(AUTO_CANCEL_LANDING_FRAMES);
    expect(aerialLandingLagFrames(shortLag, 5)).toBe(6);
    // An auto-cancel landing never lengthens a move's own shorter lag.
    const tinyLag = { ...nair, landingLag: 2, autoCancel: { after: 10 } };
    expect(aerialLandingLagFrames(tinyLag, 12)).toBe(Math.min(2, AUTO_CANCEL_LANDING_FRAMES));
  });

  it("reads move frame windows inclusively", () => {
    expect(moveFrameWindowActive({ start: 2, end: 4 }, 1)).toBe(false);
    expect(moveFrameWindowActive({ start: 2, end: 4 }, 2)).toBe(true);
    expect(moveFrameWindowActive({ start: 2, end: 4 }, 4)).toBe(true);
    expect(moveFrameWindowActive({ start: 2, end: 4 }, 5)).toBe(false);
    expect(moveFrameWindowActive(undefined, 0)).toBe(false);
  });

  it("lets a move's intangible window ignore hits", () => {
    const control = withMove("hob", "jab", slowJab, jabIntoSlowMove);
    expect(control.target.percent).toBeGreaterThan(0);

    const intangible = withMove("hob", "jab", { ...slowJab, intangible: { start: 0, end: 39 } }, jabIntoSlowMove);
    expect(intangible.target.percent).toBe(0);
    expect(intangible.target.intangible).toBe(true);
    expect(intangible.target.currentMove).toBe("jab");
  });

  it("lets super armor take damage without interrupting the move", () => {
    const control = withMove("hob", "jab", slowJab, jabIntoSlowMove);
    expect(control.target.currentMove).toBeNull();

    const armored = withMove("hob", "jab", { ...slowJab, superArmor: { start: 0, end: 39 } }, jabIntoSlowMove);
    expect(armored.target.percent).toBeGreaterThan(0);
    expect(armored.target.currentMove).toBe("jab");
    expect(armored.target.state).not.toBe("hitstun");
    expect(armored.target.armored).toBe(true);
    expect(armored.events).toEqual(expect.arrayContaining([
      expect.objectContaining({ type: "hit", target: 1, armored: true }),
    ]));
  });

  it("launches with a hitbox's own angle and knockback", () => {
    const launch = (hitbox: Record<string, number>) =>
      withMove("wren", "jab", {
        hitboxes: [{ offset: { x: 30, y: 4 }, radius: 30, ...hitbox }],
      }, () => {
        const game = createGame(matchConfig(), {
          countdownFrames: 0,
          spawnPositions: [{ x: -30, y: 60 }, { x: 30, y: 60 }],
        });
        settle(game);
        game.step([input({ held: ["attack"], pressed: ["attack"] }), createEmptyInput()]);
        let peak = { x: 0, y: 0 };
        for (let frame = 0; frame < 30; frame += 1) {
          const { velocity } = game.step(idlePair()).fighters[1];
          if (Math.hypot(velocity.x, velocity.y) > Math.hypot(peak.x, peak.y)) peak = velocity;
        }
        return peak;
      });
    const sideways = launch({ angle: 0, baseKnockback: 140, knockbackGrowth: 0 });
    const upward = launch({ angle: 90, baseKnockback: 140, knockbackGrowth: 0 });
    expect(Math.abs(sideways.x)).toBeGreaterThan(Math.abs(sideways.y));
    expect(upward.y).toBeGreaterThan(Math.abs(upward.x));
  });


  it("lets super armor absorb launching items", () => {
    withMove("hob", "jab", { ...slowJab, superArmor: { start: 0, end: 39 } }, () => {
      const game = createGame(matchConfig(), { countdownFrames: 0 });
      settle(game);
      game.step([createEmptyInput(), input({ held: ["attack"], pressed: ["attack"] })]);
      game.step(idlePair());
      const internals = game as unknown as {
        fighters: [unknown, unknown];
        applyActivatedItem(item: unknown, target: unknown, input: InputFrame): boolean;
      };
      const before = game.getSnapshot().fighters[1];
      const consumed = internals.applyActivatedItem(
        { kind: "blast-core", owner: 0, position: { x: before.position.x - 20, y: before.position.y } },
        internals.fighters[1],
        createEmptyInput(),
      );
      const after = game.getSnapshot().fighters[1];
      expect(consumed).toBe(true);
      expect(after.percent).toBeGreaterThan(before.percent);
      expect(after.currentMove).toBe("jab");
      expect(after.state).not.toBe("hitstun");
    });
  });
});
