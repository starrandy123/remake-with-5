#!/usr/bin/env node
import os from 'node:os';
// PLAYER WALK: walks a game's journey with REAL INPUT ONLY (touchscreen taps on painted boxes, touch drags, keys) and reads state only to assert.
// Born 7 Dec 2026 from "I got caught on the phone and can't go back again to play": a wall that calls g.restart() from code never found it.
//   node tools/player_walk.mjs <journey.json> [--engine webkit,chromium] [--out <dir>] [--only <end>] [--no-buttons]
// WebKit (Playwright) has no touch DRAG (only tap), so a step that needs a drag or a held finger is reported SKIPPED-IN-WEBKIT there and runs in Chromium (CDP touch).
// The journey file (see R5/<ep>/game/tests/journey.json): { name, root, entry, viewport?, ready, screens, start[], ends[], again, buttons }.
//  screens: { name: { selector?, text?, read? } }   recognised by a visible DOM element and/or its text and/or a READ expression (read only).
//  steps: {wait:ms} {tap:css|tapText:regex (add optional:true to skip when it is not on screen: a step that is only needed from one of two starting screens)|tapAt:[fx,fy]|tapRead:expr->{x,y}} {drag:{from,to,ms}} {hold:{at,ms}} {key} {keyHold:{key,ms}} {keysHold:{keys:[k,k],ms}: several keys down together, e.g. gas + right} {until:screen,timeoutS} {untilRead:expr,timeoutS} {repeat:{n,steps}}
// MULTI-FINGER STEPS (added 8 Dec 2026, a driver drives with two thumbs; Chromium CDP touch with several touchPoints, WebKit reports them SKIPPED-IN-WEBKIT like drags):
//  {touches:{at:[css|[fx,fy], ...], ms}}   all the fingers down together on those boxes (a selector's painted centre, or fractions of the screen), held ms, all lifted.
//  {steer:{pose:<read expr -> {x,z,yaw,v?}>, path:[[x,z],...], gas:css, left:css, right:css, brake?:css, until:<screen>, abort?:[screen,...], timeoutS, deadDeg?:6, look?:10, lookPerMps?:1.1, leadS?:0.25, cruise?:30, corner?:12, slowM?:70, yawSign?:1, logRead?:<read expr printed at each waypoint>}}
//   a thumb with eyes: every 100 ms it READS the pose (read-only), keeps one finger on gas, and holds left or right (a second finger) by the sign of the angle to the next
//   waypoint (a dead band of deadDeg either side: no finger), lifting one finger and placing the other as a person does. yaw is the heading in radians with the truck facing
//   (sin yaw, cos yaw) on the (x,z) plane; yawSign flips the left/right sense if a game's yaw runs the other way. It aims at the point `look` + `lookPerMps` x speed metres ahead ALONG the polyline of the waypoints (as a person looks down the road);
//   Speed like a person: if the pose has v (m/s), the thumb eases off gas above `cruise` and, within slowM metres of a waypoint where the path turns more than 40 degrees, slows to `corner`
//   (gas lifted above it, the optional `brake` pad as a third finger when 4 m/s over). Without v the gas stays down. Ends when the screen `until` shows; a screen in `abort` (BUSTED) ends it
//   Stopped (v under 1.5 m/s for 0.8 s after the first 6 s) with a `brake` pad it backs out like a person: brake held (= reverse) 1 s, steering the other way, then on again. A screen in `abort` (BUSTED) ends it
//   as a FAIL named so (the police boxed the walk in before the line: reported, the walk does not cheat them); or it gives up after timeoutS x3 of wall time.
// Output: one line per step, then WALK PASS or WALK FAIL: <end> -> <what happened>.
import { env } from 'node:process'; import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { createRequire } from 'node:module';
const PS = env.PROVEN_STACK || (os.homedir() + '/Documents/proven-stack');
const req = createRequire(PS + '/package.json');
const pw = req('playwright'); const sharp = req('sharp');
const { serve } = await import('./_serve.mjs');

const argv = process.argv.slice(2);
const JF = path.resolve(argv.find((a) => !a.startsWith('--') && a.endsWith('.json')) || '');
const opt = (k, d) => (argv.includes('--' + k) ? argv[argv.indexOf('--' + k) + 1] : d);
if (!fs.existsSync(JF)) { console.error('usage: player_walk.mjs <journey.json>'); process.exit(2); }
const J = JSON.parse(fs.readFileSync(JF, 'utf8'));
const ENGINES = opt('engine', 'webkit,chromium').split(','), ONLY = opt('only', null), NOBTN = argv.includes('--no-buttons');
const OUT = path.resolve(opt('out', `/tmp/ep-egg-scratch/walk/${J.name}`)); fs.mkdirSync(OUT, { recursive: true });
const ROOT = path.resolve(path.dirname(JF), J.root || '..');
const PORTRAIT = J.viewport || { width: 390, height: 844 }, LANDSCAPE = { width: PORTRAIT.height, height: PORTRAIT.width };
// A WALL NEVER TIMES THE BOX. Product bars are read in the PAGE's own time (rAF frames, 60/s): back to playing within 3 s = 180 frames.
// Wall-clock numbers below are GIVE-UP bounds only (generous, scaled x3 on a journey's own timeoutS); tripping one is reported as a give-up, never as a verdict on the game.
const AGAIN_FRAMES = 180, ALIVE_FRAMES = 90, SETTLE_FRAMES = 240, GIVE_UP_S = 300, GIVE_UP_SCALE = 3, GIVE_UP_MS = 45000;
const REACH_MAX_S = GIVE_UP_S;

