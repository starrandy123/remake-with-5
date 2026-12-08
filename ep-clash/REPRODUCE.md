# REPRODUCE: the steps and the commands, in order

This mirrors what we did. It has not been run by anyone else. The cleaned prompt for each step is in PROMPTS.md (P-numbers below). Roles: one orchestrator Claude (Opus 5.5: designs, briefs, reads every result at full size, sends specific corrections, never builds) and Sonnet 5.5 builder agents (one or two at a time). Commands run from the episode folder `<EP>` = `remake-with-5/ep-clash` unless a line says `game/`. Node 26 was used. Playwright is not in package.json: the tools find it with `createRequire('<a folder that has it>')('playwright')`; point that path at your own install (`npm i playwright` somewhere, then `npx playwright install chromium webkit`). The vite config's dev server is on port 5291.

## The method in four rules
1. Research before code, on every piece: the closest open-source tool for each job, the real footage, the public rules. Where no open base exists (there is none for this genre, said on screen), write the part ourselves from the nearest sources, say so, and keep a clean room.
2. Every rule is a test planted red (shown failing on a deliberate source edit) and then green. No next piece while one is red. A screenshot judged by eye is never the test; the orchestrator also reads the picture at full size, and the verdict is its eye.
3. The orchestrator sends specific corrections ("the palisade reads as mushrooms: pointed stakes, two thin rope lines"), never "make it better", and at most two rounds per piece.
4. A builder owns files. When two build at once, each has its own folders and the sim's event list is the contract between them.

## Step 0. Scout, then the design (P0)
No command. Write `DESIGN.md` before any builder: the experience in one sentence, the first five seconds, the journey, the art direction (the palette as one list of hex values), the models with parts in BUILD ORDER, the technical approach with a proven source for every piece, our numbers, the base, the walls, what to capture, what is not bought, the bar. Write the meter reading down (`meter/`), claim the day's share, set the kill points on the episode total.

## Step 1. Install (the pins)
```
cd <EP>
npm install --ignore-scripts          # three 0.187.0, three.quarks 0.18.0, zzfx 1.4.0, @three.ez/instanced-mesh 0.3.16 (dropped, see TOOLS), vite 6.4.6
```
Vendored with their licences in `vendor/`: easystarjs 0.4.4 (npm pack, checked for install scripts, bundled into `vendor/easystarjs/easystar.mjs`), three.quarks, zzfx, instanced-mesh, the font. Forma is installed apart, once (`npm i forma-3d@0.4.5` in a folder of its own, with a `forma.sh` that runs `node node_modules/forma-3d/bin/forma.mjs "$@"`); `tools/build_forma.py` expects it at `../ep2_snipe/forma/forma.sh`, so edit the `FORMA` line to your install.

## Step 2. Read the footage, looking only (P1)
Done by a Sonnet agent with Playwright on the watch page (pause, `currentTime`, wait for `seeked`, screenshot the video element). Output is `research/REFERENCE_READ.md`, `research/frames/`, `research/IMPACT_SHEET.png`, `research/ORIGINAL_BRAND_COLOURS.json`. No downloads. The beat table's frame counts become the feel numbers in `game/src/feel.js`.

## Step 3. The sim and the sim walls (P2)
```
node tools/make_base.mjs               # sim/base.json from the coordinates (the layout IS the design)
node tools/make_replays.mjs            # sim/replays/demo_raid.json and naive_spread.json
node --test tests/                     # 46 tests
node tools/run_replay.mjs sim/replays/demo_raid.json       # 3 stars, 100%, hash 00315b0d40e768ca
node tools/perf.mjs                    # step time with 52 raiders
node tools/prove.mjs --prove           # W1-W12, B1, E1, R1: each RED on a planted source edit, then GREEN. Rewrites reel/capture/C6_prove.jsonl
node tools/prove.mjs --card            # regenerates REQUIREMENTS.md (the plain-word cards)
```
The plants are real edits to a temp copy (Math.random into the step, the dead-zone check removed, the keg multiplier set to 1, ...), never flags in shipping code.

## Step 4. The Forma models (P3)
```
python3 tools/build_forma.py           # every forma/src/*.forma: header + body -> forma/assets, then forma eval --strict --critique --scene -> forma/out/<name>.glb
python3 tools/make_pivots.py           # forma/out/pivots.json (build order, pivots, bbox, tris)
python3 tools/make_credits.py          # the models section of CREDITS.md
bash tools/shoot_assets.sh             # per-asset front/side/top looks
node tools/shot.mjs "set=buildings" forma/LINEUP.png 1920 1080     # the lineups the lead reads at full size (sets: buildings, troops, ...)
node tools/a1_census.mjs               # wall A1
node tools/a1_prove.mjs                # A1 RED on an off-palette colour and on an unlisted GLB, then GREEN (appends to the record)
```
Read LINEUP.png and LINEUP_troops.png at full size before moving on; send one correction round; close the pack.

