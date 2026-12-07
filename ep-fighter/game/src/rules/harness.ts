// Headless harness for the Knockoff Isle rule walls (EP/tools/rules/check_rules.mjs runs these through vitest).
import type { ActionName, FighterId, InputFrame, MatchConfig } from "../game/contracts";
import { createEmptyInput, createGame, type GameSnapshot } from "../game/engine";

export const H = 88;
export type Game = ReturnType<typeof createGame>;

export const matchConfig = (a: FighterId = "wren", b: FighterId = "hob", cpu = false): MatchConfig => ({
  players: [
    { fighter: a, skin: "00", name: "P1", slot: 0, cpu, cpuLevel: 2 },
    { fighter: b, skin: "00", name: "P2", slot: 1, cpu, cpuLevel: 2 },
  ],
  stocks: 3,
  items: false,
  itemFrequency: "medium",
  stage: "isle",
  stageHazards: false,
});

export const inp = (o: { held?: ActionName[]; pressed?: ActionName[]; x?: number; y?: number } = {}): InputFrame => {
  const held = new Set<ActionName>(o.held ?? []);
  const pressed = new Set<ActionName>(o.pressed ?? []);
  if ((o.x ?? 0) > 0) held.add("right");
  if ((o.x ?? 0) < 0) held.add("left");
  if ((o.y ?? 0) > 0) held.add("up");
  if ((o.y ?? 0) < 0) held.add("down");
  return { held, pressed, released: new Set(), direction: { x: Math.sign(o.x ?? 0), y: Math.sign(o.y ?? 0) } };
};
export const idle = (): [InputFrame, InputFrame] => [createEmptyInput(), createEmptyInput()];

/** Runs until both fighters are playable and settled on the ground. */
export const startedGame = (a: FighterId = "wren", b: FighterId = "hob"): Game => {
  const game = createGame(matchConfig(a, b));
  for (let i = 0; i < 400; i += 1) {
    const s = game.step(idle());
    if (s.phase === "playing" && s.fighters.every((f) => f.grounded && f.state === "idle") && i > 20) break;
  }
  return game;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const runtime = (game: Game, slot: 0 | 1): any => (game as any).fighters[slot];

export const place = (game: Game, slot: 0 | 1, x: number, y: number | null = null): void => {
  const f = runtime(game, slot);
  f.position.x = x;
  f.previousPosition.x = x;
  if (y !== null) { f.position.y = y; f.previousPosition.y = y; }
};

/** FNV-1a over the numbers that make up a match's state. */
export const stateHash = (s: GameSnapshot): string => {
  let h = 0x811c9dc5;
  const feed = (str: string): void => { for (let i = 0; i < str.length; i += 1) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } };
  feed(String(s.frame));
  for (const f of s.fighters) feed(`${f.position.x.toFixed(4)},${f.position.y.toFixed(4)},${f.velocity.x.toFixed(4)},${f.velocity.y.toFixed(4)},${f.percent.toFixed(3)},${f.stocks},${f.state},${f.currentMove}`);
  return (h >>> 0).toString(16);
};

import { CpuController } from "../game/ai";
/** A CPU-vs-CPU match stepper: each controller reads the last snapshot, as the app's loop does. */
export const cpuMatch = (a: FighterId = "wren", b: FighterId = "hob", level: 1 | 2 | 3 = 2) => {
  const game = createGame(matchConfig(a, b, true));
  const cpus = [new CpuController(0, level), new CpuController(1, level)] as const;
  let snap = game.getSnapshot();
  return {
    game,
    step: (): GameSnapshot => {
      snap = game.step([cpus[0].next(snap), cpus[1].next(snap)]);
      return snap;
    },
  };
};

// ---- round 2 helpers (weapons) -------------------------------------------------------------------------------------
import type { WeaponSnapshot } from "../game/engine";
/** A fresh match stepped (idle) to the first frame of play. Returns the game and that frame, so `frame - p0` is the playing frame. */
export const matchAtPlayStart = (a: FighterId = "wren", b: FighterId = "hob") => {
  const game = createGame(matchConfig(a, b));
  let snap = game.getSnapshot();
  while (snap.phase !== "playing") snap = game.step(idle());
  return { game, p0: snap.frame, snap };
};
/** Steps until `done(snapshot)` or `max` frames; returns every snapshot. */
export const stepUntil = (game: Game, make: (i: number) => [InputFrame, InputFrame], done: (s: GameSnapshot) => boolean, max = 4000): GameSnapshot[] => {
  const out: GameSnapshot[] = [];
  for (let i = 0; i < max; i += 1) { const s = game.step(make(i)); out.push(s); if (done(s)) break; }
  return out;
};
export const weaponsOf = (s: GameSnapshot): readonly WeaponSnapshot[] => s.weapons;
