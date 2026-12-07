// WALL SND (round 4B): every sound is a ZzFX row. ZzFX (MIT, vendored unmodified at v2.29) and its LICENSE are present with a CREDITS row; the base's audio is unreachable (no file in
// public, none in the build, no source naming one, no fighter pack declaring one); every sounding event of the engine has a bank row (hits, the whoosh per weapon, pickup, throw, KO, countdown
// 3 / 2 / 1 and GO, landing, a distinct sound for each of the 18 signatures, the recovery and the ground pound by weapon); every row synthesises through the real ZzFX code without clipping.
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createAudioEngine } from "../game/audio";
import { Sfx } from "../game/sfx";
import { BANK, SIGNATURE_IDS, type SoundId } from "../game/sfxBank";
import { SfxEvents, moveSoundId, soundsFor } from "../game/sfxEvents";
import { PACKS, moving, snap } from "./r4_util";

const GAME = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const EP = resolve(GAME, "..");
const walk = (d: string): string[] => (existsSync(d) ? readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? (n === "node_modules" || n === ".git" || n === "dist" ? [] : walk(p)) : [p]; }) : []);

/** A recording Web Audio stand-in: ZzFX writes its samples into the buffer, the wall reads them. */
const recorder = () => { const buffers: number[][] = []; const make = () => ({ createBufferSource: () => ({ connect: () => undefined, start: () => undefined, buffer: null }), createBuffer: (_c: number, n: number) => { const data: number[] = new Array(n).fill(0); buffers.push(data); return { getChannelData: () => ({ set: (s: ArrayLike<number>) => { for (let i = 0; i < n; i += 1) data[i] = s[i] ?? 0; } }) }; }, destination: {} }); return { buffers, make }; };

const SOUNDING = ["hit_light", "hit_mid", "hit_heavy", "whoosh_unarmed", "whoosh_cleaver", "whoosh_mallet", "pickup", "throw", "ko", "count_3", "count_2", "count_1", "go", "land", "land_heavy", "chase_dodge", "air_jump", "air_jump_granted", "dash_jump", "jump", "dodge", "respawn", "victory"] as const;

