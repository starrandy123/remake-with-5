#!/usr/bin/env node
/* NotesMosaic runner — play-test and certify a game ON YOUR OWN MACHINE, exactly as NotesMosaic measures it.
 *
 *   curl -fsSL https://notesmosaic.com/mcp/runner.mjs -o runner.mjs
 *   npm i --no-save playwright
 *   npx playwright install chromium webkit
 *   node runner.mjs playtest <play_link | playtest url>     every change: what would fail certification, with each fix (NEVER certifies)
 *   node runner.mjs certify  <certification url>           to go live: runs the certification, prints the verdict (exit 0 passed, 1 not)
 *
 * Options: --engines chromium,webkit (default both) · --out <dir>
 *          --no-window  the same run with NO WINDOW ON THE SCREEN and still on the GPU: Chromium's full browser in its windowless mode,
 *                       WebKit's own (measured 2026-10-06 on an M1: "ANGLE Metal Renderer: Apple M1" and "Apple GPU", 61 fps each —
 *                       what a window reads). A certification passes this way. Default: a window where a display exists.
 *          --headless   the bare headless shell: no window AND no GPU for Chromium (software) — a playtest's readings are then a
 *                       sandbox's, and a software run cannot certify. For a machine with no display and no GPU.
 *          --no-gpu     render in software on purpose (what a sandbox with no GPU does anyway)
 *
 * ONE SOURCE: this file holds no viewport, no floor and no threshold. Both commands open NotesMosaic's own run page — the same page, frames,
 * device emulation (desktop · phone upright · phone turned · two players in one room) and grading a certification uses — and read its
 * verdict. A playtest is that same run in playtest mode: it is never stamped on the game. Screenshots of every pass land in
 * ./notesmosaic-playtest/<timestamp>/. Node >= 18, one dependency: playwright.
 *
 * IT OPENS NOTESMOSAIC'S OWN RUN PAGES AND NOTHING ELSE (2026-10-05). A person can allow `node runner.mjs playtest …` and
 * `node runner.mjs certify …` once, for good, in their assistant's allow list (https://notesmosaic.com/developers/mcp#allow) — so whatever
 * follows those words must never send a browser anywhere else. A url on another site is refused before a browser starts (`ours`). */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

export const RUNNER_VERSION = '2026-11-21.1';

/* WEBGPU IS ON IN EVERY CHROMIUM THIS RUNNER LAUNCHES (2026-11-21, the owner: "We need to have our tests include the webgpu! It's already on the platforms for most
   phones and all"). The flags are three.js's own end-to-end test launch (mrdoob/three.js test/e2e/puppeteer.js, MIT: '--enable-unsafe-webgpu', '--enable-features=Vulkan',
   '--disable-vulkan-surface'). MEASURED on macOS 26.5, Playwright 1.60, Chromium 148: the headless SHELL with no flag has navigator.gpu and requestAdapter() = null (a WebGPU
   page boots to nothing); with --enable-unsafe-webgpu it gets a software adapter (google/swiftshader); the full browser (a window, or channel 'chromium' windowless)
   gets Metal (apple/metal-3) with or without them. --no-gpu (SwiftShader) gets an adapter only WITH the flag. One list, here; the laptop's local check reads it. */
export const WEBGPU_ARGS = ['--enable-unsafe-webgpu', '--enable-features=Vulkan', '--disable-vulkan-surface'];

/* WHAT THIS ENGINE GIVES A WEBGPU PAGE, said before the run (2026-11-21): Playwright's WebKit up to 1.60 (WebKit 26.4) has NO navigator.gpu; 1.65 (WebKit 27.2) has it and an
   adapter, painted inside the platform's sandboxed frame (measured, macOS 26.5). A page that needs WebGPU cannot be tested by a browser without it, so the engine is
   probed on one of NotesMosaic's own pages (a secure context: navigator.gpu is absent anywhere else) and the answer is said, never left for the verdict to guess. */
