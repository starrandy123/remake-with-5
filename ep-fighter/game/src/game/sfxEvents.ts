import type { FighterSnapshot, GameEvent, GameSnapshot } from "./engine";
import { getFighterDefinition } from "./roster";
import { weaponDefinition } from "./weapons";
import { sfx, type Sfx } from "./sfx";
import { artSlotOf } from "./vfx";
import { BANK, type SoundId } from "./sfxBank";

/**
 * Which sound an engine event or a move's frame asks for (round 4B). main.ts routes the base's events (hit, KO, countdown, land, jump, dodge ...) through audio.ts;
 * this module hears the rest from the snapshot: the swing's whoosh per weapon, the signature's own sound on its first active frame, the recovery and the ground
 * pound by weapon, the landing of a pound, the chase dodge, the granted air jump, the dash jump, a weapon picked up, thrown and planted.
 * Pure data in, ids out (`soundsFor`), so the wall SND can read every row against the engine's events without a speaker.
 */
const moveSlot = (move: string): string => move.replace(/-/g, "_");
const weaponClass = (weapon: string | null | undefined): "unarmed" | "cleaver" | "mallet" => (weapon === "cleaver" || weapon === "mallet" ? weapon : "unarmed");

/** The sound a move makes on its first active frame, or null (a light move's whoosh is the attack event's). */
export const moveSoundId = (pack: string, move: string): SoundId | null => {
  const slot = moveSlot(move);
  const sig = `sig:${pack}:${slot}` as SoundId;
  if (sig in BANK) return sig;
  const weapon = pack.endsWith("-cleaver") ? "cleaver" : pack.endsWith("-mallet") ? "mallet" : "unarmed";
  if (slot === "up_special") return `rec:${weapon}` as SoundId;
  if (slot === "down_special") return `pound:${weapon}` as SoundId;
  return null;
};

/** The ids an event asks for (the snapshot gives the fighters' weapons). */
export const soundsFor = (event: GameEvent, snapshot: GameSnapshot): SoundId[] => {
  const raw = event as unknown as Record<string, unknown>;
  const fighter: FighterSnapshot | undefined = event.slot === undefined ? undefined : snapshot.fighters[event.slot];
  switch (event.type as string) {
    case "attack": return [`whoosh_${weaponClass((raw.weapon as string | undefined) ?? fighter?.weapon)}`];
    case "weapon-pickup": return ["pickup"];
    case "weapon-throw": return ["throw"];
    case "weapon-land": return ["plant"];
    case "pound-land": return ["land_heavy"];
    case "chase-dodge": return ["chase_dodge"];
    case "air-jump-granted": return ["air_jump_granted"];
    case "dash-jump": return ["dash_jump"];
    case "air-jump-puff": return ["air_jump"];
    default: return [];
  }
};

export class SfxEvents {
  private prev = new Map<number, { move: string; frame: number }>();
  private lastFrame = -1;
  constructor(private readonly engine: Sfx = sfx) {}

  /** Call once per new snapshot (the renderer does, beside the VFX). Returns the ids it asked for this frame. */
  consume(snapshot: GameSnapshot): SoundId[] {
    if (snapshot.frame === this.lastFrame) return [];
    if (snapshot.frame < this.lastFrame) this.prev.clear();
    this.lastFrame = snapshot.frame;
    const asked: SoundId[] = [];
    for (const event of snapshot.events) for (const id of soundsFor(event, snapshot)) asked.push(id);
    for (const f of snapshot.fighters) {
      const before = this.prev.get(f.slot);
      if (f.currentMove && f.hitstunFrames <= 0) {
        const def = weaponDefinition(getFighterDefinition(f.fighter), f.weapon).attacks[f.currentMove];
        const fresh = !before || before.move !== f.currentMove || f.moveFrame < before.frame;
        const startup = def?.startup ?? 6;
        const crossed = (fresh ? -1 : before!.frame) < startup && f.moveFrame >= startup;
        const id = crossed ? moveSoundId(f.renderPack, artSlotOf(f)) : null;
        if (id) asked.push(id);
        this.prev.set(f.slot, { move: f.currentMove, frame: f.moveFrame });
      } else this.prev.delete(f.slot);
    }
    for (const id of asked) this.engine.play(id, { gapMs: 40, key: `${id}` });
    return asked;
  }
}

export const sfxEvents = new SfxEvents();