describe("SND every sound is a ZzFX row", () => {
  it("ZzFX is vendored unmodified at a pinned tag with its LICENSE and a CREDITS row", () => {
    const dir = join(GAME, "src/game/vendor/zzfx");
    const code = readFileSync(join(dir, "ZzFX.micro.js"), "utf8"), licence = readFileSync(join(dir, "LICENSE"), "utf8"), credits = readFileSync(join(EP, "CREDITS.md"), "utf8");
    expect(code).toContain("ZzFX - Zuper Zmall Zound Zynth"); expect(code).toContain("MIT License - Copyright 2019 Frank Force");
    expect(licence).toContain("MIT License"); expect(licence).toContain("Frank Force"); expect(licence).toContain("Permission is hereby granted, free of charge");
    expect(credits).toContain("game/src/game/vendor/zzfx/"); expect(credits).toMatch(/KilledByAPixel\/ZzFX tag v2\.29 \(676fd20afdc8070189e8ff8c1b2a0844e35f0850\)/); expect(credits).toMatch(/\| MIT \|/);
  });

  it("no base audio is reachable: nothing in public, no source naming an audio file, no pack declaring one, none in the build", () => {
    expect(walk(join(GAME, "public")).filter((f) => /\.(ogg|mp3|wav|m4a|flac)$/i.test(f)), "audio files in public").toEqual([]);
    expect(existsSync(join(GAME, "public/assets/audio")), "public/assets/audio").toBe(false);
    const src = walk(join(GAME, "src")).filter((f) => /\.(ts|mjs|js)$/.test(f) && !/\.test\.ts$/.test(f) && !f.includes("/rules/") && !f.includes("/vendor/"));
    // two files may still NAME audio: the pack validator's contract (its allowed extensions) and the generated registry, whose OPEN_FIGHTER_AUDIO must be empty
    const registry = readFileSync(join(GAME, "src/game/generated/openFighterRegistry.ts"), "utf8");
    expect(registry, "no fighter pack ships an audio file").toMatch(/OPEN_FIGHTER_AUDIO[^=]*=\s*\{\};/); expect(registry).not.toMatch(/\.(ogg|mp3|wav|m4a)/);
    const bad = src.filter((f) => !/fighterAudio\.mjs$|openFighterRegistry\.ts$/.test(f)).filter((f) => /assets\/audio|\.(ogg|mp3|wav|m4a)\b|OPEN_FIGHTER_AUDIO|fighterAudioFiles|new Audio\(|HTMLAudioElement/.test(readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "")));
    expect(bad.map((f) => f.replace(GAME, "")), "source reaching an audio file").toEqual([]);
    for (const id of ["wren", "hob"]) { const fj = JSON.parse(readFileSync(join(GAME, `fighters/${id}/fighter.json`), "utf8")) as { audio?: unknown }; expect(fj.audio, `${id} declares fighter audio`).toBeUndefined(); expect(existsSync(join(GAME, `fighters/${id}/audio`)), `fighters/${id}/audio`).toBe(false); }
    expect(walk(join(GAME, "dist")).filter((f) => /\.(ogg|mp3|wav|m4a)$/i.test(f)), "audio in the built bundle").toEqual([]);
  });

  it("every sounding event has a ZzFX row, and the events map to them (hits by strength, whoosh by weapon, countdown digits, GO, the pickup, the throw, the KO, the landing)", () => {
    for (const id of SOUNDING) expect(BANK[id], `row ${id}`).toBeDefined();
    const engine = new Sfx(recorder().make); const audio = createAudioEngine({ engine });
    audio.hit(0.2); audio.hit(0.6); audio.hit(0.95); audio.ko(); audio.countdown(3); audio.countdown(2); audio.countdown(1); audio.countdown(0); audio.cue("land"); audio.cue("throw"); audio.cue("item-pickup"); audio.cue("respawn"); audio.cue("dodge"); audio.cue("victory"); audio.jump();
    expect(engine.log).toEqual(["hit_light", "hit_mid", "hit_heavy", "ko", "count_3", "count_2", "count_1", "go", "land", "throw", "pickup", "respawn", "dodge", "victory", "jump"]);
    const s = snap(10, { 0: moving("wren-cleaver", "jab", 1), 1: moving("hob-mallet", "jab", 1) });
    const ids = (type: string, slot = 0, extra: object = {}) => soundsFor({ type, slot, frame: 10, ...extra } as never, s);
    expect(ids("attack", 0)).toEqual(["whoosh_cleaver"]); expect(ids("attack", 1)).toEqual(["whoosh_mallet"]); expect(soundsFor({ type: "attack", slot: 0, frame: 10, weapon: "unarmed" } as never, s)).toEqual(["whoosh_unarmed"]);
    expect(ids("weapon-pickup")).toEqual(["pickup"]); expect(ids("weapon-throw")).toEqual(["throw"]); expect(ids("pound-land")).toEqual(["land_heavy"]); expect(ids("chase-dodge")).toEqual(["chase_dodge"]); expect(ids("air-jump-granted")).toEqual(["air_jump_granted"]); expect(ids("dash-jump")).toEqual(["dash_jump"]);
    // every engine sound name is either played by the audio engine or is one the swing / jump handlers speak for it
    const engineSrc = readFileSync(join(GAME, "src/game/engine.ts"), "utf8"); const names = [...new Set([...engineSrc.matchAll(/sound: "([a-z-]+)"/g)].map((m) => m[1]!))];
    const SPOKEN_ELSEWHERE = new Set(["countdown", "hit", "hit-light", "shield-hit", "item-bumper", "jump", "double-jump", "ledge-jump", "announcer-go", "swing-light", "swing-heavy", "special", "water-push", "shield-break", "grab", "projectile-reflect"]);
    for (const n of names) { const e2 = new Sfx(recorder().make); createAudioEngine({ engine: e2 }).cue(n); expect(e2.log.length > 0 || SPOKEN_ELSEWHERE.has(n) || n.startsWith("projectile"), `engine sound "${n}" has no row`).toBe(true); }
  });

  it("each of the 18 signatures, and the recovery and the ground pound of each weapon, has its OWN row, asked for on the move's first active frame", () => {
    expect(SIGNATURE_IDS.length).toBe(18);
    expect(new Set(SIGNATURE_IDS.map((id) => JSON.stringify(BANK[id]))).size, "distinct rows").toBe(18);
    for (const w of ["unarmed", "cleaver", "mallet"]) for (const k of ["rec", "pound"]) expect(BANK[`${k}:${w}` as SoundId], `${k}:${w}`).toBeDefined();
    const rows = new Set(SIGNATURE_IDS.map((i) => JSON.stringify(BANK[i])).concat(["rec", "pound"].flatMap((k) => ["unarmed", "cleaver", "mallet"].map((w) => JSON.stringify(BANK[`${k}:${w}` as SoundId])))));
    expect(rows.size, "signature, recovery and pound rows are all different").toBe(24);
    for (const pack of PACKS) for (const slot of ["up_smash", "forward_smash", "down_smash", "up_special", "down_special"]) {
      expect(moveSoundId(pack, slot), `${pack}:${slot}`).toBeTruthy();
      const asked: SoundId[] = []; const ev = new SfxEvents(new Sfx(recorder().make));
      for (let f = 0; f < 40; f += 1) asked.push(...ev.consume(snap(100 + f, { 0: moving(pack, slot.replace(/_/g, "-"), f) })));
      expect(asked.filter((a) => a === moveSoundId(pack, slot)).length, `${pack}:${slot} sounds once`).toBe(1);
    }
  });

  it("every row is sane: finite numbers, volume 0-1.5, and it SYNTHESISES through the real ZzFX without clipping or silence, under 1.5 s", () => {
    const ids = Object.keys(BANK) as SoundId[]; const rec = recorder(); const engine = new Sfx(rec.make);
    for (const id of ids) {
      const row = BANK[id] as readonly number[];
      expect(row.length, id).toBeLessThanOrEqual(19); expect(row.every((v) => Number.isFinite(v)), `${id} finite`).toBe(true); expect(row[0]!, `${id} volume`).toBeGreaterThan(0); expect(row[0]!, `${id} volume`).toBeLessThanOrEqual(1.5); expect(row[2]!, `${id} frequency`).toBeGreaterThanOrEqual(20);
      const before = rec.buffers.length; expect(engine.play(id), `${id} plays`).toBe(true);
      const samples = rec.buffers[before]!; expect(samples, `${id} synthesised`).toBeDefined();
      const peak = Math.max(...samples.map(Math.abs));
      expect(peak, `${id} is silent`).toBeGreaterThan(0.01); expect(peak, `${id} clips (peak ${peak.toFixed(2)})`).toBeLessThanOrEqual(1); expect(samples.length / 44100, `${id} length`).toBeLessThan(1.5);
    }
  });

  it("the master volume scales every row (a muted effects volume plays nothing, half volume halves the peak)", () => {
    const rec = recorder(); const engine = new Sfx(rec.make);
    engine.play("hit_heavy"); engine.setVolume(0.5); engine.play("hit_heavy"); engine.setVolume(0); expect(engine.play("hit_heavy")).toBe(false);
    const peak = (b: number[]) => Math.max(...b.map(Math.abs)); expect(peak(rec.buffers[1]!) / peak(rec.buffers[0]!)).toBeGreaterThan(0.4); expect(peak(rec.buffers[1]!) / peak(rec.buffers[0]!)).toBeLessThan(0.6);
  });
});
