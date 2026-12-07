import type { BindingMap } from "../game/contracts";
import { P1_SPACE_JUMP_CODE } from "../game/input";

/**
 * Round 5: the painted touch controls (a phone has no keyboard). Drawn on a canvas of their own in our palette (CREAM fill, INK line, semi-transparent),
 * shown only on a touch device and only during a match. Every control drives the SAME key events the keyboard does (P1's bindings), so the engine reads one
 * InputFrame whichever way a person plays: the move pad = A / D / W / S (up also jumps, as W does), JUMP = Space, LIGHT = J, HEAVY = K, DODGE = L, THROW / PICK UP = H.
 * Upright (390 x 844): the game view sits ABOVE a band of controls (`touchLayout().gameHeight`); turned (844 x 390): the controls sit over the lower corners of the full view.
 * Pure layout (`touchLayout`) so wall TOUCH can check every control is inside the screen, thumb-sized and outside the HUD.
 */
export type TouchControlId = "pad" | "jump" | "light" | "heavy" | "dodge" | "throw";
export interface TouchControl { id: TouchControlId; label: string; cx: number; cy: number; r: number }
export interface TouchLayoutResult {
  orientation: "upright" | "turned";
  /** The band's rectangle in CSS px of the screen (the touch canvas covers it). */
  band: { x: number; y: number; w: number; h: number };
  /** The height of the game view above the band (upright) or the whole screen (turned). */
  gameHeight: number;
  controls: TouchControl[];
}

export const MIN_TOUCH_DIAMETER = 44;

export const touchLayout = (vw: number, vh: number): TouchLayoutResult => {
  const upright = vh > vw;
  const u = Math.max(0.82, Math.min(1.4, Math.min(vw, upright ? vw : vh * 1.0) / 390));
  const bandH = upright ? Math.round(Math.min(Math.max(vh * 0.36, 230), 330)) : Math.round(Math.max(vh * 0.62, 232));
  const midY = bandH / 2 + (upright ? 4 : 0);
  const padR = Math.round(78 * u);
  const cx0 = Math.round(vw - 104 * u);
  const btn = (id: TouchControlId, label: string, dx: number, dy: number, r: number): TouchControl => ({ id, label, cx: Math.round(cx0 + dx * u), cy: Math.round(midY + dy * u), r: Math.round(r * u) });
  return {
    orientation: upright ? "upright" : "turned",
    band: { x: 0, y: vh - bandH, w: vw, h: bandH },
    gameHeight: upright ? vh - bandH : vh,
    controls: [
      { id: "pad", label: "", cx: Math.round(100 * u), cy: Math.round(midY), r: padR },
      btn("light", "HIT", -44, 4, 36),
      btn("heavy", "HEAVY", 30, -56, 36),
      btn("jump", "JUMP", 62, 30, 36),
      btn("dodge", "DODGE", -6, 70, 30),
      btn("throw", "THROW", -70, -60, 28),
    ],
  };
};

export interface KeySink { handleKeyDown(event: { code: string }): void; handleKeyUp(event: { code: string }): void; getBindings(): [BindingMap, BindingMap] }

const INK = "#141018", CREAM = "#F2E6C9", TEAL = "#1FA39A", SUN = "#F5C13D", NAVY = "#23304D", RUST = "#D2582C";
const PRESS_COLOR: Record<TouchControlId, string> = { pad: TEAL, jump: TEAL, light: SUN, heavy: RUST, dodge: CREAM, throw: SUN };

export class TouchControls {
  private layout: TouchLayoutResult;
  private readonly down = new Set<string>(); // key codes currently held by touch
  private readonly owner = new Map<number, TouchControlId>(); // pointer id -> control
  private readonly nub = { x: 0, y: 0 };
  private ctx: CanvasRenderingContext2D | null = null;
  private dpr = 1;
  private listeners: (() => void)[] = [];

  constructor(private readonly sink: KeySink, private readonly canvas: HTMLCanvasElement | null = null, vw = 390, vh = 844) {
    this.layout = touchLayout(vw, vh);
    if (canvas) this.attach(canvas);
  }

  getLayout(): TouchLayoutResult { return this.layout; }

  resize(vw: number, vh: number): void {
    this.releaseAll();
    this.layout = touchLayout(vw, vh);
    const c = this.canvas; if (!c) return;
    const { band } = this.layout;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    c.style.left = `${band.x}px`; c.style.top = `${band.y}px`; c.style.width = `${band.w}px`; c.style.height = `${band.h}px`;
    c.width = Math.round(band.w * this.dpr); c.height = Math.round(band.h * this.dpr);
    c.dataset.orientation = this.layout.orientation;
    this.draw();
  }

  private control(id: TouchControlId): TouchControl { return this.layout.controls.find((c) => c.id === id)!; }
  private toBand(x: number, y: number): { x: number; y: number } { return { x: x - this.layout.band.x, y: y - this.layout.band.y }; }

  /** Which control a point (screen CSS px) lands on: a button's circle grown 15%, the pad's whole left zone. */
  hit(x: number, y: number): TouchControlId | null {
    const p = this.toBand(x, y);
    let best: TouchControlId | null = null; let bestD = Infinity;
    for (const c of this.layout.controls) {
      const d = Math.hypot(p.x - c.cx, p.y - c.cy);
      const reach = c.id === "pad" ? c.r * 1.45 : c.r * 1.15;
      if (d <= reach && d / reach < bestD) { best = c.id; bestD = d / reach; }
    }
    return best;
  }

