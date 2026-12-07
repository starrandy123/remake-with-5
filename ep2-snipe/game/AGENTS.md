# AGENTS.md: Long Shot Ranch (ep2-snipe/game)

You are working on **Long Shot Ranch**, an original browser game: from a voxel canyon you drag to aim, zoom, shoot an animal, it bursts into studded cubes and becomes a capsule that rolls its odds (BIG to GIANT) and pops into a pet that walks into your back-yard pen and earns money. This file is the ONE source of this game's framework. Read it whole, then change only what the person asks.

## The rules (not negotiable)
- An original clean-room game. It remakes ONE feel (the sniping loop of "Snipe For Animals" by Marde Studios). Credit that game by NAME only. Never use its assets, names, music, text or code; never add footage or frames of it. The look is ours: studded cubes, a canyon of brick walls, our own rancher, animals and rifle.
- Meshes are Forma OUTPUT (`public/*.glb`). Forma itself (GPL-3.0-or-later) is a tool and is NOT in this repo. To change a mesh, edit it in a mesh tool of your choice and keep its filename, or build the shape from three.js geometry in code; keep it light (phones).
- Keep `window.__MOSA_BOOT.ok = true` after the first rendered frame (src/main.js): NotesMosaic's boot check reads it.
- Phones matter: touch aim by dragging, the ZOOM and SHOOT buttons are real buttons. Keep draw calls low (instanced cubes).
- Nothing uses `Math.random` in the simulation: use `mulberry32` from src/rng.js (seeded), so runs repeat.
- Change one thing at a time, build, look at the picture, then go on.

