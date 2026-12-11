// requirement 14, the played weight: what the page asks a phone to hold AFTER a whole throw (the climb through every zone, the hatch, the pen), twice, upright, turned and turned back.
// Run through the same kit as weigh.mjs (390x844 at 3x, _kit/weigh_tally.js). The build it is pointed at is a COPY of game/ whose one line `LATE = Q.get('save') === 'late'` reads `true`, so the one throw reaches The Fizz (the kit has no query string).
//   node <ports_src>/_kit/drive.mjs <copy of game/> game/tools/weigh_play.mjs --engine chromium --viewport 390x844 --dpr 3 --init <ports_src>/_kit/weigh_tally.js --gpu
export default async function (page, t) {
  const read = () => t.eval(() => (window.__MOSA_WEIGHT && window.__MOSA_WEIGHT.read ? window.__MOSA_WEIGHT.read() : null));
  const until = async (fn, ms = 30000, every = 60) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { let v = null; try { v = await t.eval(fn); } catch { v = null; } if (v) return v; await t.sleep(every); } return null; };
  const press = async (sel) => { const b = await t.eval((s) => window.__bounds(s), sel); await t.tap(b.x + b.w / 2, b.y + b.h / 2); };
  const log = async (label) => { const r = await read(); t.log('WEIGHT ' + label.padEnd(20) + JSON.stringify({ peak_mb: r && r.peak_mb, surfaces_peak_mb: r && r.surfaces_peak_mb, largest_surface: r && r.largest_surface, asked_mb: r && r.asked_mb, textures_mb: r && r.textures_mb, render_buffers_mb: r && r.render_buffers_mb, canvases_mb: r && r.canvases_mb, lost: r && r.lost })); };
  await until(() => window.__MOSA_BOOT && window.__MOSA_BOOT.ok === true, 90000, 200); await t.sleep(1500); await log('title');
  for (let n = 1; n <= 2; n++) {
    await until(() => window.__egg && window.__egg.state === 'ground', 40000);
    await press('#toss'); await until(() => window.__egg.state === 'meter' && window.__egg.marker > 0.9, 15000, 20); await press('#bar');
    await until(() => window.__egg.alt >= 4.3, 40000, 100); await log('throw ' + n + ' at the Fizz');
    await until(() => window.__egg.state === 'hatch', 40000); await t.sleep(1800); await log('throw ' + n + ' the roll');
    await until(() => window.__egg.state === 'ground' && window.__egg.penCount >= n, 40000); await t.sleep(600); await log('throw ' + n + ' in the pen');
  }
  const v0 = page.viewportSize();
  await page.setViewportSize({ width: v0.height, height: v0.width }); await t.sleep(3500); await log('turned'); await t.shot('turned_play');
  await page.setViewportSize({ width: v0.width, height: v0.height }); await t.sleep(3500); await log('upright again');
  return true;
}
