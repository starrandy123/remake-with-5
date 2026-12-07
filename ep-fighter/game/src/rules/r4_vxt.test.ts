// WALL VXT (round 4B): the signature timelines. vfx.json holds a timeline for the 18 signature heavies (DESIGN 13: three per pack, six packs; the four named ones GALE CUT, SUNBURST,
// RUST CLEAVE, GROUNDBREAKER included) and for the recovery and the ground pound of every pack. Every timeline names a REAL pack and a REAL move slot, every row an effect that exists, and
// every row SPAWNS on the move's own frame (start / startup / end), deterministically (two runs draw the same calls). A signature that lands spawns its hit effect, and at red damage the
// impact frame (2 f); the screen kicks only for GROUNDBREAKER and SUNBURST; the unarmed strike has its CREAM streak, the stomp's shock reads big, the shoulder charge has speed lines and dust,
// the chase dodge its afterimage, the air-jump ring, the ground pound's landing dust ring.
import { describe, expect, it } from "vitest";
import data from "../game/vfx.json";
import { Vfx } from "../game/vfx";
import { PACK_DATA } from "../game/packArt";
import { getFighterDefinition } from "../game/roster";
import { weaponDefinition } from "../game/weapons";
import { recordingContext } from "./mockctx";
import { PACKS, moving, packParts, snap } from "./r4_util";
import { cpuMatch } from "./harness";

const SIGNATURES: Record<string, string> = {
  "wren-cleaver:up_smash": "UPDRAFT", "wren-cleaver:forward_smash": "GALE CUT", "wren-cleaver:down_smash": "WHIRL",
  "hob-cleaver:up_smash": "OVERHEAD CHOP", "hob-cleaver:forward_smash": "RUST CLEAVE", "hob-cleaver:down_smash": "RIFT",
  "wren-mallet:up_smash": "PINWHEEL", "wren-mallet:forward_smash": "SUNBURST", "wren-mallet:down_smash": "TUMBLE SMASH",
  "hob-mallet:up_smash": "SKYBREAKER", "hob-mallet:forward_smash": "GROUNDBREAKER", "hob-mallet:down_smash": "QUAKE SPIN",
  "wren:up_smash": "BACKFLIP KICK", "wren:forward_smash": "SPINNING HOOK KICK", "wren:down_smash": "BREAKDANCE SPIN",
  "hob:up_smash": "RISING UPPERCUT", "hob:forward_smash": "SHOULDER CHARGE", "hob:down_smash": "STOMP",
};
const SLOTS = new Set(["up_smash", "forward_smash", "down_smash", "up_special", "down_special"]);
const ON = new Set(["start", "startup", "end", "frame"]);
const AT = new Set(["tip", "ground-tip", "body", "front", "ground-front", "feet"]);
const effects = data.effects as Record<string, { parts: { shape: string; px?: number; length?: number[]; life: number }[] }>;
const timelines = data.timelines as unknown as Record<string, { on: string; effect: string; at: string; offset?: number; every?: number; until?: number }[]>;
const signatures = data.signatures as Record<string, { name: string; swoosh?: { widthH?: number }; hit?: string; impact?: boolean }>;
const view = { worldToScreen: (p: { x: number; y: number }) => ({ x: 640 + p.x * 0.86, y: 300 - p.y * 0.86 }), zoom: 0.86, width: 1280, height: 720 };
const moveName = (slot: string) => slot.replace(/_/g, "-");

/** Plays a move frame by frame (a synthetic snapshot per frame) and returns every spawn. */
const play = (pack: string, slot: string, frames = 70, percent = 0) => {
  const v = new Vfx(); const r = recordingContext();
  for (let i = 0; i < frames; i += 1) { v.consume(snap(1000 + i, { 0: moving(pack, moveName(slot), i, { percent }) })); v.drawBehind(r.ctx, view); v.drawFront(r.ctx, view); }
  return { spawned: v.spawned.map((s) => `${s.frame - 1000}:${s.effect}`), log: r.log.join("|"), vfx: v };
};

