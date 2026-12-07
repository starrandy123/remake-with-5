import type { FighterId, StageId } from "./contracts";
import type { FighterAudioCueName } from "./fighterAudio.mjs";
import type { ItemKind } from "./items";
import { DEFAULT_STAGE_ID } from "./stages";
import { sfx, type Sfx } from "./sfx";
import type { SoundId } from "./sfxBank";

/**
 * The audio engine (round 4B): every sound is a ZzFX row (sfxBank.ts, vendored ZzFX v2.29, MIT). The base's Kenney samples, its combat and menu music and the per-fighter
 * voice files are no longer reachable from here: nothing in this file names an audio file. The public surface is kept so main.ts and the settings screen are unchanged
 * (music calls remember their mode and play nothing; the mix is the hits, the swings, the signatures, the countdown and the KO).
 */
export type MusicMode = "off" | "menu" | "combat";
export type MusicTrackId = "menu" | StageId;
export type SoundEffect = "hit" | "shield" | "jump" | "ko" | "menu" | "countdown";
export type FighterAudioCue = FighterAudioCueName;

export interface AudioVolumes { master: number; music: number; effects: number }
export interface AudioEngineOptions { masterVolume?: number; musicVolume?: number; effectsVolume?: number; engine?: Sfx }
export interface SoundEffectOptions { strength?: number; count?: number }
export type MenuStreamStatus = "idle" | "loading" | "ready" | "failed";

const clamp = (value: number): number => Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));

/** An engine `sound` name of a cue -> the bank row (and its gain / minimum gap in ms). Names not listed are silent. */
const CUE_ROWS: Readonly<Record<string, readonly [SoundId, number, number]>> = {
  land: ["land", 0.8, 45], "shield-break": ["clank", 1, 60], "projectile-reflect": ["clank", 0.8, 60], victory: ["victory", 1, 500], dodge: ["dodge", 0.8, 70],
  throw: ["throw", 0.9, 70], "item-pickup": ["pickup", 0.9, 80], "item-spawn": ["plant", 0.6, 100], respawn: ["respawn", 0.9, 200], clank: ["clank", 0.8, 55],
  parry: ["clank", 1, 60], ledge: ["land", 0.6, 80], wavedash: ["dash_jump", 0.6, 45],
};
const FIGHTER_CUES: Readonly<Partial<Record<FighterAudioCue, readonly [SoundId, number, number]>>> = {
  jump: ["jump", 0.8, 0], victory: ["victory", 1, 500], announce: ["ready", 0.8, 250],
};

export class GameAudio {
  private volumes: AudioVolumes;
  private mode: MusicMode = "off";
  private track: MusicTrackId | null = null;
  private paused = false;
  private disposed = false;
  private readonly engine: Sfx;

  constructor(options: AudioEngineOptions = {}) {
    this.engine = options.engine ?? sfx;
    this.volumes = { master: clamp(options.masterVolume ?? 1), music: clamp(options.musicVolume ?? 0.72), effects: clamp(options.effectsVolume ?? 0.85) };
    this.syncVolumes();
  }

  get musicMode(): MusicMode { return this.mode; }
  get isAvailable(): boolean { return !this.disposed; }
  get isRunning(): boolean { return false; }
  get isMusicPaused(): boolean { return this.paused; }
  get menuStreamingStatus(): MenuStreamStatus { return "idle"; }
  get currentTrack(): MusicTrackId | null { return this.track; }
  getVolumes(): AudioVolumes { return { ...this.volumes }; }
  setMasterVolume(value: number): void { this.volumes.master = clamp(value); this.syncVolumes(); }
  setMusicVolume(value: number): void { this.volumes.music = clamp(value); }
  setEffectsVolume(value: number): void { this.volumes.effects = clamp(value); this.syncVolumes(); }
  setVolumes(volumes: Partial<AudioVolumes>): void {
    if (volumes.master !== undefined) this.setMasterVolume(volumes.master);
    if (volumes.music !== undefined) this.setMusicVolume(volumes.music);
    if (volumes.effects !== undefined) this.setEffectsVolume(volumes.effects);
  }

  async resume(): Promise<boolean> {
    if (this.disposed) return false;
    this.paused = false;
    this.engine.unlock();
    return true;
  }
  unlock(): Promise<boolean> { return this.resume(); }

