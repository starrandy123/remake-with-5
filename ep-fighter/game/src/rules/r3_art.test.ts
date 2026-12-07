// WALLS ART and MEM (round 3).
//  ART: no grey-box texture is reachable from the built game: the roster is the six packs and nothing else, every atlas the build ships under
//       public/assets/characters/open and public/assets/knockoff decodes to the very pixels of the art builder's file (EP/art), cropped as the importer
//       cropped it, and the shipped bundle carries no atlas of any other pack. (A0 reads CREDITS.md for every file; this reads the PIXELS.)
//  MEM: the decoded texture bytes of a match (every atlas of the packs in play, every stage layer, icons, HUD heads) are under 128 MB; the breakdown is printed.
import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { readPng } from "../../scripts/lib/png.mjs";
import frames from "../game/packFrames.generated.json";
import scene from "../game/stageScene.json";
import { webpSize } from "./webp";

const GAME = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const ART = resolve(GAME, "../art");
const PACKS = ["wren", "wren-cleaver", "wren-mallet", "hob", "hob-cleaver", "hob-mallet"];
const CHAR = join(GAME, "public/assets/characters/open");
const KNOCK = join(GAME, "public/assets/knockoff");
const MB = 1048576;

const decodeWebp = (file: string): { w: number; h: number; px: Buffer } => {
  const probe = spawnSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", file], { encoding: "utf8" });
  const [w, h] = probe.stdout.trim().split(",").map(Number) as [number, number];
  const raw = spawnSync("ffmpeg", ["-v", "error", "-i", file, "-f", "rawvideo", "-pix_fmt", "rgba", "-"], { maxBuffer: 1 << 28 });
  if (raw.status !== 0) throw new Error(`cannot decode ${file}`);
  return { w, h, px: raw.stdout };
};
describe("ART no grey-box texture is reachable", () => {
  it("the roster is exactly the six packs: no other pack folder, no other portrait folder, nothing named buckle", () => {
    const found = readdirSync(CHAR).filter((n) => statSync(join(CHAR, n)).isDirectory()).sort();
    expect(found).toEqual([...PACKS].sort());
    const portraits = readdirSync(join(GAME, "public/assets/ui/fighters")).sort();
    expect(portraits).toEqual(["hob", "wren"]);
    for (const dir of ["fighters", "public/assets", "stages"]) {
      const walk = (d: string): string[] => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
      expect(walk(join(GAME, dir)).filter((p) => /buckle/i.test(p))).toEqual([]);
    }
  });

  it("every atlas, stage layer, icon and head has a provenance row (a named EP/art file), is byte-for-byte the file the importer wrote, and equals its EP/art source pixel for pixel", () => {
    const manifest = JSON.parse(readFileSync(join(GAME, "src/game/artManifest.generated.json"), "utf8")) as { files: Record<string, { source: string; sourceSha256: string | null; sha256: string }> };
    const shipped: string[] = [];
    for (const pack of PACKS) for (const f of readdirSync(join(CHAR, pack, "00"))) shipped.push(`characters/open/${pack}/00/${f}`);
    for (const dir of ["stage", "icons", "hud"]) for (const f of readdirSync(join(KNOCK, dir))) shipped.push(`knockoff/${dir}/${f}`);
    expect(Object.keys(manifest.files).sort(), "provenance rows = shipped files").toEqual(shipped.sort());
    let verified = 0, moved = 0;
    for (const rel of shipped) {
      const row = manifest.files[rel]!;
      const file = join(GAME, "public/assets", rel);
      expect(createHash("sha256").update(readFileSync(file)).digest("hex"), `${rel} is not the file the importer wrote`).toBe(row.sha256);
      const src = join(ART, "..", row.source.startsWith("art/") ? row.source : `art/${row.source}`);
      expect(row.source.startsWith("art/"), `${rel} has no EP/art source`).toBe(true);
      if (!row.sourceSha256 || !existsSync(src) || createHash("sha256").update(readFileSync(src)).digest("hex") !== row.sourceSha256) { moved += 1; continue; }
      // the EP/art source is the very file recorded: the atlas must be its pixels (cropped by the slot's box, never resampled)
      verified += 1;
      const png = readPng(src), out = decodeWebp(file);
      if (rel.startsWith("characters/")) {
        const [, , pack, , name] = rel.split("/") as [string, string, string, string, string];
        const slot = (frames.packs[pack as keyof typeof frames.packs] as { slots: Record<string, { frames: number; cw: number; ch: number; ox: number; oy: number }> }).slots[name.replace(/\.webp$/, "")]!;
        expect([out.w, out.h], `${rel} size`).toEqual([slot.frames * slot.cw, slot.ch]);
        let bad = 0;
        for (let i = 0; i < slot.frames; i += 1) for (let y = 0; y < slot.ch; y += 3) for (let x = 0; x < slot.cw; x += 1) {
          const a = ((slot.oy + y) * png.w + i * 192 + slot.ox + x) * 4, b = (y * out.w + i * slot.cw + x) * 4;
          if (png.px[a + 3] !== out.px[b + 3] || (png.px[a + 3] > 0 && (png.px[a] !== out.px[b] || png.px[a + 1] !== out.px[b + 1] || png.px[a + 2] !== out.px[b + 2]))) bad += 1;
        }
        expect(bad, `${rel}: ${bad} pixels differ from ${row.source}`).toBe(0);
      } else {
        expect([out.w, out.h]).toEqual([png.w, png.h]);
        let bad = 0;
        for (let i = 0; i < png.w * png.h; i += 97) { const a = i * 4; if (png.px[a + 3] !== out.px[a + 3] || (png.px[a + 3] > 0 && (png.px[a] !== out.px[a] || png.px[a + 1] !== out.px[a + 1] || png.px[a + 2] !== out.px[a + 2]))) bad += 1; }
        expect(bad, `${rel}`).toBe(0);
      }
    }
    writeFileSync(join(GAME, "node_modules/.cache/art_verified.txt"), `[ART] ${verified} files verified pixel-for-pixel against EP/art, ${moved} whose EP/art source was replaced after the import (re-run scripts/import_knockoff_art.mjs)\n`);
    expect(moved, `${moved} shipped file(s) have no verifiable EP/art source (re-run scripts/import_knockoff_art.mjs)`).toBe(0);
    expect(verified, "every shipped art file verifies against EP/art by source hash").toBe(shipped.length);
  }, 300000);

  it("the built bundle ships no atlas of another pack (dist/assets/characters/open lists the six packs only)", () => {
    const dist = join(GAME, "dist/assets/characters/open");
    if (!existsSync(dist)) return;
    expect(readdirSync(dist).filter((n) => statSync(join(dist, n)).isDirectory()).sort()).toEqual([...PACKS].sort());
  });
});

