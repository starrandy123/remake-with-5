// A recording 2D context for the VFX / HUD walls: every call is logged as "name(args)" with numbers rounded, property sets as "name=value".
export const recordingContext = (): { ctx: CanvasRenderingContext2D; log: string[]; texts: string[]; strokes: Set<string>; fills: Set<string> } => {
  const log: string[] = []; const texts: string[] = []; const strokes = new Set<string>(); const fills = new Set<string>();
  const fmt = (v: unknown): string => typeof v === "number" ? String(Math.round(v * 100) / 100) : typeof v === "string" ? v : typeof v === "object" ? "obj" : String(v);
  const state: Record<string, unknown> = {};
  const gradient = { addColorStop: () => undefined };
  const ctx = new Proxy({}, {
    get: (_t, name: string) => {
      if (name in state) return state[name];
      if (name === "measureText") return (t: string) => ({ width: t.length * 8 });
      if (name === "createLinearGradient" || name === "createRadialGradient") return () => gradient;
      return (...a: unknown[]) => {
        log.push(`${name}(${a.map(fmt).join(",")})`);
        if (name === "fillText" || name === "strokeText") texts.push(String(a[0]));
        return undefined;
      };
    },
    set: (_t, name: string, value) => {
      state[name] = value; log.push(`${name}=${fmt(value)}`);
      if (name === "strokeStyle" && typeof value === "string") strokes.add(value.toLowerCase());
      if (name === "fillStyle" && typeof value === "string") fills.add(value.toLowerCase());
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, log, texts, strokes, fills };
};
