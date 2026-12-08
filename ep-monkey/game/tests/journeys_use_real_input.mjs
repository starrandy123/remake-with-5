#!/usr/bin/env node
// B7: a journey wall drives the game as a player does (page.touchscreen.tap, page.mouse.click, page.keyboard.press), never through a game internal
// that stands in for the input: g.restart(), g.tap(), g.press(), g.start(...). walls.mjs and look_walls.mjs are scanned; the scan reads the source of every wall.
// Left on purpose, and said: the deterministic ENGINE walls feed input RECORDS through the game's own input layer (g.reset / g.load / g.step / g.setPose / g.holdMo);
// film tools (tools/film*.mjs) are camera drivers, not walls, and keep g.press() for frame-clock capture; touch_hud draws the result card by hud.mode('result') only to
// measure its layout rectangle (a layout wall, not a journey).
// JOURNEY_PLANT=1 appends a planted call to the scanned text: the scan must then FAIL (the proof of red). Exit 0 = clean.
import fs from 'node:fs'; import path from 'node:path';
const dir = path.dirname(new URL(import.meta.url).pathname), BAD = /\b(?:g|__game|window\.__game|game|api)\.(restart|tap|press|start)\s*\(/g;
let text = ''; for (const f of ['walls.mjs', 'look_walls.mjs']) text += fs.readFileSync(path.join(dir, f), 'utf8') + '\n';
if (process.env.JOURNEY_PLANT) text += '\nawait page.evaluate(() => { const g = window.__game; g.restart(); });\n';
const hits = [], lines = text.split('\n'); lines.forEach((l, i) => { for (const m of l.matchAll(BAD)) if (!l.trim().startsWith('//')) hits.push({ line: i + 1, call: m[0] }); });
console.log(JSON.stringify({ check: 'journeys_use_real_input', plant: process.env.JOURNEY_PLANT ? 'restart' : '', pass: hits.length === 0, hits }));
process.exit(hits.length ? 1 : 0);