// A read expression may read, never act. Reject anything that is not a getter (the walk never calls a game function, sets state or clicks through evaluate).
const BANNED = /(\bRestart|\brestart|\breset|\bstart(Round)?\b|\.click\(|dispatchEvent|\bpress\(|\btap\(|\bstep\(|\bload\(|\bsetState|__set|\bwindow\.[A-Za-z_$]+\s*=[^=]|[^=!<>]=[^=>])/;
function readOk(expr) { if (BANNED.test(expr)) throw new Error('read expression is not read-only: ' + expr); return expr; }
const log = (...a) => console.log(...a);

function visibleBox(sel, textRe) {   // runs in the page: first visible element matching, returns its painted centre (viewport px) or null. READ ONLY.
  return `(() => { const re = ${textRe ? `new RegExp(${JSON.stringify(textRe)}, 'i')` : 'null'}; const els = ${sel ? `[...document.querySelectorAll(${JSON.stringify(sel)})]` : '[...document.querySelectorAll("button,[role=button],a,div,span,p,h1,h2,li")]'};
    for (const e of els) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05) continue; let p = e, hid = false; while (p) { const c = getComputedStyle(p); if (c.display === 'none' || +c.opacity < 0.05) { hid = true; break; } p = p.parentElement; } if (hid) continue;
      if (re && !re.test((e.innerText || e.textContent || '').trim())) continue; if (re && !${sel ? 'true' : '[...e.children].every((c) => !re.test((c.innerText || c.textContent || "").trim()))'}) continue;
      const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue; if (r.bottom < 0 || r.right < 0 || r.top > innerHeight || r.left > innerWidth) continue;
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, text: (e.innerText || '').trim().slice(0, 40), pe: cs.pointerEvents }; } return null; })()`;
}
async function screenIs(page, name) {
  const s = J.screens[name]; if (!s) throw new Error('no screen ' + name);
  for (const n of (s.not || [])) if (await screenIs(page, n)) return false;
  if (s.selector || s.text) { const b = await page.evaluate(visibleBox(s.selector, s.text)); if (!b) return false; }
  if (s.read) { const v = await page.evaluate(readOk(s.read)); if (!v) return false; }
  return true;
}
async function whichScreen(page) { for (const n of Object.keys(J.screens)) if (await screenIs(page, n)) return n; return null; }
async function waitScreen(page, name, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await screenIs(page, name)) return Date.now() - t0; await page.waitForTimeout(80); } return -1; }

const framesNow = (page) => page.evaluate(() => window.__pwFrames | 0);
async function waitFrames(page, n, giveUpMs = GIVE_UP_MS) { const f0 = await framesNow(page), t0 = Date.now(); while (Date.now() - t0 < giveUpMs) { if ((await framesNow(page)) - f0 >= n) return true; await page.waitForTimeout(50); } return false; }
// first frame count at which the screen is seen, counted from f0: game time. null = gave up on the wall clock (not a verdict).
async function waitScreenFrames(page, name, f0, maxFrames, giveUpMs = GIVE_UP_MS) { const t0 = Date.now(); while (Date.now() - t0 < giveUpMs) { const f = (await framesNow(page)) - f0; if (await screenIs(page, name)) return { frames: f, seen: true }; if (f > maxFrames + 30) return { frames: f, seen: false }; await page.waitForTimeout(40); } return { frames: (await framesNow(page)) - f0, seen: false, gaveUp: true }; }
// ---- real input
class Pad {
  constructor(page, engine) { this.page = page; this.engine = engine; this.cdp = null; }
  async cdpSession() { if (!this.cdp) this.cdp = await this.page.context().newCDPSession(this.page); return this.cdp; }
  xy(p) { const v = this.page.viewportSize(); return Array.isArray(p) ? { x: p[0] * v.width, y: p[1] * v.height } : p; }
  async tap(x, y) { await this.page.touchscreen.tap(x, y); }
  // several fingers at once (Chromium CDP): fingers = Map id -> {x,y}. A finger that is gone is released by a touchEnd naming ITS point only (a touchMove without it does not release it,
  // and a touchEnd with no points lifts every finger); a new id is a touchStart carrying every active point.
  async setFingers(next) {
    const c = await this.cdpSession(), cur = this.fingers || (this.fingers = new Map());
    const pts = (m) => [...m].map(([id, p]) => ({ x: p.x, y: p.y, id }));
    const gone = new Map([...cur].filter(([id]) => !next.has(id))), added = [...next.keys()].some((id) => !cur.has(id));
    if (gone.size) await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: pts(gone) });
    if (added) await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pts(next) });
    this.fingers = new Map([...next].map(([id, p]) => [id, { ...p }]));
  }
  async drag(from, to, ms = 500) { return this.hold({ at: from, to, ms: 0, travelMs: ms }); }
  // a finger down at `at`, optionally dragged to `to` over travelMs, held `ms`, lifted. Chromium: CDP touch events. WebKit (Playwright has no touch drag): the mouse, which the page's pointer listeners
  // see as pointerdown/move/up (labelled MOUSE-AS-POINTER; a page that listens to touch events only would not see it).
  async hold(h) {
    const a = this.xy(h.at), b = h.to ? this.xy(h.to) : a, n = Math.max(1, Math.round((h.travelMs || 0) / 16));
    if (this.engine === 'chromium') {
      const c = await this.cdpSession(); const ev = (t, p) => c.send('Input.dispatchTouchEvent', { type: t, touchPoints: t === 'touchEnd' ? [] : [{ x: p.x, y: p.y, id: 1 }] });
      await ev('touchStart', a); for (let i = 1; i <= n && h.to; i++) { await ev('touchMove', { x: a.x + (b.x - a.x) * i / n, y: a.y + (b.y - a.y) * i / n }); await this.page.waitForTimeout(16); }
      await this.page.waitForTimeout(h.ms || 0); await ev('touchEnd', b); return 'ok';
    }
    await this.page.mouse.move(a.x, a.y); await this.page.mouse.down();
    for (let i = 1; i <= n && h.to; i++) { await this.page.mouse.move(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n); await this.page.waitForTimeout(16); }
    await this.page.waitForTimeout(h.ms || 0); await this.page.mouse.up(); return 'ok (MOUSE-AS-POINTER)';
  }
}

