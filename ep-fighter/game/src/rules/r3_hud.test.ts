// WALL HUD: the base's bottom bar is gone; the damage is a whole number with no decimals and no sign; the two plaques sit in the TOP-RIGHT QUARTER of the screen
// on every screen shape (landscape and upright phone), do not overlap, and the timer is left of them.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { Hud, damageText, hudLayout, timerText } from "../game/hud";
import { startedGame } from "./harness";
import { recordingContext } from "./mockctx";

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SHAPES: [number, number][] = [[1280, 720], [1920, 1080], [800, 600], [1024, 768], [390, 844], [360, 640], [412, 915], [844, 390]];

describe("HUD top right, integers, no bottom bar", () => {
  it("the base's bottom bar is gone from the stylesheet and the markup", () => {
    const css = readFileSync(join(SRC, "styles.css"), "utf8"), ui = readFileSync(join(SRC, "ui/ui.ts"), "utf8");
    for (const dead of ["cc-hud-player", "cc-hud__timer", "cc-hud__center", "cc-hud-stock"]) { expect(css.includes(dead), `styles.css still has ${dead}`).toBe(false); expect(ui.includes(dead), `ui.ts still has ${dead}`).toBe(false); }
    expect(css).not.toMatch(/\.cc-hud\s*\{[^}]*inset:\s*auto 0 0/);
  });
  it("the damage is a whole number: no decimals, no percent sign", () => {
    for (const [p, t] of [[0, "0"], [12.7, "12"], [99.9, "99"], [150.5, "150"], [304.2, "304"], [999.9, "999"], [1500, "999"]] as const) expect(damageText(p)).toBe(t);
    expect(timerText(480000)).toBe("8:00");
  });
  it("what the HUD actually draws: whole numbers only, never a '.' or a '%'", () => {
    const g = startedGame(); const s = g.getSnapshot();
    const snap = { ...s, fighters: [{ ...s.fighters[0]!, percent: 87.6 }, { ...s.fighters[1]!, percent: 213.4 }] } as typeof s;
    const { ctx, texts } = recordingContext();
    new Hud().draw(ctx, snap, 1280, 720, 1);
    const numbers = texts.filter((t) => /\d/.test(t) && !/:/.test(t));
    expect(numbers).toContain("87"); expect(numbers).toContain("213");
    for (const t of texts) { expect(t.includes("."), `HUD text "${t}"`).toBe(false); expect(t.includes("%"), `HUD text "${t}"`).toBe(false); }
  });
  for (const [w, h] of SHAPES) {
    it(`${w}x${h}: both plaques inside the top-right quarter, apart, the timer to their left`, () => {
      const L = hudLayout(w, h);
      for (const r of L.plaques) { expect(r.x, "left edge").toBeGreaterThanOrEqual(w / 2); expect(r.x + r.w, "right edge").toBeLessThanOrEqual(w); expect(r.y).toBeGreaterThanOrEqual(0); expect(r.y + r.h, "bottom edge").toBeLessThanOrEqual(h / 2); }
      const [a, b] = L.plaques;
      const apart = a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
      expect(apart, "plaques overlap").toBe(true);
      expect(L.timer.x + L.timer.w, "timer left of the plaques").toBeLessThanOrEqual(Math.min(a.x, b.x) + 1);
    });
  }
});