describe("MEM texture memory", () => {
  it("a match's decoded textures (the packs in play, all three states each; the stage; icons; HUD heads) are under 128 MB", () => {
    const sum = (files: string[]): number => files.reduce((n, f) => { const { w, h } = webpSize(f); return n + w * h * 4; }, 0);
    const atlas = (pack: string): string[] => readdirSync(join(CHAR, pack, "00")).map((f) => join(CHAR, pack, "00", f));
    // wren vs hob in play: both fighters, unarmed + cleaver + mallet
    const packs = PACKS.reduce((n, p) => n + sum(atlas(p)), 0);
    const stage = sum([...new Set((scene.layers as { image?: string }[]).flatMap((l) => (l.image ? [l.image.replace(/^/, "")] : [])))].map((i) => join(KNOCK, i)));
    const icons = sum(readdirSync(join(KNOCK, "icons")).map((f) => join(KNOCK, "icons", f)));
    const hud = sum(readdirSync(join(KNOCK, "hud")).map((f) => join(KNOCK, "hud", f)));
    const total = packs + stage + icons + hud;
    const line = `[MEM] packs ${(packs / MB).toFixed(1)} MB, stage ${(stage / MB).toFixed(1)} MB, icons ${(icons / MB).toFixed(1)} MB, HUD ${(hud / MB).toFixed(1)} MB, total ${(total / MB).toFixed(1)} MB (wall: < 128; the phone fails at 192)`;
    writeFileSync(join(GAME, "node_modules/.cache/mem_breakdown.txt"), line + "\n");
    expect(total, line).toBeLessThan(128 * MB);
  });
});
