// WALL HUDC (round 4B): (a) a damage number holds at least 3:1 of contrast against its plaque at EVERY value 0-999 (an INK or CREAM stroke counts), and what the HUD draws is that style;
// (b) the KO burst sits where the fighter crossed the blast line (clamped inside the view), in the KO'd fighter's colour (fighterColors), a ring + rays pointing into the stage, about 30 f,
// a 2 f flash, and the HUD is drawn LAST (nothing sits over a plaque).
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import data from "../game/vfx.json";
import { Hud, PLAQUE, contrast, damageStyle } from "../game/hud";
import { Vfx } from "../game/vfx";
import { recordingContext } from "./mockctx";
import { realSnapshot, snap } from "./r4_util";

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const view = { worldToScreen: (p: { x: number; y: number }) => ({ x: 640 + p.x * 0.86, y: 300 - p.y * 0.86 }), zoom: 0.86, width: 1280, height: 720 };

describe("HUDC the damage number reads, the KO burst sits at the blast line, the HUD is last", () => {
  it("(a) every damage value 0-999 holds 3:1 against the plaque (the fill itself, or a stroke that does with the fill readable inside it)", () => {
    const bad: string[] = [];
    for (let p = 0; p <= 999; p += 1) {
      const { fill, stroke } = damageStyle(p);
      const direct = contrast(fill, PLAQUE) >= 3;
      const stroked = contrast(stroke, PLAQUE) >= 3 && contrast(fill, stroke) >= 3;
      if (!direct && !stroked) bad.push(`${p}: fill ${fill} stroke ${stroke} (fill/plaque ${contrast(fill, PLAQUE).toFixed(2)}, stroke/plaque ${contrast(stroke, PLAQUE).toFixed(2)})`);
    }
    expect(bad.slice(0, 5), `${bad.length} values under 3:1`).toEqual([]);
    // the old failure: dark red at 250 on the navy plaque
    expect(contrast(damageStyle(250).fill, PLAQUE)).toBeLessThan(3); expect(damageStyle(250).stroke.toLowerCase()).toBe("#f2e6c9");
  });

  it("(a) what the HUD draws at 0, 100, 250, 300 and 999 is that style: the stroke then the fill, in the plaque of ink", () => {
    for (const percent of [0, 100, 250, 300, 999]) {
      const s = realSnapshot(); const { ctx, log } = recordingContext();
      new Hud().draw(ctx, { ...s, fighters: [{ ...s.fighters[0]!, percent }, { ...s.fighters[1]!, percent: 5 }] } as typeof s, 1280, 720, 1);
      const text = String(Math.min(999, percent)); const i = log.findIndex((l) => l === `strokeText(${text},${log[log.findIndex((x) => x.startsWith(`strokeText(${text},`))]!.slice(`strokeText(${text},`.length, -1)})`);
      expect(i, `strokeText of ${text}`).toBeGreaterThan(0);
      const lastSet = (name: string, from: number) => { for (let k = from; k >= 0; k -= 1) if (log[k]!.startsWith(`${name}=`)) return log[k]!.slice(name.length + 1); return ""; };
      const stroke = lastSet("strokeStyle", i), fillAt = log.findIndex((l, k) => k > i && l.startsWith(`fillText(${text},`)), fill = lastSet("fillStyle", fillAt);
      const want = damageStyle(percent);
      expect([stroke.toLowerCase(), fill.toLowerCase()], `${percent}`).toEqual([want.stroke.toLowerCase(), want.fill.toLowerCase()]);
      expect(log.some((l) => l.toLowerCase() === `fillstyle=${PLAQUE.toLowerCase()}`), "the plaque is opaque ink").toBe(true);
    }
  });

  it("(b) the KO burst: at the blast line the fighter crossed (inside the picture), in the KO'd fighter's colour, a ring and rays into the stage, ~30 f, a 2 f flash", () => {
    const z = realSnapshot().stage.blastZone;
    for (const [victim, slot, colour] of [["wren", 0, "#1fa39a"], ["hob", 1, "#d2582c"]] as const) {
      for (const where of [{ x: z.right + 600, y: 40 }, { x: z.left - 600, y: 120 }, { x: 30, y: z.top + 700 }, { x: 0, y: z.bottom - 400 }]) {
        const v = new Vfx();
        v.consume(snap(100, { [slot]: { position: where, state: "ko" } }, [{ type: "ko", slot, position: where }]));
        expect(v.spawned.map((s) => s.effect)).toContain("ko_burst");
        const at = (age: number) => { const w = new Vfx(); w.consume(snap(100, { [slot]: { position: where } }, [{ type: "ko", slot, position: where }])); for (let k = 1; k <= age; k += 1) w.consume(snap(100 + k, {}, [])); const r = recordingContext(); w.drawBehind(r.ctx, view); w.drawFront(r.ctx, view); return r; };
        const r0 = at(1);
        // the ring is centred inside the picture
        const ring = r0.log.find((l) => l.startsWith("ellipse("))!; const [cx, cy] = ring.slice(8, -1).split(",").map(Number) as [number, number];
        expect(cx, `ring x (${JSON.stringify(where)})`).toBeGreaterThanOrEqual(0); expect(cx).toBeLessThanOrEqual(1280); expect(cy).toBeGreaterThanOrEqual(0); expect(cy).toBeLessThanOrEqual(720);
        // the KO'd fighter's colour, and not the other's
        expect(r0.strokes.has(colour) || r0.fills.has(colour), `${victim} colour ${colour}`).toBe(true);
        const other = victim === "wren" ? "#d2582c" : "#1fa39a"; expect(r0.strokes.has(other) || r0.fills.has(other), `the other fighter's colour ${other}`).toBe(false);
        // rays point into the stage: the dot of each ray's direction with the way to the middle of the picture is positive
        const lines = r0.log.filter((l) => l.startsWith("lineTo(")).length; expect(lines, "rays drawn").toBeGreaterThanOrEqual(9);
        const moves = r0.log.filter((l) => l.startsWith("moveTo(")), tos = r0.log.filter((l) => l.startsWith("lineTo("));
        let inward = 0, total = 0; for (let k = 0; k < Math.min(moves.length, tos.length); k += 1) { const [mx, my] = moves[k]!.slice(7, -1).split(",").map(Number) as [number, number]; const [tx, ty] = tos[k]!.slice(7, -1).split(",").map(Number) as [number, number]; total += 1; if ((tx - mx) * (640 - mx) + (ty - my) * (324 - my) > 0) inward += 1; }
        expect(inward / Math.max(1, total), "rays point into the stage").toBeGreaterThan(0.8);
        // a 2 f flash (a white filled circle at age 1, gone at age 3), the burst lives ~30 f
        expect(at(1).log.some((l) => l.startsWith("arc(")) && at(1).fills.has("#ffffff"), "flash at age 1").toBe(true);
        expect(at(3).fills.has("#ffffff") && at(3).log.some((l) => l.startsWith("arc(") && !l.includes("6.28")) , "no flash after 2 f").toBe(false);
        expect(at(29).log.some((l) => l.startsWith("ellipse(")), "still alive at 29 f").toBe(true); expect(at(32).log.length, "gone by 32 f").toBe(0);
      }
    }
    expect((data.fighterColors as Record<string, string>).wren.toLowerCase()).toBe("#1fa39a"); expect((data.fighterColors as Record<string, string>).hob.toLowerCase()).toBe("#d2582c");
  });

  it("(b) the HUD is drawn LAST in the render pass: after the VFX, the splash and the screen flash", () => {
    const src = readFileSync(join(SRC, "game/render.ts"), "utf8").replace(/\/\/.*$/gm, "");
    const hud = src.indexOf("this.hud.draw(");
    expect(hud, "hud.draw is called").toBeGreaterThan(0);
    // inside the render pass, in this order: the world (the VFX are drawn inside drawWorld), the countdown, the splash, the screen flash, THEN the HUD
    const order = ["this.drawWorld(snapshot", "this.drawCountdown(snapshot)", "this.drawGameSplash();", "ctx.globalAlpha = this.flash * settings.flashes"].map((t) => src.lastIndexOf(t, hud));
    expect(order.every((i) => i > 0), "every pass is called before the HUD").toBe(true);
    expect([...order].sort((a, b) => a - b), "the passes run world, countdown, splash, flash").toEqual(order);
    expect(src.slice(src.indexOf("private drawWorld("), src.indexOf("private drawWorld(") + 3000).includes("this.vfx.drawFront("), "the VFX are drawn inside the world pass").toBe(true);
    expect(src.slice(hud).includes("this.camera = gameplayCamera"), "nothing is drawn between the HUD and the end of the pass").toBe(true);
    expect(src.slice(hud + 40, src.indexOf("this.camera = gameplayCamera", hud)).match(/this\.(draw\w+|vfx)/g) ?? []).toEqual([]);
  });
});
