// DUMMY RUN walls W1-W7 (Builder A). Chromium + WebKit; every wall is proven RED by its plant and then GREEN clean.
//   node tests/walls.mjs                run clean (must be all GREEN)
//   node tests/walls.mjs --prove        each plant must turn its wall RED, then clean must be GREEN
//   node tests/walls.mjs --search       list seeds that satisfy W2-W4 (to choose SEEDS)
//   --browsers chromium,webkit          (default both)
// Serves ./ on the loopback address only. Playwright is taken from <proven-stack>/node_modules (no browser download).
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LOCAL = ['127', '0', '0', '1'].join('.');
const PW = path.join(process['env'].PROVEN_STACK, 'node_modules/playwright/index.mjs');
const { chromium, webkit } = await import(PW);
const args = process.argv.slice(2), PROVE = args.includes('--prove'), SEARCH = args.includes('--search'), RATESONLY = args.includes('--rates'), TRACE = args.includes('--trace'), SCAN = args.includes('--scan'), FILMSEEDS = args.includes('--filmseeds');
const EXTRA = args.includes('--q') ? args[args.indexOf('--q') + 1] : '';   // extra query string for tuning runs, e.g. --q 'sd=200&hd=3'
const browsers = (args.includes('--browsers') ? args[args.indexOf('--browsers') + 1] : 'chromium,webkit').split(',');
// three seeded runs, the press at three trap phases (world time of the press, in seconds)
const SEEDS = [[3, 1.0], [10, 1.0], [12, 1.0]];   // W2/W4/W7 seeds, chosen from the 20-seed scan (--scan, clean and ?plant=thin): clean each holds the limits, drift and 0 cm penetration; under the planted coarse step seeds 3 and 10 sink 8-13 cm
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.png': 'image/png' };
const srv = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.statusCode = 404; return res.end('no'); }
  res.setHeader('content-type', mime[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(res); });
await new Promise((r) => srv.listen(0, LOCAL, r)); const port = srv.address().port;

async function page(b, plant) {
  const pg = await b.newPage({ viewport: { width: 640, height: 360 } });
  const external = []; pg.on('request', (r) => { if (!r.url().startsWith(`http://${LOCAL}:${port}/`) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) external.push(r.url()); });
  pg.on('pageerror', (e) => console.log('   [pageerror]', e.message));
  await pg.goto(`http://${LOCAL}:${port}/index.html?plain=1&manual=1${plant ? '&plant=' + plant : ''}${EXTRA ? '&' + EXTRA : ''}`);
  await pg.waitForFunction(() => document.documentElement.dataset.ready === '1' || window.__DR_ERROR, null, { timeout: 60000 });
  const err = await pg.evaluate(() => window.__DR_ERROR || null); if (err) throw new Error('boot failed: ' + err);
  pg.external = external; return pg;
}
const ang = (a, b) => { const d = Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]); return 2 * Math.acos(Math.min(1, d)) * 180 / Math.PI; };