const ENGINE_GPU = new Map();
export async function probeWebgpu(browser, origin) {
  let ctx = null; let r = { webgpu: false, adapter: false, adapterInfo: null };
  try {
    ctx = await browser.newContext();
    const page = await ctx.newPage(); await page.goto(origin + '/api/health', { waitUntil: 'domcontentloaded', timeout: 20000 });
    r = await page.evaluate(async () => { const o = { webgpu: typeof navigator.gpu === 'object' && !!navigator.gpu, adapter: false, adapterInfo: null };
      if (o.webgpu) { try { const a = await navigator.gpu.requestAdapter(); o.adapter = !!a; if (a && a.info) o.adapterInfo = [a.info.vendor, a.info.architecture].filter(Boolean).join('/'); } catch (_e) { /* no adapter */ } } return o; });
  } catch (_e) { /* an unreachable page is probed nothing: said as unknown */ r = { webgpu: null, adapter: null, adapterInfo: null }; }
  finally { if (ctx && typeof ctx.close === 'function') await ctx.close().catch(() => {}); }
  return r;
}
/** A WEBGPU-ONLY PAGE ON AN ENGINE WITH NO WEBGPU IS NOT A PASS (2026-11-21): measured on prod, GPU Probe on Playwright 1.60's WebKit read "passed" while that engine could not show it. The engines whose
 *  probe found NO adapter, when the verdict names the page WebGPU-only (W-WEBGPU-ONLY): their pass is untested, and the summary says so instead of "passed". */
export function webgpuUntested(engineNames, gpuByEngine, findings) {
  const only = (findings || []).some((f) => f && f.code === 'W-WEBGPU-ONLY');
  return only ? engineNames.filter((e) => { const g = gpuByEngine.get ? gpuByEngine.get(e) : gpuByEngine[e]; return g && g.webgpu !== null && g.adapter === false; }) : [];
}
export function webgpuSaid(engine, g) {
  if (!g || g.webgpu == null) return null;
  if (g.adapter) return 'WebGPU: yes' + (g.adapterInfo ? ' (' + g.adapterInfo + ')' : '');
  if (engine === 'webkit') return 'WebGPU: NO in this WebKit (Playwright before 1.65 ships a WebKit without navigator.gpu; Safari 26+ has it). A page that needs WebGPU cannot be tested on this engine: `npm i --no-save playwright@latest` then `npx playwright install webkit`, and run again';
  return 'WebGPU: ' + (g.webgpu ? 'navigator.gpu is there but no adapter was given (a machine without a usable GPU)' : 'NO');
}
const ENGINES = ['chromium', 'webkit'];
/* a run is about a minute an engine (three passes, two players); three is the ceiling before the runner says the page never answered */
const RUN_TIMEOUT_MS = 3 * 60e3;

function parse(argv) {
  const o = { cmd: argv[0], url: argv[1], engines: ENGINES.slice(), headless: null, out: null, noGpu: false, noWindow: false };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--engines') o.engines = String(argv[++i] || '').split(',').map((e) => e.trim().toLowerCase()).filter((e) => ENGINES.includes(e));
    else if (argv[i] === '--headless') o.headless = true;
    else if (argv[i] === '--no-window') o.noWindow = true;
    else if (argv[i] === '--no-gpu') o.noGpu = true;
    else if (argv[i] === '--out') o.out = argv[++i];
  }
  return o;
}

/* the one site this runner opens: NotesMosaic — and this computer itself (a server someone runs here), or the origin NOTESMOSAIC_ORIGIN names */
export const HOME = 'https://notesmosaic.com';
export function ours(url) {
  let u; try { u = new URL(String(url)); } catch (_e) { return false; }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return false;
  if (u.username || u.password) return false;
  if (u.origin === HOME) return true;
  const named = String(process.env.NOTESMOSAIC_ORIGIN || '').trim().replace(/\/+$/, '');
  if (named && u.origin === named) return true;
  return u.hostname === '127.0.0.1' || u.hostname === 'localhost' || u.hostname === '[::1]';
}
function refuseElsewhere(url) {
  if (ours(url)) return;
  console.error('✖ this runner opens NotesMosaic\'s own run pages only (' + HOME + '/play/… or ' + HOME + '/certify/…) — not ' + String(url).slice(0, 120));
  process.exit(2);
}