  private codeFor(id: Exclude<TouchControlId, "pad">): string {
    const b = this.sink.getBindings()[0];
    return { jump: P1_SPACE_JUMP_CODE, light: b.attack, heavy: b.special, dodge: b.dodge, throw: b.grab }[id];
  }
  private press(code: string): void { if (this.down.has(code)) return; this.down.add(code); this.sink.handleKeyDown({ code }); }
  private release(code: string): void { if (!this.down.has(code)) return; this.down.delete(code); this.sink.handleKeyUp({ code }); }
  private padKeys(x: number, y: number): Set<string> {
    const pad = this.control("pad"); const p = this.toBand(x, y); const dx = p.x - pad.cx, dy = p.y - pad.cy; const b = this.sink.getBindings()[0];
    const keys = new Set<string>();
    if (dx < -pad.r * 0.3) keys.add(b.left); else if (dx > pad.r * 0.3) keys.add(b.right);
    if (dy < -pad.r * 0.45) keys.add(b.up); else if (dy > pad.r * 0.45) keys.add(b.down);
    const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / pad.r) * pad.r * 0.55; this.nub.x = (dx / d) * k; this.nub.y = (dy / d) * k;
    return keys;
  }
  private setPad(keys: Set<string>): void {
    const b = this.sink.getBindings()[0];
    for (const code of [b.left, b.right, b.up, b.down]) if (!keys.has(code)) this.release(code);
    for (const code of keys) this.press(code);
  }

  pointerDown(id: number, x: number, y: number): void {
    const hit = this.hit(x, y); if (!hit) return;
    this.owner.set(id, hit);
    if (hit === "pad") this.setPad(this.padKeys(x, y)); else this.press(this.codeFor(hit));
    this.draw();
  }
  pointerMove(id: number, x: number, y: number): void {
    if (this.owner.get(id) === "pad") { this.setPad(this.padKeys(x, y)); this.draw(); }
  }
  pointerUp(id: number): void {
    const own = this.owner.get(id); if (!own) return;
    this.owner.delete(id);
    if (own === "pad") { this.setPad(new Set()); this.nub.x = 0; this.nub.y = 0; } else this.release(this.codeFor(own));
    this.draw();
  }
  releaseAll(): void { for (const id of [...this.owner.keys()]) this.pointerUp(id); for (const code of [...this.down]) this.release(code); }
  /** Controls a pointer holds right now (the wall reads this, the painter too). */
  heldControls(): TouchControlId[] { return [...new Set(this.owner.values())]; }

  private attach(canvas: HTMLCanvasElement): void {
    this.ctx = canvas.getContext("2d");
    canvas.style.touchAction = "none";
    const on = <K extends keyof HTMLElementEventMap>(type: K, fn: (e: HTMLElementEventMap[K]) => void): void => {
      canvas.addEventListener(type, fn as EventListener, { passive: false }); this.listeners.push(() => canvas.removeEventListener(type, fn as EventListener));
    };
    const at = (e: PointerEvent): [number, number] => [e.clientX, e.clientY];
    on("pointerdown", (e) => { e.preventDefault(); try { canvas.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ } this.pointerDown(e.pointerId, ...at(e)); });
    on("pointermove", (e) => { e.preventDefault(); this.pointerMove(e.pointerId, ...at(e)); });
    on("pointerup", (e) => { e.preventDefault(); this.pointerUp(e.pointerId); });
    on("pointercancel", () => this.releaseAll());
    on("contextmenu", (e) => e.preventDefault());
  }
  destroy(): void { this.releaseAll(); for (const off of this.listeners) off(); this.listeners = []; }

  draw(): void {
    const ctx = this.ctx; if (!ctx) return;
    const { band, orientation } = this.layout; const k = this.dpr;
    ctx.setTransform(k, 0, 0, k, 0, 0); ctx.clearRect(0, 0, band.w, band.h);
    if (orientation === "upright") { // the band under the game view: NAVY ground, an INK rule and a CREAM line on top
      ctx.fillStyle = NAVY; ctx.fillRect(0, 0, band.w, band.h); ctx.fillStyle = INK; ctx.fillRect(0, 0, band.w, 6); ctx.fillStyle = CREAM; ctx.fillRect(0, 6, band.w, 2);
    }
    const held = new Set(this.heldControls());
    for (const c of this.layout.controls) {
      const on = held.has(c.id);
      ctx.save();
      ctx.beginPath(); ctx.arc(c.cx, c.cy, c.r, 0, Math.PI * 2);
      ctx.globalAlpha = orientation === "upright" ? 0.9 : 0.5; ctx.fillStyle = on ? PRESS_COLOR[c.id] : orientation === "upright" ? INK : CREAM; ctx.fill();
      ctx.globalAlpha = on ? 1 : 0.85; ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.arc(c.cx, c.cy, c.r - 5, 0, Math.PI * 2); ctx.lineWidth = 2; ctx.strokeStyle = CREAM; ctx.stroke();
      ctx.globalAlpha = 1;
      if (c.id === "pad") {
        ctx.beginPath(); ctx.arc(c.cx + this.nub.x, c.cy + this.nub.y, c.r * 0.38, 0, Math.PI * 2); ctx.fillStyle = on ? TEAL : CREAM; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
      } else {
        ctx.font = `800 ${Math.round(c.r * (c.label.length > 5 ? 0.3 : c.label.length > 4 ? 0.34 : 0.42))}px system-ui, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
        ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeText(c.label, c.cx, c.cy + 1); ctx.fillStyle = CREAM; ctx.fillText(c.label, c.cx, c.cy + 1);
      }
      ctx.restore();
    }
  }
}

/** A touch device: a coarse pointer or touch points. */
export const isTouchDevice = (): boolean =>
  typeof window !== "undefined" && (navigator.maxTouchPoints > 0 || (typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches));
