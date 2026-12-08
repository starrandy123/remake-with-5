#!/usr/bin/env node
// HAND OVER FIST: the requirement walls (REQUIREMENTS.md #1-#20; #14 look_fits runs B1's look_walls.mjs inside this one prove log, round 3). Each wall is a viewer's sentence, measured in
// Chromium on the REAL game page (the same code path the film uses), stepped on the fixed clock. `--prove` runs each wall twice: with its PLANT on
// (?plant=<name>, the defect put in on purpose; it must read RED) and then clean (GREEN). One JSON line per run, appended to
// EP/reel/capture/C6/prove_<time>.jsonl:  {"check","plant","pass","measured":{...},"ms"}.
//   node tests/walls.mjs [--prove] [--only check,check]
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
import { pw, serve } from '../tools/_env.mjs';
const GAME = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), EP = path.resolve(GAME, '..');
const ROUTE = JSON.parse(fs.readFileSync(path.join(GAME, 'tests/route.json'), 'utf8')), PIT = JSON.parse(fs.readFileSync(path.join(GAME, 'tests/pit.json'), 'utf8')), NEAR = JSON.parse(fs.readFileSync(path.join(GAME, 'tests/route_nearmiss.json'), 'utf8'));
const argv = process.argv.slice(2), PROVE = argv.includes('--prove'), ONLY = argv.includes('--only') ? argv[argv.indexOf('--only') + 1].split(',') : null;
const { server, url } = await serve(GAME);
const browser = await pw.chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
async function open(plant, { query = '', viewport = { width: 390, height: 844 }, dsf = 1, touch = false, test = true } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: dsf, hasTouch: touch, isMobile: touch });
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(String(e.message)));
  await page.goto(url + 'index.html?' + [test ? 'test=1' : '', plant ? 'plant=' + plant : '', query].filter(Boolean).join('&'));
  await page.waitForFunction(() => window.__gameReady, null, { timeout: 30000 }); return { page, ctx, errs };
}
// run a record (spec) for n ticks with the trace on; pose optional. Returns the trace rows + final state.
const run = (page, { spec, ticks, pose, start = true }) => page.evaluate(([spec, ticks, pose, start]) => { const g = window.__game; g.reset(1, { start }); if (pose) g.setPose(pose); g.trace(true); g.load(spec); g.step(ticks); return { tr: g.traceData(), st: g.state() }; }, [spec, ticks, pose, start]);
const W = (o = {}) => ({ segments: [{ t: 0, yaw: 0, mz: 1, ...o }] });
const r2 = (x) => Math.round(x * 100) / 100;