// ---- a thumb with eyes (see the header): reads the pose every 100 ms, keeps gas down, holds left or right by the angle to the next waypoint
async function steerWalk(page, pad, S) {
  const wrapA = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
  const dead = (S.deadDeg ?? 6) * Math.PI / 180, sign = S.yawSign ?? 1;
  const box = async (sel) => { let b = null; for (let k = 0; k < 4 && !b; k++) { b = await page.evaluate(visibleBox(sel)); if (!b) await page.waitForTimeout(100); } if (!b) throw new Error('steer: nothing visible: ' + sel + ' ' + JSON.stringify(await page.evaluate(() => [document.body.className, innerWidth, innerHeight]))); return { x: b.x, y: b.y }; };
  const GAS = 41, SIDE = 42, BRK = 43; let wp = 0, seg = 0, lastSeg = -1, pts = null, prev = null, stuckSince = null, backUntil = 0, backSide = 1, side = 0, gasOn = false, brakeOn = false; const t0 = Date.now(), giveUp = Math.max(S.timeoutS || 0, 10) * GIVE_UP_SCALE * 1000;
  const counts = { left: 0, right: 0, none: 0, lifts: 0 }, trail = [];
  try {
    while (Date.now() - t0 < giveUp) {
      if (await screenIs(page, S.until)) { log(`   step steer: ${S.until} after ${Date.now() - t0} ms, waypoint ${wp}/${S.path.length} (left ${counts.left}, right ${counts.right}, straight ${counts.none}, gas lifts ${counts.lifts}, back-outs ${counts.backouts || 0})`); return null; }
      if (S.trailRead) { try { const r = await page.evaluate(readOk(S.trailRead)); trail.push({ at: Date.now() - t0, wp, r }); while (trail.length && trail[0].at < Date.now() - t0 - 6000) trail.shift(); } catch (e) { /* evidence only */ } }   // trailRead: sampled each 100 ms into a 6 s ring, printed when an abort screen shows (a bust log; evidence, never an input)
      for (const a of (S.abort || [])) if (await screenIs(page, a)) { if (S.trailRead) for (const e of trail) log(`   trail ${e.at} ms wp ${e.wp}: ${JSON.stringify(e.r)}`); return { fail: `the police ended the run before the line: screen "${a}" at ${Date.now() - t0} ms, waypoint ${wp}/${S.path.length} (the walk does not cheat them)` }; }
      let p; try { p = await page.evaluate(readOk(S.pose)); } catch (e) { p = null; }
      if (env.WALK_DEBUG) log('   steer read', JSON.stringify(p), await page.evaluate(() => __CL.state + ' ' + __CL.t));
      if (p) try {
        if (!pts) pts = [[p.x, p.z], ...S.path];   // the line to follow: where the thumb stands, then the waypoints
        // the nearest point on the line (from the segment we were on, two ahead at most), then the aim point `look` metres further along it: a person looks down the road, not at the next corner
        let best = { d: 1e9, i: seg, t: 0 };
        for (let i = seg; i < Math.min(pts.length - 1, seg + 3); i++) {
          const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L2 = (bx - ax) ** 2 + (bz - az) ** 2 || 1, t = Math.max(0, Math.min(1, ((p.x - ax) * (bx - ax) + (p.z - az) * (bz - az)) / L2));
          const d = Math.hypot(ax + (bx - ax) * t - p.x, az + (bz - az) * t - p.z); if (d < best.d) best = { d, i, t };
        }
        seg = best.i; if (S.logRead && seg !== lastSeg) { lastSeg = seg; log(`   waypoint ${seg}/${S.path.length} at ${Date.now() - t0} ms: ${JSON.stringify(await page.evaluate(readOk(S.logRead)).catch(() => null))}`); }   // logRead: a READ expression printed each time the thumb passes a waypoint (evidence, never an input)
        wp = Math.min(S.path.length - 1, seg);   // wp = index in S.path of the corner ahead (pts[seg+1] = path[seg])
        let rest = (S.look ?? 10) + (S.lookPerMps ?? 1.1) * (p.v || 0), ti = seg, tt = best.t, tx, tz;
        for (;;) {
          const [ax, az] = pts[ti], [bx, bz] = pts[ti + 1], len = Math.hypot(bx - ax, bz - az), left = len * (1 - tt);
          if (rest <= left || ti >= pts.length - 2) { const f = Math.min(1, tt + rest / (len || 1)); tx = ax + (bx - ax) * f; tz = az + (bz - az) * f; break; }
          rest -= left; ti++; tt = 0;
        }
        const now = Date.now(); const rate = prev ? wrapA(p.yaw - prev.yaw) / Math.max(0.02, (now - prev.ts) / 1000) : 0; prev = { yaw: p.yaw, ts: now };
        const dx = tx - p.x, dz = tz - p.z, ang = (wrapA(Math.atan2(dx, dz) - p.yaw) - rate * (S.leadS ?? 0.25)) * sign;   // minus the turn already under way, `leadS` seconds of it: no overshoot   // + = the aim point is to the left (yaw runs the way (sin,cos))
        let want = Math.abs(ang) < dead ? 0 : (ang > 0 ? -1 : 1);   // -1 left, +1 right
        let gas = true, brk = false;
        if (p.v != null) {
          let vWant = S.cruise ?? 30; const cornerV = S.corner ?? 12;
          for (let k = wp; k < S.path.length - 1 && k < wp + 2; k++) {   // a person looks at the next corner: how sharp, how near
            const a = k === 0 ? [p.x, p.z] : (k === wp ? [p.x, p.z] : S.path[k - 1]), b = S.path[k], c = S.path[k + 1];
            const turn = Math.abs(wrapA(Math.atan2(c[0] - b[0], c[1] - b[1]) - Math.atan2(b[0] - a[0], b[1] - a[1])));
            const dist = Math.hypot(b[0] - p.x, b[1] - p.z);
            if (turn > 0.7 && dist < (S.slowM ?? 70)) vWant = Math.min(vWant, cornerV + (dist - 15) * 0.2);
          }
          vWant = Math.max(vWant, S.corner ?? 12); gas = p.v < vWant; brk = !!S.brake && p.v > vWant + 4;
        }
        // a person who is stopped (boxed against a kerb or a cruiser) backs out: v under 1.5 m/s for 0.8 s after the first 6 s -> the brake pad held (= reverse) for 1 s with the steering the other way, then on again
        const tNow = Date.now();
        if (p.v != null && S.brake && tNow - t0 > 6000) {
          if (p.v < 1.5) { stuckSince = stuckSince ?? tNow; if (tNow - stuckSince > 800 && !backUntil) { backUntil = tNow + 1000; counts.backouts = (counts.backouts || 0) + 1; backSide = -want || 1; } } else stuckSince = null;
        }
        if (backUntil) { if (tNow < backUntil) { gas = false; brk = true; want = backSide; } else { backUntil = 0; stuckSince = null; } }
        if (env.WALK_DEBUG) log('   steer want', want, 'gas', gas, 'brk', brk, 'wp', wp);
        if (want !== side || gas !== gasOn || brk !== brakeOn) {
          if (!gas && gasOn) counts.lifts++;
          const m = new Map(); if (gas) m.set(GAS, await box(S.gas)); if (brk) m.set(BRK, await box(S.brake)); if (want) m.set(SIDE, await box(want < 0 ? S.left : S.right));
          // lift first, then place: a finger that changes pad is lifted for one frame (a thumb sliding between pads)
          if (want !== side && side !== 0 && want !== 0) { const keep = new Map(m); keep.delete(SIDE); await pad.setFingers(keep); await page.waitForTimeout(20); }
          await pad.setFingers(m); side = want; gasOn = gas; brakeOn = brk;
        }
        counts[want < 0 ? 'left' : want > 0 ? 'right' : 'none']++;
      } catch (e) { if (await screenIs(page, S.until)) continue; if (!/nothing visible/.test(e.message)) throw e; }   // a pad vanished: the round just ended (the loop top reads which end)
      await page.waitForTimeout(100);
    }
    return { fail: `GIVE-UP (not a verdict): steer never reached screen "${S.until}" in ${giveUp / 1000} s of wall time (waypoint ${wp}/${S.path.length}, on: ${await whichScreen(page)})`, unreachable: true };
  } finally { await pad.setFingers(new Map()).catch(() => {}); }
}
// A GIVE-UP IS READ BEFORE IT IS LOOSENED (8 Dec): journey.giveState is a READ expression; its value is appended to every give-up so a stuck player is told apart from a slow box.
async function runSteps(page, pad, steps, ctx = '') {
  const r = await runSteps0(page, pad, steps, ctx);
  if (r && r.fail && /GIVE-UP/.test(r.fail) && J.giveState && !r.fail.includes(' STATE ')) { try { r.fail += ' STATE ' + JSON.stringify(await page.evaluate(readOk(J.giveState))); } catch (e) { r.fail += ' STATE unreadable'; } }
  return r;
}
async function runSteps0(page, pad, steps, ctx = '') {
  for (let st of steps) {
    { const v = page.viewportSize(); if (v.width > v.height && st.landscape) st = { ...st, ...st.landscape }; }
    const tag = ctx + JSON.stringify(st).slice(0, 110);
    if (st.wait != null) { await page.waitForTimeout(st.wait); log('   step wait', st.wait); }
    else if (st.tap || st.tapText) {
      const box = await page.evaluate(visibleBox(st.tap, st.tapText)); if (!box && st.optional) { log('   step tap skipped (optional, not on screen):', st.tap || st.tapText); continue; }
      if (!box) { log('   step TAP-NOT-FOUND', tag); return { fail: 'nothing visible to tap: ' + (st.tap || st.tapText) }; }
      await pad.tap(box.x, box.y); log(`   step tap ${st.tap || st.tapText} at ${Math.round(box.x)},${Math.round(box.y)} "${box.text}"`);
    } else if (st.tapAt) { const p = pad.xy(st.tapAt); await pad.tap(p.x, p.y); log(`   step tapAt ${Math.round(p.x)},${Math.round(p.y)}`); }
    else if (st.tapRead) { const p = await page.evaluate(readOk(st.tapRead)); if (!p) { log('   step TAPREAD-EMPTY', tag); return { fail: 'read gave no point: ' + st.tapRead }; } await pad.tap(p.x, p.y); log(`   step tapRead ${Math.round(p.x)},${Math.round(p.y)}`); }
    else if (st.drag) { const r = await pad.drag(st.drag.from, st.drag.to, st.drag.ms); log('   step drag', r); }
    else if (st.hold) { const r = await pad.hold(st.hold); log('   step hold', st.hold.ms, r); }
    else if (st.down) { if (pad.engine !== 'chromium') return { skipped: 'finger-down needs Chromium touch' }; const c = await pad.cdpSession(), a = pad.xy(st.down); await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: a.x, y: a.y, id: 7 }] }); pad.held = a; log('   step finger down (stays down)', Math.round(a.x), Math.round(a.y)); }
    else if (st.up) { const c = await pad.cdpSession(); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); pad.held = null; log('   step finger up'); }
    else if (st.touches) {
      if (pad.engine !== 'chromium') return { skipped: 'SKIPPED-IN-WEBKIT: several fingers at once need Chromium touch (CDP touchPoints)' };
      const m = new Map(); let id = 31;
      for (const a of st.touches.at) { let p; if (typeof a === 'string') { const b = await page.evaluate(visibleBox(a)); if (!b) { log('   step TOUCHES-NOT-FOUND', a); return { fail: 'nothing visible to touch: ' + a }; } p = { x: b.x, y: b.y }; } else p = pad.xy(a); m.set(id++, p); }
      await pad.setFingers(m); await page.waitForTimeout(st.touches.ms || 0); await pad.setFingers(new Map()); log(`   step touches ${st.touches.at.length} fingers ${st.touches.ms} ms`);
    }
    else if (st.steer) {
      if (pad.engine !== 'chromium') return { skipped: 'SKIPPED-IN-WEBKIT: steering needs two fingers at once (Chromium touch)' };
      const r = await steerWalk(page, pad, st.steer); if (r) return r;
    }
    else if (st.scrollTo) {   // a phone scrolls a long screen with a swipe: a real swipe in Chromium; WebKit has no touch swipe, so there the browser's own scrollIntoView stands in (logged)
      for (let k = 0; k < 6; k++) { const b = await page.evaluate(visibleBox(st.scrollTo)); const ih = page.viewportSize().height; if (b && b.y + b.h / 2 < ih - 30) break;
        if (pad.engine === 'chromium') await pad.hold({ at: [0.5, 0.8], to: [0.5, 0.4], ms: 50, travelMs: 400 }); else { await page.evaluate((s) => document.querySelector(s)?.scrollIntoView({ block: 'center' }), st.scrollTo); log('   step scrollTo STAND-IN (webkit: no touch swipe)'); break; } await page.waitForTimeout(300); }
      log('   step scrollTo', st.scrollTo); }
    else if (st.key) { await page.keyboard.press(st.key); log('   step key', st.key); }
    else if (st.keysHold) { for (const k of st.keysHold.keys) await page.keyboard.down(k); await page.waitForTimeout(st.keysHold.ms); for (const k of st.keysHold.keys) await page.keyboard.up(k); log('   step keysHold', st.keysHold.keys.join('+'), st.keysHold.ms); }
    else if (st.keyHold) { await page.keyboard.down(st.keyHold.key); await page.waitForTimeout(st.keyHold.ms); await page.keyboard.up(st.keyHold.key); log('   step keyHold', st.keyHold.key, st.keyHold.ms); }
    else if (st.until) { const gu = Math.max(st.timeoutS || 0, 10) * GIVE_UP_SCALE; const t = await waitScreen(page, st.until, gu * 1000); log(`   step until ${st.until}: ${t < 0 ? 'GIVE-UP after ' + gu + ' s (not a verdict)' : t + ' ms'}`); if (t < 0) return { fail: `GIVE-UP (not a verdict): screen "${st.until}" did not appear in ${gu} s of wall time (on: ${await whichScreen(page)})`, unreachable: true }; }
    else if (st.untilRead) { const t0 = Date.now(); let ok = false; while (Date.now() - t0 < Math.max(st.timeoutS || 0, 10) * GIVE_UP_SCALE * 1000) { if (await page.evaluate(readOk(st.untilRead))) { ok = true; break; } await page.waitForTimeout(100); } log(`   step untilRead ${ok ? Date.now() - t0 + ' ms' : 'NEVER'}`); if (!ok) return { fail: 'GIVE-UP (not a verdict): read never true: ' + st.untilRead, unreachable: true }; }
    else if (st.repeat) { for (let i = 0; i < st.repeat.n; i++) { const r = await runSteps(page, pad, st.repeat.steps, ctx); if (r) return r; if (st.repeat.stopWhen && await page.evaluate(readOk(st.repeat.stopWhen))) break; if (st.repeat.stopWhenScreen && await screenIs(page, st.repeat.stopWhenScreen)) break; } }
    else throw new Error('unknown step ' + tag);
  }
  return null;
}

