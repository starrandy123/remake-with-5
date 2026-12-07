import type { FighterSnapshot, GameEvent, GameSnapshot } from "./engine";
import vfxData from "./vfx.json";
import { artSlotOf, type VfxView } from "./vfx";

/**
 * Round 6: BLAST FRAMES, the hard-cut hit emphasis of the previous episode's reference (EP2 PROGRESS.md 16:3x: a huge irregular white starburst with a white core, dark-navy
 * speed wedges radiating behind it, white streaks flying) in our palette. Hit-pause emphasis after Masahiro Sakurai's hitstop talks; the camera punch-in eases back over 10 f.
 * Everything is a pure function of the sim frame and the hit that started it (seeded), so the same fight draws the same frames. Data: vfx.json `blast`.
 */
export interface BlastData {
  minPercent: number; silhouetteFrames: number; burstFrames: number; cooldownFrames: number;
  bg: string; victimColor: string; attackerColor: string; burstColor: string; edgeColor: string; wedgeColor: string;
  burstHeight: number; spikes: [number, number]; spikeInner: number; spikeJitter: number; coreRatio: number; edgeWidth: number; shrink: number[];
  wedges: { count: number; widthRad: [number, number]; reach: number };
  streaks: { count: [number, number]; spreadRad: number; start: number; travelH: number; width: number; edgeWidth: number; lenH: [number, number] };
  punch: { zoom: number; frames: number };
  /** The burst's centre sits this many radii past the contact point, along the hit, away from the attacker. */
  push: number;
  rim: { victim: { color: string; px: number }; attacker: { color: string; px: number } };
}
const DATA = vfxData as unknown as { palette: Record<string, string>; signatures: Record<string, unknown>; blast: BlastData };
export const BLAST: BlastData = DATA.blast;
const col = (name: string): string => DATA.palette[name] ?? name;

export interface BlastEvent { start: number; slot: number; attacker: number; at: { x: number; y: number }; dir: { x: number; y: number }; seed: number }

const unit = (seed: number, i: number): number => { let x = (seed * 374761393 + i * 668265263) >>> 0; x = Math.imul(x ^ (x >>> 13), 1274126177) >>> 0; return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };

/** Does this hit fire a blast? Every signature hit, and every heavy hit on a victim at `minPercent`+ damage (the victim's damage AFTER the hit). */
export const blastFor = (event: GameEvent, snapshot: GameSnapshot): boolean => {
  if (event.type !== "hit" || event.slot === undefined || event.target === undefined || event.armored) return false;
  if (event.source && event.source !== "melee") return false;
  const attacker: FighterSnapshot | undefined = snapshot.fighters[event.slot];
  const victim: FighterSnapshot | undefined = snapshot.fighters[event.target];
  if (!attacker || !victim || !attacker.currentMove) return false;
  const signature = `${attacker.renderPack}:${artSlotOf(attacker)}` in DATA.signatures;
  const heavy = event.sound === "hit-heavy" && victim.percent >= BLAST.minPercent;
  return signature || heavy;
};

export class Blast {
  private events: BlastEvent[] = [];
  private lastFrame = -1;
  private readonly lastBySlot = new Map<number, number>();

  /** Call once per sim frame (render.ts: when the snapshot's frame changed) with the events of the frames since the last call. */
  consume(snapshot: GameSnapshot): void {
    if (snapshot.frame === this.lastFrame) return;
    this.lastFrame = snapshot.frame;
    for (const event of snapshot.events) {
      if (!blastFor(event, snapshot)) continue;
      const slot = event.target!;
      const when = event.frame ?? snapshot.frame;
      if (when - (this.lastBySlot.get(slot) ?? -1e9) < BLAST.cooldownFrames) continue;
      this.lastBySlot.set(slot, when);
      const v = event.velocity ?? { x: snapshot.fighters[event.slot!]!.facing, y: 0.4 };
      const len = Math.hypot(v.x, v.y) || 1;
      this.events.push({ start: when, slot, attacker: event.slot!, at: event.position ?? snapshot.fighters[slot]!.position, dir: { x: v.x / len, y: v.y / len }, seed: when * 7 + slot });
    }
    this.events = this.events.filter((e) => snapshot.frame - e.start <= Math.max(BLAST.punch.frames, BLAST.burstFrames) + 1);
  }
  reset(): void { this.events = []; this.lastBySlot.clear(); this.lastFrame = -1; }

  /** The newest blast that is still playing at `frame`, and how many frames into it we are. */
  active(frame: number): { event: BlastEvent; k: number } | null {
    let best: { event: BlastEvent; k: number } | null = null;
    for (const event of this.events) {
      const k = frame - event.start;
      if (k >= 0 && k < Math.max(BLAST.punch.frames, BLAST.burstFrames) && (!best || k < best.k)) best = { event, k };
    }
    return best;
  }
  /** Frames 0..silhouetteFrames-1: the background is dropped and the fighters drawn flat. */
  silhouette(frame: number): { victim: number; attacker: number } | null {
    const a = this.active(frame);
    return a && a.k < BLAST.silhouetteFrames ? { victim: a.event.slot, attacker: a.event.attacker } : null;
  }
  /** The camera's zoom factor: x1.06 at the contact, eased back to 1 over 10 f. */
  punchZoom(frame: number): number {
    const a = this.active(frame);
    if (!a || a.k >= BLAST.punch.frames) return 1;
    const left = 1 - a.k / BLAST.punch.frames;
    return 1 + (BLAST.punch.zoom - 1) * left * left;
  }