## The stack (pinned)
| Piece | Version | Licence | Used for |
|---|---|---|---|
| three.js | 0.187.0 | MIT | everything drawn (src/*) |
| Vite | 6.4.6 | MIT | dev server and build |
| Forma output meshes | forma-3d 0.4.5 (tool, not shipped) | outputs are ours | `public/*.glb` (18) + `capsule_*.vox.json` (2) |
| Lilita One font | n/a | SIL OFL 1.1 | all text (`assets/fonts`, OFL.txt beside it; chat copy: `assets/LilitaOne-Regular.ttf`) |
Lockfile: package-lock.json (repo only). Install with `npm ci --ignore-scripts`.

## Run it
```
cd ep2-snipe/game
npm ci --ignore-scripts
npm run dev          # vite on http://localhost:5291/   (index.html = the playable game; stage.html = the shot-catch-reveal beat on its own)
npm run build        # dist/ ; preview with: npm run preview
```
Play: drag to aim, wheel/Z/the ZOOM button to zoom, Space or SHOOT to fire at the animal under the crosshair. Farther than the RANGE LIMIT marker is refused. `?film=1` = a deterministic clock (`window.__step(dt)` advances it).

## The chat copy is not the repo
The live build the chat door remixes is a readable vite build. Only our own `src/*.js` modules are unminified there (animals, assets, banner, blast, catch, config, debris, hud, labels, main, pen, play, reveal, rng, shot, sim, sky, world, yard); three.js is minified. The upload refuses a `node_modules` folder, so the library is vendored. The repo paths stay true for the terminal; where the chat copy differs, the file map gives both ("chat copy: ..."):
- `src/style.css` (repo) is `assets/src/style.css` in the chat copy (index.html links `./assets/src/style.css`).
- three.js: `node_modules/three/` in the repo (npm), `vendor/three/build/` in the chat copy (minified: never edit it).
- `palette.json` (repo) is `palette.json.js` at the ROOT of the chat copy, shaped `const colors = {"floor_a":"#36cf09", ...}; export { colors, P as default }`. To recolour the game from the chat, edit the hex strings in that module (e.g. `floor_a`).
- Meshes: `public/*.glb` and `public/capsule_*.vox.json` (repo) sit at the site root in the chat copy (`die.glb`, `rancher.glb`, `rifle.glb`, `animal_*.glb`, `capsule_*.vox.json`).
- Font: `assets/fonts/LilitaOne-Regular.ttf` (repo) is `assets/LilitaOne-Regular.ttf` in the chat copy.
- REPO ONLY, not in the chat copy: vite.config.mjs, package.json, package-lock.json, .gitignore, stage.html, src/world.1d.js (an old variant nothing imports).
- `index.html` cannot be changed from the chat (see the chat door).

## Check it
This game ships no wall suite. Its check is: (1) `npm run build` exits 0; (2) load the page (dev or `preview`) and read in the console `window.__READY === true`, `window.__MOSA_BOOT.ok` true when the platform defines it, `window.__ERROR` undefined, and `window.__missing` an empty list (no mesh failed to load); (3) look at the first frame: banner, crosshair, RANGE and money counters, animals in the canyon. Do all three after every change.

## The file map: the ONE place each visible thing is built
| You see | Built in |
|---|---|
| Canyon floor (studded tiles), brick cliffs with grass caps, trees, fence, the RANGE LIMIT marker | src/world.js `buildWorld()`; sizes in src/config.js `CANYON` (`halfWidth`, `length`, `zone2`, `zone3`, `rangeMarker`) |
| Camera (eye height, yaw, pitch, fov) and fog | src/config.js `CAMERA`, `FOG`; aim/zoom drag handling in src/play.js |
| Sky and clouds | src/sky.js; all colours in palette.json (chat copy: `palette.json.js`) |
| Which animals stand where, their zone and label (COMMON) | src/sim.js (the `[kind, x, z, rx, rz, label]` list at the top) |
| Animal bodies, walking, speed | src/animals.js (`SPECIES` table: speed and stride, `buildTemplate`); meshes `public/animal_*.glb` (chat copy: site root, `animal_*.glb`) |
| Name tags and triangles over animals | src/labels.js |
| The HUD (banner "TAKE THE SHOT!", RANGE and money counters, ZOOM, SHOOT) | index.html (markup; terminal only) + src/style.css (chat copy: `assets/src/style.css`) + src/hud.js + src/banner.js |
| The shot: slash, streak, camera kick, letterbox | src/shot.js |
| The blast moment: rancher firing, speed wedges, claw vortex, LUCK banner, the die landing | src/blast.js (meshes `public/rancher.glb`, `public/die.glb`, `public/rifle.glb`; chat copy: site root, `rancher.glb`, `die.glb`, `rifle.glb`) |
| The catch: white flash, swell, 24 cubes | src/catch.js, cubes in src/debris.js |
| The capsule reveal: drop, odds roll, size word, confetti, pop | src/reveal.js; the odds `ODDS`, `SIZE_OF`, `MULT` in src/play.js |
| The back-yard pen, pets, money ticking by `RATE` | src/pen.js, src/yard.js; `RATE`, `RECOLOUR` in src/play.js |
| The playable loop (aim, fire, the whole beat) | src/play.js `attachPlay()`, hooked from src/main.js |
| Boot and the render loop; hooks `window.__step`, `__sim`, `__setCam` | src/main.js (index.html) and src/stage.js (stage.html, repo only) |
src/world.1d.js is an older variant of the world that nothing imports (repo only, not in the chat copy).

## Three worked changes (each applied, built and loaded, looked at, then reverted)
1. **A body: a cow in the near field.** src/sim.js: `['chick', 3.7, -10.5, 0.5, 0.8, 'COMMON']` becomes `['cow', 3.7, -10.5, 0.5, 0.8, 'COMMON']`. Load: a black-and-white cow stood in the middle distance where the chick was, `__READY` true, no console errors.
2. **A stage piece: a narrower canyon.** src/config.js `CANYON`: `halfWidth: 6` becomes `halfWidth: 3.5`. Load: the cliffs closed in to a tight lane, the banner, crosshair, counters and the animals still drawn, no errors (I did not fire a shot in this one).
3. **A HUD line: change the banner (terminal only: it edits index.html).** index.html: `<div id="banner">TAKE THE SHOT!</div>` becomes `STEADY NOW!`. Load: the banner at the top read STEADY NOW! in Lilita One, nothing else moved.
More ideas, same shape: `ODDS` and `RATE` in src/play.js (what the capsule rolls and what pets earn), the `SPECIES` table in src/animals.js, `RECOLOUR` for new pet colours, the palette in palette.json (chat copy: `palette.json.js`).

## Two doors to make it yours
**Chat door (claude.ai, the Claude app, ChatGPT): the person has no shell.** Use the NotesMosaic tools in this order: `remix_game {game_id: "93334bfc-f847-46bd-9c28-6bd69e45e521"}` (a private copy, credited to the original) → `read_game_files` on the copy for `["AGENTS.md"]` and the file to change → `write_game_files` with the changed text file → `playtest_game` (omit engines; it runs inside the chat panel), then `get_playtest` → `play_game` on the copy so the person plays it right there. The door works (it writes your text files into a NEW version of the person's private copy; the version the person plays is the newest). Two limits, say them plainly: (1) the build's own `index.html` cannot be changed from the chat (on an uploaded game that path is the platform's page), so changes go in the JS, CSS and data files (the HUD is styled in `src/style.css`, chat copy `assets/src/style.css`, and driven from `src/hud.js` and `src/banner.js`; the banner's words and the counters' markup are in index.html, so changing those is terminal-only); (2) the build's README.md is not reachable from the chat; AGENTS.md is. If `write_game_files` refuses a file, say what it said and offer the terminal door.
**Terminal door (Claude Code, Codex, Cursor, Gemini CLI):**
```
git clone --depth 1 https://github.com/starrandy123/remake-with-5 && cd remake-with-5/ep2-snipe/game && claude
```
`.mcp.json` declares the NotesMosaic MCP (https://notesmosaic.com/mcp); approve it once and sign in. Make the change, run the checks above, `npm run build`, then publish through NotesMosaic: `remix_game {game_id: "93334bfc-f847-46bd-9c28-6bd69e45e521"}` first (so the copy is the person's and credited), then `get_runtime` or `begin_bundle_upload {game_id: <the copy>}` with the contents of `dist/`, then `playtest_game` with `engines: ["chromium","webkit"]`, run the `run_it_here` lines, `get_playtest`, and hand back the `play_link`. Do not publish publicly unless the person asks (`check_game`, `certify_game`, `launch_game`, `publish_game`; rights.json: this game is original).
Series ids on NotesMosaic: Long Shot Ranch 93334bfc-f847-46bd-9c28-6bd69e45e521 (this), DUMMY RUN 4b71b67c-c345-4228-9f2f-eda5481bc881, Knockoff Isle 5c1a8abc-f338-4b78-a3bb-14a2436cd926.

## Do not
Do not add a network request (everything loads from this folder). Do not commit `node_modules/`, `dist/` or `.vite-cache/`. Do not add Forma or any GPL code to this folder.
