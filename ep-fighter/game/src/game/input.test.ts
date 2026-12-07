import { describe, expect, it, vi } from "vitest";
import {
  DEFAULT_BINDINGS,
  KeyboardInput,
  formatKeyCode,
} from "./input";

describe("KeyboardInput", () => {



  it("combines opposing movement into a deterministic direction", () => {
    const input = new KeyboardInput();
    input.handleKeyDown({ code: "KeyA" });
    input.handleKeyDown({ code: "KeyW" });
    expect(input.peekFrame(0).direction).toEqual({ x: -1, y: 1 });

    input.handleKeyDown({ code: "KeyD" });
    expect(input.peekFrame(0).direction).toEqual({ x: 0, y: 1 });
  });

  it("prevents browser shortcuts only for active gameplay bindings", () => {
    const input = new KeyboardInput();
    const preventDefault = vi.fn();
    input.handleKeyDown({ code: "ArrowUp", preventDefault });
    expect(preventDefault).toHaveBeenCalledOnce();

    const unrelated = vi.fn();
    input.handleKeyDown({ code: "Numpad9", preventDefault: unrelated });
    expect(unrelated).not.toHaveBeenCalled();
  });

  it("clears all state on blur/disable so no control remains stuck", () => {
    const input = new KeyboardInput();
    input.handleKeyDown({ code: "KeyF" });
    input.handleKeyDown({ code: "KeyK" });
    input.clear();
    expect(input.consumeFrames()).toEqual([
      {
        held: new Set(),
        pressed: new Set(),
        released: new Set(),
        direction: { x: 0, y: 0 },
      },
      {
        held: new Set(),
        pressed: new Set(),
        released: new Set(),
        direction: { x: 0, y: 0 },
      },
    ]);

    input.setEnabled(false);
    input.handleKeyDown({ code: "KeyF" });
    expect(input.isHeld(0, "attack")).toBe(false);
  });

  it("treats pause as one global edge even though either player can pause", () => {
    const input = new KeyboardInput();
    input.handleKeyDown({ code: "Escape" });
    expect(input.consumePausePress()).toBe(true);
    expect(input.consumePausePress()).toBe(false);
    expect(input.peekFrame(0).held.has("pause")).toBe(true);
    expect(input.peekFrame(1).held.has("pause")).toBe(true);
  });
});