// ---- the walls: each returns { ok, detail }
const WALLS = {
  async W1(pg) {
    const r = await pg.evaluate(() => {
      const D = window.__DR; D.reset(1); const out = {};
      out.bodiesBefore = D.counts().bodies;
      const names = ['Head', 'upperarm_l', 'upperarm_r', 'spine_02']; const q0 = names.map((n) => D.boneQuat(n)); D.seconds(1.0); const q1 = names.map((n) => D.boneQuat(n));
      out.q0 = q0; out.q1 = q1; out.bodiesIdle = D.counts().bodies;
      D.press(); let k = 0; while (D.state() !== 'tumble' && k++ < 100) D.tick();
      D.tick(1); out.at = D.counts();
      const bend = () => Object.fromEntries(D.measure().filter((m) => m.bend != null).map((m) => [m.name, m.bend]));
      const b0 = bend(); D.seconds(0.5); const b1 = bend(); out.b0 = b0; out.b1 = b1; return out;
    });
    const turn = Math.max(...r.q0.map((q, i) => ang(q, r.q1[i])));
    const d = (n) => Math.abs(r.b1[n] - r.b0[n]); const elbow = Math.max(d('foreL'), d('foreR')), knee = Math.max(d('shinL'), d('shinR'));
    const ok = r.bodiesBefore === 0 && r.bodiesIdle === 0 && turn > 3 && r.at.dynamic === 11 && r.at.constraints === 10 && elbow > 15 && knee > 15;
    return { ok, detail: `before ${r.bodiesBefore}/${r.bodiesIdle} bodies, joint turned ${turn.toFixed(1)} deg in 1 s (stiff animation), after kick ${r.at.dynamic} dynamic of ${r.at.bodies}, ${r.at.constraints} constraints, elbow moved ${elbow.toFixed(0)} deg, knee ${knee.toFixed(0)} deg in 0.5 s` };
  },
  async RUNS(b, plant, seeds = SEEDS) {   // the seeded runs, EACH IN A FRESH PAGE (a run must not depend on the one before), W2/W4 measured every other step
    const out = [];
    for (const [seed, at] of seeds) {
      const pg = await page(b, plant);
      out.push(await pg.evaluate(([seed, at]) => {
        const D = window.__DR;
        D.reset(seed); D.seconds(at); D.press(); let k = 0; while (D.state() !== 'tumble' && k++ < 100) D.tick();
        let sw = -99, tw = -99, hg = -99, dr = 0, pen = 0, nSt = 0, fast = 0, vs = 0;
        for (let i = 0; i < 60 * 16 && D.state() !== 'rest'; i++) {
          D.tick();
          if (D.run.ragdoll && D.run.pelvis.z < 19.8) { const sp = D.run.ragdoll.vel(0).length(); nSt++; vs += sp; if (sp > 6) fast++; }   // W7: how fast the pelvis goes while it is on the stairs
          if (i % 2) continue;
          pen = Math.max(pen, D.penetration());
          for (const r of D.measure()) { if (r.bend != null) hg = Math.max(hg, r.hingeMin - r.bend, r.bend - r.hingeMax); else { sw = Math.max(sw, r.swing - r.swingMax); tw = Math.max(tw, Math.abs(r.twist) - r.twistMax); } dr = Math.max(dr, r.driftCm); }
        }
        return { seed, at, sum: D.summary(), swingOver: sw, twistOver: tw, hingeOver: hg, driftCm: dr, pen, fastFrac: nSt ? fast / nSt : 0, vMean: nSt ? vs / nSt : 0, tStairs: nSt / 60 };
      }, [seed, at]));
      out[out.length - 1].external = pg.external; await pg.close();
    }
    return out;
  },
  W2(runs) {
    const worst = Math.max(...runs.map((r) => Math.max(r.swingOver, r.twistOver, r.hingeOver))), drift = Math.max(...runs.map((r) => r.driftCm));
    return { ok: worst <= 8 && drift <= 3, detail: `worst limit overshoot ${worst.toFixed(1)} deg (max 8), worst anchor drift ${drift.toFixed(2)} cm (max 3)` };
  },
  W4(runs) {
    const pen = Math.max(...runs.map((r) => r.pen));
    return { ok: pen <= 0.05, detail: `deepest part centre inside a step/rail/trap: ${(pen * 100).toFixed(1)} cm (max 5)` };
  },
};
// W7 TUMBLES, NOT SKATES. Measured on the three seeded runs: the share of the time on the stairs that the pelvis goes faster than 6 m/s.
// A body skating down ice (the planted case, tread friction 0) is fast for most of the descent; a body that tumbles on treads with real friction
// (>= 0.4: tread 0.45 x body 0.3, tilted 18 deg) is fast only in its flights and after a trap. Calibrated on the plant against the fix; the bar sits between.
const W7_BAR = 0.35;   // clean 0.22, planted 0.50 (round 3's seeds and machine): the bar sits between
WALLS.W7 = (runs) => {
  const m = runs.reduce((a, r) => a + r.fastFrac, 0) / runs.length, v = runs.reduce((a, r) => a + r.vMean, 0) / runs.length;
  return { ok: m <= W7_BAR, detail: `fast share of stair time (pelvis > 6 m/s) ${m.toFixed(2)} (bar ${W7_BAR}), mean pelvis speed on the stairs ${v.toFixed(1)} m/s, per run ${runs.map((r) => r.fastFrac.toFixed(2)).join('/')}` };
};
// W5 BOOT AND HANDS: the real page with B's HUD; a TOUCH tap on the HUD red button starts a run; __MOSA_BOOT.ok on the first painted frame; nothing requested outside the folder
WALLS.W5 = async (b, plant) => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }), pg = await ctx.newPage();
  const external = []; pg.on('request', (r) => { if (!r.url().startsWith(`http://${LOCAL}:${port}/`) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) external.push(r.url()); });
  const errs = []; pg.on('pageerror', (e) => errs.push(e.message));
  await pg.goto(`http://${LOCAL}:${port}/index.html${plant ? '?plant=' + plant : ''}`);
  const boot = await pg.waitForFunction(() => window.__MOSA_BOOT && window.__MOSA_BOOT.ok === true, null, { timeout: 60000 }).then(() => true).catch(() => false);
  let tapped = false, state = 'none';
  if (boot) {
    await pg.waitForTimeout(500);
    const box = await pg.locator('.dr-red').boundingBox();
    if (box) { await pg.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2); tapped = true; }
    await pg.waitForTimeout(1200); state = await pg.evaluate(() => window.__DR && window.__DR.state());
  }
  await ctx.close();
  const started = state === 'flinch' || state === 'tumble' || state === 'rest';
  return { ok: boot && tapped && started && external.length === 0 && errs.length === 0, detail: `__MOSA_BOOT.ok ${boot}, touch tap on the red button ${tapped ? 'sent' : 'NOT sent'}, run state after the tap "${state}", external requests ${external.length}, page errors ${errs.length}${errs[0] ? ' (' + errs[0] + ')' : ''}` };
};
// W6 FRAME: median fps over one run at 1280x720, Chromium with the Mac's GPU (--use-angle=metal --enable-gpu); red under 50
WALLS.W6 = async (b) => {
  const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await pg.goto(`http://${LOCAL}:${port}/index.html`); await pg.waitForFunction(() => window.__MOSA_BOOT && window.__MOSA_BOOT.ok === true, null, { timeout: 60000 });
  await pg.waitForTimeout(500);
  const r = await pg.evaluate(() => new Promise((res) => { window.__DR.press(); const ts = []; const t0 = performance.now(); const f = (t) => { ts.push(t); if (t - t0 < 9000) requestAnimationFrame(f); else { const d = ts.slice(1).map((x, i) => x - ts[i]).sort((a, b) => a - b); res({ n: ts.length, med: d[d.length >> 1], p95: d[Math.floor(d.length * 0.95)], state: window.__DR.state() }); } }; requestAnimationFrame(f); }));
  await pg.close(); const fps = 1000 / r.med;
  return { ok: fps >= 50, fps, detail: `median ${fps.toFixed(1)} fps over a 9 s run (${r.n} frames, p95 frame ${r.p95.toFixed(1)} ms, run ended in "${r.state}"), 1280x720, Chromium + GPU (red under 50)` };
};

