// Key map, unreachable inputs, damage-read ramp (task brief, step 1 and step 2).
import { describe, expect, it } from "vitest";
import { DEFAULT_BINDINGS, KeyboardInput } from "../game/input";
import { damageColor } from "../ui/hudDamage";

describe("controls and read", () => {
  it("key map: P1 A/D S W|Space J K L H, P2 arrows Comma Period Slash M, no shield or grab-throw bindings", () => {
    const [p1, p2] = DEFAULT_BINDINGS;
    expect([p1.left, p1.right, p1.down, p1.up, p1.jump, p1.attack, p1.special, p1.dodge, p1.grab])
      .toEqual(["KeyA", "KeyD", "KeyS", "KeyW", "KeyW", "KeyJ", "KeyK", "KeyL", "KeyH"]);
    expect([p2.left, p2.right, p2.down, p2.up, p2.jump, p2.attack, p2.special, p2.dodge, p2.grab])
      .toEqual(["ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp", "ArrowUp", "Comma", "Period", "Slash", "KeyM"]);
    expect(Object.keys(p1)).not.toContain("shield");
  });
  it("Space also jumps for P1", () => {
    const input = new KeyboardInput();
    input.handleKeyDown({ code: "Space" });
    expect(input.consumeFrames()[0].pressed.has("jump")).toBe(true);
  });
  it("damage ramp: 0 white, 50 yellow, 100 orange, 150 red, 200+ darker, 300 near-black, continuous", () => {
    expect(damageColor(0)).toBe("#ffffff");
    expect(damageColor(50)).toBe("#ffe14a");
    expect(damageColor(100)).toBe("#ff9a1f");
    expect(damageColor(150)).toBe("#e3122a");
    expect(damageColor(300)).toBe("#1a0a0e");
    expect(damageColor(999)).toBe("#1a0a0e");
    expect(damageColor(75)).not.toBe(damageColor(50));
  });
});
