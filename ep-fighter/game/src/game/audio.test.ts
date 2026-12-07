import { describe, expect, it } from "vitest";
import { createAudioEngine } from "./audio";
import { Sfx } from "./sfx";
import { BANK } from "./sfxBank";

const fake = () => ({ createBufferSource: () => ({ connect: () => undefined, start: () => undefined, buffer: null }), createBuffer: () => ({ getChannelData: () => ({ set: () => undefined }) }), destination: {} });

describe("the ZzFX audio engine (round 4B)", () => {
  it("routes hits by strength, the countdown digits and GO, and keeps its music calls without playing anything", () => {
    const engine = new Sfx(fake);
    const audio = createAudioEngine({ engine });
    audio.hit(0.2); audio.hit(0.6); audio.hit(0.95);
    audio.countdown(3); audio.countdown(2); audio.countdown(1); audio.countdown(0);
    audio.ko(); audio.cue("land");
    expect(engine.log).toEqual(["hit_light", "hit_mid", "hit_heavy", "count_3", "count_2", "count_1", "go", "ko", "land"]);
    audio.startCombatMusic(0.3); expect(audio.musicMode).toBe("combat"); audio.stopMusic(); expect(audio.musicMode).toBe("off");
    for (const id of engine.log) expect(BANK[id as keyof typeof BANK], id).toBeDefined();
  });
  it("a muted effects volume plays nothing", () => {
    const engine = new Sfx(fake);
    const audio = createAudioEngine({ engine, effectsVolume: 0 });
    audio.hit(0.9);
    expect(engine.play("ko")).toBe(false);
  });
});