// ---- reading: the frame, the DOM, the round state
async function frame(page) { const png = await page.screenshot({ type: 'png', scale: 'css' }); const { data, info } = await sharp(png).resize(96, 96, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true }); return { data, info, png }; }
function pixFrac(a, b) { let n = 0; for (let i = 0; i < a.data.length; i += info3(a)) if (Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]) > 36) n++; return n / (a.data.length / info3(a)); }
const info3 = (f) => f.info.channels;
const domSig = (page) => page.evaluate(() => { const o = []; for (const e of document.querySelectorAll('body *')) { const cs = getComputedStyle(e); if (cs.display === 'none') continue; o.push((e.id || e.tagName) + '|' + (typeof e.className === 'string' ? e.className : '') + '|' + (e.children.length ? '' : (e.textContent || '').trim().slice(0, 40)) + '|' + e.getAttribute('aria-pressed') + '|' + e.hidden); } return crypto_hash(o.join('\n')); function crypto_hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; } });
const readSig = async (page) => (J.stateRead ? JSON.stringify(await page.evaluate(readOk(J.stateRead))) : '');

// ---- one engine
async function openFresh(browser, engine, url, viewport) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
  await ctx.addInitScript(() => { window.__pwFrames = 0; const t = () => { window.__pwFrames++; requestAnimationFrame(t); }; requestAnimationFrame(t); });   // instrument: counts the page's own frames, touches no game state
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(String(e.message).slice(0, 160))); page.on('crash', () => errs.push('PAGE CRASHED'));
  await page.goto(url + (J.entry || 'index.html'), { waitUntil: 'load', timeout: 60000 });
  if (J.ready) { if (J.ready.read) await page.waitForFunction(readOk(J.ready.read), null, { timeout: J.readyTimeoutMs || 60000 }); else if (J.ready.selector) await page.waitForSelector(J.ready.selector, { state: 'visible', timeout: 60000 }); }
  await page.waitForTimeout(J.settleMs ?? 800);
  return { ctx, page, errs, pad: new Pad(page, engine) };
}
async function toPlaying(w) { if (J.start && J.start.length) { const r = await runSteps(w.page, w.pad, J.start, 'start '); if (r) return r; } if (J.screens.playing) { const t = await waitScreenFrames(w.page, 'playing', await framesNow(w.page), SETTLE_FRAMES); if (!t.seen) return { fail: `after the start steps the screen "playing" never showed (on: ${await whichScreen(w.page)})` }; } return null; }
async function reachEnd(w, end) {
  const t0 = Date.now(); const r = await runSteps(w.page, w.pad, end.reach, `reach ${end.name} `); if (r) return r;
  const t = await waitScreenFrames(w.page, end.screen, await framesNow(w.page), SETTLE_FRAMES); const secs = (Date.now() - t0) / 1000;
  if (!t.seen) return { fail: `the end "${end.name}" never showed screen "${end.screen}" (on: ${await whichScreen(w.page)}) STATE ${J.giveState ? JSON.stringify(await w.page.evaluate(readOk(J.giveState)).catch(() => 'unreadable')) : ''}`, unreachable: true };
  log(`   reached end ${end.name} in ${secs.toFixed(1)} s`); if (secs > REACH_MAX_S) return { fail: `GIVE-UP (not a verdict): end "${end.name}" took ${secs.toFixed(0)} s of wall time > ${REACH_MAX_S}`, unreachable: true }; return null;
}
async function pressAgain(w, end, label) {
  const ag = end.again || J.again; const before = await whichScreen(w.page);
  const a = await frame(w.page); await w.page.screenshot({ path: path.join(OUT, `${w.engine}_end_${end.name}_${label}.png`) });
  // THE END CARD'S TRUTH (9 Dec, a WALK PASS on a run that was busted): a journey's end may carry endRead, a READ expression that must be true at the card, before the tap (the game's own end state through testhooks)
  if (end.endRead) { const v = await w.page.evaluate(readOk(end.endRead)).catch(() => null); if (!v) return { fail: `the end "${end.name}" card is up but its state is not the end's: endRead ${end.endRead} is ${JSON.stringify(v)} (game state ${J.stateRead ? await readSig(w.page) : 'unread'})` }; }
  const f0 = await framesNow(w.page);
  const r = await runSteps(w.page, w.pad, ag.steps, 'again '); if (r) return { fail: 'the again step itself failed: ' + (r.fail || r.skipped) };
  const within = ag.withinFrames || (ag.withinMs ? Math.round(ag.withinMs * 0.06) : AGAIN_FRAMES);   // the bar in the page's own frames (60/s); withinMs is converted, never timed
  const q = await waitScreenFrames(w.page, ag.playing || 'playing', f0, within);
  if (q.gaveUp) return { fail: `GIVE-UP (not a verdict): the box was too slow to run ${within} frames in ${GIVE_UP_MS / 1000} s of wall time`, gaveUp: true };
  if (!q.seen || q.frames > within) { const b = await frame(w.page); await w.page.screenshot({ path: path.join(OUT, `${w.engine}_STUCK_${end.name}_${label}.png`) }); return { fail: `player tapped ${JSON.stringify(ag.steps).slice(0, 80)} on "${before}" and did not get back to a playing round within ${within} frames of the game's own time = ${(within / 60).toFixed(1)} s (screen now: ${await whichScreen(w.page)}, ${q.frames} frames passed, pixels changed ${(pixFrac(a, b) * 100).toFixed(1)}%)`, stuck: true }; }
  log(`   again -> playing in ${q.frames} frames (bar ${within})`);
  const f1 = await frame(w.page); await waitFrames(w.page, ALIVE_FRAMES); const f2 = await frame(w.page); const alive = pixFrac(f1, f2);
  await w.page.screenshot({ path: path.join(OUT, `${w.engine}_after_again_${end.name}_${label}.png`) });
  if (alive < 0.002) return { fail: `the screen says playing but the picture does not move for ${ALIVE_FRAMES} frames after the tap (${(alive * 100).toFixed(2)}% pixels changed): a frozen round`, stuck: true };
  log(`   round alive (${(alive * 100).toFixed(1)}% of pixels moved in ${ALIVE_FRAMES} frames)`); return null;
}