  /** The first gesture wakes the (suspended) audio context; the listeners stay until a real one has. */
  installAutoplayUnlock(target: EventTarget = document): () => void {
    let active = true;
    const cleanup = (): void => {
      if (!active) return;
      active = false;
      target.removeEventListener("pointerdown", listener, true);
      target.removeEventListener("keydown", listener, true);
    };
    const listener: EventListener = () => { void this.resume().then(cleanup); };
    target.addEventListener("pointerdown", listener, true);
    target.addEventListener("keydown", listener, true);
    return cleanup;
  }

  // music: the game ships none (the base's loops are gone); the calls keep their mode for the screens that read it
  playMusic(mode: Exclude<MusicMode, "off">, stage: StageId = DEFAULT_STAGE_ID): void { this.mode = mode; this.track = mode === "menu" ? "menu" : stage; this.paused = false; }
  startMenuMusic(): void { this.playMusic("menu"); }
  startCombatMusic(_intensity = 0.35, stage: StageId = DEFAULT_STAGE_ID): void { this.playMusic("combat", stage); }
  setCombatIntensity(_value: number): void { /* no music */ }
  pauseMusic(): void { if (this.mode !== "off") this.paused = true; }
  resumeMusic(): void { if (this.mode !== "off") this.paused = false; }
  stopMusic(): void { this.mode = "off"; this.track = null; this.paused = false; }

  playSfx(effect: SoundEffect, options: SoundEffectOptions = {}): void {
    const strength = clamp(options.strength ?? 0.65);
    switch (effect) {
      case "hit": this.row(strength > 0.78 ? "hit_heavy" : strength > 0.48 ? "hit_mid" : "hit_light", 0.8 + strength * 0.2, 0, "hit"); break;
      case "shield": this.row("shield"); break;
      case "jump": this.row("jump", 0.8); break;
      case "ko": this.row("ko"); break;
      case "menu": this.row(strength > 0.7 ? "menu_confirm" : "menu_move", 1, 28); break;
      case "countdown": this.row((options.count ?? 3) <= 0 ? "go" : (options.count === 1 ? "count_1" : options.count === 2 ? "count_2" : "count_3"), 1, 80); break;
    }
  }

  hit(strength = 0.65): void { this.playSfx("hit", { strength }); }
  shield(strength = 0.55): void { this.playSfx("shield", { strength }); }
  jump(): void { this.playSfx("jump"); }
  ko(): void { this.playSfx("ko"); }
  menuMove(): void { this.playSfx("menu", { strength: 0.45 }); }
  menuConfirm(): void { this.playSfx("menu", { strength: 0.9 }); }
  menuBack(): void { this.row("menu_back", 1, 35); }
  boot(): void { this.row("ready", 0.8, 3000); }
  ready(): void { this.row("ready", 1, 500); }
  countdown(count: number): void { this.playSfx("countdown", { count }); }

  /** A fighter's own cue: the swings and the hits are the bank's, so only the jump, the victory and the select-screen call are voiced. */
  fighterCue(_fighter: FighterId, cue: FighterAudioCue, voice: number | "ui" = "ui"): void {
    const row = FIGHTER_CUES[cue];
    if (row) this.row(row[0], row[1], row[2], `${cue}@${voice}`);
  }
  announceFighter(fighter: FighterId): void { this.fighterCue(fighter, "announce"); }
  preloadFighters(_fighters: readonly FighterId[]): void { /* nothing to load: a row is numbers */ }
  item(_kind: ItemKind): void { this.row("pickup", 0.9, 55, "item"); }

  cue(sound: string | undefined): void {
    if (!sound) return;
    const row = CUE_ROWS[sound];
    if (row) this.row(row[0], row[1], row[2], sound);
    else if (sound.startsWith("projectile")) this.row("throw", 0.7, 45, "projectile");
  }

  stopAll(): void { this.stopMusic(); }
  async dispose(): Promise<void> { if (this.disposed) return; this.stopAll(); this.disposed = true; }

  private row(id: SoundId, gain = 1, gapMs = 0, key: string = id): void {
    if (this.disposed) return;
    this.engine.play(id, { gain, gapMs, key });
  }
  private syncVolumes(): void { this.engine.setVolume(this.volumes.master * this.volumes.effects); }
}

export function createAudioEngine(options: AudioEngineOptions = {}): GameAudio {
  return new GameAudio(options);
}
