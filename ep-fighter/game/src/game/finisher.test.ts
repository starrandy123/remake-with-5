import { describe, expect, it } from "vitest";
import type { InputFrame } from "./contracts";
import { createEmptyInput, createGame, type GameEvent, type GameSnapshot } from "./engine";
import { readFileSync } from "node:fs";
import {
  FINAL_FINISHER,
  FINISHER,
  SLOT_COLORS,
  finisherFromEvents,
  finisherWeight,
  transparentColor,
  updateFinisher,
} from "./finisher";
import { GameRenderer } from "./render";

const snapshotWithStocks = (stocks: [number, number]) =>
  ({ fighters: stocks.map((count) => ({ stocks: count })) }) as unknown as GameSnapshot;
const launch = (predictedKo: boolean, target: 0 | 1 = 1): GameEvent =>
  ({ type: "launch", frame: 10, slot: (1 - target) as 0 | 1, target, predictedKo });

describe("finishing blow timing", () => {
  it("snaps in, holds, and eases out to nothing", () => {
    const { seconds } = FINISHER;
    expect(finisherWeight(0, seconds)).toBe(0);
    expect(finisherWeight(seconds * 0.15, seconds)).toBeCloseTo(1, 5);
    expect(finisherWeight(seconds * 0.4, seconds)).toBe(1);
    expect(finisherWeight(seconds * 0.8, seconds)).toBeGreaterThan(0);
    expect(finisherWeight(seconds * 0.8, seconds)).toBeLessThan(1);
    expect(finisherWeight(seconds, seconds)).toBe(0);
    expect(finisherWeight(-1, seconds)).toBe(0);
    // Easing out never jumps back up.
    let previous = 1;
    for (let t = seconds * 0.6; t < seconds; t += seconds / 50) {
      const weight = finisherWeight(t, seconds);
      expect(weight).toBeLessThanOrEqual(previous + 1e-9);
      previous = weight;
    }
  });

  it("starts only on a launch predicted to KO, and lingers on the match's last stock", () => {
    expect(finisherFromEvents([launch(false)], snapshotWithStocks([3, 3]))).toBeNull();
    expect(finisherFromEvents([launch(true)], snapshotWithStocks([3, 3])))
      .toEqual({ target: 1, attacker: 0, final: false, timing: FINISHER });
    expect(finisherFromEvents([launch(true)], snapshotWithStocks([3, 1])))
      .toMatchObject({ final: true, timing: FINAL_FINISHER });
    expect(FINAL_FINISHER.seconds).toBeGreaterThan(FINISHER.seconds);
    expect(FINAL_FINISHER.timeScale).toBeLessThan(FINISHER.timeScale);
  });
});

describe("finishing blow state", () => {
  const ko = (slot: 0 | 1): GameEvent => ({ type: "ko", frame: 12, slot });
  const snapshot = snapshotWithStocks([3, 3]);

  it("starts on a predicted KO, runs on real time, and ends when its time is up", () => {
    let state = updateFinisher(null, [launch(true)], snapshot, 0.1);
    expect(state).toMatchObject({ target: 1, elapsed: 0.1 });
    state = updateFinisher(state, [], snapshot, 0.1);
    expect(state!.elapsed).toBeCloseTo(0.2, 9);
    for (let frame = 0; frame < 10 && state; frame += 1) state = updateFinisher(state, [], snapshot, 0.1);
    expect(state).toBeNull();
  });

  it("eases out once its fighter is KO'd, but not for the other fighter's KO", () => {
    const started = updateFinisher(null, [launch(true)], snapshot, 0.05)!;
    expect(updateFinisher(started, [ko(0)], snapshot, 0)!.elapsed).toBeCloseTo(0.05, 9);
    const afterKo = updateFinisher(started, [ko(1)], snapshot, 0)!;
    expect(afterKo.elapsed).toBeCloseTo(FINISHER.seconds * 0.6, 9);
    // From there it only fades.
    const later = updateFinisher(afterKo, [], snapshot, 0.05)!;
    expect(finisherWeight(later.elapsed, FINISHER.seconds)).toBeLessThan(1);
  });

  it("does nothing without a predicted KO", () => {
    expect(updateFinisher(null, [launch(false), ko(1)], snapshot, 0.1)).toBeNull();
  });
});

describe("player colours", () => {
  it("match the HUD's colour tokens and fade without going through black", () => {
    const css = readFileSync("src/styles.css", "utf8");
    // The last definition wins (the identity layer at the end of the file).
    const token = (name: string) => [...css.matchAll(new RegExp(`--cc-${name}:\\s*(#[0-9a-fA-F]{6})`, "g"))].at(-1)?.[1];
    expect(SLOT_COLORS[0].toLowerCase()).toBe(token("blue")?.toLowerCase());
    expect(SLOT_COLORS[1].toLowerCase()).toBe(token("coral")?.toLowerCase());
    expect(transparentColor("#ff7657")).toBe("#ff765700");
    expect(transparentColor("rgb(1, 2, 3)")).toBe("rgba(0, 0, 0, 0)");
  });
});

describe("finishing blow camera", () => {
  type Harness = {
    finisher: unknown;
    camera: { x: number; y: number; zoom: number };
    width: number;
    height: number;
    reducedMotion: boolean;
    finisherStrength(): number;
  };
  const prototype = GameRenderer.prototype as unknown as {
    finisherCamera(this: Harness, snapshot: GameSnapshot): Harness["camera"] | null;
    finisherStrength(this: Harness): number;
  };
  const snapshot = {
    fighters: [{ position: { x: 0, y: 0 } }, { position: { x: 300, y: 300 } }],
    stage: { blastZone: { left: -1250, right: 1250, top: 1080, bottom: -760 } },
  } as unknown as GameSnapshot;
  const harness = (elapsed: number, reducedMotion = false): Harness => ({
    finisher: { target: 1, final: false, timing: FINISHER, elapsed },
    camera: { x: 0, y: 110, zoom: 0.8 },
    width: 1280,
    height: 720,
    reducedMotion,
    finisherStrength: prototype.finisherStrength,
  });

  it("punches in on the launched fighter at full strength", () => {
    const camera = prototype.finisherCamera.call(harness(FINISHER.seconds * 0.4), snapshot)!;
    expect(camera.zoom).toBeCloseTo(0.8 * FINISHER.zoom, 5);
    expect(camera.x).toBe(300);
  });

  it("stays inside the stage's camera range near its edge", () => {
    const edge = { ...snapshot, fighters: [snapshot.fighters[0], { position: { x: 1200, y: 300 } }] } as GameSnapshot;
    const camera = prototype.finisherCamera.call(harness(FINISHER.seconds * 0.4), edge)!;
    expect(camera.x + 640 / camera.zoom).toBeLessThanOrEqual(1250 * 0.8 + 1e-6);
  });

  it("leaves the camera alone with reduced motion, or once the blow is over", () => {
    expect(prototype.finisherCamera.call(harness(FINISHER.seconds * 0.4, true), snapshot)).toBeNull();
    expect(prototype.finisherCamera.call(harness(FINISHER.seconds), snapshot)).toBeNull();
  });
});