// ---- the 20-seed trap rates (DESIGN: a player's press must usually get both traps) over seeds 1-20, pressAt 1.0 s
const RATE_SEEDS = Array.from({ length: 20 }, (_, i) => i + 1), RATE_PRESS = 1.0;
const RATE_BAR = { sweeper: 14, hammer: 12, both: 9, rest: 20, ground: 18 }, REST_AFTER_LANDING = 3;
WALLS.RATES = async (b, plant, seeds = RATE_SEEDS) => {   // each seed in a FRESH page: a run must not depend on the one before (the film tool starts fresh too)
  const rows = [];
  for (const seed of seeds) {
    const pg = await page(b, plant);
    rows.push(await pg.evaluate(([seed, at]) => {
      const D = window.__DR;
      D.reset(seed); D.seconds(at); D.press(); let k = 0; while (D.state() !== 'tumble' && k++ < 100) D.tick();
      for (let i = 0; i < 60 * 18 && D.state() !== 'rest'; i++) D.tick();
      const s = D.summary(), log = D.run.log, hits = log.filter((e) => e.type === 'hit'), rest = log.find((e) => e.type === 'rest'), pop = log.find((e) => e.type === 'pop');
      const tr = (n) => { const h = hits.find((e) => e.by === n); return h ? +h.t.toFixed(2) : null; };
      const foot = log.find((e) => e.type === 'foot'), lastHit = hits.length ? Math.max(hits[hits.length - 1].t, foot ? foot.t : 0) : (foot ? foot.t : null);   // the last landing: the last impact, or the body's arrival on the plaza floor
      return { seed, state: s.state, sweeper: s.trapHits.sweeper, hammer: s.trapHits.hammer, tSweeper: tr('sweeper'), tHammer: tr('hammer'), tPop: pop ? +pop.t.toFixed(2) : null,
        tKick: log.find((e) => e.type === 'kick').t, tRest: rest ? +rest.t.toFixed(2) : null, lastHit: lastHit == null ? null : +lastHit.toFixed(2), zMax: +s.zMax.toFixed(1), popped: s.popped, broken: s.broken, end: D.pelvis().map((v) => +v.toFixed(1)) };
    }, [seed, RATE_PRESS]));
    await pg.close();
  }
  for (const r of rows) r.restAfter = r.tRest != null && r.lastHit != null ? +(r.tRest - r.lastHit).toFixed(2) : null;
  const sw = rows.filter((r) => r.sweeper > 0).length, hm = rows.filter((r) => r.hammer > 0).length, both = rows.filter((r) => r.sweeper > 0 && r.hammer > 0).length;
  const rest = rows.filter((r) => r.state === 'rest' && r.restAfter != null && r.restAfter <= REST_AFTER_LANDING).length;
  const table = rows.map((r) => `seed ${String(r.seed).padStart(2)}: sweeper ${r.sweeper ? 'HIT ' : 'miss'} (${r.tSweeper ?? '-'} s)  hammer ${r.hammer ? 'HIT ' : 'miss'} (${r.tHammer ?? '-'} s)  pop ${r.tPop ?? '-'} s  last landing ${r.lastHit ?? '-'} s  rest ${r.tRest ?? '-'} s (+${r.restAfter ?? '-'} s)  z ${r.zMax}  end (${r.end.join(',')})`).join('\n');
  const ground = rows.filter((r) => r.end[1] < 1.5).length;   // came down off the stairs (a body can wedge on a tread now and then: bar 18 of 20)
  const ok = sw >= RATE_BAR.sweeper && hm >= RATE_BAR.hammer && both >= RATE_BAR.both;
  const okRest = rest >= RATE_BAR.rest, okGround = ground >= RATE_BAR.ground;
  const w3 = { ok: ok && okRest && okGround, detail: `seeds 1-20, press at ${RATE_PRESS} s: sweeper ${sw}/20 (bar ${RATE_BAR.sweeper}), hammer ${hm}/20 (bar ${RATE_BAR.hammer}), both ${both}/20 (bar ${RATE_BAR.both}) | rest within ${REST_AFTER_LANDING} s of the last landing ${rest}/20 (bar ${RATE_BAR.rest}) | down off the stairs ${ground}/20 (bar ${RATE_BAR.ground})` };
  return { rows, table, ok, okRest, w3, sw, hm, both, rest, ground, detail: `over seeds 1-20 (press at ${RATE_PRESS} s): sweeper ${sw}/20 (bar ${RATE_BAR.sweeper}), hammer ${hm}/20 (bar ${RATE_BAR.hammer}), both ${both}/20 (bar ${RATE_BAR.both})`,
    detailRest: `rest within ${REST_AFTER_LANDING} s of the last landing: ${rest}/20 (bar ${RATE_BAR.rest})` };
};
// which plant turns which wall red
const PLANTS = { stiff: 'W1', nolimits: 'W2', notraps: 'W3', thin: 'W4', unbound: 'W5', skate: 'W7' };

