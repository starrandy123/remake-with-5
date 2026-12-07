import type { GameSnapshot } from "./engine";
import { damageColor } from "../ui/hudDamage";
import { publicAsset } from "./publicAsset";

/**
 * The battle HUD (round 3, DESIGN section 3): TOP RIGHT, one plaque per fighter (a square-cornered CREAM-edged badge with the head, the damage
 * as a BIG whole number in the damage ramp, small stock pips, a P1 / BOT tag), the timer to the LEFT of the plaques. Drawn on the game canvas,
 * so a screenshot, the film and the wall HUD read the same pixels; the base's bottom bar is gone from ui.ts and styles.css.
 * Pure layout (`hudLayout`) so the wall can check the plaques sit in the top-right quarter on every screen shape.
 */
export interface Rect { x: number; y: number; w: number; h: number }
export interface HudLayout { plaques: [Rect, Rect]; timer: Rect; stacked: boolean }

/** Landscape (wider than tall): two plaques side by side in the top right. Upright phone: the two stack in the top-right quarter. */
export const hudLayout = (width: number, height: number): HudLayout => {
  const portrait = height > width;
  const u = Math.max(0.5, Math.min(width, portrait ? height * 0.5 : width) / (portrait ? 400 : 1280));
  const margin = Math.round(10 * Math.max(0.8, u));
  if (!portrait) {
    const w = Math.round(212 * u), h = Math.round(86 * u), gap = Math.round(8 * u);
    const second = { x: width - margin - w, y: margin, w, h };
    const first = { x: second.x - gap - w, y: margin, w, h };
    const timer = { x: first.x - Math.round(110 * u) - gap, y: margin, w: Math.round(110 * u), h: Math.round(44 * u) };
    return { plaques: [first, second], timer, stacked: false };
  }
  // the quarter is x > width / 2, y < height / 2: a plaque is at most half the width wide and the pair stacks inside it
  const w = Math.min(Math.round(width * 0.47), Math.round(190 * u)), h = Math.round(w * 0.44), gap = Math.round(6 * u);
  const x = width - margin - w;
  const first = { x, y: margin, w, h };
  const second = { x, y: margin + h + gap, w, h };
  const tw = Math.round(width * 0.3);
  return { plaques: [first, second], timer: { x: x - tw - gap, y: margin, w: tw, h: Math.round(36 * u) }, stacked: true };
};

/** The damage as the HUD writes it: a whole number, no decimals, no sign. */
export const damageText = (percent: number): string => String(Math.min(999, Math.max(0, Math.floor(Number.isFinite(percent) ? percent + 1e-6 : 0))));
export const timerText = (ms: number | null): string => {
  if (ms === null) return "";
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

const CREAM = "#F2E6C9", INK = "#141018", NAVY = "#23304D";
/** The plaque's own colour: opaque ink, so a number's contrast is the same over every sky. */
export const PLAQUE = INK;

const channel = (v: number): number => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
/** WCAG relative luminance of a #rrggbb colour. */
export const luminance = (hex: string): number => {
  const n = Number.parseInt(hex.replace("#", "").slice(0, 6), 16);
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
};
/** WCAG contrast ratio of two colours (1..21). */
export const contrast = (a: string, b: string): number => { const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]; return (hi + 0.05) / (lo + 0.05); };
/**
 * How a damage number is painted so it reads on the plaque at every value 0-999 (at least 3:1): the damage colour when that holds against the plaque with an
 * INK stroke; otherwise (the dark reds and the near-black of 250+) the same colour inside a thick CREAM stroke, which holds against the plaque and against the fill.
 */
export const damageStyle = (percent: number): { fill: string; stroke: string; strokeWidth: number } => {
  const fill = damageColor(percent);
  if (contrast(fill, PLAQUE) >= 3) return { fill, stroke: INK, strokeWidth: 7 };
  return { fill, stroke: CREAM, strokeWidth: 9 };
};
const SLOT_ACCENT = ["#1FA39A", "#D2582C"] as const;

export class Hud {
  private readonly heads = new Map<string, HTMLImageElement>();
  /** "P1" / "BOT" tags, set by main.ts when the match starts. */
  tags: [string, string] = ["P1", "P2"];

  prepare(fighters: readonly string[]): Promise<void[]> {
    const loads: Promise<void>[] = [];
    for (const f of fighters) {
      if (this.heads.has(f)) continue;
      const image = new Image();
      image.crossOrigin = "anonymous"; // the panel runs the page on an opaque origin: pixel reads need CORS images
      image.decoding = "async";
      image.src = publicAsset(`assets/knockoff/hud/head_${f}.webp`);
      this.heads.set(f, image);
      loads.push(image.decode().catch(() => undefined));
    }
    return Promise.all(loads);
  }