  /** The burst, wedges and streaks, drawn over the world (frame 0-1 over the flat scene, 2-4 over the returned one). Never touches the HUD: render.ts draws that after. */
  draw(ctx: CanvasRenderingContext2D, view: VfxView, frame: number, flashes = true): void {
    const a = this.active(frame);
    if (!a || a.k >= BLAST.burstFrames) return;
    const { event, k } = a;
    const flat = k < BLAST.silhouetteFrames;
    if (flat && !flashes) return;
    const c0 = view.worldToScreen(event.at);
    const R = BLAST.burstHeight * view.height * 0.5 * (BLAST.shrink[k] ?? 0.3);
    // pushed away from the attacker along the hit, so the attacker's limb or weapon reaches INTO the burst (the fighters are drawn over it)
    const px = c0.x + event.dir.x * BLAST.push * R, py = c0.y - event.dir.y * BLAST.push * R;
    const c = { x: Math.max(view.width * 0.12, Math.min(view.width * 0.88, px)), y: Math.max(view.height * 0.18, Math.min(view.height * 0.82, py)) };
    ctx.save();
    if (flat) this.wedges(ctx, view, c, event);
    if (k >= BLAST.silhouetteFrames) this.streaks(ctx, view, c, event, k);
    this.star(ctx, c, R, event, k);
    ctx.restore();
  }

  private wedges(ctx: CanvasRenderingContext2D, view: VfxView, c: { x: number; y: number }, event: BlastEvent): void {
    const W = BLAST.wedges; const reach = Math.hypot(view.width, view.height) * W.reach * 0.5;
    ctx.fillStyle = col(BLAST.wedgeColor);
    // the wedges fan out BEHIND the burst: the half-plane opposite the launch is dense, the forward half sparse
    const back = Math.atan2(-event.dir.y, event.dir.x) + Math.PI;
    for (let i = 0; i < W.count; i += 1) {
      const spread = (unit(event.seed, 40 + i) - 0.5) * 2 * (i % 3 === 0 ? Math.PI : 1.15);
      const ang = (i % 3 === 0 ? back + Math.PI : back) + spread;
      const half = (W.widthRad[0] + unit(event.seed, 70 + i) * (W.widthRad[1] - W.widthRad[0])) / 2;
      ctx.beginPath();
      ctx.moveTo(c.x, c.y);
      ctx.lineTo(c.x + Math.cos(ang - half) * reach, c.y + Math.sin(ang - half) * reach);
      ctx.lineTo(c.x + Math.cos(ang + half) * reach, c.y + Math.sin(ang + half) * reach);
      ctx.closePath();
      ctx.fill();
    }
  }

  /** A ragged starburst: 10-14 spikes of uneven length, a white fill, an INK edge, a white core. */
  private star(ctx: CanvasRenderingContext2D, c: { x: number; y: number }, R: number, event: BlastEvent, k: number): void {
    const [lo, hi] = BLAST.spikes; const n = lo + Math.floor(unit(event.seed, 1) * (hi - lo + 1));
    const phase = unit(event.seed, 2) * Math.PI * 2;
    ctx.beginPath();
    for (let i = 0; i < n * 2; i += 1) {
      const spike = i % 2 === 0;
      const j = (unit(event.seed, 100 + i) - 0.5) * 2 * BLAST.spikeJitter;
      const r = spike ? R * (1 + j) * (0.78 + 0.22 * unit(event.seed, 200 + i)) : R * BLAST.spikeInner * (1 + j * 0.6);
      const a = phase + (i / (n * 2)) * Math.PI * 2 + (spike ? 0 : 0) + (unit(event.seed, 300 + i) - 0.5) * 0.12;
      const x = c.x + Math.cos(a) * r, y = c.y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.lineJoin = "miter"; ctx.lineWidth = BLAST.edgeWidth; ctx.strokeStyle = col(BLAST.edgeColor); ctx.stroke();
    ctx.fillStyle = col(BLAST.burstColor); ctx.fill();
    ctx.beginPath(); ctx.arc(c.x, c.y, R * BLAST.coreRatio, 0, Math.PI * 2); ctx.fillStyle = col(BLAST.burstColor); ctx.fill();
    void k;
  }

  /** 6-10 white streaks flying out along the launch (INK under white). */
  private streaks(ctx: CanvasRenderingContext2D, view: VfxView, c: { x: number; y: number }, event: BlastEvent, k: number): void {
    const S = BLAST.streaks; const n = S.count[0] + Math.floor(unit(event.seed, 5) * (S.count[1] - S.count[0] + 1));
    const base = Math.atan2(-event.dir.y, event.dir.x);
    const t = (k - BLAST.silhouetteFrames + 1) / (BLAST.burstFrames - BLAST.silhouetteFrames);
    ctx.lineCap = "round";
    for (let i = 0; i < n; i += 1) {
      const ang = base + (unit(event.seed, 400 + i) - 0.5) * 2 * S.spreadRad;
      const len = (S.lenH[0] + unit(event.seed, 500 + i) * (S.lenH[1] - S.lenH[0])) * view.height;
      const from = (S.start + t * S.travelH * (0.7 + unit(event.seed, 600 + i) * 0.6)) * view.height;
      const x0 = c.x + Math.cos(ang) * from, y0 = c.y + Math.sin(ang) * from;
      const x1 = x0 + Math.cos(ang) * len, y1 = y0 + Math.sin(ang) * len;
      for (const [w, color] of [[S.edgeWidth, col(BLAST.edgeColor)], [S.width, col(BLAST.burstColor)]] as const) {
        ctx.lineWidth = w; ctx.strokeStyle = color; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      }
    }
  }
}
