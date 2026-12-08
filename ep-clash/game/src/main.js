import { Game, BASE } from './game.js';
import { createStore, createMemoryWorld, memoryStore } from './store.js';
import { applyLayout } from './layout.js';
import fontUrl from './fonts/SofiaSansExtraCondensed.woff2?url';
const st = document.createElement('style'); st.textContent = `@font-face { font-family: 'Sofia Sans Extra Condensed'; src: url(${fontUrl}) format('woff2'); font-weight: 100 900; font-display: block; }`; document.head.appendChild(st);
try { await document.fonts.load("700 20px 'Sofia Sans Extra Condensed'"); } catch (e) { /* font falls back */ }
const q = new URLSearchParams(location.search);
window.__MOSA_BOOT = window.__MOSA_BOOT || { ok: false };
const manual = q.get('manual') === '1' || q.has('w');
const o = { canvas: document.getElementById('c'), manual, seed: +(q.get('seed') || 1), replay: q.get('replay') || null, debug: q.get('debug') === 'paths', cam: q.get('cam') || 'wide', hud: q.get('hud') !== '0', assemble: q.get('assemble') === '1', preserve: manual, pixelRatio: manual ? +(q.get('dpr') || 1) : undefined };
if (!o.hud) document.getElementById('hud').style.display = 'none';
// the harbour: the bridge's sandbox database (or the in-memory stand-in with no bridge). A shared store is LOADED before the first read.
// A film or probe page can hand in its own world: window.__MOSA_WORLD = createMemoryWorld() through ?store=memory.
if (o.hud) { o.store = createStore(); await o.store.ready(); if (o.store.announce) o.store.announce(); if (o.store.poll) o.store.poll(); const hp = q.get('harbour'); const row = hp && o.store.harbourOf(hp); if (row) { try { o.base = applyLayout(BASE, row.layout); o.harbourRow = row; } catch (e) { console.warn('harbour: ' + e.message); } } }
const game = await Game.create(o);
if (o.harbourRow) game.harbourCtx = { owner: o.harbourRow.owner, name: o.harbourRow.name, hash: o.harbourRow.hash };
window.__game = game; window.__store = o.store; window.__mem = { createMemoryWorld, memoryStore };
window.__advance = (n = 1, all = false) => { game.advance(n, all); return game.frameNo; };
window.__info = () => ({ calls: game.renderer.info.render.calls, tris: game.renderer.info.render.triangles, geoms: game.renderer.info.memory.geometries, tex: game.renderer.info.memory.textures, frame: game.frameNo });
window.__hash = () => game.sim.hash();
if (o.debug && !q.has('zoom') && !q.has('tx')) { game.rig.setZoom(0.62); game.rig.target.set(18, 0.1, 19); game.camMode = 'user'; }
if (q.has('zoom')) { game.rig.setZoom(+q.get('zoom')); game.camMode = 'user'; }
if (q.has('tx')) { game.rig.target.set(+q.get('tx'), 0.1, +q.get('tz')); game.camMode = 'user'; game.rig.clampTarget(); }
const onResize = () => game.resize(innerWidth, innerHeight);
window.addEventListener('resize', onResize); window.addEventListener('orientationchange', onResize);
window.__ready = true;
if (!manual) game.run(); else game.advance(2);
