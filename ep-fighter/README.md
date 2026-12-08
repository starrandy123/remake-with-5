# Knockoff Isle ("Can I remake this with 5%?" episode 3)

A platform fighter in the browser with the feel of Brawlhalla, wholly original: our own fighters **Wren** (fast, light) and **Hob** (slow, heavy), our own island stage, weapons, moves, effects and sounds. **No Brawlhalla assets, names or code.** Brawlhalla was watched and its public wiki read for mechanics and timing only (CLEANROOM.md); the footage itself is not in this repo.

Built by one Claude orchestrator (design and judging) and Sonnet builder agents, as a fork of the open-source [Ultimate Crashout](https://github.com/z-brenner/ultimatecrashout) (MIT code, CC0 originals). The whole episode, scouting included, measured about **4.65% of one week's Claude usage meter** (build session 3.85%, scout 0.80%): under 5%. How that was measured, and what it leaves out: RECEIPTS.md and PACK.md.

## Run it
Needs Node 20.19+ (or 22.12+).
```
cd game
npm ci
npm run dev        # vite; open the address it prints
```
A production build: `npm run build`, output in `game/dist/`. Run the walls (tests): `npm test`.

## Controls
- Player 1: A / D move, S down, W or Space jump, J light attack, K heavy attack, L dodge, H pick up / throw.
- Player 2: arrow keys, Comma (light), Period (heavy), Slash (dodge), M (pick up / throw).
- Phone: touch controls are painted on screen, upright and turned.
Each fighter fights unarmed, with the Cleaver or with the Mallet: 11 moves per state, 18 signature moves, a corkscrew recovery, ground pound, chase dodge, dash jump, weapon pickup, charged throw, disarm, 3 stocks, a CPU opponent.

## What 5% did not buy
Online play (rollback was too big on this base), wall jump (the island has no walls), the backdash, music, a person listening to the sounds, thumbs on a real phone.

## What is in this folder
- `game/`: the game, tracked files of commit 2b8254b (branch `knockoff-isle`). Upstream's LICENSE is kept with its copyright; our MIT line for our changes sits beside it. Vendored: ZzFX (MIT), three.js and Draco (MIT / Apache-2.0, see `game/public/assets/vendor/draco/`).
- `PACK.md` (the proof pack's own README), `PROMPTS.md` (the prompts, cleaned), `REPRODUCE.md`, `RECEIPTS.md`, `TOOLS.md`, `CREDITS.md` (one row per shipped asset), `CLEANROOM.md`.
- Left out on purpose: the verbatim prompt log (it holds local paths and ids), the raw usage-meter files, and all Brawlhalla footage and frames (copyrighted video, local only).

## Credits and licences
Code: MIT. Base: Ultimate Crashout and its fork source Super Bash Folds (MIT). Our art and sounds: CC0, made by code (Blender headless, Python, ZzFX). Full rows: CREDITS.md. The original game being remade, Brawlhalla (Blue Mammoth Games), is credited in the reel only.
Fixed 7 Dec: no more freeze on a platform's edge (standing used the body's centre, landing the feet), the Fight button and the results card fit a phone screen; a real-touch walk is in tests/journey.json.