function usage(code) {
  console.log('NotesMosaic runner ' + RUNNER_VERSION + '\n'
    + '  node runner.mjs playtest <play_link | playtest url> [--engines chromium,webkit] [--no-window] [--out dir]\n'
    + '  node runner.mjs certify  <certification url>       [--engines chromium,webkit] [--no-window]\n'
    + '  --no-window: nothing opens on the screen and the GPU still renders (a certification passes this way)\n'
    + 'playtest after every change (it never certifies); certify when the person wants the game live (then launch_game).');
  process.exit(code);
}

async function loadPlaywright() {
  try { return await import('playwright'); } catch (_e) {
    console.error('✖ playwright is not installed here — run these two, one at a time: npm i --no-save playwright   then   npx playwright install chromium webkit');
    process.exit(2);
  }
}

/** a headed browser where a display exists (the GPU renders the game); headless otherwise, and said */
function headlessFor(flag) {
  if (flag === true) return true;
  if (process.platform === 'darwin' || process.platform === 'win32') return false;
  return !process.env.DISPLAY && !process.env.WAYLAND_DISPLAY;
}

/** a play link → a playtest url minted by NotesMosaic for the version the link plays; a run url passes through */
async function runUrlFor(url, engines) {
  const u = new URL(url);
  if (/^\/certify\/nm_cert_/.test(u.pathname)) return { url: u.toString(), minted: null };
  const m = /^\/play\/([^/?#]+)/.exec(u.pathname);
  if (!m) throw new Error('give a play_link (…/play/<token>) or a run url (…/certify/nm_cert_…)');
  const r = await fetch(u.origin + '/api/simulation/play/' + m[1] + '/playtest', { method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ engines }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.url) throw new Error('NotesMosaic would not start the playtest (' + r.status + '): ' + (j.error || 'no url'));
  refuseElsewhere(j.url);
  return { url: j.url, minted: j };
}

/** what this runner launches an engine with (one place, walled): Chromium always with WebGPU on; --no-gpu adds SwiftShader (software GL and, with the flag, a software WebGPU adapter) */
export function launchOptions(engine, headless, noGpu, noWindow) {
  return Object.assign({ headless: !!headless || !!noWindow }, engine === 'chromium' ? { args: (noGpu ? ['--disable-gpu', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : []).concat(WEBGPU_ARGS) } : {});
}

/** open the run page in one engine, screenshot every pass, wait for the verdict the page records */
export async function runOnce(pw, engine, url, outDir, headless, noGpu, noWindow) {
  /* --no-gpu: Chromium renders through SwiftShader (its software GL) — WebGL still works, slowly; WebKit has no such switch */
  const opts = launchOptions(engine, headless, noGpu, noWindow);
  /* --no-window (2026-10-06, the owner: "not just a popup"): `headless` alone launches Chromium's HEADLESS SHELL, which renders in
     software (measured: SwiftShader — and a software run cannot certify). The FULL browser has a windowless mode of its own that
     renders exactly as its window does: `channel: 'chromium'`. WebKit's headless is already its full engine on the GPU. A Playwright
     too old to launch it that way is said, and the run opens a window as before — never a silent software run. */
  if (noWindow && engine === 'chromium' && !noGpu) opts.channel = 'chromium';
  let browser = null;
  try { browser = await pw[engine].launch(opts); }
  catch (e) {
    if (!opts.channel) throw e;
    console.log('ℹ this Playwright cannot run Chromium without a window on the GPU (' + String(e && e.message).split('\n')[0].slice(0, 120) + ') — opening a window instead. `npm i --no-save playwright@latest` then `npx playwright install chromium` brings it.');
    delete opts.channel; opts.headless = !!headless;
    browser = await pw[engine].launch(opts);
  }
  const consoleErrors = [];
  const gpu = await probeWebgpu(browser, new URL(url).origin); ENGINE_GPU.set(engine, gpu);
  const gpuLine = webgpuSaid(engine, gpu); if (gpuLine) console.log('  [' + engine + '] ' + gpuLine);
  /* A PICTURE OF A PASS IS ITS LAST SECOND, NEVER ITS FIRST INSTANT (2026-10-05). A cold agent ran a playtest with this runner, opened
     the picture named for the phone pass and reported, truthfully: "the only screenshot I looked at was a mid-run loading frame, so I
     haven't seen the game screen itself". Every picture was taken the moment a pass's label appeared — its frame not painted yet: a
     black phone. The page is now photographed every second and the picture kept under a pass's name is the last one before the NEXT
     label — the game on screen, having run. */
  let shot = 0; let last = ''; let lastShot = null;
  const keep = () => { if (!last || !lastShot) return; const name = engine + '-' + String(shot).padStart(2, '0') + '-' + last.replace(/[^a-z0-9]+/gi, '-').slice(0, 40).replace(/-+$/, '') + '.png';
    try { fs.writeFileSync(path.join(outDir, name), lastShot); } catch (_e) { /* a picture that cannot be written changes no verdict */ } };
  /* EACH PASS IN ITS OWN RENDERER (2026-11-20, DP301; Abyssal Garden). The run page's passes are frames of one page, so they share one renderer and one JS
     heap: the web pass's memory, let go but not yet collected, was counted against the phone pass (1364-1407 MB for a page that reads 507-522 cold). So
     this runner opens the run page once PER PASS (`?part=web|phone|mp`), each in a fresh browser context - a context never shares a renderer process with
     another - collects each part's partial report, joins them and posts the one report the page used to post. The renderer's process id is read over CDP
     (SystemInfo.getProcessInfo, the renderer that appeared when the part opened) and said in the result: `renderers`. A run page that does not know `part`
     runs everything itself and shows its verdict as before. */
  const cdp = engine === 'chromium' && typeof browser.newBrowserCDPSession === 'function' ? await browser.newBrowserCDPSession().catch(() => null) : null;
  /* the renderer process the GAME of this part runs in (its frame is sandboxed into a process of its own, so the run page's process is never the answer): the one whose
     CPU time rises while the game's frame spends 0.25 s in a loop of its own (SystemInfo.getProcessInfo lists processes, never which frame is in which) */
  const pagePid = async (page) => {
    if (!cdp) return null;
    const cpu = async () => { const m = {}; for (const x of ((await cdp.send('SystemInfo.getProcessInfo')).processInfo || [])) if (x.type === 'renderer') m[x.id] = Number(x.cpuTime) || 0; return m; };
    try {
      let fr = null; for (let i = 0; i < 40 && !fr; i++) { fr = page.frames().find((f) => /\/frame\?/.test(f.url())) || null; if (!fr) await page.waitForTimeout(200); }
      if (!fr) return null;
      const a = await cpu(); await fr.evaluate(() => { const t = Date.now(); while (Date.now() - t < 250) { /* busy */ } }); const b = await cpu();
      let best = null, gain = 0.1; for (const id of Object.keys(b)) { const d = b[id] - (a[id] || 0); if (d > gain) { gain = d; best = Number(id); } } return best;
    } catch (_e) { return null; }
  };
  const t0 = Date.now();
  async function onePart(part, first) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => consoleErrors.push(String(e && e.message || e).slice(0, 300)));
    const tp = Date.now();
    try {
      /* ?auto=1: the run page skips its 4 s "run in a small window" offer — nobody is there to answer it */
      const nav = await page.goto(url + (url.indexOf('?') < 0 ? '?auto=1' : '&auto=1') + '&part=' + part, { waitUntil: 'load' });
      /* A RUN THAT IS CLOSED SAYS SO AT ONCE (2026-10-04): the page answers 410 for a run that is answered or expired and 404 for an unknown
         one — and this loop waited six minutes for a verdict such a page can never give (an engine after a failed one cost 6 min of nothing). */
      const code = nav ? nav.status() : 0;
      if (code === 410 || code === 404) return { closed: { engine, status: code, verdict: null, closed: true, seconds: 0, pageErrors: consoleErrors,
        message: code === 410 ? 'this run is closed (answered or expired) — start a new one (playtest_game / certify_game)' : 'no such run — check the url' } };
      const pid = await pagePid(page);
      for (;;) {
        const state = await page.evaluate(() => ({ live: (document.getElementById('live') || {}).textContent || '', verdict: window.__nmVerdict || null, partial: window.__nmPartial || null })).catch(() => ({ live: '', verdict: null, partial: null }));
        if (state.live && state.live !== last) { keep(); last = state.live; lastShot = null; shot++; console.log('  [' + engine + '] ' + last); }
        if (state.partial || state.verdict) { keep(); if (state.verdict && !state.partial) await page.screenshot({ path: path.join(outDir, engine + '-verdict.png'), fullPage: true }).catch(() => {}); return { partial: state.partial, verdict: state.verdict, pid }; }
        lastShot = await page.screenshot({ fullPage: true }).catch(() => lastShot);
        if (Date.now() - tp > RUN_TIMEOUT_MS) return { timeout: true };
        await page.waitForTimeout(1000);
      }
    } finally { if (typeof ctx.close === 'function') await ctx.close().catch(() => {}); }
  }
  const noVerdict = () => ({ engine, status: 0, verdict: null, seconds: Math.round((Date.now() - t0) / 1000), message: 'no verdict in ' + Math.round(RUN_TIMEOUT_MS / 60e3) + ' minutes — keep the window open and the machine awake, or run it again', pageErrors: consoleErrors });
  try {
    const parts = []; const renderers = {};
    const web = await onePart('web', true);
    if (web.closed) return web.closed;
    if (web.timeout) return noVerdict();
    if (web.verdict && !web.partial) return { engine, ...web.verdict, seconds: Math.round((Date.now() - t0) / 1000), pageErrors: consoleErrors };   // a page that ignores `part` ran it all
    parts.push(web); renderers.web = web.pid;
    const report = Object.assign({}, web.partial);
    report.passes = Object.assign({}, web.partial.passes);
    const mpWanted = !!report.mpWanted; delete report.mpWanted;
    const desk = report.passes.desktop || {};
    if (!(desk.boot && desk.boot.ok)) {
      /* a boot that did not complete is not run again (the run page's own rule): the phone passes and the room are marked skipped */
      const why = 'the boot ' + (desk.boot && desk.boot.hung ? 'never reached a verdict' : 'failed') + ' in the web pass — the same page boots the same way here';
      report.passes.phonePortrait = { skipped: why }; report.passes.phoneLandscape = { skipped: why }; if (mpWanted) report.mp = { skipped: why };
    } else {
      const phone = await onePart('phone'); if (phone.timeout) return noVerdict(); parts.push(phone); renderers.phone = phone.pid;
      if (!phone.partial) return noVerdict();
      Object.assign(report.passes, phone.partial.passes);
      report.timing = { total_ms: (Number(report.timing && report.timing.total_ms) || 0) + (Number(phone.partial.timing && phone.partial.timing.total_ms) || 0) };
      if (mpWanted) {
        const mp = await onePart('mp'); if (mp.timeout) return noVerdict(); parts.push(mp); renderers.mp = mp.pid;
        if (mp.partial) { report.mp = mp.partial.mp; report.timing.total_ms += Number(mp.partial.timing && mp.partial.timing.total_ms) || 0; }
      }
    }
    const post = new URL(url); post.search = ''; post.hash = '';
    const res = await fetch(post.toString().replace(/\/$/, '') + '/report', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(report) });
    const j = await res.json().catch(() => ({}));
    return { engine, status: res.status, verdict: j.verdict || null, message: j.message || null, seconds: Math.round((Date.now() - t0) / 1000), pageErrors: consoleErrors, renderers };
  } finally { await browser.close().catch(() => {}); }
}

