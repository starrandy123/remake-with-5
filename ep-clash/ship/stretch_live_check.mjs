// The live check of the stretch, with TWO PEOPLE: node ship/stretch_live_check.mjs <play_link> [out.json]
// Context 1 = the OWNER (the link opens signed in as the owner). Context 2 = a VISITOR with NO account on the same play_link (fresh browser, no cookies).
// PREDICTIONS, in order:
//  O1 owner: store.kind 'bridge' (if 'memory' the page has no MosaAppBridge: nothing below proves persistence) and the owner has an id.
//  O2 owner moves a house (net_loft_n2 17 -> 21) through the same lift/slide/drop, presses SAVE HARBOUR: ok, harbourOf(me) holds the moved layout.
//  O3 owner reloads: the harbour is still there (the store LOADED it).
//  V1 visitor: no id (me().id null), and HARBOURS TO RAID lists the owner's harbour on the opening screen (the shared store, loaded, is readable without an account).
//  V2 visitor presses RAID on that row, lands brutes, retreats, runs the clock out: the game ends; the raid row write ANSWERS ok. If the bridge refuses a visitor's
//     app.insert or app.save the exact answer is printed (lastRaidWrite) and this step FAILS: it is not papered over.
//  O4 owner reloads: RAIDS ON YOUR HARBOUR lists the visitor's raid (raider "A friend").
//  O5 owner presses WATCH: the replay ends on the SAME hash the visitor's live raid ended on.
import { createRequire } from 'node:module'; import fs from 'node:fs';
const pw = createRequire(process.env.PLAYWRIGHT_DIR ? process.env.PLAYWRIGHT_DIR + "/" : process.cwd() + "/")('playwright');
const [link, outFile = 'ship/stretch_live_check.json'] = process.argv.slice(2); if (!link) { console.error('usage: stretch_live_check.mjs <play_link> [out.json]'); process.exit(2); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const res = []; const rec = (id, pass, observed) => { res.push({ id, pass, observed }); console.log(pass ? 'PASS' : 'FAIL', id, JSON.stringify(observed)); };
const b = await pw.chromium.launch({ headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
const errs = [];
async function open(ctx) { const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(String(e))); await p.goto(link);
  for (let i = 0; i < 60; i++) { for (const f of p.frames()) { try { if (await f.evaluate('window.__ready===true && !!window.__game')) return { p, f }; } catch (e) { /* not this frame */ } } await sleep(1000); } return null; }
const state = (f) => f.evaluate(() => { const s = __store, me = s.me(); const row = me.id ? s.harbourOf(me.id) : null; return { kind: s.kind, me, harbour: row && { hash: row.hash, loft: row.layout.buildings.find((q) => q.id === 'net_loft_n2').x }, raids: me.id ? s.raidsOn(me.id).map((r) => ({ raider: r.raider, hash: r.result.hash })) : null }; });
const owner = await b.newContext({ viewport: { width: 1280, height: 800 } }); let O = await open(owner); if (!O) { rec('boot_owner', false, { errs }); process.exit(1); }
let s = await state(O.f); rec('O1_bridge_store_and_owner_id', s.kind === 'bridge' && !!s.me.id, { kind: s.kind, me: s.me });
await O.f.evaluate(() => { __game.enterBuild(); const h = __game.harbour, nl = h.layout.buildings.find((q) => q.id === 'net_loft_n2'), o = __game.buildings.get('net_loft_n2'), gp = { x: nl.x + 1.5, z: nl.z + 1.5 }; h.lift(o, gp); h.slide({ x: gp.x + 4, z: gp.z }); h.drop(); });
// walk-exception: prod LIVE CHECK (receipt of the bridge store round trip through the real frame, not a journey); the owner's player journey is walked by tools/player_walk.mjs with real taps (tests/journey.json)
await sleep(800); await O.f.evaluate(() => document.getElementById('hbSave').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }))); await sleep(3000);
s = await state(O.f); const saveAns = await O.f.evaluate(() => __game.lastSave || null); rec('O2_saved', !!s.harbour && s.harbour.loft === 21, { harbour: s.harbour, saveAnswer: saveAns });
await O.p.reload(); O = await open(owner); await sleep(1500); s = await state(O.f); rec('O3_harbour_survives_reload', !!s.harbour && s.harbour.loft === 21, s.harbour);
const visitor = await b.newContext({ viewport: { width: 1280, height: 800 } }); const V = await open(visitor); if (!V) { rec('boot_visitor', false, { errs }); process.exit(1); }
await sleep(1500); const vs = await V.f.evaluate(() => ({ id: __store.me().id, rows: [...document.querySelectorAll('#harboursPanel .row .who')].map((e) => e.textContent), panelShown: !document.getElementById('harboursPanel').classList.contains('hidden'), harbours: __store.harbours().length }));
rec('V1_visitor_sees_the_owners_harbour_to_raid', vs.id === null && vs.panelShown && vs.rows.length >= 1, vs);
// walk-exception: prod LIVE CHECK (receipt of the bridge store round trip through the real frame, not a journey); the owner's player journey is walked by tools/player_walk.mjs with real taps (tests/journey.json)
const raid = await V.f.evaluate(async () => { const g = __game; document.querySelector('#harboursPanel .go').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); g.advance(5);
  for (const [x, z] of [[3.5, 19.5], [3.5, 21.5], [3.5, 17.5]]) { g.selected = 'brute'; g.tryDeploy(x, z, {}); g.advance(40); } g.retreat(); for (let i = 0; i < 40 && !g.over; i++) g.advance(300, false); await new Promise((r) => setTimeout(r, 4000));
  return { over: g.over, hash: g.result && g.result.hash, taps: g.rec.deploys.length, writeAnswer: g.lastRaidWrite || null }; });
rec('V2_visitor_raids_and_the_row_is_written', raid.over && raid.taps >= 1 && !!raid.writeAnswer && raid.writeAnswer.ok === true, raid);
await O.p.reload(); O = await open(owner); await sleep(2000); s = await state(O.f); rec('O4_owner_sees_the_raid_row', !!s.raids && s.raids.some((r) => r.hash === raid.hash), { raids: s.raids });
await O.f.evaluate(() => __game.enterBuild()); await sleep(800);
// walk-exception: prod LIVE CHECK (receipt of the bridge store round trip through the real frame, not a journey); the owner's player journey is walked by tools/player_walk.mjs with real taps (tests/journey.json)
const w = await O.f.evaluate(() => { document.querySelector('#raidsPanel .watch').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); for (let i = 0; i < 40 && !__game.over; i++) __game.advance(300, false); return { replay: !!__game.replay, over: __game.over, hash: __game.result && __game.result.hash, banner: getComputedStyle(document.getElementById('watchBar')).display }; });
rec('O5_watch_ends_on_the_visitors_hash', w.replay && w.over && w.hash === raid.hash, { watch: w, visitor: raid.hash });
rec('no_page_errors', errs.length === 0, { errs }); fs.writeFileSync(outFile, JSON.stringify({ link, when: new Date().toISOString(), results: res }, null, 1)); await b.close(); process.exit(res.some((r) => !r.pass) ? 1 : 0);