async function buttonAudit(browser, engine, url, where, targetEnd) {
  const findings = [];
const TAPPABLE_SRC = `(e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); let p = e; while (p) { const c = getComputedStyle(p); if (c.display === 'none' || +c.opacity < 0.05) return false; p = p.parentElement; } if (!(r.width > 4 && r.height > 4 && cs.visibility !== 'hidden' && cs.pointerEvents !== 'none' && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth)) return false; const t = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2))); return !!t && (t === e || e.contains(t)); }`;   // a button counts only when a finger on its centre would really land on it (not faded out, not off screen, not under another element)
  const list = async (page) => page.evaluate(`(() => [...document.querySelectorAll('button,[role=button]')].filter(${TAPPABLE_SRC}).map((e, i) => ({ i, id: e.id, cls: typeof e.className === 'string' ? e.className : '', text: (e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 24) })))()`);
  const get = async () => { const w = await openFresh(browser, engine, url, PORTRAIT); w.engine = engine; if (where !== 'load') { const r = await toPlaying(w); if (r) return { w, r }; if (targetEnd) { const r2 = await reachEnd(w, targetEnd); if (r2) return { w, r: r2 }; await w.page.waitForTimeout(1200); } } return { w }; };
  const first = await get(); if (first.r) { await first.w.ctx.close(); return [{ where, note: 'could not reach: ' + (first.r.fail || first.r.skipped) }]; }
  const btns = await list(first.w.page); await first.w.ctx.close();
  for (let k = 0; k < btns.length; k++) {
    const { w, r } = await get(); if (r) { await w.ctx.close(); findings.push({ where, btn: btns[k].text || btns[k].id, note: 'could not reach: ' + (r.fail || r.skipped) }); continue; }
    const now = await list(w.page); const b = now[k]; if (!b) { findings.push({ where, btn: btns[k].text, note: 'button gone' }); await w.ctx.close(); continue; }
    const box = await w.page.evaluate(`(() => { const e = [...document.querySelectorAll('button,[role=button]')].filter(${TAPPABLE_SRC})[${k}]; if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`); if (!box) { findings.push({ where, btn: b.text, note: 'button gone' }); await w.ctx.close(); continue; }
    const ex = (J.buttons?.exempt || []).find((x) => (x.id && x.id === b.id) || (x.text && new RegExp(x.text, 'i').test(b.text)) || (x.cls && b.cls.includes(x.cls)));
    const f0 = await frame(w.page); await w.page.waitForTimeout(250); const fMid = await frame(w.page); const d0 = await domSig(w.page), s0 = await readSig(w.page);
    await w.pad.tap(box.x, box.y); await w.page.waitForTimeout(450);
    const f1 = await frame(w.page), d1 = await domSig(w.page), s1 = await readSig(w.page); const noise = pixFrac(f0, fMid), px = pixFrac(f0, f1);
    const changed = d0 !== d1 || s0 !== s1 || px > Math.max(noise * 2, 0.004);
    findings.push({ where, btn: b.text || b.id || b.cls, changed, exempt: ex ? ex.reason : null, evidence: `dom ${d0 !== d1 ? 'changed' : 'same'}, state ${s0 !== s1 ? 'changed' : s0 ? 'same' : 'unread'}, pixels ${(px * 100).toFixed(2)}% (idle noise ${(noise * 100).toFixed(2)}%)` });
    await w.ctx.close();
  }
  return findings;
}

