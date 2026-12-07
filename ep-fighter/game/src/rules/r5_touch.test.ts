// WALL TOUCH (round 5): painted touch controls. Synthetic touches on each control produce the SAME InputFrame as its key (held, pressed, released, direction), in both orientations;
// two thumbs at once work; every control is drawn inside the screen, at least 44 CSS px across, and outside the HUD; held upright the game view sits above the controls and the camera
// is wall CAMU's.
import { describe, expect, it } from "vitest";
import { KeyboardInput } from "../game/input";
import { hudLayout } from "../game/hud";
import { MIN_TOUCH_DIAMETER, TouchControls, touchLayout, type TouchControlId } from "../ui/touchControls";

const SCREENS: [string, number, number][] = [["upright 390x844", 390, 844], ["turned 844x390", 844, 390], ["upright 360x740", 360, 740], ["turned 932x430", 932, 430]];
// control -> the key(s) the keyboard presses for it (P1 default bindings)
const KEYS: Record<string, string[]> = { left: ["KeyA"], right: ["KeyD"], up: ["KeyW"], down: ["KeyS"], jump: ["Space"], light: ["KeyJ"], heavy: ["KeyK"], dodge: ["KeyL"], throw: ["KeyH"] };
const frameOf = (kb: KeyboardInput) => { const f = kb.consumeFrames()[0]; return { held: [...f.held].sort(), pressed: [...f.pressed].sort(), released: [...f.released].sort(), dir: [f.direction.x, f.direction.y] }; };
const point = (vw: number, vh: number, what: string): [number, number] => {
  const L = touchLayout(vw, vh); const pad = L.controls.find((c) => c.id === "pad")!;
  const at = (c: { cx: number; cy: number }, dx = 0, dy = 0): [number, number] => [L.band.x + c.cx + dx, L.band.y + c.cy + dy];
  if (what === "left") return at(pad, -pad.r * 0.8); if (what === "right") return at(pad, pad.r * 0.8);
  if (what === "up") return at(pad, 0, -pad.r * 0.8); if (what === "down") return at(pad, 0, pad.r * 0.8);
  return at(L.controls.find((c) => c.id === (what as TouchControlId))!);
};

describe("TOUCH the painted controls", () => {
  for (const [name, vw, vh] of SCREENS) {
    it(`${name}: each control makes the InputFrame of its key; two thumbs at once; geometry`, () => {
      const problems: string[] = [];
      for (const [what, keys] of Object.entries(KEYS)) {
        const a = new KeyboardInput(), b = new KeyboardInput(); const tc = new TouchControls(a, null, vw, vh);
        tc.pointerDown(1, ...point(vw, vh, what)); for (const k of keys) b.handleKeyDown({ code: k });
        const down = [frameOf(a), frameOf(b)]; if (JSON.stringify(down[0]) !== JSON.stringify(down[1])) problems.push(`${what} press: touch ${JSON.stringify(down[0])} vs key ${JSON.stringify(down[1])}`);
        tc.pointerUp(1); for (const k of keys) b.handleKeyUp({ code: k });
        const up = [frameOf(a), frameOf(b)]; if (JSON.stringify(up[0]) !== JSON.stringify(up[1])) problems.push(`${what} release: touch ${JSON.stringify(up[0])} vs key ${JSON.stringify(up[1])}`);
      }
      // multi-touch: the pad (right) and JUMP and LIGHT at once
      { const a = new KeyboardInput(), b = new KeyboardInput(); const tc = new TouchControls(a, null, vw, vh);
        tc.pointerDown(1, ...point(vw, vh, "right")); tc.pointerDown(2, ...point(vw, vh, "jump")); tc.pointerDown(3, ...point(vw, vh, "light"));
        for (const k of ["KeyD", "Space", "KeyJ"]) b.handleKeyDown({ code: k });
        if (JSON.stringify(frameOf(a)) !== JSON.stringify(frameOf(b))) problems.push("three thumbs at once differ from the three keys");
        tc.pointerUp(2); tc.pointerMove(1, ...point(vw, vh, "left")); if (!a.isHeld(0, "left") || a.isHeld(0, "right") || a.isHeld(0, "jump")) problems.push("sliding the pad thumb or lifting JUMP left a wrong key held"); }
      // geometry
      const L = touchLayout(vw, vh); const hud = hudLayout(vw, L.gameHeight);
      const hudRects = [...hud.plaques, hud.timer];
      for (const c of L.controls) {
        const sx = L.band.x + c.cx, sy = L.band.y + c.cy;
        if (sx - c.r < 0 || sx + c.r > vw || sy - c.r < 0 || sy + c.r > vh) problems.push(`${c.id} is outside the screen`);
        if (c.id !== "pad" && c.r * 2 < MIN_TOUCH_DIAMETER) problems.push(`${c.id} is ${c.r * 2} px across`);
        if (c.id === "pad" && c.r * 2 < 100) problems.push("the pad is smaller than 100 px");
        for (const h of hudRects) if (sx + c.r > h.x && sx - c.r < h.x + h.w && sy + c.r > h.y && sy - c.r < h.y + h.h) problems.push(`${c.id} overlaps the HUD`);
      }
      if (L.orientation === "upright" && L.band.y < L.gameHeight) problems.push(`upright: the band (y ${L.band.y}) starts above the game view's end (${L.gameHeight})`);
      if (L.orientation === "turned" && L.gameHeight !== vh) problems.push("turned: the game view is not the whole screen");
      expect(problems).toEqual([]);
    });
  }
});