const CHECKS = {
  // 1 every step is a hand on the ground
  hands_move_it: { plant: 'float', async fn(p) {
    const { tr } = await run(p, { spec: W({ yaw: Math.PI / 2 }), ticks: 360, pose: { x: -18, y: 0.5, z: -12 } });
    let viol = 0, plantedFrames = 0, n = 0;
    for (let i = 60; i < tr.length; i++) {            // from 1 s: the first beat is the ape getting going
      const sp = Math.hypot(tr[i].vx, tr[i].vz), prev = Math.hypot(tr[i - 1].vx, tr[i - 1].vz); n++;
      if (tr[i].p0 || tr[i].p1) plantedFrames++;
      if (sp - prev > 0.05 && !(tr[i].p0 || tr[i].p1) && tr[i].sp > 0.5) viol++;
    }
    const frac = plantedFrames / n; return { pass: viol === 0 && frac >= 0.6, measured: { speedGainsWithoutAHand: viol, plantedFrac: r2(frac), frames: n } };
  } },
  // 2 a push down launches the body up
  leap_up: { plant: 'nopush', async fn(p) {
    const { tr } = await run(p, { spec: { segments: [{ t: 0, yaw: 0 }], leaps: [0.5] }, ticks: 240, pose: { x: 0, y: 0.5, z: -14 } });
    const y0 = 0.45, peak = Math.max(...tr.map((r) => r.y)), t0 = 30; let land = null; for (let i = t0 + 10; i < tr.length; i++) if (tr[i].gr && tr[i - 1].y > 0.8 === false && i > t0 + 20 && tr[i].y < 0.5) { land = (i - t0) / 60; break; }
    const rise = peak - y0; return { pass: rise >= 1.2 && land != null && land <= 1.6, measured: { rise: r2(rise), landsAfterS: land && r2(land) } };
  } },
  // 3 a hand on a wall holds and you climb 3 m in under 4 s (the SAME path the film uses: W held toward the wall)
  climb_wall: { plant: 'nowall', async fn(p) {
    const a = await run(p, { spec: W(), ticks: 480, pose: { x: 0.6, y: 0.5, z: -9.45 } });
    const top = a.tr.findIndex((r) => r.y > 3.3), tTop = top < 0 ? null : r2(top / 60);
    const b = await run(p, { spec: W(), ticks: 600 }); const top2 = b.tr.findIndex((r) => r.y > 3.3);
    const walls = [...a.st.events, ...b.st.events].filter((e) => e.type === 'plant' && e.kind === 'wall'), minAbove = walls.length ? Math.min(...walls.map((e) => e.above)) : null;
    return { pass: tTop != null && tTop < 4.0 && top2 >= 0 && top2 / 60 < 9 && walls.length >= 3 && minAbove >= 0.5, measured: { topAfterS: tTop, fromSpawnTopAtS: top2 < 0 ? null : r2(top2 / 60), wallPlants: walls.length, minHandAboveShoulder: minAbove && r2(minAbove) } };
  } },
  // 4 the polished temple face cannot be climbed
  slip_face: { plant: 'noslip', async fn(p) {
    const { tr } = await run(p, { spec: W(), ticks: 360, pose: { x: 0, y: 4.1, z: 12.45 } });
    const gain = Math.max(...tr.map((r) => r.y)) - 4.1; return { pass: gain < 1.0, measured: { gainM: r2(gain) } };
  } },
  // 5 you can leap the gap
  leap_gap: { plant: 'weak', async fn(p) {
    const { tr, st } = await run(p, { spec: { segments: [{ t: 0, yaw: 0, mz: 1, sprint: 1 }, { t: 3.2, yaw: 0, mz: 1 }], leaps: [1.45] }, ticks: 190, pose: { x: 0, y: 3.5, z: -5 }, start: true });
    const last = tr[tr.length - 1]; return { pass: last.z > 3.2 && last.y > 3.5, measured: { z: r2(last.z), y: r2(last.y) } };
  }, },
  // 6 the arms never pass through a wall
  no_clip: { plant: 'ghosthands', async fn(p) {
    let pen = 0, arms = 0, frames = 0;
    for (const j of [{ spec: ROUTE, ticks: 930, pose: null, q: '' }, { spec: W({ yaw: Math.PI }), ticks: 300, pose: { x: 6, y: 0.5, z: -14 } }, { spec: W(), ticks: 420, pose: { x: 0, y: 4.1, z: 12.45 } }]) {
      const { tr } = await run(p, j); frames += tr.length; for (const r of tr) { pen += r.pen[0] + r.pen[1]; arms += r.arms[0] + r.arms[1]; }
    }
    return { pass: pen === 0 && arms === 0, measured: { handFramesInsideStone: pen, armFramesThroughStone: arms, frames } };
  } },
  // 7 no T-pose in flight
  no_tpose: { plant: 'tpose', async fn(p) {
    const runs = [await run(p, { spec: { segments: [{ t: 0, yaw: 0 }], leaps: [0.5, 2.2] }, ticks: 300, pose: { x: 0, y: 0.5, z: -14 } }), await run(p, { spec: { segments: [{ t: 0, yaw: 0, mz: 1, sprint: 1 }, { t: 3.2, yaw: 0, mz: 1 }], leaps: [1.45] }, ticks: 240, pose: { x: 0, y: 3.5, z: -5 } })];
    let worst = 0, air = 0; for (const { tr } of runs) for (const r of tr) if (!r.gr && !r.held) { air++; worst = Math.max(worst, r.a0, r.a1); }
    return { pass: air > 30 && worst <= 45, measured: { airborneFrames: air, worstArmDeg: r2(worst) } };
  } },
  // 8 a still ape is caught in under 20 s
  still_caught: { plant: 'idolstill', async fn(p) {
    const { st } = await run(p, { spec: { segments: [{ t: 0, yaw: 0 }] }, ticks: 1320 });
    return { pass: st.result === 'caught' && st.resultAt < 20.0, measured: { result: st.result, atS: st.resultAt && r2(st.resultAt) } };
  } },
  // 9 the guardian walks around walls, never through
  idol_long_way: { plant: 'straightline', async fn(p) {
    const r = await p.evaluate(() => { const g = window.__game; g.reset(1); g.holdMo({ x: 0.6, y: 3.45, z: -4 }); g.load({ segments: [{ t: 0, yaw: 0 }] }); const boxes = g.world.solids, pts = []; let inside = 0, stairs = 0, who = '';
      for (let i = 0; i < 2400; i++) { g.step(1); const s = g.state(); if (s.phase !== 'running') break; const q = s.idol.pos; pts.push(q);
        if (q.x > 15 && q.x < 19 && q.z > -16 && q.z < -8) stairs++;
        for (const b of boxes) { const m = b.min, M = b.max, e = 0.05; if (q.x > m[0] + e && q.x < M[0] - e && q.y + 0.5 > m[1] + e && q.y + 0.5 < M[1] - e && q.z > m[2] + e && q.z < M[2] - e) { inside++; who = b.id; break; } } }
      return { inside, stairs, who, n: pts.length, state: g.state().idol.state, result: g.state().result }; });
    return { pass: r.inside === 0 && r.stairs > 20, measured: { framesInsideAStone: r.inside, stone: r.who, framesOnTheStairs: r.stairs, idolSteps: r.n, end: r.result } };
  } },
  // 10 reach the top and you escape (the film's record)
  route_escape: { plant: 'noshrine', async fn(p) {
    const { st } = await run(p, { spec: ROUTE, ticks: 1800 }); return { pass: st.result === 'escaped', measured: { result: st.result, atS: st.resultAt && r2(st.resultAt), y: r2(st.body.pos.y) } };
  } },
  // 11 same inputs, same run
  replay_hash: { plant: 'jitter', async fn(p) {
    const hs = []; for (let k = 0; k < 2; k++) { const { ctx, page } = await open(p === 'jitter' || p ? 'jitter' : '', {}); const { st } = await run(page, { spec: ROUTE, ticks: 900 }); hs.push(st.hashes.join(',')); await ctx.close(); }
    return { pass: hs[0] === hs[1] && hs[0].length > 20, measured: { seconds: hs[0].split(',').length, equal: hs[0] === hs[1] } };
  }, fresh: true },
  // 12 60 fps at a phone's weight
  phone_perf: { plant: 'heavy', fresh: true, async fn(p, plant) {
    const { ctx, page } = await open(plant, { test: false, query: 'route=1', viewport: { width: 390, height: 844 }, dsf: 3, touch: true });
    await page.waitForTimeout(500);
    const m = await page.evaluate(() => new Promise((res) => { const d = []; let last = performance.now(); const t0 = last; const f = (now) => { d.push(now - last); last = now; if (now - t0 < 10000) requestAnimationFrame(f); else res({ d, w: window.__game.weight() }); }; requestAnimationFrame(f); }));
    const s = [...m.d].sort((a, b) => a - b), med = s[Math.floor(s.length / 2)], mem = m.w.heapMB + m.w.gpuMB; await ctx.close();
    return { pass: med <= 16.7 && mem < 128, measured: { medianFrameMs: r2(med), frames: s.length, heapMB: r2(m.w.heapMB), gpuMB: r2(m.w.gpuMB), totalMB: r2(mem), pr: m.w.pr, shadow: m.w.shadow } };
  } },
  // 13 tap to start; nothing on the HUD overlaps
  touch_hud: { plant: 'hudstack', fresh: true, async fn(p, plant) {
    const out = { problems: [] };
    for (const vp of [{ width: 390, height: 844 }, { width: 844, height: 390 }]) {
      const { ctx, page } = await open(plant, { test: false, viewport: vp, touch: true, dsf: 2 });
      await page.waitForTimeout(600);
      const shownStart = await page.evaluate(() => getComputedStyle(document.querySelector('#start')).display !== 'none' && window.__game.state().phase === 'ready');
      if (!shownStart) out.problems.push('no TAP TO START at ' + vp.width);
      const check = async (label) => { const b = await page.evaluate(() => window.__game.hudBoxes()); const bx = b.boxes;
        for (let i = 0; i < bx.length; i++) { const a = bx[i], s = b.safe; if (a.x < s.x - 0.5 || a.y < s.y - 0.5 || a.x + a.w > s.x + s.w + 0.5 || a.y + a.h > s.y + s.h + 0.5) out.problems.push(`${label} ${vp.width}: ${a.id} outside the safe area`);
          for (let j = i + 1; j < bx.length; j++) { const c = bx[j]; if (a.x < c.x + c.w && c.x < a.x + a.w && a.y < c.y + c.h && c.y < a.y + a.h) out.problems.push(`${label} ${vp.width}: ${a.id} over ${c.id}`); } } return bx.length; };
      out['boxes_ready_' + vp.width] = await check('ready');
      await page.touchscreen.tap(vp.width / 2, vp.height / 2); await page.waitForTimeout(400);
      const phase = await page.evaluate(() => window.__game.state().phase); if (phase !== 'running') out.problems.push('a tap did not start the run at ' + vp.width);
      await page.waitForTimeout(1500); out['boxes_run_' + vp.width] = await check('running');
      await page.evaluate(() => { const g = window.__game; g.hud.mode('result', { text: 'ESCAPED 0:34' }); }); out['boxes_result_' + vp.width] = await check('result');
      await ctx.close();
    }
    return { pass: out.problems.length === 0, measured: out };
  } },

  // 29 caught, then the player goes again (B7: "I got caught on the phone and can't go back again to play"). REAL input only, on the real (non-test) page in WebKit: tap TAP TO START, stand still, be caught by the Idol, wait for the card, then go again by
  // a touch tap on the card (upright 390x844 dsf 3, twice, and turned 844x390), a mouse click on the card, Space, Enter. Each must start a new round inside 1 s with the key light and the catch shot cleared.
  caught_tap_again: { plant: 'cardguard', fresh: true, async fn(p, plant) {
    const wk = await pw.webkit.launch(); const out = { walks: [], problems: [] };
    const walk = async (label, how, vp, rounds) => {
      const touch = how === 'touch', ctx = await wk.newContext({ viewport: vp, deviceScaleFactor: touch ? 3 : 1, hasTouch: touch, isMobile: touch }), page = await ctx.newPage(), errs = []; page.on('pageerror', (e) => errs.push(String(e.message)));
      await page.goto(url + 'index.html' + (plant ? '?plant=' + plant : '')); await page.waitForFunction(() => window.__gameReady, null, { timeout: 30000 }); await page.waitForTimeout(600);
      const st = () => page.evaluate(() => { const g = window.__game, s = g.state(); return { phase: s.phase, t: +s.t.toFixed(2), result: s.result, key: g.key.intensity, shot: !!g.camera.S.shot }; });
      for (let r = 1; r <= rounds; r++) {
        if (touch) await page.touchscreen.tap(vp.width / 2, vp.height / 2); else if (how === 'mouse') await page.mouse.click(vp.width / 2, vp.height / 2); else await page.keyboard.press('Space');
        await page.waitForTimeout(400); let s = await st(), n = 0; while (s.phase !== 'result' && n++ < 100) { await page.waitForTimeout(500); s = await st(); }
        if (s.phase !== 'result' || s.result !== 'caught') { out.problems.push(`${label} round ${r}: never CAUGHT (${s.phase}/${s.result})`); break; }
        await page.waitForTimeout(1200);
        const bx = await page.evaluate(() => { const b = document.querySelector('#card').getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, shown: getComputedStyle(document.querySelector('#card')).display !== 'none' }; });
        if (!bx.shown) { out.problems.push(`${label} round ${r}: no result card`); break; }
        const t0 = Date.now();
        if (touch) await page.touchscreen.tap(bx.x, bx.y); else if (how === 'mouse') await page.mouse.click(bx.x, bx.y); else await page.keyboard.press(how);
        let a = null; for (let i = 0; i < 12; i++) { await page.waitForTimeout(100); a = await st(); if (a.phase !== 'result') break; }
        const ms = Date.now() - t0, ok = a.phase === 'running' && a.t < 1.5 && a.key === 0 && !a.shot && ms < 1000;
        out.walks.push({ label, round: r, ms, after: a }); if (!ok) { out.problems.push(`${label} round ${r}: the round did not restart inside 1 s of the tap (${JSON.stringify(a)})`); break; }
      }
      if (errs.length) out.problems.push(label + ': ' + errs[0]); await ctx.close();
    };
    const U = { width: 390, height: 844 }, T = { width: 844, height: 390 }, D = { width: 1000, height: 640 };
    await walk('touch upright', 'touch', U, 2); await walk('touch turned', 'touch', T, 1); await walk('mouse', 'mouse', D, 1); await walk('Space', 'Space', D, 1); await walk('Enter', 'Enter', D, 1);
    await wk.close(); return { pass: out.problems.length === 0, measured: out };
  } },
  // 30 no journey wall stands a game internal in for the player's input (B7): the scan of tests/journeys_use_real_input.mjs, in this one prove log
  journeys_use_real_input: { plant: 'restart', fresh: true, async fn(p, plant) {
    const r = spawnSync('node', [path.join(GAME, 'tests/journeys_use_real_input.mjs')], { env: { ...process.env, JOURNEY_PLANT: plant ? '1' : '' }, encoding: 'utf8' }); let m = {}; try { m = JSON.parse(r.stdout.trim().split('\n').pop()); } catch (e) { m = { error: r.stdout + r.stderr }; }
    return { pass: r.status === 0, measured: m };
  } },
  // 31 keys that arrive with no code still play (B7: the Chrome tool's Space is key ' ' with an EMPTY code; its presses never counted on "MASH LEAP! 0/8"). Code-less events (key + keyCode only) walk, mash free, start and go again.
  codeless_keys: { plant: 'nokeyfallback', fresh: true, async fn(p, plant) {
    const out = { problems: [] };
    const o = await open(plant, { viewport: { width: 390, height: 844 } }), page = o.page;
    // walk-exception: codeless_keys: Playwright keyboard.press always sets code, so a codeless key can only be dispatched
    const send = (type, key, keyCode) => page.evaluate(([t, k, c]) => dispatchEvent(new KeyboardEvent(t, { key: k, code: '', keyCode: c, bubbles: true })), [type, key, keyCode]);
    await page.evaluate(() => { const g = window.__game; g.reset(1); g.load(null); });
    const P0 = await page.evaluate(() => window.__game.state().body.pos); await send('keydown', 'w', 87); await page.evaluate(() => window.__game.step(60)); await send('keyup', 'w', 87); out.walkedM = r2(await page.evaluate((P0) => { const b = window.__game.state().body.pos; return Math.hypot(b.x - P0.x, b.z - P0.z); }, P0));
    if (!(out.walkedM > 0.3)) out.problems.push('a code-less W did not walk Mo (' + out.walkedM + ' m)');
    await page.evaluate(() => { const g = window.__game; g.reset(1); let n = 0; while (n < 1500 && g.state().idol.state !== 'grab') { g.step(1); n++; } for (let i = 0; i < 18; i++) { g.step(1); g.render(); } });
    for (let k = 0; k < 8; k++) { await send('keydown', ' ', 32); await send('keyup', ' ', 32); await page.evaluate(() => { const g = window.__game; for (let i = 0; i < 15; i++) { g.step(1); g.render(); } }); }
    const m = await page.evaluate(() => { const s = window.__game.state(); return { escapes: s.escapes, mash: s.mash, held: s.held }; }); out.mash = m; if (m.escapes !== 1) out.problems.push('8 code-less Space presses did not tear Mo free ' + JSON.stringify(m)); await o.ctx.close();
    const r = await open(plant, { test: false, viewport: { width: 390, height: 844 } }), rp = r.page, st = () => rp.evaluate(() => { const s = window.__game.state(); return { phase: s.phase, t: +s.t.toFixed(2), result: s.result }; });
    await rp.waitForTimeout(600);
    // walk-exception: codeless_keys: Playwright keyboard.press always sets code, so a codeless key can only be dispatched
    const sendR = (type, key, keyCode) => rp.evaluate(([t, k, c]) => dispatchEvent(new KeyboardEvent(t, { key: k, code: '', keyCode: c, bubbles: true })), [type, key, keyCode]);
    await sendR('keydown', ' ', 32); await sendR('keyup', ' ', 32); await rp.waitForTimeout(500); let s = await st(), n = 0; if (s.phase !== 'running' && s.phase !== 'result') out.problems.push('a code-less Space did not start the round ' + JSON.stringify(s));
    while (s.phase !== 'result' && n++ < 100) { await rp.waitForTimeout(500); s = await st(); } await rp.waitForTimeout(1300);
    if (s.result !== 'caught') out.problems.push('never caught'); else { await sendR('keydown', ' ', 32); await sendR('keyup', ' ', 32); await rp.waitForTimeout(500); const a = await st(); out.afterGoAgain = a; if (a.phase !== 'running') out.problems.push('a code-less Space did not go again ' + JSON.stringify(a)); }
    await r.ctx.close(); return { pass: out.problems.length === 0, measured: out };
  } },
  // 32 the go-again prompt tells the truth (B8): TAP TO GO AGAIN is on the card only once a tap would count (the 450 ms guard, one constant in hud.js). REAL touch only, WebKit 390x844 dsf 3, hasTouch, isMobile.
  go_again_prompt_truthful: { plant: 'promptearly', fresh: true, async fn(p, plant) {
    const wk = await pw.webkit.launch(), ctx = await wk.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true }), page = await ctx.newPage(), out = { problems: [] };
    await page.goto(url + 'index.html' + (plant ? '?plant=' + plant : '')); await page.waitForFunction(() => window.__gameReady, null, { timeout: 30000 }); await page.waitForTimeout(600);
    await page.evaluate(() => { window.__samp = []; const smp = () => { const c = document.querySelector('#card'), pp = c.querySelector('p'); window.__samp.push({ n: performance.now(), shown: getComputedStyle(c).display !== 'none', txt: pp.innerText.trim(), head: c.querySelector('h1').innerText.trim() }); requestAnimationFrame(smp); }; requestAnimationFrame(smp); });
    const st = () => page.evaluate(() => { const s = window.__game.state(); return { phase: s.phase, t: +s.t.toFixed(2), result: s.result }; });
    await page.touchscreen.tap(195, 422); await page.waitForTimeout(400); let s = await st(), n = 0; while (s.phase !== 'result' && n++ < 100) { await page.waitForTimeout(500); s = await st(); }
    if (s.phase !== 'result') { out.problems.push('never reached the card'); await wk.close(); return { pass: false, measured: out }; }
    const vis = await page.evaluate(() => new Promise((res) => { const t0 = performance.now(); const f = () => { const pp = document.querySelector('#card p'); if (pp.innerText.trim()) res(performance.now()); else if (performance.now() - t0 > 4000) res(-1); else setTimeout(f, 4); }; f(); }));
    if (vis < 0) out.problems.push('the prompt never appeared on the card');
    const a = await page.evaluate(() => { const b = document.querySelector('#card').getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; });
    const t0 = Date.now(); await page.touchscreen.tap(a.x, a.y); let r = null; for (let i = 0; i < 12; i++) { await page.waitForTimeout(100); r = await st(); if (r.phase !== 'result') break; }
    out.afterFirstTap = { ms: Date.now() - t0, ...r }; if (!(r.phase === 'running' && r.t < 1.5 && Date.now() - t0 < 1000)) out.problems.push('the first tap made when the prompt showed did not restart the round ' + JSON.stringify(r));
    const sm = await page.evaluate(() => window.__samp), first = sm.find((x) => x.shown && x.head); let early = 0, shownSamples = 0, firstTxt = null;
    if (!first) out.problems.push('the card never sampled'); else for (const x of sm) { if (!x.shown || x.n < first.n || x.n - first.n > 3000) continue; shownSamples++; if (x.txt && firstTxt === null) firstTxt = x.n - first.n; if (x.txt && x.n - first.n < 430) early++; }
    if (first && !first.head) out.problems.push('no heading at the first frame');
    out.shownSamples = shownSamples; out.promptFirstVisibleAfterMs = firstTxt === null ? null : Math.round(firstTxt); out.samplesWithPromptWhileGuardShut = early;
    if (first && firstTxt === null) out.problems.push('the sampler never saw the prompt');
    if (early) out.problems.push(early + ' samples at 16 ms show the prompt while a tap would be ignored');
    await wk.close(); return { pass: out.problems.length === 0, measured: out };
  } },
  // 14 the look matches the colliders (B1's wall, run as a child so ONE log holds every row)
  look_fits: { plant: 'offset', fresh: true, async fn(p, plant) {
    const env = { ...process.env }; if (plant === 'offset') env.LOOK_WALLS_PLANT = 'terrace:0.10'; else delete env.LOOK_WALLS_PLANT;
    const r = spawnSync('node', [path.join(GAME, 'tests/look_walls.mjs')], { env, encoding: 'utf8' });
    const lines = r.stdout.trim().split('\n').map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean), sum = lines.find((l) => l.summary), worst = Math.max(0, ...lines.filter((l) => l.box).map((l) => l.dev_cm || 0));
    return { pass: r.status === 0 && !!sum && sum.ok, measured: { boxes: sum && sum.boxes, red: sum && sum.red, worstDevCm: +worst.toFixed(2), toleranceCm: 3 } };
  } },
  // 15 the guardian closes in, and a slow ape is caught (round 3b): (a) the route record delayed 1.5 s (a person on a phone plays 1-2 s behind a perfect record) still ESCAPES; (b) delayed 3.0 s it is
  // CAUGHT at WALL A (the terrace's z = -8 face); (c) the near-miss record (tests/route_nearmiss.json) ESCAPES with the Idol's catch volume (1.6 m horizontally, 3.0 m above its feet) missing Mo by
  // under 1.5 m but over 0; (d) a record that falls into the pit and heads for the pit stairs is CAUGHT by the Idol coming by the bridge and the pit stairs
  chase_bites: { plant: 'idolslow', async fn(p) {
    const delayed = (d) => ({ segments: [{ t: 0, yaw: 0, mz: 0 }, ...ROUTE.segments.map((s) => ({ ...s, t: s.t + d }))], leaps: ROUTE.leaps.map((l) => l + d) });
    const a = await run(p, { spec: delayed(1.5), ticks: 1300 }), b = await run(p, { spec: delayed(3.0), ticks: 900 }), n = await run(p, { spec: NEAR, ticks: 1300 }), c = await run(p, { spec: PIT, ticks: 1500 });
    const miss = (tr) => { let m = 1e9; for (const r of tr) if (r.is !== 'hold' && r.is !== 'grab') { const h = Math.hypot(r.x - r.ix, r.z - r.iz), dy = r.y - r.iy; m = Math.min(m, Math.hypot(Math.max(0, h - 1.6), Math.max(0, dy - 3.0))); } return m; };
    let stairs = 0; for (const r of c.tr) if (r.ix > -16.2 && r.ix < -12.8 && r.iz > 0 && r.iz < 3 && r.iy > 0.15 && r.iy < 3.1) stairs++;
    const fell = c.tr.find((r) => r.t > 300 && r.y < 1.2 && r.z > 0.3 && r.z < 3), bp = b.st.body.pos, nm = miss(n.tr);
    const okA = a.st.result === 'escaped', okB = b.st.result === 'caught' && bp.z > -9.5 && bp.z < -7.5 && bp.y > 0.5, okN = n.st.result === 'escaped' && nm > 0 && nm < 1.5, okC = c.st.result === 'caught' && !!fell && stairs >= 10;
    return { pass: okA && okB && okN && okC, measured: { a_delayed1_5_result: a.st.result, a_escapeAtS: a.st.resultAt && r2(a.st.resultAt), b_delayed3_0_result: b.st.result, b_caughtAtS: b.st.resultAt && r2(b.st.resultAt), b_caughtAt: { x: r2(bp.x), y: r2(bp.y), z: r2(bp.z) }, near_result: n.st.result, near_missM: r2(nm), c_result: c.st.result, c_fellInPitAtS: fell && r2(fell.t / 60), c_caughtAtS: c.st.resultAt && r2(c.st.resultAt), c_idolFramesOnPitStairs: stairs, wakeS: 2.7 } };
  } },
  // 16 first person: you see your own hands do it (1080x1920's aspect, 540x960 here)
  fp_arms_in_view: { plant: 'fpwide', fresh: true, async fn(p, plant) {
    const { ctx, page } = await open(plant, { query: 'fp=1', viewport: { width: 540, height: 960 } });
    const m = await page.evaluate(async () => { const g = window.__game, route = await (await fetch('tests/route.json')).json(); g.reset(1); g.load(route); const rows = [];
      for (let i = 0; i < 330; i++) { g.step(1); g.render(); rows.push(g.handsScreen()); }
      const ev = g.state().events.filter((e) => e.type === 'plant' && e.kind === 'wall').map((e) => e.tick), flatEnd = ev.length ? ev[0] : 150; let ok = 0, n = 0;
      for (let i = 30; i < flatEnd; i++) { n++; if (rows[i].every((h) => h.front && h.x01 > 0.1 && h.x01 < 0.9 && h.y01 > 0.5)) ok++; }
      let good = 0; for (const t of ev) { let any = false; for (let i = Math.max(0, t - 20); i <= Math.min(rows.length - 1, t + 5); i++) if (rows[i].some((h) => h.front && h.x01 > 0 && h.x01 < 1 && h.y01 < 0.5)) any = true; if (any) good++; }
      return { flatFrames: n, flatBothInView: ok, pulls: ev.length, pullsWithHandAboveMid: good, fov: g.camera.cam.fov }; });
    await ctx.close(); const frac = m.flatBothInView / m.flatFrames;
    return { pass: frac >= 0.6 && m.pulls >= 2 && m.pullsWithHandAboveMid === m.pulls, measured: { flatFrames: m.flatFrames, flatFracBothInMiddle80AndLowerHalf: r2(frac), wallPulls: m.pulls, pullsWithHandAboveMid: m.pullsWithHandAboveMid, verticalFovDeg: r2(m.fov) } };
  } },
  // 17 arriving at speed never stalls the climb: 12 starts, each tops WALL A within 3.0 s of its first wall contact and gains >= 5 cm in every 0.5 s from contact to the top
  climb_sweep: { plant: 'nowall', plants: ['nowall', 'stall'], query: 'noidol=1', async fn(p) {
    const rows = []; let bad = 0, worstGain = 9, maxAfter = 0;
    for (const x of [-2, 0.6, 2]) for (const z of [-15, -11]) for (const sprint of [0, 1]) {
      const { tr } = await run(p, { spec: W({ sprint }), ticks: 540, pose: { x, y: 0.5, z } });
      const c0 = tr.findIndex((r) => r.w[0] || r.w[1]), top = tr.findIndex((r) => r.y > 3.3), after = c0 >= 0 && top >= 0 ? (top - c0) / 60 : null; let worst = 9;
      if (c0 >= 0 && top >= 0) for (let i = c0; i + 30 <= top; i++) worst = Math.min(worst, tr[i + 30].y - tr[i].y);
      const ok = after != null && after <= 3.0 && worst >= 0.05; if (!ok) bad++; worstGain = Math.min(worstGain, worst); if (after != null) maxAfter = Math.max(maxAfter, after); rows.push(ok ? 1 : 0);
    }
    return { pass: bad === 0, measured: { starts: rows.length, startsNotMet: bad, slowestTopAfterContactS: r2(maxAfter), worstHalfSecondGainM: r2(worstGain) } };
  } },
  // 18 the catch is a shot
  catch_shot: { plant: 'noshot', plants: ['noshot', 'oldshot', 'sideshot', 'facecover', 'noenvelope', 'nofpshot'], fresh: true, async fn(p, plant) {
    const { ctx, page } = await open(plant, { viewport: { width: 390, height: 844 } });
    const m = await page.evaluate(async () => {
      const THREE = await import('three'); const g = window.__game; g.reset(1); g.load({ segments: [{ t: 0, yaw: 0, mz: 1 }, { t: 1.5, yaw: 0, mz: 0 }] });
      const out = { keyBefore: g.key.intensity }; let n = 0; while (n < 1200 && g.state().idol.state !== 'grab') { g.step(1); g.render(); n++; }
      out.grabbed = g.state().idol.state === 'grab'; if (!out.grabbed) return out;
      out.sfxAtGrab = g.sfxLog().length; const P0 = { ...g.idol.catchPose().pivot }, I0 = { ...g.idol.S.pos };
      const t0 = g.SIM.tick; for (let i = 0; i < 24; i++) g.advance(1000 / 60); out.ticksInFirst04s = g.SIM.tick - t0;
      const t1 = g.SIM.tick; for (let i = 0; i < 24; i++) g.advance(1000 / 60); out.ticksInNext04s = g.SIM.tick - t1;
      out.scaleNow = g.timeScale(); out.scaleDuring = g.SLOW.scale;
      g.reset(1); g.load({ segments: [{ t: 0, yaw: 0, mz: 1 }, { t: 1.5, yaw: 0, mz: 0 }] }); n = 0; while (n < 1200 && g.state().idol.state !== 'grab') { g.step(1); g.render(); n++; }     // run 2: the same catch in game time, tick by tick from the grab
      // run on in game time, measuring each tick
      let faceTicks = 0, nTicks = 0, occMo = 0, occEyes = 0, firstMoHit = null, firstEyesHit = null; const swing = [], arms = [], inFrame = []; let pivotStart = null, pivotHold = null, holdStart = null, caughtAt = null, cardRect = null, pairTopPx = null, k = 0; const cam = g.camera.cam, v = new THREE.Vector3();
      const bounds = (only) => { let l = 9, r = -9, lo = 9, hi = -9; for (const [root, names] of only ? [[g.idol.root(), ['head', 'eyes']], [g.mo.root, null]] : [[g.idol.root(), null], [g.mo.root, null]]) { root.updateMatrixWorld(true); root.traverse((m) => { if (!m.isMesh || !m.visible || !m.geometry || (names && !names.includes(m.name))) return; const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i += 2) { v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld).project(cam); l = Math.min(l, v.x); r = Math.max(r, v.x); lo = Math.min(lo, v.y); hi = Math.max(hi, v.y); } }); } return { l, r, lo, hi }; };
      const part = (root, name) => { let o = null; root.traverse((x) => { if (x.name === name && x.isMesh) o = x; }); return o && new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()); };
      const clearOf = () => { const cp = g.camera.cam.position, P = { x: cp.x, y: cp.y, z: cp.z }, eyes = part(g.idol.root(), 'eyes'), bp = g.state().body.pos, mhead = part(g.mo.root, 'head') || new THREE.Vector3(bp.x, bp.y + 0.4, bp.z), cam = g.camera.cam, tv = new THREE.Vector3();
        const ray = (t) => g.world.ray(P, { x: t.x - cp.x, y: t.y - cp.y, z: t.z - cp.z }); let open = 0; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { tv.set(-0.8 + 1.6 * i / 4, -0.8 + 1.6 * j / 4, 0.5).unproject(cam).sub(cam.position).normalize().multiplyScalar(2.0); if (g.world.ray(P, { x: tv.x, y: tv.y, z: tv.z })) open++; }
        return { camInStone: g.world.overlap(P, 0.3), rayEyesHit: !!ray(eyes), rayMoHeadHit: !!ray(mhead), openHits: open }; };
      const occ = () => { const c = g.camera.cam.position, cv = new THREE.Vector3(c.x, c.y, c.z), mh = g.partOf(g.mo.root, 'head'), ey = g.partOf(g.idol.root(), 'eyes'); const hm = g.firstHit(cv, new THREE.Box3().setFromObject(mh).getCenter(new THREE.Vector3())), he = g.firstHit(cv, new THREE.Box3().setFromObject(ey).getCenter(new THREE.Vector3()));
        const tg = g.faceTargets(), fh = g.faceHits(cv, tg), okOf = (h, t) => !!h && (h.object === tg.eyes || (h.object === tg.headMesh && h.distToTarget <= 0.12)); const faceOk = fh.head && g.under(fh.head.object, g.art.idol.root) && ['head', 'eyes', 'brow'].includes(fh.head.object.name) && okOf(fh.eyeL) && okOf(fh.eyeR) ? 1 : 0;
        return { faceOk, moBlocked: !(hm && g.under(hm.object, g.mo.root)) ? 1 : 0, eyesBlocked: g.seesEyes(he, ey) ? 0 : 1, moHit: hm && hm.object.name, eyesHit: he && he.object.name }; };
      const offFront = () => { const I = g.idol.S.pos, F = g.idol.holdPivot(), Cx = (I.x + F.x) / 2, Cz = (I.z + F.z) / 2, cp = g.camera.cam.position, br = Math.atan2(cp.x - Cx, cp.z - Cz), fy = g.idol.S.fy; let d = (br - fy) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return Math.abs(d) * 180 / Math.PI; };
      for (let i = 0; i < 5; i++) { g.step(1); g.render(); }                                    // the cut lands 5 ticks after the grab
      const sh = g.shot(); out.clear = clearOf(); out.shot = sh ? { angle: sh.angleDeg, fov: sh.fov, distToPairM: Math.hypot(sh.pos.x - sh.C.x, sh.pos.z - sh.C.z), heightAboveFeetM: sh.pos.y - g.idol.S.pos.y } : null; out.camIsShot = !!(g.camera.S.shot);
      while (k < 400 && g.state().phase === 'running') { g.step(1); g.render(); k++; const s = g.state(), cp = g.idol.catchPose(); if (!cp) continue;
        if (s.idol.state === 'hold') { if (holdStart == null) { holdStart = g.idol.S.t; pivotHold = { ...cp.pivot }; } swing.push(cp.swing); }
        const w = g.mo.armWorldDeg(); arms.push(Math.max(w[0], w[1])); const b = bounds(true); inFrame.push(b); { const o = occ(); occMo += o.moBlocked; occEyes += o.eyesBlocked; faceTicks += o.faceOk; nTicks++; if (o.moBlocked && !firstMoHit) firstMoHit = o.moHit; if (o.eyesBlocked && !firstEyesHit) firstEyesHit = o.eyesHit; } }
      out.pivotRise = pivotHold ? pivotHold.y - P0.y : null; out.holdStartedAtGameS = null;
      // three shakes: positive peaks of the swing over the hold's 0.9 s
      let peaks = 0; const sw = swing.slice(0, Math.round(0.9 * 60)); for (let i = 1; i < sw.length - 1; i++) if (sw[i] > sw[i - 1] && sw[i] >= sw[i + 1] && sw[i] > 0.1) peaks++; out.shakes = peaks; out.swingWindowS = sw.length / 60; out.maxSwingDeg = Math.max(...sw.map(Math.abs)) * 180 / Math.PI;
      out.maxArmDegFromDown = Math.max(...arms); out.frames = inFrame.length; out.occ = { faceFrac: faceTicks / Math.max(1, nTicks), ticks: nTicks, moBlockedTicks: occMo, eyesBlockedTicks: occEyes, mo: firstMoHit, eyes: firstEyesHit }; out.offFrontDeg = offFront(); out.worstNdc = Math.max(...inFrame.map((b) => Math.max(-b.l, b.r, -b.lo, b.hi)));
      for (let i = 0; i < 40; i++) { g.step(1); g.render(); } const res = g.state(); out.result = res.result; out.resultAtGameS = res.resultAt;
      const card = document.querySelector('#card'), cr = card.getBoundingClientRect(); cardRect = { top: cr.top, bottom: cr.bottom, left: cr.left, right: cr.right, visible: getComputedStyle(card).display !== 'none' };
      const b = bounds(true); pairTopPx = (1 - b.hi) / 2 * innerHeight; out.card = cardRect; out.pairTopPx = pairTopPx; out.pairBottomPx = (1 - b.lo) / 2 * innerHeight; out.cardAbovePair = cardRect.visible && cardRect.bottom <= pairTopPx; out.cardOverPair = cardRect.visible && cardRect.bottom > pairTopPx && cardRect.top < out.pairBottomPx;
      const log = g.sfxLog().slice(out.sfxAtGrab - 1); out.growl = log.some((e) => e.name === 'growl'); out.thud = log.some((e) => e.name === 'pound');
      out.keyOn = g.key.intensity; const cp2 = g.shot() ? g.shot().pos : null; out.keyAtCameraM = cp2 ? Math.hypot(g.key.position.x - cp2.x, g.key.position.z - cp2.z) : null;
      // materials
      const mats = {}; g.idol.root().traverse((o) => { if (o.isMesh) mats[o.name] = o.material; }); const hex = (m) => m.color.getHex(); out.bodyHex = hex(mats.body).toString(16); out.mossHex = mats.mossBody ? hex(mats.mossBody).toString(16) : null; out.eyesFog = mats.eyes.fog; out.eyesEmissive = mats.eyes.emissiveIntensity;
      out.pit = await (async () => {          // the same measures on the pit case: the catch made against stone
        const pit = await (await fetch('tests/pit.json')).json(); g.reset(1); g.load(pit); let n2 = 0; while (n2 < 2400 && g.state().idol.state !== 'grab') { g.step(1); n2++; } if (g.state().idol.state !== 'grab') return { grabbed: false }; for (let i = 0; i < 5; i++) { g.step(1); g.render(); }
        const rows = []; let pm = 0, pe = 0, pmh = null, peh = null, pf = 0; for (let k = 0; k < 70; k++) { g.step(1); g.render(); rows.push(bounds(true)); const o = occ(); pm += o.moBlocked; pe += o.eyesBlocked; pf += o.faceOk; if (o.moBlocked && !pmh) pmh = o.moHit; if (o.eyesBlocked && !peh) peh = o.eyesHit; }
        const sh = g.shot(); return { grabbed: true, angle: sh && sh.angleDeg, dist: sh && sh.dist, fov: sh && sh.fov, ...clearOf(), occ: { faceFrac: pf / 70, ticks: 70, moBlockedTicks: pm, eyesBlockedTicks: pe, mo: pmh, eyes: peh }, offFrontDeg: offFront(), worstNdc: Math.max(...rows.map((b) => Math.max(-b.l, b.r, -b.lo, b.hi))) }; })();
      return out; });
    await ctx.close();
    if (!m.grabbed) return { pass: false, measured: { error: 'no grab' } };
    const fo = await open(plant, { viewport: { width: 390, height: 844 }, query: 'fp=1' });                       // first person, CAUGHT: the card is drawn over the catch shot, not the eye
    const fpc = await fo.page.evaluate(() => { const g = window.__game; g.reset(1); let n = 0; while (n < 1500 && g.state().idol.state !== 'grab') { g.step(1); n++; } for (let i = 0; i < 260 && !g.state().result; i++) { g.step(1); g.render(); } for (let i = 0; i < 20; i++) { g.step(1); g.render(); } const sh = g.shot(), c = g.camera.cam.position;
      return { result: g.state().result, fp: g.camera.S.fp, shot: !!g.camera.S.shot, camAtShotM: sh ? Math.hypot(c.x - sh.pos.x, c.y - sh.pos.y, c.z - sh.pos.z) : null, card: document.querySelector('#card h1').textContent }; }); await fo.ctx.close();
    const ch = (hex, t) => [16, 8, 0].every((sh) => Math.abs(((parseInt(hex, 16) >> sh) & 255) - ((t >> sh) & 255)) <= 14), moss = m.mossHex ? parseInt(m.mossHex, 16) : 0;
    const fails = []; if (!(fpc.result === 'caught' && fpc.fp && fpc.shot && fpc.camAtShotM != null && fpc.camAtShotM <= 0.12)) fails.push('first person, CAUGHT: not drawn from the catch shot ' + JSON.stringify(fpc));
    if (!(m.ticksInFirst04s >= 6 && m.ticksInFirst04s <= 8)) fails.push('slow-motion ticks in the first 0.4 s ' + m.ticksInFirst04s + ' (want 7 = 0.3 x 24)');
    if (!(m.ticksInNext04s >= 23 && m.ticksInNext04s <= 25)) fails.push('after the slow-motion ' + m.ticksInNext04s + ' ticks in 0.4 s (want 24)');
    if (!m.camIsShot || !m.shot) fails.push('the camera did not cut to the shot'); else { if (Math.abs(m.shot.distToPairM - 4.5) > 0.05) fails.push('shot distance ' + r2(m.shot.distToPairM) + ' (want 4.5 on a clear still catch)'); if (Math.abs(m.shot.heightAboveFeetM - 1.8) > 0.05) fails.push('shot height ' + r2(m.shot.heightAboveFeetM) + ' (want 1.8)'); if (!(m.shot.fov <= 95)) fails.push('shot FOV ' + r2(m.shot.fov) + ' (at most 95)'); }
    const offOk = (d) => d >= 24 && d <= 41; if (!offOk(m.offFrontDeg)) fails.push('still catch: the camera is ' + r2(m.offFrontDeg) + ' degrees off the Idol\'s front (want 25-40: the Idol presents Mo to the camera)'); if (m.pit && m.pit.grabbed && !offOk(m.pit.offFrontDeg)) fails.push('pit catch: the camera is ' + r2(m.pit.offFrontDeg) + ' degrees off the Idol\'s front (want 25-40)');
    if (!(m.pivotRise >= 0.79)) fails.push('lift ' + (m.pivotRise && r2(m.pivotRise)) + ' m (want 0.8)');
    if (m.shakes !== 3 || Math.abs(m.swingWindowS - 0.9) > 0.02) fails.push('shakes ' + m.shakes + ' in ' + r2(m.swingWindowS) + ' s (want 3 in 0.9)');
    if (!(m.maxArmDegFromDown <= 45)) fails.push('an arm ' + r2(m.maxArmDegFromDown) + ' deg from straight down (max 45)');
    const NDC = 1 - 2 * 0.08, clr = (tag, c, worst) => { if (!(worst <= NDC)) fails.push(tag + ': the Idol\'s head and eyes and Mo\'s whole box reach ' + r2(worst) + ' of the frame\'s half-extent (8% margin: at most ' + NDC + ')'); if (c.camInStone) fails.push(tag + ': the camera point is inside a collider'); if (c.rayEyesHit) fails.push(tag + ': stone between the camera and the Idol\'s eyes (Jolt CastRay)'); if (c.rayMoHeadHit) fails.push(tag + ': stone between the camera and Mo\'s head (Jolt CastRay)'); if (c.openHits > 6) fails.push(tag + ': stone within 2 m fills the view (' + c.openHits + ' of 25 view rays)'); };
    const occF = (tag, o) => { if (!(o.faceFrac >= 0.9)) fails.push(tag + ': a ray to the Idol\'s head centre and each eye meets those parts first on only ' + r2(o.faceFrac * 100) + '% of the hold\'s ticks (want 90%)'); if (o.moBlockedTicks) fails.push(tag + ': Mo\'s head is hidden on ' + o.moBlockedTicks + ' ticks (the first thing on the camera ray: ' + o.mo + ')'); if (o.eyesBlockedTicks) fails.push(tag + ': the Idol\'s eyes are hidden on ' + o.eyesBlockedTicks + ' ticks (the first thing on the camera ray: ' + o.eyes + ')'); };
    clr('still catch', m.clear, m.worstNdc); occF('still catch', m.occ); if (m.pit && m.pit.grabbed) occF('pit catch', m.pit.occ); if (!m.pit || !m.pit.grabbed) fails.push('the pit record never reached a grab'); else clr('pit catch (against stone)', m.pit, m.pit.worstNdc);
    if (!m.cardAbovePair || m.cardOverPair) fails.push('the CAUGHT card is not above the pair (card bottom ' + r2(m.card.bottom) + ' px, pair top ' + r2(m.pairTopPx) + ' px)');
    if (!m.growl || !m.thud) fails.push('growl ' + m.growl + ' thud ' + m.thud);
    if (!(m.keyOn > 0.5 && m.keyAtCameraM < 1.0 && m.keyBefore === 0)) fails.push('key light ' + m.keyBefore + '/' + m.keyOn);   // the key light and the shot after a restart are read in caught_tap_again, after the player's own tap
    if (!ch(m.bodyHex, 0x5F6E3F)) fails.push('stone albedo #' + m.bodyHex + ' (want ~#5F6E3F, B1\'s dark mossy stone)'); if (!(((moss >> 8) & 255) > ((moss >> 16) & 255))) fails.push('moss lost: #' + m.mossHex);
    if (m.eyesFog !== false || !(m.eyesEmissive >= 2)) fails.push('eyes fog ' + m.eyesFog + ' emissive ' + m.eyesEmissive);
    return { pass: fails.length === 0, measured: { fails, ticksInFirst04s: m.ticksInFirst04s, ticksInNext04s: m.ticksInNext04s, shotFovDeg: m.shot && r2(m.shot.fov), shotAngleDeg: m.shot && m.shot.angle, offFrontDeg: r2(m.offFrontDeg), occlusion: m.occ, stillClear: m.clear, stillWorstNdc: r2(m.worstNdc), fpCaught: fpc, pit: m.pit && { occlusion: m.pit.occ, offFrontDeg: r2(m.pit.offFrontDeg), angle: m.pit.angle, distM: m.pit.dist, fov: m.pit.fov && r2(m.pit.fov), worstNdc: r2(m.pit.worstNdc), camInStone: m.pit.camInStone, rayEyesHit: m.pit.rayEyesHit, rayMoHeadHit: m.pit.rayMoHeadHit, openHits: m.pit.openHits }, shotDistM: m.shot && r2(m.shot.distToPairM), shotHeightM: m.shot && r2(m.shot.heightAboveFeetM), liftM: m.pivotRise && r2(m.pivotRise), shakes: m.shakes, swingMaxDeg: r2(m.maxSwingDeg), maxArmDegFromDown: r2(m.maxArmDegFromDown), cardBottomPx: m.card && r2(m.card.bottom), pairTopPx: r2(m.pairTopPx), result: m.result, bodyHex: m.bodyHex, eyesEmissive: m.eyesEmissive } };
  } },
  // 19 the approach cues
  approach_cues: { plant: 'nocues', fresh: true, async fn(p, plant) {
    const { ctx, page } = await open(plant);
    const m = await page.evaluate(async () => {
      const g = window.__game; g.reset(1); g.load({ segments: [{ t: 0, yaw: 0, mz: 1 }, { t: 1.5, yaw: 0, mz: 0 }] }); g.step(430); const c = g.cue()   /* round 3b: the Idol wakes at 2.7 s, so the chase is watched to 7.2 s */, log = g.sfxLog();
      const steps = c.stepLog; let mono = true; for (const a of steps) for (const b of steps) if (a.d < b.d - 0.01 && a.v < b.v - 1e-6) mono = false;
      const dts = []; for (let i = 1; i < steps.length; i++) dts.push(steps[i].t - steps[i - 1].t); dts.sort((x, y) => x - y); const med = dts.length ? dts[Math.floor(dts.length / 2)] : null;
      const near4 = steps.filter((s) => s.d < g.CUE.shakeAt).length, far = steps.filter((s) => s.d >= g.CUE.silentAt);
      const first = { steps: steps.length, audible: c.audible, silentBeyond: c.silentBeyond, farAudible: far.filter((s) => s.v > 0).length, farCount: far.length, mono, medianStepIntervalS: med, trauma: c.trauma, near4, growls: c.growls, growlAtM: c.growlD, vigMax: c.vigMax, vigMaxBeyond6: c.vigMaxBeyond, sfxStepEntries: log.filter((e) => e.name === 'step').length };
      // the pulse: Idol awake but standing (speed 0), Mo 4.5 m away for 5 s: the vignette's period
      g.IDOL.speed = 0; g.IDOL.lungeDist = 0; g.reset(1); g.setPose({ x: 10.5, y: 0.5, z: -15.2 }); g.load({ segments: [{ t: 0, yaw: 0, mz: 0 }] }); const hz = []; for (let i = 0; i < 360; i++) { g.step(1); hz.push(g.cue().vig); } g.IDOL.speed = 5.4; g.IDOL.lungeDist = 5; g.reset(1);
      const tail = hz.slice(90); let peaks = []; for (let i = 1; i < tail.length - 1; i++) if (tail[i] > tail[i - 1] && tail[i] >= tail[i + 1] && tail[i] > 0.05) peaks.push(i); const per = []; for (let i = 1; i < peaks.length; i++) per.push((peaks[i] - peaks[i - 1]) / 60);
      return { ...first, pulsePeaks: peaks.length, pulsePeriodS: per.length ? per.reduce((a, b) => a + b, 0) / per.length : null, pulseMax: Math.max(...tail) };
    });
    await ctx.close(); const fails = [];
    if (!(m.steps >= 4)) fails.push('footsteps ' + m.steps); if (m.farAudible !== 0 || m.sfxStepEntries !== m.audible) fails.push('steps past 15 m must be silent: ' + m.farAudible); if (!m.mono || !(m.audible >= 3)) fails.push('volume must fall with distance (' + m.mono + ', audible ' + m.audible + ')');
    if (!(m.medianStepIntervalS > 0.3 && m.medianStepIntervalS < 0.7)) fails.push('step rate interval ' + m.medianStepIntervalS); if (m.growls !== 1 || !(m.growlAtM <= 8.0 && m.growlAtM > 6.5)) fails.push('growl ' + m.growls + ' at ' + m.growlAtM + ' m (once, first inside 8 m)');
    if (!(m.vigMax > 0.3) || m.vigMaxBeyond6 !== 0) fails.push('vignette max ' + r2(m.vigMax) + ', beyond 6 m ' + m.vigMaxBeyond6); if (!(m.pulsePeriodS > 0.6 && m.pulsePeriodS < 0.73) || !(m.pulsePeaks >= 3)) fails.push('vignette period ' + m.pulsePeriodS + ' s over ' + m.pulsePeaks + ' peaks (want 0.667 s = 1.5 Hz)');
    if (m.trauma !== m.near4 || m.near4 < 1) fails.push('shake on footsteps inside 4 m: ' + m.trauma + ' vs ' + m.near4);
    return { pass: fails.length === 0, measured: { fails, steps: m.steps, audible: m.audible, silentBeyond15m: m.silentBeyond, stepIntervalS: m.medianStepIntervalS && r2(m.medianStepIntervalS), growlAtM: m.growlAtM, vignetteMax: r2(m.vigMax), vignettePeriodS: m.pulsePeriodS && r2(m.pulsePeriodS), shakesInside4m: m.trauma } };
  } },
  // 20 the camera never sits inside the Idol
  idol_clear: { plant: 'camInIdol', plants: ['camInIdol', 'snapback'], fresh: true, async fn(p, plant) {
    const { ctx, page } = await open(plant, { viewport: { width: 390, height: 844 } });
    await page.evaluate(() => { const g = window.__game; g.reset(1); g.load({ segments: [{ t: 0, yaw: 0, mz: 1 }, { t: 1.5, yaw: 0, mz: 0 }] }); let minD = 1e9;
      for (let i = 0; i < 300 && g.state().idol.state !== 'grab'; i++) { g.step(1); g.render(); const c = g.camera.cam.position, ip = g.idol.S.pos; if (c.y > ip.y - 0.5 && c.y < ip.y + 2.8) minD = Math.min(minD, Math.hypot(c.x - ip.x, c.z - ip.z)); }
      g.reset(1); g.load({ segments: [{ t: 0, yaw: 0, mz: 0 }] }); g.step(30); g.render(); const c0 = g.camera.cam.position; g.idol.S.pos = { x: c0.x, y: c0.y - 1.2, z: c0.z }; for (let i = 0; i < 4; i++) g.render(); const c1 = g.camera.cam.position;
      const out = { walkMinM: minD > 1e8 ? null : minD, placedM: Math.hypot(c1.x - g.idol.S.pos.x, c1.z - g.idol.S.pos.z), radius: g.camera.C.idolR };
      // H3: after an ape tears free (8 presses) Mo faces away from the Idol, so the follow camera's place is the Idol's. From the escape to 1.5 s later the camera must ease there, never cut: outside the Idol's capsule, no jump over 0.6 m in a tick, and the first thing on a ray to Mo's head is Mo on 90% of the ticks
      g.load(null); g.reset(1); let n = 0; while (n < 1500 && g.state().idol.state !== 'grab') { g.step(1); n++; } for (let i = 0; i < 18; i++) { g.step(1); g.render(); } window.__o = out; });
    for (let k = 0; k < 8; k++) { await page.keyboard.press('Space'); await page.evaluate(() => { const g = window.__game; for (let i = 0; i < 15; i++) { g.step(1); g.render(); } }); }       // B7: the presses are REAL key presses (the input layer's own listener), never the game's press helper
    const m = await page.evaluate(() => { const g = window.__game, out = window.__o;
      const s0 = g.state(); out.escaped = s0.escapes === 1; const I0 = s0.idol.pos, B0 = s0.body.pos; g.load({ segments: [{ t: 0, yaw: Math.atan2(B0.x - I0.x, B0.z - I0.z), mz: 0 }] });
      const V3 = g.camera.cam.position.constructor; let prev = g.camera.cam.position.clone(), maxJump = 0, minCap = 1e9, clear = 0, N = 90;
      for (let i = 0; i < N; i++) { g.step(1); g.render(); const c = g.camera.cam.position, ip = g.state().idol.pos; maxJump = Math.max(maxJump, c.distanceTo(prev)); prev = c.clone(); if (c.y > ip.y - 0.5 && c.y < ip.y + 2.8) minCap = Math.min(minCap, Math.hypot(c.x - ip.x, c.z - ip.z));
        const bp = g.state().body.pos, hit = g.firstHit(c, new V3(bp.x, bp.y + 0.3, bp.z)); if (hit && g.under(hit.object, g.mo.root)) clear++; }
      Object.assign(out, { escMaxJumpM: maxJump, escMinCapsuleM: minCap, escClearFrac: clear / N }); return out; });
    await ctx.close(); const fails = [];
    if (!(m.placedM >= m.radius - 0.02 && (m.walkMinM == null || m.walkMinM >= m.radius - 0.02))) fails.push('the camera is ' + r2(m.placedM) + ' m from an Idol standing where it would be (want ' + m.radius + ')'); if (!m.escaped) fails.push('the scenario never tore free');
    if (!(m.escMinCapsuleM >= m.radius - 0.02)) fails.push('after the tear-free the camera came within ' + r2(m.escMinCapsuleM) + ' m of the Idol (want ' + m.radius + ')'); if (!(m.escMaxJumpM <= 0.6)) fails.push('after the tear-free the camera jumped ' + r2(m.escMaxJumpM) + ' m in one tick (it must ease, 0.6 m at most)'); if (!(m.escClearFrac >= 0.9)) fails.push('after the tear-free the first thing on a ray to Mo was Mo on only ' + r2(m.escClearFrac * 100) + '% of ticks (want 90%)');
    return { pass: fails.length === 0, measured: { fails, cameraToIdolWhenItStandsWhereTheCameraWouldBeM: r2(m.placedM), requiredM: m.radius, closestOnTheChaseM: m.walkMinM && r2(m.walkMinM), afterTearFree: { minToIdolM: r2(m.escMinCapsuleM), maxJumpM: r2(m.escMaxJumpM), clearOfMoFrac: r2(m.escClearFrac) } } };
  } },
  // 21 the near miss is seen (round 3b): on the near-miss record, from the Idol's lunge until Mo tops WALL A, the Idol's head projects inside the frame on >= 10 frames, the wall's base (the terrace's foot at Mo's x) on >= 10, and Mo stays inside the frame (90%) on every frame the camera is pulled back
  near_miss_seen: { plant: 'nonear', fresh: true, async fn(p, plant) {
    const { ctx, page } = await open(plant, { viewport: { width: 390, height: 844 } });
    const m = await page.evaluate(async () => { const THREE = await import('three'); const g = window.__game, near = await (await fetch('tests/route_nearmiss.json')).json(); g.reset(1); g.load(near); const v = new THREE.Vector3(); let head = 0, base = 0, moIn = 0, moOut = 0, topsAt = null, maxNear = 0, i = 0;
      const headOf = () => { let o = null; g.idol.root().traverse((x) => { if (x.name === 'head' && x.isMesh) o = x; }); return new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()); };
      for (; i < 700 && topsAt == null; i++) { g.step(1); g.render(); const B = g.state().body.pos; if (B.y > 3.3) { topsAt = i; break; } maxNear = Math.max(maxNear, g.camera.S.near);
        v.copy(headOf()).project(g.camera.cam); if (v.z < 1 && Math.abs(v.x) <= 1 && Math.abs(v.y) <= 1) head++; v.set(B.x, 0, -8).project(g.camera.cam); if (v.z < 1 && Math.abs(v.x) <= 1 && Math.abs(v.y) <= 1) base++;
        if (g.camera.S.near > 0.5) { v.set(B.x, B.y, B.z).project(g.camera.cam); if (v.z < 1 && Math.abs(v.x) <= 0.9 && Math.abs(v.y) <= 0.9) moIn++; else moOut++; } }
      return { topsAt, head, base, moIn, moOut, maxNear, result: g.state().result }; });
    await ctx.close(); return { pass: m.topsAt != null && m.head >= 10 && m.base >= 10 && m.moOut === 0 && m.moIn >= 10, measured: { framesMoOutOfFrameWhileTheCameraIsPulledBack: m.moOut, framesMoInFrame: m.moIn, toppedWallAAtTick: m.topsAt, framesIdolHeadInFrame: m.head, framesWallBaseInFrame: m.base, cameraNearMax: r2(m.maxNear), needAtLeast: 10 } };
  } },
  // 22 the Idol's wake is a beat you hear behind you (round 3b): asleep its eyes are dark; at the wake (2.7 s after the tap, never the title screen) they light from dark to full gold over 0.3 s; one growl, one heavy thud (the pound), dust off both shoulders (quarks)
  wake_beat: { plant: 'nowake', fresh: true, async fn(p, plant) {
    const { ctx, page } = await open(plant, { viewport: { width: 390, height: 844 } });
    const m = await page.evaluate(() => { const g = window.__game; g.reset(1, { start: false }); g.step(300); const eyes = () => { let o; g.idol.root().traverse((x) => { if (x.name === 'eyes' && x.isMesh) o = x; }); return o.material.emissiveIntensity; };
      const idleState = g.state().idol.state, idleEye = eyes();             // the title screen: three seconds in, the round not started: the Idol sleeps on
      g.reset(1); g.load({ segments: [{ t: 0, yaw: 0, mz: 0 }] }); const log0 = g.sfxLog().length; let wakeTick = null, e0 = null, e01 = null, e03 = null, preEye = eyes(), sheds0 = g.idol ? 0 : 0;
      for (let i = 0; i < 260; i++) { g.step(1); const st = g.state().idol.state; if (wakeTick == null && st !== 'sleep') { wakeTick = i; e0 = eyes(); } if (wakeTick != null) { if (i === wakeTick + 6) e01 = eyes(); if (i === wakeTick + 18) e03 = eyes(); } }
      const log = g.sfxLog().slice(log0).map((e) => e.name); return { idleState, idleEye, preEye, wakeTick, wakeS: wakeTick == null ? null : (wakeTick + 1) / 60, e0, e01, e03, growls: log.filter((n) => n === 'growl').length, pounds: log.filter((n) => n === 'pound').length, sheds: g.fx ? 0 : 0, shedsQ: window.__game.SIM.shed ?? null, fullGlow: g.IDOL.glow, wakeGlowS: g.IDOL.wakeGlow, wakeCfg: g.IDOL.wake }; });
    const sheds = await page.evaluate(() => window.__game.fxSheds && window.__game.fxSheds()); await ctx.close();
    const fails = []; if (m.idleState !== 'sleep' || m.idleEye !== 0) fails.push('on the title screen the Idol is ' + m.idleState + ' with eyes ' + m.idleEye); if (m.preEye !== 0) fails.push('asleep the eyes are ' + m.preEye + ', not dark');
    if (!(m.wakeS > 2.6 && m.wakeS < 2.8)) fails.push('woke at ' + m.wakeS + ' s (want 2.7)'); if (!(m.e0 < 0.5 * m.fullGlow && m.e01 > 0.2 * m.fullGlow && m.e01 < 0.9 * m.fullGlow && m.e03 >= 0.99 * m.fullGlow)) fails.push('the eyes do not light over 0.3 s: ' + [m.e0, m.e01, m.e03].map((x) => x && r2(x)).join(' / ') + ' (full ' + m.fullGlow + ')');
    if (m.growls < 1) fails.push('no growl at the wake'); if (m.pounds < 1) fails.push('no heavy thud (pound) at the wake'); if (!(sheds >= 2)) fails.push('dust off the shoulders: ' + sheds + ' bursts (want 2, one a shoulder)');
    return { pass: fails.length === 0, measured: { fails, wokeAtS: m.wakeS && r2(m.wakeS), eyesAtWake: m.e0 && r2(m.e0), eyesAt0_1s: m.e01 && r2(m.e01), eyesAt0_3s: m.e03 && r2(m.e03), growls: m.growls, thuds: m.pounds, shoulderDustBursts: sheds, titleScreenIdol: m.idleState } };
  } },
  // 23 the Idol's look (round 3b): B1's dark mossy stone with its moss and its gold eyes, and a gold fresnel rim (strength 0.5, power 3, #F2A33A) compiled into the stone's shader so it separates from shadowed stone
  idol_look: { plant: 'norim', plants: ['norim', 'lifted'], fresh: true, async fn(p, plant) {
    const { ctx, page } = await open(plant, { viewport: { width: 390, height: 844 } });
    const m = await page.evaluate(() => { const g = window.__game; g.reset(1); g.camera.setShot({ pos: { x: 10, y: 2, z: -14 }, look: { x: 13.5, y: 1.5, z: -18.5 }, fov: 60 }); g.render(); const mats = {}; g.idol.root().traverse((o) => { if (o.isMesh) mats[o.name] = o.material; }); const hex = (x) => x.color.getHexString(), r = mats.body.userData.rim || null;
      const sh = { fragmentShader: 'uniform float u;\nvoid main() {\n#include <opaque_fragment>\n}', uniforms: {} }; mats.body.onBeforeCompile(sh); const gl = g.renderer.getContext(), cp = g.renderer.properties.get(mats.body).currentProgram, src = cp ? gl.getAttachedShaders(cp.program).map((x) => gl.getShaderSource(x)).join('\n') : '';
      return { body: hex(mats.body), arm: mats.armR ? hex(mats.armR) : null, moss: mats.mossBody ? hex(mats.mossBody) : null, eyes: hex(mats.eyes), rim: r, shaderHasRim: /rimColor/.test(sh.fragmentShader) && /pow\(\s*1\.0 - clamp/.test(sh.fragmentShader), rimUniform: sh.uniforms.rimColor ? sh.uniforms.rimColor.value.getHexString() : null, compiled: /rimColor/.test(src) && /rimF/.test(src) }; });
    await ctx.close(); const ch = (hex, t) => [16, 8, 0].every((sh) => Math.abs(((parseInt(hex, 16) >> sh) & 255) - ((t >> sh) & 255)) <= 14), fails = [];
    if (!ch(m.body, 0x5F6E3F)) fails.push('body #' + m.body + ' (want the dark mossy stone ~#5F6E3F)'); if (m.arm && !ch(m.arm, 0x424C2C)) fails.push('arms #' + m.arm + ' (want ~#424C2C)'); if (!(m.moss && parseInt(m.moss.slice(2, 4), 16) > parseInt(m.moss.slice(0, 2), 16))) fails.push('moss lost: #' + m.moss);
    if (!m.rim || m.rim.strength !== 0.5 || m.rim.power !== 3 || (m.rim.color >>> 0) !== 0xF2A33A) fails.push('rim ' + JSON.stringify(m.rim) + ' (want strength 0.5, power 3, #F2A33A)'); if (!m.shaderHasRim || m.rimUniform !== 'f2a33a') fails.push('the fresnel term is not in the shader (onBeforeCompile)'); if (!m.compiled) fails.push('no compiled program carries the rim');
    return { pass: fails.length === 0, measured: { fails, body: m.body, arm: m.arm, moss: m.moss, rim: m.rim, rimInShader: m.shaderHasRim, rimCompiledOnTheGpu: m.compiled } };
  } },
  // ---- H3 (the lead's 7 Dec order: the grab, the flail, the mash) -----------------------------------------------------------------
  // 24 the guardian grabs only an ape inside its reach
  grab_needs_reach: { plant: 'farreach', fresh: true, async fn(p, plant) {
    const a = await open(plant, { viewport: { width: 390, height: 844 } });
    const still = await a.page.evaluate(() => { const g = window.__game; g.reset(1); let n = 0; while (n < 1500 && g.state().idol.state !== 'grab') { g.step(1); n++; } const e = g.state().events.filter((x) => x.type === 'grab'); return { grabbed: g.state().idol.state === 'grab', grabs: e }; });
    await a.ctx.close();
    const b = await open(plant, { viewport: { width: 390, height: 844 } });
    const near = await b.page.evaluate(async (spec) => { const g = window.__game; g.reset(1); g.load(spec); g.step(1300); const s = g.state(); return { result: s.result, grabs: s.events.filter((x) => x.type === 'grab').length }; }, NEAR);
    await b.ctx.close();
    const fails = []; const e0 = still.grabs[0];
    if (!still.grabbed || !e0) fails.push('a still ape was never grabbed'); else { if (!(e0.dxz <= 1.6 + 1e-6)) fails.push('grabbed from ' + r2(e0.dxz) + ' m horizontally (the catch volume is 1.6 m)'); if (!(e0.dy < 3.0)) fails.push('grabbed ' + r2(e0.dy) + ' m above its feet (the volume is under 3.0 m)'); }
    if (near.result !== 'escaped' || near.grabs !== 0) fails.push('the near-miss record: ' + near.result + ', ' + near.grabs + ' grabs (it must escape, never grabbed)');
    return { pass: fails.length === 0, measured: { fails, grabDxzM: e0 && r2(e0.dxz), grabDyM: e0 && r2(e0.dy), nearMissResult: near.result, nearMissGrabs: near.grabs } };
  } },
  // 25 eight presses inside the hold tear an ape free; seven do not
  mash_breaks_free: { plant: 'nomash', fresh: true, async fn(p, plant) {
    const toGrab = (page) => page.evaluate(() => { const g = window.__game; g.reset(1); let n = 0; while (n < 1500 && g.state().idol.state !== 'grab') { g.step(1); n++; } if (g.state().idol.state !== 'grab') return { grabbed: false }; g.render(); return { grabbed: true, grabAt: g.state().grabAt }; });
    const tick = (page, n) => page.evaluate((n) => { const g = window.__game; for (let i = 0; i < n; i++) { g.step(1); g.render(); } }, n);
    // presses 0.25 s apart (15 ticks) from 0.3 s (18 ticks) after the grab; by the keyboard (Space) or by taps on the LEAP button
    const mash = async (page, n, how) => { await tick(page, 18); const seen = []; for (let k = 0; k < n; k++) {
      if (how === 'touch') { const r = await page.evaluate(() => { const b = document.querySelector('#btnLeap').getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, shown: getComputedStyle(document.querySelector('#btnLeap')).display !== 'none' }; }); if (!r.shown) return { noButton: true }; await page.touchscreen.tap(r.x, r.y); } else await page.keyboard.press('Space');
      await tick(page, 1); if (k === 3) seen.push(await page.evaluate(() => ({ ring: getComputedStyle(document.querySelector('#btnLeap')).getPropertyValue('--p'), ringShown: document.querySelector('#btnLeap').classList.contains('mashing'), text: document.querySelector('#mash').textContent, shown: getComputedStyle(document.querySelector('#mash')).display !== 'none' }))); await tick(page, 14); } return { seen: seen[0] }; };
    const out = {}; const fails = [];
    for (const how of ['key', 'touch']) {                                                                       // (a) and (c): 8 presses, then (a) again for the re-grab
      const o = await open(plant, { viewport: { width: 390, height: 844 }, touch: how === 'touch' }); const page = o.page, g0 = await toGrab(page);
      if (!g0.grabbed) { fails.push(how + ': no grab'); await o.ctx.close(); continue; }
      const hud0 = await page.evaluate(() => { const g = window.__game, b = g.hudBoxes(), m = b.boxes.find((x) => x.id === 'mash'), THREE = null; return { boxes: b.boxes, mash: m || null }; });
      const m = await mash(page, 8, how); if (m.noButton) { fails.push(how + ': no LEAP button'); await o.ctx.close(); continue; }
      const s1 = await page.evaluate(() => { const g = window.__game, s = g.state(); return { escapes: s.escapes, held: s.held, result: s.result, idol: s.idol.state, escapedAt: s.escapedAt, grabAt: s.grabAt, fist: s.fistAtEscape, tumbling: s.tumbling, safe: s.safe, mash: s.mash, flailGone: !g.flail() }; });
      // the tumble and the landing: until Mo is grounded again
      const land = await page.evaluate(() => { const g = window.__game; let n = 0, air = 0; while (n < 240) { g.step(1); g.render(); n++; if (g.state().grounded && n > 6) break; } const s = g.state(); return { ticks: n, pos: s.body.pos, grounded: s.grounded, result: s.result, phase: s.phase, safe: s.safe, idol: s.idol.state }; });
      const dist = s1.fist ? Math.hypot(land.pos.x - s1.fist.x, land.pos.z - s1.fist.z) : 0;
      const freeS = s1.escapedAt != null ? s1.escapedAt - s1.grabAt : null;
      if (!(s1.escapes === 1 && s1.held === false && freeS != null && freeS < 2.5)) fails.push(how + ': 8 presses did not tear Mo free before 2.5 s (' + JSON.stringify({ escapes: s1.escapes, freeS })); if (!s1.flailGone) fails.push(how + ': the arm bodies were not removed');
      if (!(dist >= 1.5)) fails.push(how + ': Mo landed ' + r2(dist) + ' m from the fist (want at least 1.5)'); if (!(land.grounded && land.result == null && land.phase === 'running')) fails.push(how + ': Mo did not land with the round going on ' + JSON.stringify(land));
      if (how === 'key') {
        const hv = m.seen; if (!hv || !hv.shown || !/MASH LEAP!/.test(hv.text)) fails.push('the MASH LEAP! card was not shown over the pair during the hold');
        out.key = { freeS: freeS && r2(freeS), landedFromFistM: r2(dist), presses: s1.mash, cardText: hv && hv.text.replace(/\s+/g, ' ') };
      } else { const hv = m.seen; if (!hv || !hv.ringShown || Math.abs(parseFloat(hv.ring) - 0.5) > 0.01) fails.push('the ring round LEAP did not fill with the taps (' + JSON.stringify(hv) + ')'); out.touch = { freeS: freeS && r2(freeS), landedFromFistM: r2(dist), ringAtFour: hv && hv.ring }; }
      await o.ctx.close();
    }
    {                                                                                                          // (a) the re-grab inside the 1.5 s of safety, and the Idol recovering after it
      const o = await open(plant, { viewport: { width: 390, height: 844 } }), page = o.page, g0 = await toGrab(page); if (g0.grabbed) { await mash(page, 8, 'key');
        const r = await page.evaluate(() => { const g = window.__game; g.step(12); g.render(); const I = g.state().idol.pos; g.setPose({ x: I.x + 0.9, y: I.y + 0.5, z: I.z }); let regrabbed = false, st0 = g.state().safe; for (let i = 0; i < 30; i++) { g.step(1); const s = g.state(); if (s.idol.state === 'grab' || s.idol.state === 'hold') regrabbed = true; } const mid = g.state(); for (let i = 0; i < 150; i++) g.step(1); const e = g.state(); return { regrabbed, safeAtTry: st0, idolAfter: e.idol.state, resultAfter: e.result, escapes: e.escapes }; });
        if (r.regrabbed || r.safeAtTry <= 0) fails.push('a re-grab tried inside the 1.5 s of safety took Mo again ' + JSON.stringify(r)); out.regrab = r; } else fails.push('regrab: no grab'); await o.ctx.close();
    }
    {                                                                                                          // (b) 7 presses: CAUGHT at the end of the hold
      const o = await open(plant, { viewport: { width: 390, height: 844 } }), page = o.page, g0 = await toGrab(page); if (g0.grabbed) { await mash(page, 7, 'key');
        const r = await page.evaluate(() => { const g = window.__game; for (let i = 0; i < 160; i++) { g.step(1); g.render(); if (g.state().result) break; } const s = g.state(); return { result: s.result, at: s.resultAt - s.grabAt, escapes: s.escapes, flailGone: !g.flail(), card: document.querySelector('#card h1').textContent }; });
        if (!(r.result === 'caught' && Math.abs(r.at - 2.5) <= 0.1 && !r.escapes)) fails.push('7 presses: want CAUGHT at 2.5 s, got ' + JSON.stringify(r)); if (!r.flailGone) fails.push('7 presses: the arm bodies were not removed at the end of the hold'); out.seven = { result: r.result, caughtAfterGrabS: r2(r.at) }; } else fails.push('seven: no grab'); await o.ctx.close();
    }
    return { pass: fails.length === 0, measured: { fails, ...out } };
  } },
  // 26 a held ape's arms flail on real joints (the lead's correction: loose, no rail; the shot fits the envelope instead)
  held_ape_flails: { plant: 'frozenhold', plants: ['frozenhold', 'tposehold', 'framerail'], fresh: true, async fn(p, plant) {
    const o = await open(plant, { viewport: { width: 390, height: 844 } }), page = o.page;
    const m = await page.evaluate(async () => {
      const THREE = await import('three'); const g = window.__game; g.reset(1); let n = 0; while (n < 1500 && g.state().idol.state !== 'grab') { g.step(1); n++; } if (g.state().idol.state !== 'grab') return { grabbed: false };
      g.flailLog(true); const P = g.art.mo.parts; const dirOf = (node) => new THREE.Vector3(0, 1, 0).applyQuaternion(node.getWorldQuaternion(new THREE.Quaternion())), v = (a, b) => new THREE.Vector3(b.x - a.x, b.y - a.y, b.z - a.z).normalize(); let followN = 0, followBad = 0, followWorst = 0;
      for (let i = 0; i < 160 && g.state().phase === 'running'; i++) { g.step(1); g.render(); const f = g.flail(); if (!f) break; const rd = f.read();
        for (const [k, side] of [[0, 'L'], [1, 'R']]) { const du = dirOf(P['upperArm' + side]).angleTo(v(rd[k].S, rd[k].E)) * 180 / Math.PI, df = dirOf(P['foreArm' + side]).angleTo(v(rd[k].E2, rd[k].W)) * 180 / Math.PI; followN++; followWorst = Math.max(followWorst, du, df); if (du >= 5 || df >= 5) followBad++; } }
      const f = g.flogData(), pp = (k) => Math.max(...f.map((r) => r.swing[k])) - Math.min(...f.map((r) => r.swing[k]));
      return { grabbed: true, ticks: f.length, minCount: Math.min(...f.map((r) => r.count)), bodies: f[0] && f[0].bodies, ppL: pp(0), ppR: pp(1), maxArm: Math.max(...f.map((r) => Math.max(...r.armDeg))), stopFrac: f.filter((r) => r.lim[0] || r.lim[1]).length / f.length, movingFrac: f.filter((r) => Math.max(r.wu[0], r.wf[0], r.wu[1], r.wf[1]) > 0.2).length / f.length, followBad, followN, followWorst, removed: !g.flail(), result: g.state().result }; });
    await o.ctx.close();
    if (!m.grabbed) return { pass: false, measured: { error: 'no grab' } };
    const fails = []; if (!(m.minCount > 0)) fails.push('constraint count ' + m.minCount + ' (the arms hang on no joints)'); if (m.bodies !== 5) fails.push('bodies ' + m.bodies + ' (want a torso and two bodies for each arm)');
    if (!(m.ppL >= 40 && m.ppR >= 40)) fails.push('each arm\'s swing angle moves ' + r2(m.ppL) + ' and ' + r2(m.ppR) + ' degrees peak to peak (want 40 at least)');
    if (!(m.movingFrac >= 0.8)) fails.push('the arms move (angular speed over 0.2 rad/s) on only ' + r2(m.movingFrac * 100) + '% of the hold\'s ticks (want 80%)');
    if (!(m.maxArm <= 45)) fails.push('a drawn arm reached ' + r2(m.maxArm) + ' degrees from straight down (max 45)');
    if (m.followBad > 0) fails.push('the drawn arm differs from its joint body by 5 degrees or more on ' + m.followBad + ' of ' + m.followN + ' arm-ticks (worst ' + r2(m.followWorst) + ' deg): it must match on every tick, no rail');
    if (!m.removed || m.result !== 'caught') fails.push('the arm bodies are not removed when the hold ends (' + m.removed + ', ' + m.result + ')');
    return { pass: fails.length === 0, measured: { fails, ticks: m.ticks, constraints: m.minCount, bodies: m.bodies, swingPeakToPeakDeg: [r2(m.ppL), r2(m.ppR)], movingTicksFrac: r2(m.movingFrac), worstDrawnArmDeg: r2(m.maxArm), physicsStopTicksFrac: r2(m.stopFrac), drawnVsBodyWorstDeg: r2(m.followWorst) } };
  } },
  // 28 first person, held: you see the stone monster that has you
  fp_hold_sees_face: { plant: 'fparm', fresh: true, async fn(p, plant) {
    const o = await open(plant, { viewport: { width: 390, height: 844 }, query: 'fp=1' }), page = o.page;
    const m = await page.evaluate(async () => { const THREE = await import('three'); const g = window.__game; g.reset(1); let n = 0; while (n < 1500 && g.state().idol.state !== 'grab') { g.step(1); n++; } if (g.state().idol.state !== 'grab') return { grabbed: false };
      let ticks = 0, face = 0, handsAny = 0, handsBoth = 0, armOk = 0, armWorst = 0, shot = !!g.camera.S.shot, firstHit = {};
      const armGrid = () => { const rc = new THREE.Raycaster(), roots = [g.art.ruin, g.art.idol.root, g.art.mo.root], cam = g.camera.cam; cam.updateMatrixWorld(true); let k = 0; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { rc.setFromCamera({ x: -0.8 + 1.6 * i / 4, y: -0.8 + 1.6 * j / 4 }, cam); rc.near = 0.05; rc.far = 60; const h = rc.intersectObjects(roots, true).find((x) => x.object.visible && x.object.isMesh); if (h && g.under(h.object, g.art.idol.root) && /^(arm|fist)/.test(h.object.name)) k++; } return k; };
      g.render();
      for (let first = 0; first < 1; first++) { /* the grab's own first tick */ g.step(1); g.render(); }
      while (g.state().phase === 'running' && g.state().idol.state !== 'stagger' && ticks < 160) { if (ticks) { g.step(1); g.render(); } if (!g.flail()) break; ticks++; const ak = armGrid(); armWorst = Math.max(armWorst, ak); if (ak <= 9) armOk++; const c = g.camera.cam.position, t = g.faceTargets(), h = g.faceHits(c, t); if (g.seesFace(h, t)) face++; else { const o = h.head && h.head.object.name; firstHit[o] = (firstHit[o] || 0) + 1; }
        const hs = g.handsScreen().filter((q) => q.front && q.x01 >= 0 && q.x01 <= 1 && q.y01 >= 0 && q.y01 <= 1); if (hs.length) handsAny++; if (hs.length === 2) handsBoth++; }
      return { grabbed: true, ticks, face, handsAny, handsBoth, armOk, armWorst, fp: g.camera.S.fp, shot, blockedBy: firstHit }; });
    await o.ctx.close(); if (!m.grabbed) return { pass: false, measured: { error: 'no grab' } };
    const fails = []; if (!m.fp || m.shot) fails.push('not the first-person eye (fp ' + m.fp + ', shot ' + m.shot + ')');
    if (!(m.face / m.ticks >= 0.9)) fails.push('rays from the eye to the Idol\'s head centre and both eyes meet only its head on ' + r2(m.face / m.ticks * 100) + '% of the hold\'s ticks (want 90%); first hits otherwise: ' + JSON.stringify(m.blockedBy));
    if (!(m.armOk / m.ticks >= 0.9)) fails.push('the Idol\'s arm or fist is in more than 9 of 25 view rays on ' + r2((1 - m.armOk / m.ticks) * 100) + '% of the hold\'s ticks, from the grab\'s first tick (worst ' + m.armWorst + '; want at most 9 on 90%)');
    if (!(m.handsAny / m.ticks >= 0.6)) fails.push('Mo\'s own hands are in the frame on only ' + r2(m.handsAny / m.ticks * 100) + '% of ticks (want 60%)');
    return { pass: fails.length === 0, measured: { fails, ticks: m.ticks, faceSeenFrac: r2(m.face / m.ticks), aHandInFrameFrac: r2(m.handsAny / m.ticks), armGridOkFrac: r2(m.armOk / m.ticks), armWorst: m.armWorst, bothHandsInFrameFrac: r2(m.handsBoth / m.ticks) } };
  } },
  // 27 the solo game is unchanged
  solo_unchanged: { plant: 'jitter', fresh: true, async fn(p, plant) {
    const V2 = JSON.parse(fs.readFileSync(path.join(GAME, 'tests/hashes_v2.json'), 'utf8')), fails = [], out = {};
    for (const [name, spec] of [['route', ROUTE], ['route_nearmiss', NEAR]]) {
      const o = await open(plant, { viewport: { width: 390, height: 844 } });
      const r = await o.page.evaluate((spec) => { const g = window.__game; g.reset(1); g.load(spec); g.step(1800); const s = g.state(); return { hashes: s.hashes, result: s.result, resultAt: s.resultAt, noArms: !g.flail(), grabs: s.events.filter((e) => e.type === 'grab').length }; }, spec); await o.ctx.close();
      const want = V2[name], bad = r.hashes.map((h, i) => (h === want.hashes[i] ? -1 : i)).filter((i) => i >= 0);
      if (bad.length || r.hashes.length !== want.hashes.length) fails.push(name + ': ' + bad.length + ' of ' + want.hashes.length + ' per-second hashes differ from version 2 (first at ' + bad[0] + ' s)'); if (r.result !== want.result || Math.abs(r.resultAt - want.resultAt) > 1e-6) fails.push(name + ': result ' + r.result + ' at ' + r.resultAt + ' (version 2: ' + want.result + ' at ' + want.resultAt + ')'); if (r.grabs || !r.noArms) fails.push(name + ': a grab or arm bodies on a solo route');
      out[name] = { secondsEqual: want.hashes.length - bad.length, of: want.hashes.length, result: r.result };
    }
    return { pass: fails.length === 0, measured: { fails, ...out } };
  } },
};