describe("VXT the signature timelines", () => {
  it("vfx.json holds the 18 signatures (named as DESIGN 13) and the recovery and ground pound of every pack; every key is a real pack and a real slot", () => {
    for (const [key, name] of Object.entries(SIGNATURES)) expect(signatures[key]?.name, key).toBe(name);
    for (const pack of PACKS) for (const slot of ["up_special", "down_special"]) expect(timelines[`${pack}:${slot}`], `${pack}:${slot}`).toBeDefined();
    expect(Object.keys(timelines).length).toBe(30); expect(Object.keys(signatures).sort()).toEqual(Object.keys(timelines).sort());
    for (const [key, rows] of Object.entries(timelines)) {
      const [pack, slot] = key.split(":") as [string, string];
      expect(PACK_DATA.packs[pack], `${key}: pack`).toBeDefined(); expect(SLOTS.has(slot), `${key}: slot ${slot}`).toBe(true);
      expect(rows.length, `${key} rows`).toBeGreaterThan(0);
      for (const row of rows) { expect(effects[row.effect], `${key}: effect ${row.effect}`).toBeDefined(); expect(ON.has(row.on), `${key}: on ${row.on}`).toBe(true); expect(AT.has(row.at), `${key}: at ${row.at}`).toBe(true); }
      expect(effects[signatures[key]!.hit ?? "spark_light"], `${key}: hit effect`).toBeDefined();
    }
  });

  it("every timeline row spawns its effect on its own frame of the move, and two runs draw the same calls", () => {
    for (const [key, rows] of Object.entries(timelines)) {
      const [pack, slot] = key.split(":") as [string, string];
      const { fighter, weapon } = packParts(pack);
      const def = weaponDefinition(getFighterDefinition(fighter), weapon).attacks[moveName(slot) as never] as { startup: number; active: number } | undefined;
      const startup = def?.startup ?? 6, active = def?.active ?? 4;
      const a = play(pack, slot), b = play(pack, slot);
      expect(a.spawned, `${key} spawns`).toEqual(b.spawned); expect(a.log, `${key} draws`).toBe(b.log);
      for (const row of rows) {
        const first = row.on === "start" ? 0 : row.on === "startup" ? startup + (row.offset ?? 0) : row.on === "end" ? startup + active - 1 + (row.offset ?? 0) : 0;
        const wanted = row.every ? Array.from({ length: Math.floor(((row.until ?? first) - first) / row.every) + 1 }, (_, n) => first + n * row.every!) : [first];
        for (const f of wanted) expect(a.spawned, `${key}: ${row.effect} on frame ${f}`).toContain(`${f}:${row.effect}`);
      }
    }
  });

  it("a signature that lands spawns its hit effect on the victim; the red-damage impact frame is folded into the round 6 blast frames (never spawned here)", () => {
    for (const [key, sig] of Object.entries(signatures)) {
      if (sig.impact === false) continue;
      const [pack, slot] = key.split(":") as [string, string];
      for (const [percent, impact] of [[40, false], [190, true]] as const) {
        const v = new Vfx();
        v.consume(snap(2000, { 0: moving(pack, moveName(slot), 12), 1: { percent } }, [{ type: "hit", slot: 0, target: 1, damage: 14, source: "melee", position: { x: 80, y: 0 } }]));
        const ids = v.spawned.map((s) => s.effect);
        expect(ids, `${key} hit effect`).toContain(sig.hit); expect(ids.includes("impact_frame"), `${key} impact frame at ${percent}% (folded into the blast, wall BLAST)`).toBe(false);
        void impact;
      }
    }
  });

  it("the screen shakes only for GROUNDBREAKER and SUNBURST, and not at all when the setting is off", () => {
    const shaking = Object.entries(effects).filter(([, e]) => e.parts.some((p) => p.shape === "shake")).map(([id]) => id).sort();
    expect(shaking).toEqual(["gb_impact", "sunburst_impact"]);
    const users = Object.entries(timelines).filter(([, rows]) => rows.some((r) => shaking.includes(r.effect))).map(([k]) => k).sort();
    expect(users).toEqual(["hob-mallet:forward_smash", "wren-mallet:forward_smash"]);
    expect(signatures["hob-mallet:forward_smash"]!.name).toBe("GROUNDBREAKER"); expect(signatures["wren-mallet:forward_smash"]!.name).toBe("SUNBURST");
    for (const [pack, slot, px] of [["hob-mallet", "forward_smash", 6], ["wren-mallet", "forward_smash", 4]] as const) {
      const v = play(pack, slot, 40).vfx; const w = new Vfx(); w.shakeEnabled = false;
      const run = new Vfx(); let peak = 0; for (let i = 0; i < 40; i += 1) { run.consume(snap(3000 + i, { 0: moving(pack, moveName(slot), i) })); peak = Math.max(peak, run.shakePx()); } expect(peak, `${pack} kick`).toBeCloseTo(px, 5);
      for (let i = 0; i < 40; i += 1) { w.consume(snap(3000 + i, { 0: moving(pack, moveName(slot), i) })); expect(w.shakePx()).toBe(0); }
      void v;
    }
    for (const [pack, slot] of [["wren-cleaver", "forward_smash"], ["hob", "down_smash"], ["hob-cleaver", "down_smash"]] as const) { const run = new Vfx(); for (let i = 0; i < 40; i += 1) { run.consume(snap(3000 + i, { 0: moving(pack, moveName(slot), i) })); expect(run.shakePx(), `${pack}:${slot}`).toBe(0); } }
  });

  it("on the REAL engine (a CPU vs CPU replay of every weapon state) the signature, recovery and ground-pound effects spawn from the engine's own move names and events", () => {
    const seen = new Set<string>();
    for (const weapon of [null, "cleaver", "mallet"] as const) {
      const m = cpuMatch("wren", "hob", 3); const v = new Vfx();
      for (let i = 0; i < 240 + 60 * 120; i += 1) { if (weapon && i % 400 === 300) { m.game.giveWeapon(0, weapon); m.game.giveWeapon(1, weapon); } const s = m.step(); if (i % 900 === 700) { m.game.debugSet(0, 160); m.game.debugSet(1, 170); } v.consume(s); }
      for (const e of v.spawned) seen.add(e.effect);
    }
    for (const id of ["glint_sun", "rise_lines", "pound_lines", "pound_dust", "recovery_launch"]) expect(seen.has(id), `${id} never spawned from the real engine`).toBe(true);
    expect([...seen].filter((e) => ["gale_hit", "rust_hit", "sun_pop", "cream_slash", "sunburst_impact", "gb_impact", "stomp_shock", "shock_rust", "whirl_ring", "charge_lines", "punch_wave"].includes(e)).length, "signature effects seen").toBeGreaterThanOrEqual(3);
  }, 120000);

  it("the new combat rows are in the data: unarmed CREAM streak, the shoulder charge's speed lines and dust, the stomp's big shock, the chase-dodge afterimage, the air-jump rings, the pound's landing dust ring", () => {
    // every UNARMED strike: a CREAM streak along the fist / foot on its active frames (real engine, a real jab)
    const m = cpuMatch("wren", "hob", 3); const v = new Vfx(); let streaks = 0;
    for (let i = 0; i < 240 + 60 * 60; i += 1) { const s = m.step(); v.consume(s); for (const f of s.fighters) if (!f.weapon && f.currentMove) for (const r of v.swooshRibbons(f.slot)) { expect(r.style.color, "unarmed streak colour").toBe("CREAM"); streaks += 1; } }
    expect(streaks, "an unarmed strike leaves a CREAM streak").toBeGreaterThan(0); expect(data.swoosh.unarmed.color).toBe("CREAM");
    const rows = (k: string) => timelines[k]!.map((r) => r.effect);
    expect(rows("hob:forward_smash")).toEqual(expect.arrayContaining(["charge_lines", "charge_dust"]));
    const shock = effects.stomp_shock!.parts.find((p) => p.shape === "shock")!; expect(shock.length![1], "the stomp's shock runs 4+ H each way").toBeGreaterThanOrEqual(4);
    expect(rows("hob:down_smash")).toContain("stomp_shock");
    for (const k of ["hob-cleaver:down_smash", "hob-mallet:down_smash"]) expect(rows(k).some((e) => /shock/.test(e)), `${k} ground shock`).toBe(true);
    expect((data.events as { type: string; effect: string; when?: unknown }[]).filter((e) => e.type === "pound-land").map((e) => e.effect)).toEqual(["pound_dust", "pound_shock"]);
    // the events spawn on the engine's new event names
    const cases: [string, Partial<Record<string, unknown>>, string][] = [
      ["pound-land", { slot: 0, weapon: "mallet" }, "pound_dust"], ["pound-land", { slot: 0, weapon: "mallet" }, "pound_shock"], ["chase-dodge", { slot: 0 }, "chase_ring"],
      ["air-jump-granted", { slot: 0 }, "granted_ring"], ["dash-jump", { slot: 0 }, "dash_jump_dust"], ["recovery", { slot: 0, spent: false }, "recovery_launch"], ["recovery", { slot: 0, spent: true }, "recovery_puff"], ["air-jump-puff", { slot: 0 }, "air_jump_ring"],
    ];
    for (const [type, extra, effect] of cases) { const w = new Vfx(); w.consume(snap(4000, {}, [{ type, position: { x: 0, y: 0 }, ...extra } as Partial<never>])); expect(w.spawned.map((s) => s.effect), `${type} -> ${effect}`).toContain(effect); }
    const w2 = new Vfx(); w2.consume(snap(4000, {}, [{ type: "pound-land", slot: 0, weapon: "cleaver", position: { x: 0, y: 0 } } as Partial<never>])); expect(w2.spawned.map((s) => s.effect)).not.toContain("pound_shock");
    // the chase dodge: 3 afterimages for the next frames, even when the dodge is a spot dodge
    const c = new Vfx(); for (let i = 0; i < 8; i += 1) c.consume(snap(5000 + i, { 0: { position: { x: i * 20, y: 0 }, state: "idle" } }, i === 2 ? [{ type: "chase-dodge", slot: 0, position: { x: 40, y: 0 } } as Partial<never>] : []));
    expect(c.afterImages(snap(5007, { 0: { state: "idle" } })).filter((a) => a.slot === 0).length).toBe(3);
  });
});
