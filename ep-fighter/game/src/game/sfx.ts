import zzfxSource from "./vendor/zzfx/ZzFX.micro.js?raw";
import { BANK, type SoundId, type ZzfxRow } from "./sfxBank";

/**
 * The sound engine (round 4B): plays a bank row through ZzFX (vendored, MIT, v2.29). The vendored file is kept byte for byte as upstream wrote it; it makes its
 * own AudioContext when it is evaluated, so it is evaluated LAZILY on the first play (the browser has had a gesture by then) inside a function whose
 * `AudioContext` is ours (a real one in a browser, a recording stand-in under node where the walls synthesise every row).
 * `log` records every sound asked for, in order, even when the sound is muted (the wall SND and the film's cue sheet read it).
 */
export interface FakeContext { createBufferSource: () => { connect: () => void; start: () => void; buffer: unknown }; createBuffer: (c: number, n: number, rate: number) => { getChannelData: (c: number) => { set: (s: ArrayLike<number>) => void } }; destination: object; resume?: () => Promise<void>; state?: string }
type ZzfxFn = (...p: number[]) => unknown;

export class Sfx {
  readonly log: string[] = [];
  private volume = 1;
  private zzfx: ZzfxFn | null = null;
  private context: FakeContext | null = null;
  private readonly lastAt = new Map<string, number>();
  constructor(private readonly makeContext?: () => FakeContext) {}

  setVolume(v: number): void { this.volume = Math.max(0, Math.min(1, v)); }
  get gain(): number { return this.volume; }

  private ensure(): ZzfxFn | null {
    if (this.zzfx) return this.zzfx;
    const factory = this.makeContext ?? (typeof AudioContext === "function" ? () => new AudioContext() as unknown as FakeContext : null);
    if (!factory) return null;
    const self = this;
    // eslint-disable-next-line @typescript-eslint/no-implied-eval
    const make = new Function("AudioContext", `${zzfxSource}\n;return { zzfx, zzfxX };`) as (ctx: unknown) => { zzfx: ZzfxFn; zzfxX: FakeContext };
    const loaded = make(function ContextStandIn(this: unknown) { const ctx = factory(); self.context = ctx; return ctx; });
    this.context = loaded.zzfxX;
    this.zzfx = loaded.zzfx;
    return this.zzfx;
  }

  /** Browsers start an AudioContext suspended: the first gesture resumes it. */
  unlock(): void { try { this.ensure(); void this.context?.resume?.(); } catch { /* no audio device */ } }

  /** Plays one row. `gain` scales its volume, `gapMs` is the minimum gap between two plays of `key` (default: the id). */
  play(id: SoundId, opts: { gain?: number; gapMs?: number; key?: string } = {}): boolean {
    this.log.push(id);
    const row = BANK[id] as ZzfxRow | undefined;
    if (!row || this.volume <= 0) return false;
    const key = opts.key ?? id;
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (opts.gapMs && now - (this.lastAt.get(key) ?? -1e9) < opts.gapMs) return false;
    this.lastAt.set(key, now);
    try {
      const zzfx = this.ensure();
      if (!zzfx) return false;
      const params = [...row];
      params[0] = (params[0] ?? 1) * (opts.gain ?? 1) * this.volume;
      zzfx(...params);
      return true;
    } catch { return false; }
  }
}

export const sfx = new Sfx();