## Step 5. The game (P4, P5)
```
cd game && npx vite build              # static dist/, relative paths (1.7 MB). The dev server: npx vite (root config serves /game/index.html and /film/*.html)
cd ..
node tools/game_walls.mjs --prove      # G1 G2 G3 X1 C1: each RED on a real source edit, then GREEN. Appends to the record
node tools/pulse_wall.mjs --prove      # H1: the hit pulse keeps the building's own colour
```
Dev URL parameters: `?replay=demo_raid|naive_spread`, `?seed=`, `?debug=paths`, `?hud=0`, `?zoom= &tx= &tz=`, `?manual=1` (the manual clock: `window.__advance(n)` steps a fixed 1/60 s a frame). Every feel number is in `game/src/feel.js`.

## Step 6. The stretch: your harbour, a friend's raid (P8)
```
node tools/stretch_walls.mjs --prove   # S-L1 S-L2 S-R1 S-R2, each RED on a plant, then GREEN. Appends to the record
node ship/stretch_live_check.mjs       # the owner and a visitor with no account; every session marked mosa-check-
```
Built as new files (`game/src/harbour.js`, `store.js`, `raids.js`, `layout.js`), the bridge's documented calls only (`createAppBridge`, `app.upsert/insert/list`, `app.save()`, `app.load()`), with an in-memory stub for walls.

## Step 7. All the walls in ONE order
```
node tools/prove_all.mjs
```
`prove.mjs` rewrites the record from scratch, so the order matters. prove_all.mjs runs, in order: `prove.mjs --prove`, `a1_prove.mjs`, `game_walls.mjs --prove`, `stretch_walls.mjs --prove`, `pulse_wall.mjs --prove`, then reads `reel/capture/C6_prove.jsonl` and fails unless every line is red then green. (If your copy has no prove_all.mjs, run those five commands by hand in that order.) Expected record: 38 walls (the five commands include the feel walls F1a-F1j and the browser walls G1-G4, X1, C1). Then `node --test tests/`.

## Step 8. The film pages and the captures (P4, P5, P7)
```
node tools/film_capture.mjs assemble out/assemble --w 1080 --h 1920 --from 0 --to 300        # C3: the village assembling, on the manual clock
node tools/film_capture.mjs paths    out/paths    --replay demo_raid --from 0 --to 600        # C4: paths and target lines
node tools/film_capture.mjs replay   out/replay   --replay demo_raid --cam wide --from 0 --to 300
node tools/find_stretch.mjs --write    # searches a stored raid for an 8 s window holding all four beats in one 14-tile box; writes sim/replays/stretch.json if the raid has none
node tools/c8_capture.mjs all          # C8: stretch (4 cameras + mp4), pairs, compose (side-by-sides against the credited screenshots)
node tools/c9_capture.mjs              # C9: the stretch's build view, refusal, list and WATCH, 1080x1920 and 1920x1080
```
Every capture runs on the manual clock from a stored replay, so the film can re-render the same raid at 4K from any angle. mp4s are ffmpeg (libx264, crf 16, yuv420p, 30 fps) from our own PNG frames. The index for the filming session is `reel/capture/CAPTURE.md`.

## Step 9. Ship PRIVATE, weigh the phone, walk the touch controls (P6, P9)
Through NotesMosaic's MCP tools (`get_rules`, `begin_bundle_upload`/`finish_bundle_upload`, `playtest_game`, `get_playtest`); never `certify_game`, `launch_game` or `publish_game` without the owner's word. In `ship/`:
```
node runner.mjs ...                    # the platform's own runner (curl -fsSL https://notesmosaic.com/mcp/runner.mjs -o runner.mjs; npm i --no-save playwright): Chromium and WebKit, upright, turned, turned back
node touch_walk.mjs                    # tap to start, tap lands, hold-drag line, pan, pinch; both engines, both orientations
node stretch_touch_walk.mjs            # the harbour view's walk (lift, drop, refusal, pan, pinch, save, raid, row)
```
Plant first: the walk was red on a build with a defect (20 of 24 failing), then green on the real one. P1 ceiling 192 MB.

## Step 10. Write this pack, last
`proof/` and `reel/capture/CAPTURE.md`, with no code changed, and the meter read once at the end.

## What to keep from this, if you copy it
Kill points on the episode total in the brief. A meter reading written at the start and read once at the end. One orchestrator, one or two builders at a time. Read each result at full size and send numbered corrections. When a wall finds the build's defect (the TAP TO START card did nothing; the hit pulse turned rust roofs pink; the dust read as a crater), fix the root and add the wall.