function summarize(r) {
  const v = r.verdict || {};
  /* the verdict carries EVERY engine's findings (one verdict across engines); this engine's row lists its own */
  const findings = (v.findings || []).filter((f) => !f.engine || f.engine === r.engine);
  return {
    engine: r.engine, webgpu: ENGINE_GPU.has(r.engine) ? webgpuSaid(r.engine, ENGINE_GPU.get(r.engine)) : undefined, recorded: !!r.verdict, passed: !!v.run_ok, playtest: !!v.playtest, seconds: r.seconds == null ? null : r.seconds,
    passes: Object.fromEntries(Object.entries(((v.engines || {})[r.engine] || {}).passes || v.passes || {}).map(([k, p]) => [k, { ok: p.ok, skipped: p.skipped || undefined, boot_ms: p.boot_ms, fps: p.fps, surface: p.surface,
      /* (2026-10-10) what a phone pass WEIGHED (megabytes the page asked a phone to hold): the log of a run says it, so a reader of the
         log alone can tell a weighed pass from one the probe did not weigh - the platform's record always had it */
      renderer: p.renderer || undefined, phone_graphics_mb: p.phone_graphics_mb == null ? undefined : p.phone_graphics_mb,
      /* (the same evening) and what it held as the phone was turned, turned back and turned again - a page that holds more at every turn shows here before it is a finding */
      phone_turned_again_mb: Array.isArray(p.phone_turned_again_mb) ? p.phone_turned_again_mb : undefined,
      a_saw: p.a_saw, b_saw: p.b_saw, a_heard: p.a_heard, b_heard: p.b_heard }])),
    would_fail: findings.filter((f) => f.severity === 'error').map((f) => ({ code: f.code, pass: f.pass || null, message: f.message, fix: f.fix || null })),
    /* a warning is said WITH its fix (2026-10-10): W-PHONE-HEAVY and W-GROWS-WHEN-TURNED name what to do, and a reader of this log alone had only what was wrong */
    warnings: findings.filter((f) => f.severity !== 'error').map((f) => ({ code: f.code, pass: f.pass || null, message: f.message, fix: f.fix || undefined })),
    renderers: r.renderers || undefined,
    message: r.message || null,
  };
}