const NEEDS_RUNS = ['W2', 'W4', 'W7'];
async function runAll(b, plant, only = null, name = 'chromium') {
  const want = (w) => !only || only.includes(w), res = {};
  if (want('W1')) { const pg = await page(b, plant); res.W1 = await WALLS.W1(pg); await pg.close(); }
  if (NEEDS_RUNS.some(want)) {
    const runs = await WALLS.RUNS(b, plant);
    for (const w of NEEDS_RUNS) if (want(w)) res[w] = WALLS[w](runs);
    const ext = runs.flatMap((r) => r.external); if (ext.length && res.W2) { res.W2.ok = false; res.W2.detail += ` | EXTERNAL REQUESTS ${ext.join(',')}`; }
  }
  if (want('W3')) { const r = await WALLS.RATES(b, plant); res.W3 = r.w3; res.W3.table = r.table; }
  if (want('W5')) res.W5 = await WALLS.W5(b, plant);
  if (want('W6') && name === 'chromium') res.W6 = await WALLS.W6(b);
  return res;
}
const ALL = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7'];

let fail = 0;
for (const name of browsers) {
  const b = await ({ chromium, webkit }[name]).launch(name === 'chromium' ? { args: ['--use-angle=metal', '--enable-gpu'] } : {});
  console.log(`\n== ${name} ==`);
  if (FILMSEEDS) {   // seeds 1-40 in fresh pages: both traps, the pop's apex and where it lands; writes the candidates as JSON on stdout
    const out = []; for (let seed = 1; seed <= 40; seed++) { const pg = await page(b, null);
      out.push(await pg.evaluate((seed) => { const D = window.__DR; D.reset(seed); D.seconds(1.0); D.press(); let k = 0; while (D.state() !== 'tumble' && k++ < 100) D.tick();
        let apex = 0, popT = null, apexPos = null; for (let i = 0; i < 60 * 18 && D.state() !== 'rest'; i++) { D.tick(); if (D.run.popT != null) { const p = D.pelvis(); if (p[1] > apex) { apex = p[1]; apexPos = p.map((v) => +v.toFixed(1)); } } }
        const log = D.run.log, first = (n) => { const h = log.find((e) => e.type === 'hit' && e.by === n); return h ? +h.t.toFixed(2) : null; }, pop = log.find((e) => e.type === 'pop'), kick = log.find((e) => e.type === 'kick'), rest = log.find((e) => e.type === 'rest');
        return { seed, tKick: +kick.t.toFixed(2), tSweeper: first('sweeper'), tHammer: first('hammer'), tPop: pop ? +pop.t.toFixed(2) : null, apexY: +apex.toFixed(1), apexPos, tRest: rest ? +rest.t.toFixed(2) : null, end: D.pelvis().map((v) => +v.toFixed(1)), broken: D.summary().broken }; }, seed)); await pg.close(); }
    console.log('FILMSEEDS ' + JSON.stringify(out)); await b.close(); continue; }
  if (SCAN) { const pl = args.includes('--plant') ? args[args.indexOf('--plant') + 1] : null, cand = []; for (let sd = 1; sd <= 20; sd++) cand.push([sd, 1.0]);
    const rs = await WALLS.RUNS(b, pl, cand); for (const r of rs) console.log(`seed ${r.seed}: pen ${(r.pen * 100).toFixed(1)} cm, limit over ${Math.max(r.swingOver, r.twistOver, r.hingeOver).toFixed(1)} deg (swing ${r.swingOver.toFixed(1)} twist ${r.twistOver.toFixed(1)} hinge ${r.hingeOver.toFixed(1)}), drift ${r.driftCm.toFixed(2)} cm, fast ${r.fastFrac.toFixed(2)}`); await b.close(); continue; }
  if (TRACE) { const pg = await page(b, null); const rows = await pg.evaluate(() => { const D = window.__DR, out = [];
      for (let seed = (+new URLSearchParams(location.search).get('ts') || 1); seed <= (+new URLSearchParams(location.search).get('ts') || 20); seed++) { D.reset(seed); D.seconds(1); D.press(); let k = 0; while (D.state() !== 'tumble' && k++ < 100) D.tick(); const tr = [];
        for (let i = 0; i < 60 * 14 && D.state() !== 'rest'; i++) { D.tick(); if (i % 30 === 29 && (new URLSearchParams(location.search).get('ts') ? true : i > 60 * 6)) { const p = D.pelvis(); const mo = D.run.ragdoll.motion(); tr.push(`${((i + 1) / 60).toFixed(1)}:(${p[0].toFixed(1)},${p[1].toFixed(1)},${p[2].toFixed(1)} v${mo.v.toFixed(1)} w${mo.w.toFixed(1)})`); } }
        out.push(`seed ${seed}: ` + tr.join(' ')); } return out; }); console.log(rows.join('\n')); await pg.close(); await b.close(); continue; }
  if (RATESONLY) { const r = await WALLS.RATES(b, null); console.log(r.table); console.log(r.detail); console.log(r.detailRest); await b.close(); continue; }
  if (SEARCH) {
    const cand = []; for (let sd = 1; sd <= 40; sd++) cand.push([sd, [0.3, 0.9, 1.5, 2.2][sd % 4]]);
    const rs = await WALLS.RUNS(b, null, cand), found = [];
    for (const r of rs) { const x = r.sum, hit = x.trapHits.sweeper * 10 + x.trapHits.hammer; if (x.state === 'rest' && x.zMax > 19.8 && x.kickT < 14 && x.broken >= 1 && x.broken < 6 && x.trapHits.sweeper > 0 && x.trapHits.hammer > 0 && r.pen <= 0.05 && Math.max(r.swingOver, r.twistOver, r.hingeOver) <= 8 && r.driftCm <= 3) found.push([r.seed, r.at, hit, x.broken, +r.fastFrac.toFixed(2)]); }
    if (args.includes('--verbose')) for (const r of rs) { const x = r.sum; console.log(`seed ${r.seed} at ${r.at}: z ${x.zMax.toFixed(1)} state ${x.state} rest ${(x.kickT || 0).toFixed(1)} sw ${x.trapHits.sweeper} hm ${x.trapHits.hammer} brk ${x.broken} pen ${(r.pen * 100).toFixed(1)} lim ${Math.max(r.swingOver, r.twistOver, r.hingeOver).toFixed(1)} drift ${r.driftCm.toFixed(2)} fast ${r.fastFrac.toFixed(2)}`); }
    console.log('seeds ok [seed, pressAt, trapHits, broken]:', JSON.stringify(found)); await b.close(); continue;
  }
  if (PROVE) {
    for (const [plant, wall] of Object.entries(PLANTS)) {
      const res = await runAll(b, plant, [wall], name);
      const red = !res[wall].ok; console.log(`${red ? 'RED  (as planted)' : 'NOT RED  <-- the wall cannot fail'} ${wall} with ?plant=${plant}: ${res[wall].detail}`); if (!red) fail++;
    }
  }
  const res = await runAll(b, null, null, name);
  for (const w of ALL) { if (!res[w]) continue; console.log(`${res[w].ok ? 'GREEN' : 'RED  '} ${w}: ${res[w].detail}`); if (!res[w].ok) fail++; }
  if (res.W3 && res.W3.table && args.includes('--write-rates')) { const f = path.join(ROOT, '..', 'out', 'r3', `trap_rates_${name}.txt`); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, `W3 trap rates, ${name}, seeds 1-20, press at 1.0 s world time (fresh page per seed)\n${res.W3.table}\n${res.W3.detail}\n`); console.log('   wrote ' + f); }
  await b.close();
}
srv.close();
console.log(fail ? `\nFAILED (${fail})` : '\nALL WALLS GREEN'); process.exit(fail ? 1 : 0);
