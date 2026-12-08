// WALL H1: a hit pulse on a building keeps the building's own hue (rust roofs stay rust, never pink).
//   node tools/pulse_wall.mjs --prove   PLANT the old mix-toward-bone shader line (applied in memory by a vite plugin) -> must go RED, then the real tree -> must be GREEN; appends a line to reel/capture/C6_prove.jsonl
//   node tools/pulse_wall.mjs --run     the real tree only
// Method: ?manual=1&hud=0, zoom onto cottage_w1, read the roof pixels (the ones that are rust-like before the hit) on a still frame and on the pulse frame; mean hue must stay within +-10 deg of #B4532A's hue.
import { createRequire } from 'node:module'; import path from 'node:path'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const vite = await import(path.join(EP, 'node_modules/vite/dist/node/index.js'));
const pw = createRequire(process.env.PLAYWRIGHT_DIR ? process.env.PLAYWRIGHT_DIR + "/" : process.cwd() + "/")('playwright');
const OUT = path.join(EP, 'reel/capture/C6_prove.jsonl');
const RUST = '#B4532A', TOL = 10;
const hueOf = (r, g, b) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (!d) return [0, 0, mx]; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; return [h, d / mx, mx]; };
const RUSTH = hueOf(0xB4, 0x53, 0x2A)[0];
const PLANT = { file: 'game/src/materials.js', find: "diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.79, 0.72, 0.56), uFlash);", replace: "diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.79, 0.72, 0.56), uFlash);\\n totalEmissiveRadiance += vec3(0.0);" };
// the old behaviour = flash done as a mix toward bone, with the new emissive brighten switched off
const OLD_MIX = { file: 'game/src/materials.js', find: '#include <color_fragment>\\n diffuseColor.rgb = diffuseColor.rgb;', replace: "#include <color_fragment>\\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.79, 0.72, 0.56), uFlash * 1.0);" };
function plugin(pl) { if (!pl) return null; let hits = 0; return { name: 'plant', enforce: 'pre', transform(code, id) { if (id.split('?')[0].endsWith('/' + pl.file)) { const n = code.split(pl.find).length - 1; if (n !== 1) throw new Error(`plant anchor matches ${n} times: ${pl.find}`); hits++; return code.replace(pl.find, () => pl.replace); } } }; }
function angDiff(a, b) { let d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; }
async function check(browser, plant) {
  const server = await vite.createServer({ root: EP, configFile: path.join(EP, 'vite.config.mjs'), logLevel: 'error', plugins: plant ? [plugin(plant)] : [], server: { port: 5800 + Math.floor(Math.random() * 300), strictPort: false } }); await server.listen();
  try {
    const base = `http://127.0.0.1:${server.config.server.port}`; const ctx = await browser.newContext({ viewport: { width: 800, height: 600 }, deviceScaleFactor: 1 }); const p = await ctx.newPage();
    await p.goto(`${base}/game/index.html?manual=1&hud=0&zoom=0.4&tx=7.5&tz=13.5`); await p.waitForFunction('window.__ready===true', null, { timeout: 120000 }); await p.evaluate(() => __advance(6));
    const pos = await p.evaluate(() => { const g = __game, o = g.buildings.byId.get('cottage_w1'); const v = new (g.rig.cam.position.constructor)(o.cx, o.y0 + 1.6, o.cz).project(g.rig.cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; });
    const grab = async () => { const buf = await p.screenshot({ clip: { x: Math.max(0, pos[0] - 70), y: Math.max(0, pos[1] - 70), width: 140, height: 140 } }); return buf.toString('base64'); };
    const px = async (b64) => p.evaluate(async (b64) => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); return Array.from(x.getImageData(0, 0, c.width, c.height).data); }, b64);
    const before = await px(await grab());
    await p.evaluate(() => { __game.buildings.hit('cottage_w1'); __advance(1); const o = __game.buildings.byId.get('cottage_w1'); window.__fl = o.mat.userData.uFlash.value; });
    const fl = await p.evaluate(() => window.__fl); const after = await px(await grab());
    // roof pixels = rust-like before the hit (hue within 25 deg of rust, saturated); same pixels compared on the pulse frame
    let n = 0, sum = [0, 0], sumB = [0, 0], lumB = 0, lumA = 0;
    for (let i = 0; i < before.length; i += 4) { const hb = hueOf(before[i], before[i + 1], before[i + 2]); if (hb[1] > 0.35 && hb[2] > 0.25 && angDiff(hb[0], RUSTH) < 25) { const ha = hueOf(after[i], after[i + 1], after[i + 2]); n++; sum[0] += Math.cos(ha[0] * Math.PI / 180); sum[1] += Math.sin(ha[0] * Math.PI / 180); sumB[0] += Math.cos(hb[0] * Math.PI / 180); sumB[1] += Math.sin(hb[0] * Math.PI / 180); lumB += hb[2]; lumA += ha[2]; } }
    await ctx.close(); if (n < 30) return { pass: false, msg: `only ${n} roof pixels found (need 30): the probe cannot see the roof (flash ${fl})` };
    const mean = (s) => ((Math.atan2(s[1], s[0]) * 180 / Math.PI) + 360) % 360; const hA = mean(sum), hB = mean(sumB);
    const dRust = angDiff(hA, RUSTH), brighter = lumA / n > lumB / n + 0.01, pass = dRust <= TOL && fl > 0.1 && brighter;
    return { pass, tests: 1, msg: `roof (${n} px) pulse frame uFlash=${fl.toFixed(2)}: mean hue ${hA.toFixed(1)} deg vs rust ${RUSTH.toFixed(1)} deg (still frame ${hB.toFixed(1)}): off by ${dRust.toFixed(1)} deg (limit ${TOL}); brightness ${(lumB / n).toFixed(2)} -> ${(lumA / n).toFixed(2)} (must rise)` };
  } finally { await server.close(); }
}
const args = process.argv.slice(2); const prove = args.includes('--prove');
const browser = await pw.chromium.launch({ headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
let red = null; if (prove) { red = await check(browser, OLD_MIX).catch((e) => ({ pass: true, msg: 'plant crashed: ' + e.message })); console.log('RED  run (old mix planted):', red.pass ? 'STAYED GREEN (bad)' : 'FAIL (ok)', red.msg); }
const green = await check(browser, null); console.log('GREEN run (real tree):', green.pass ? 'PASS' : 'FAIL', green.msg); await browser.close();
if (prove && !red.pass && green.pass) { const line = JSON.stringify({ wall: 'H1', words: 'A hit pulse keeps the building its own colour: rust roofs stay rust.', plant: 'the pulse as a mix toward bone (game/src/materials.js)', red: { pass: false, msg: red.msg.slice(0, 320) }, green: { pass: true, tests: 1, msg: green.msg.slice(0, 320) } }); const keep = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8').split('\n').filter((l) => l.trim() && JSON.parse(l).wall !== 'H1') : []; fs.writeFileSync(OUT, [...keep, line].join('\n') + '\n'); }
process.exit(prove ? (!red.pass && green.pass ? 0 : 1) : green.pass ? 0 : 1);