async function walkEngine(engine, url) {
  const res = { engine, fails: [], notes: [], buttons: [] };
  const browser = await (engine === 'webkit' ? pw.webkit : pw.chromium).launch(engine === 'chromium' ? { args: J.chromiumArgs || ['--use-angle=metal', '--ignore-gpu-blocklist'] } : {});
  try {
    log(`\n== ${J.name} [${engine}] ${PORTRAIT.width}x${PORTRAIT.height} touch dsf3`);
    // start screen is seen
    let w = await openFresh(browser, engine, url, PORTRAIT); w.engine = engine;
    log('   booted; screen:', await whichScreen(w.page)); await w.page.screenshot({ path: path.join(OUT, `${engine}_load.png`) });
    if (!(J.ends || []).length) { res.notes.push('no round end in this game (a scene: nothing to be caught in)'); }
    for (const end of (J.ends || [])) {
      if (ONLY && ONLY !== end.name) continue;
      log(`-- end "${end.name}"`);
      await w.ctx.close(); w = await openFresh(browser, engine, url, PORTRAIT); w.engine = engine;
      let r = await toPlaying(w); if (r) { res.fails.push(`${end.name} -> could not start a round: ${r.fail || r.skipped}`); continue; }
      let skipped = null;
      for (let round = 1; round <= 2; round++) {
        log(` round ${round}`); r = await reachEnd(w, end);
        if (r) { if (r.skipped) skipped = r.skipped; else if (r.unreachable) res.notes.push(`end "${end.name}" NOT REACHABLE by real input: ${r.fail}`); else res.fails.push(`${end.name} -> ${r.fail}`); break; }
        r = await pressAgain(w, end, 'r' + round); if (r) { res.fails.push(`${end.name} -> ${r.fail}`); break; }
      }
      if (skipped) { res.notes.push(`end "${end.name}" skipped in ${engine}: ${skipped}`); continue; }
      if (res.fails.some((f) => f.startsWith(end.name + ' ->'))) continue;
      // turn the phone mid-round and after the end, and go again from there
      log(' turn: mid-round then at the end');
      await w.page.setViewportSize(LANDSCAPE); await w.page.waitForTimeout(700);
      const mid = await whichScreen(w.page); if (!mid || w.errs.length) res.fails.push(`${end.name} -> after turning the phone mid-round the game shows ${mid} / errors ${w.errs.join(';')}`);
      await w.page.screenshot({ path: path.join(OUT, `${engine}_landscape_midround_${end.name}.png`) });
      r = await reachEnd(w, end);
      if (r) { if (r.skipped) res.notes.push(`turned end "${end.name}" skipped: ${r.skipped}`); else res.fails.push(`${end.name} (phone turned) -> ${r.fail}`); continue; }
      r = await pressAgain(w, end, 'landscape'); if (r) { res.fails.push(`${end.name} (phone turned) -> ${r.fail}`); continue; }
      r = await reachEnd(w, end); if (r) { if (!r.skipped) res.fails.push(`${end.name} (turned, 2nd) -> ${r.fail}`); continue; }
      await w.page.setViewportSize(PORTRAIT); await w.page.waitForTimeout(700);
      const atEnd = await screenIs(w.page, end.screen); if (!atEnd) res.fails.push(`${end.name} -> turned back at the end and the end screen is gone (on: ${await whichScreen(w.page)})`);
      r = await pressAgain(w, end, 'turnedback'); if (r) res.fails.push(`${end.name} (turned back) -> ${r.fail}`);
      if (w.errs.length) res.notes.push('page errors: ' + w.errs.slice(0, 3).join(' | '));
    }
    if (!NOBTN) {
      const spots = [['load', null]]; if (J.start?.length || J.screens.playing) spots.push(['playing', null]); for (const e of (J.ends || [])) if ((!ONLY || ONLY === e.name) && (!J.buttons?.spotEnds || J.buttons.spotEnds.includes(e.name))) spots.push(['end:' + e.name, e]);   // buttons.spotEnds: audit the buttons at these ends only (ends that show the very same card need not be audited again, and an end that takes minutes to reach costs minutes per button)
      for (const [where, e] of spots) { log(`-- buttons on ${where}`); const f = await buttonAudit(browser, engine, url, where === 'load' ? 'load' : 'playing', e); for (const x of f) { x.where = where; res.buttons.push(x); log(`   button "${x.btn}" ${x.note || (x.changed ? 'CHANGED' : x.exempt ? 'EXEMPT (' + x.exempt + ')' : 'NOTHING-CHANGED')} ${x.evidence || ''}`); } }
      for (const x of res.buttons) if (x.changed === false && !x.exempt) res.fails.push(`button "${x.btn}" on ${x.where} -> tapping it changed nothing (${x.evidence})`);
    }
    await w.ctx.close();
  } finally { await browser.close(); }
  return res;
}

const { server, url } = await serve(ROOT);
let allFails = [], allNotes = [];
for (const e of ENGINES) { try { const r = await walkEngine(e, url); allFails.push(...r.fails.filter((f) => !f.includes('GIVE-UP (not a verdict)')).map((f) => `[${e}] ${f}`)); allNotes.push(...r.fails.filter((f) => f.includes('GIVE-UP (not a verdict)')).map((f) => `[${e}] INCONCLUSIVE ${f}`)); allNotes.push(...r.notes.map((n) => `[${e}] ${n}`)); } catch (err) { allFails.push(`[${e}] walk crashed: ${String(err.message).slice(0, 200)}`); } }
server.close();
console.log('\nNOTES:'); for (const n of allNotes) console.log('  ' + n);
if (allFails.length) { console.log('WALK FAIL: ' + allFails[0]); for (const f of allFails.slice(1)) console.log('  also: ' + f); process.exit(1); }
if (allNotes.some((n) => n.includes('GIVE-UP (not a verdict)'))) { console.log('WALK INCONCLUSIVE: a give-up bound tripped on the box, not a verdict on the game'); process.exit(3); }
console.log('WALK PASS'); process.exit(0);