  headFor(fighter: string): HTMLImageElement | null {
    const image = this.heads.get(fighter);
    return image && image.complete && image.naturalWidth > 0 ? image : null;
  }

  decodedBytes(): number {
    let n = 0;
    for (const image of this.heads.values()) if (image.complete) n += image.naturalWidth * image.naturalHeight * 4;
    return n;
  }

  draw(ctx: CanvasRenderingContext2D, snapshot: GameSnapshot, width: number, height: number, elapsedSeconds: number): void {
    const layout = hudLayout(width, height);
    const k = layout.plaques[0].h / 86;
    ctx.save();
    ctx.textBaseline = "alphabetic";
    // the timer, left of the plaques
    const time = timerText(snapshot.remainingTimeMs);
    if (time) {
      const r = layout.timer;
      ctx.font = `900 ${Math.round(30 * k)}px Impact, Haettenschweiler, "Arial Black", sans-serif`;
      ctx.textAlign = "right";
      ctx.lineJoin = "round";
      ctx.lineWidth = 6 * k; ctx.strokeStyle = INK; ctx.strokeText(time, r.x + r.w, r.y + r.h * 0.78);
      ctx.fillStyle = CREAM; ctx.fillText(time, r.x + r.w, r.y + r.h * 0.78);
    }
    snapshot.fighters.forEach((fighter, slot) => this.plaque(ctx, layout.plaques[slot]!, fighter, slot, k, elapsedSeconds));
    ctx.restore();
  }

  private plaque(ctx: CanvasRenderingContext2D, r: Rect, fighter: GameSnapshot["fighters"][number], slot: number, k: number, elapsed: number): void {
    const accent = SLOT_ACCENT[slot] ?? "#1FA39A";
    ctx.save();
    // the plaque: ink panel, square corners, a CREAM edge
    ctx.fillStyle = PLAQUE;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.lineWidth = 3 * k; ctx.strokeStyle = CREAM; ctx.strokeRect(r.x + 1.5 * k, r.y + 1.5 * k, r.w - 3 * k, r.h - 3 * k);
    // the head badge (square, CREAM-edged), in the fighter's colour
    const b = r.h - 14 * k, bx = r.x + 7 * k, by = r.y + 7 * k;
    ctx.fillStyle = NAVY; ctx.fillRect(bx, by, b, b);
    const head = this.heads.get(fighter.fighter);
    if (head && head.complete && head.naturalWidth > 0) ctx.drawImage(head, bx, by, b, b);
    ctx.lineWidth = 3 * k; ctx.strokeStyle = CREAM; ctx.strokeRect(bx, by, b, b);
    ctx.fillStyle = accent; ctx.fillRect(bx, by + b - 5 * k, b, 5 * k);
    // the tag
    ctx.font = `800 ${Math.round(11 * k)}px "Arial Black", Impact, sans-serif`;
    ctx.textAlign = "left";
    const tag = this.tags[slot] ?? `P${slot + 1}`;
    ctx.fillStyle = accent; ctx.fillRect(bx, by - 0 * k, ctx.measureText(tag).width + 8 * k, 14 * k);
    ctx.fillStyle = INK; ctx.fillText(tag, bx + 4 * k, by + 11 * k);
    // the damage: a big whole number in the ramp (near-black gets a white edge)
    const text = damageText(fighter.percent);
    const style = damageStyle(fighter.percent);
    const nx = bx + b + 10 * k;
    ctx.font = `900 ${Math.round(46 * k)}px Impact, Haettenschweiler, "Arial Black", sans-serif`;
    ctx.textAlign = "left"; ctx.lineJoin = "round";
    const bump = fighter.hitTint ? Math.sin(elapsed * 60) * 1.5 * k : 0;
    ctx.lineWidth = style.strokeWidth * k; ctx.strokeStyle = style.stroke; ctx.strokeText(text, nx, r.y + r.h * 0.66 + bump);
    ctx.fillStyle = style.fill; ctx.fillText(text, nx, r.y + r.h * 0.66 + bump);
    // the stocks: small pips under the number
    const pip = 9 * k;
    for (let i = 0; i < Math.min(5, fighter.stocks); i += 1) {
      const px = nx + i * (pip + 4 * k), py = r.y + r.h - 7 * k - pip;
      ctx.fillStyle = accent; ctx.fillRect(px, py, pip, pip);
      ctx.lineWidth = 2 * k; ctx.strokeStyle = CREAM; ctx.strokeRect(px, py, pip, pip);
    }
    if (fighter.stocks > 5) { ctx.font = `800 ${Math.round(11 * k)}px sans-serif`; ctx.fillStyle = CREAM; ctx.fillText(`x${fighter.stocks}`, nx + 5 * (pip + 4 * k), r.y + r.h - 7 * k); }
    ctx.restore();
  }
}
