#!/usr/bin/env node
// Ad-hoc probe: node tools/probe.mjs "<async js body; g = window.__game; return value is printed>" [--query a=b] [--plant x]
import path from 'node:path'; import { pw, serve } from './_env.mjs';
const argv = process.argv.slice(2), body = argv[0]; const opt = (k, d = '') => { const i = argv.indexOf('--' + k); return i < 0 ? d : argv[i + 1]; };
const GAME = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const { server, url } = await serve(GAME);
const browser = await pw.chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
const page = await (await browser.newContext({ viewport: { width: +opt('w', 540), height: +opt('h', 960) } })).newPage(); page.on('pageerror', (e) => console.log('pageerror', e.message)); page.on('console', (m) => { if (m.type() === 'error') console.log('console.error', m.text()); else if (m.text().startsWith('DBG')) console.log(m.text()); });
if (opt('nav')) await page.addInitScript(`window.__NAV=${opt('nav')}`);
await page.goto(url + 'index.html?test=1' + (opt('plant') ? '&plant=' + opt('plant') : '') + (opt('query') ? '&' + opt('query') : ''));
await page.waitForFunction(() => window.__gameReady, null, { timeout: 30000 });
const r = await page.evaluate(`(async()=>{const g=window.__game;${body}})()`); console.log(JSON.stringify(r)); await browser.close(); server.close();