async function main() {
  const o = parse(process.argv.slice(2));
  if (!o.cmd || !o.url || !['playtest', 'certify'].includes(o.cmd)) usage(o.cmd ? 2 : 0);
  if (!o.engines.length) o.engines = ENGINES.slice();
  refuseElsewhere(o.url);
  const pw = await loadPlaywright();
  const headless = headlessFor(o.headless);
  if (headless && !o.noWindow) console.log('ℹ headless: no display here — a game that needs the GPU may read slower than on a real screen');
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const outDir = path.resolve(o.out || path.join('notesmosaic-playtest', stamp));
  fs.mkdirSync(outDir, { recursive: true });

  let target = o.url;
  if (o.cmd === 'playtest') {
    const r = await runUrlFor(o.url, o.engines);
    target = r.url;
    if (r.minted) {
      console.log('NotesMosaic playtest of ' + r.minted.branch + ' @ ' + String(r.minted.commit || '').slice(0, 12) + (r.minted.multiplayer ? ' (two players)' : ''));
      for (const f of r.minted.check_errors || []) console.log('  static ✖ ' + f.code + ': ' + f.message + (f.fix ? ' → ' + (f.fix.text || f.fix) : ''));
    }
  } else if (!/\/certify\/nm_cert_/.test(target)) {
    console.error('✖ certify takes the certification url certify_game returned (…/certify/nm_cert_…)');
    process.exit(2);
  }

  const results = [];
  for (const engine of o.engines) {
    console.log((o.cmd === 'playtest' ? 'playtest' : 'certify') + ' · ' + engine + (o.noWindow ? ' (no window, on the GPU)' : headless ? ' (headless)' : ' (headed)'));
    results.push(await runOnce(pw, engine, target, outDir, headless, o.noGpu, o.noWindow));
  }
  const summary = { runner: RUNNER_VERSION, command: o.cmd, url: target, screenshots: outDir,
    look: 'each picture in `screenshots` is the run page in the LAST second of a pass — the game in its frame, having run. Open them before you say how it looks'
      + (o.cmd === 'playtest' ? '; get_playtest (the playtest_id playtest_game answered) also returns the game as the device itself captured it at the end of each pass' : ''),
    engines: results.map(summarize) };
  /* ONE VERDICT: a version that fails on ANY engine fails; `owed` is an engine that has not reported (never one that failed) */
  const lastV = (results.filter((r) => r.verdict).pop() || {}).verdict || {};
  const ranFailed = summary.engines.filter((e) => e.recorded && !e.passed).map((e) => e.engine);
  const notRecorded = summary.engines.filter((e) => !e.recorded).map((e) => e.engine);
  const untested = webgpuUntested(summary.engines.map((e) => e.engine), ENGINE_GPU, lastV.findings);
  summary.verdict = { result: ranFailed.length ? 'failed' : (notRecorded.length || (lastV.owed || []).length || untested.length) ? 'incomplete' : 'passed',
    failed_on: ranFailed, not_recorded: notRecorded, owed: lastV.owed || [], webgpu_not_tested_on: untested.length ? untested : undefined,
    webgpu_note: untested.length ? 'this page needs WebGPU and ' + untested.join(' and ') + ' here has none, so its pass says nothing about the game: `npm i --no-save playwright@latest`, `npx playwright install webkit` (Playwright 1.65+ ships a WebKit with WebGPU), run again' : undefined,
    rule: 'one engine failing fails the version on every engine; passed needs every engine recorded and passed' };
  if (o.cmd === 'playtest') {
    summary.note = 'a PLAYTEST — the same passes and floors as a certification; it never certifies. certify_game when the person wants it live.';
    summary.would_fail_certification = summary.engines.flatMap((e) => e.would_fail.map((f) => ({ engine: e.engine, ...f })))
      .concat(untested.map((e) => ({ engine: e, code: 'E-WEBGPU-NOT-TESTED', pass: null, message: 'a WebGPU page was not shown by ' + e + ' here: that engine has no WebGPU', fix: 'npm i --no-save playwright@latest, npx playwright install webkit, then run again' })))
      .concat(notRecorded.map((e) => ({ engine: e, code: 'E-RUN-NOT-RECORDED', pass: null, message: 'the ' + e + ' run recorded no verdict: ' + ((results.find((r) => r.engine === e) || {}).message || 'unknown'), fix: 'run it again and keep the window visible' })));
  } else {
    const last = results[results.length - 1] || {};
    summary.certified = !!(last.verdict && last.verdict.ok);
    summary.next = summary.certified ? 'launch_game' : 'get_certification, fix what the findings name, certify_game again';
  }
  console.log(JSON.stringify(summary, null, 2));
  if (o.cmd === 'playtest') {
    const fails = summary.would_fail_certification;
    console.log(fails.length ? '✖ ' + fails.length + ' thing(s) would fail certification' + (ranFailed.length ? ' (failed on ' + ranFailed.join(' + ') + ' — one engine failing fails the version)' : '') + ' — each has its fix above'
      : '✔ nothing would fail certification on ' + o.engines.join(' + ') + ' (a playtest never certifies)');
    process.exit(fails.length ? 1 : 0);
  }
  process.exit(summary.certified ? 0 : 1);
}

if (import.meta.url === 'file://' + path.resolve(process.argv[1] || '')) {
  main().catch((e) => { console.error('✖ ' + ((e && e.message) || e)); process.exit(1); });
}
void os;
