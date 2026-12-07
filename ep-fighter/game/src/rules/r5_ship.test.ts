// WALL SHIP (round 5): ship readiness that needs no browser. rights.json at the game root names our own art and sounds (no AI generation), the base Ultimate Crashout (MIT, repo URL, the licence file
// that exists) and ZzFX v2.29 (MIT, URL, vendored licence file), each with licence and URL; the v1 backdrops (stage/bg_*) are gone from public/, the manifest and the importer; the
// boot signal is set by code on a painted frame (never a timer).
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const GAME = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p: string): string => readFileSync(join(GAME, p), "utf8");
describe("SHIP rights, the v1 stage files and the boot signal", () => {
  it("rights.json: our art and sounds (not AI), Ultimate Crashout, ZzFX v2.29 - each with a licence and a URL", () => {
    expect(existsSync(join(GAME, "rights.json")), "rights.json at the game root").toBe(true);
    const r = JSON.parse(read("rights.json")) as { components: { name: string; kind: string; licence: string; url: string; ai_generated?: boolean; licence_file?: string; version?: string }[] };
    const by = (re: RegExp) => r.components.find((c) => re.test(c.name));
    const art = by(/art/i), audio = by(/sound/i), base = by(/Ultimate Crashout/i), zz = by(/^ZzFX/i);
    for (const [what, c] of Object.entries({ art, audio, base, zz })) { expect(c, `${what} is declared`).toBeTruthy(); expect(c!.licence, `${what} licence`).toMatch(/\w/); expect(c!.url, `${what} url`).toMatch(/^https:\/\//); }
    expect(art!.ai_generated, "our art is not AI generated").toBe(false); expect(audio!.ai_generated, "our sounds are not AI generated").toBe(false);
    expect(base!.url).toBe("https://github.com/z-brenner/ultimatecrashout"); expect(base!.licence).toBe("MIT"); expect(existsSync(join(GAME, base!.licence_file!)), "the base's LICENSE file").toBe(true);
    expect(read("LICENSE")).toMatch(/MIT License/);
    expect(zz!.version).toBe("v2.29"); expect(zz!.licence).toBe("MIT"); expect(zz!.url).toBe("https://github.com/KilledByAPixel/ZzFX"); expect(existsSync(join(GAME, zz!.licence_file!)), "ZzFX's LICENSE file").toBe(true);
  });
  it("the v1 bg_* stage files no longer ship: not in public/, not in the manifest, not copied by the importer", () => {
    expect(readdirSync(join(GAME, "public/assets/knockoff/stage")).filter((n) => /^bg_/.test(n))).toEqual([]);
    expect(Object.keys((JSON.parse(read("src/game/artManifest.generated.json")) as { files: object }).files).filter((k) => /\/bg_/.test(k))).toEqual([]);
    expect(read("scripts/import_knockoff_art.mjs")).toMatch(/copyAll\(join\(art, "stage"\), "stage", \/\^\(platform_main\|raft\)/);
  });
  it("window.__MOSA_BOOT.ok is set on the first painted frame of the title or a match (a frame callback, no timer)", () => {
    const src = read("src/main.ts");
    const fn = src.slice(src.indexOf("const signalBoot"), src.indexOf("const tick"));
    expect(fn).toMatch(/boot\.ok = true/); expect(fn).toMatch(/titlePainted/); expect(fn).not.toMatch(/setTimeout|setInterval/);
    expect(src).toMatch(/requestAnimationFrame\(\(\) => signalBoot\(/);
  });
});
