// WALL THICK (round 5): the rings, rays, streaks, shock rings and crossed slashes of every effect (signatures, recovery, ground pound, the KO burst) are at least 6 px thick at 720p
// (data `width` x the 0.86 view zoom of a 720p match >= 6, so width >= 7) and carry an INK edge like the hit star; the weapon crescents' ink line is 6 px; the KO burst is bold
// (a filled ring >= 14 wide, rays >= 12 wide).
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import data from "../game/vfx.json";

const SHAPES = new Set(["ring", "shock", "rays", "cross", "streaks"]);
const ZOOM_720 = 0.86, MIN_PX = 6;
describe("THICK the signature rings and arcs are bold", () => {
  it("every ring / ray / streak / shock / cross part (spark_* hit stars excepted) is >= 6 px at 720p with an INK edge", () => {
    const thin: string[] = [];
    for (const [name, e] of Object.entries(data.effects as Record<string, { parts: { shape: string; width?: number; edge?: string }[] }>)) {
      if (name.startsWith("spark_")) continue;
      e.parts.forEach((p, i) => {
        if (!SHAPES.has(p.shape)) return;
        if ((p.width ?? 3) * ZOOM_720 < MIN_PX) thin.push(`${name}[${i}] ${p.shape} ${((p.width ?? 3) * ZOOM_720).toFixed(1)} px`);
        if (p.edge !== "INK") thin.push(`${name}[${i}] ${p.shape} has no INK edge`);
      });
    }
    expect(thin).toEqual([]);
  });
  it("the weapon crescents' ink line is 6 px and every swoosh is >= 0.2 H thick; the KO burst is filled and bold", () => {
    const src = readFileSync(join(__dirname, "../game/vfx.ts"), "utf8");
    expect(src).toMatch(/ctx\.strokeStyle = pal\(r\.style\.edge\); ctx\.lineWidth = 6 \* view\.zoom/);
    for (const [k, s] of Object.entries(data.signatures as Record<string, { swoosh?: { widthH?: number } }>)) if (s.swoosh?.widthH !== undefined) expect(s.swoosh.widthH, `${k} swoosh`).toBeGreaterThanOrEqual(0.2);
    const ko = (data.effects as Record<string, { parts: { shape: string; width?: number; fill?: number; life: number }[] }>).ko_burst.parts;
    const ring = ko.find((p) => p.shape === "ring")!;
    expect(ring.fill, "KO ring fill").toBeGreaterThan(0); expect(ring.width, "KO ring width").toBeGreaterThanOrEqual(14);
    expect(Math.max(...ko.filter((p) => p.shape === "rays").map((p) => p.width ?? 0)), "KO ray width").toBeGreaterThanOrEqual(12);
    expect(ko.find((p) => p.shape === "flash")!.life, "KO flash frames").toBe(2);
  });
});