const log = []; const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19); const outDir = path.join(EP, 'reel/capture/C6'); fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, `prove_${stamp}.jsonl`);
const names = Object.keys(CHECKS).filter((n) => !ONLY || ONLY.includes(n)); let bad = 0;
async function once(name, plant) {
  const c = CHECKS[name], t0 = Date.now(); let res;
  try {
    if (c.fresh) res = await c.fn(plant, plant); else { const { ctx, page, errs } = await open(plant, { query: c.query || '' }); res = await c.fn(page, plant); if (errs.length) res.measured.pageErrors = errs.slice(0, 2); await ctx.close(); }
  } catch (e) { res = { pass: false, measured: { error: String(e.message).slice(0, 200) } }; }
  const line = { check: name, plant: plant || '', pass: !!res.pass, measured: res.measured, ms: Date.now() - t0 }; console.log(JSON.stringify(line)); fs.appendFileSync(outFile, JSON.stringify(line) + '\n'); return line;
}
for (const n of names) {
  if (PROVE) { const plants = CHECKS[n].plants || [CHECKS[n].plant], reds = []; for (const pl of plants) reds.push(await once(n, pl)); const green = await once(n, ''); const ok = reds.every((r) => !r.pass) && green.pass; if (!ok) bad++; console.log(`  ${ok ? 'PROVEN' : 'NOT PROVEN'} ${n}: planted ${plants.map((pl, k) => pl + ' ' + (reds[k].pass ? 'GREEN (should be red)' : 'red')).join(', ')}, clean ${green.pass ? 'green' : 'RED'}`); }
  else { const g = await once(n, ''); if (!g.pass) bad++; }
}
await browser.close(); server.close(); console.log(bad ? `${bad} wall(s) not met` : 'all walls met', PROVE ? `(log: ${outFile})` : ''); process.exit(bad ? 1 : 0);
