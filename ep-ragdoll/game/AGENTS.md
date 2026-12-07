# AGENTS.md: DUMMY RUN (ep-ragdoll/game)

You are working on **DUMMY RUN**, an original browser game: a crash-test dummy (DR-01) goes down a trap machine, "THE LONG WAY DOWN" (a launch plate, 11 giant steps, a sweeper, a hammer, a pop pad), on a Jolt Physics ragdoll. This file is the ONE source of this game's framework. Read it whole, then change only what the person asks.

## The rules (not negotiable)
- An original clean-room game. It remakes ONE feel (the trap-machine ragdoll of the Roblox game "Realistic Ragdoll Traps" by Complex Fun Studios). Credit that game by NAME only. Never copy its assets, names, music, text or code, and never add any footage or frame of it.
- Every mesh, texture and sound is made in code in this folder (canvas textures, three.js geometry, ZzFX). Do not add downloaded art, models or audio. A change that needs an asset: draw it in code.
- Keep `window.__MOSA_BOOT.ok = true` on the first painted frame (src/main.js). Never remove it: NotesMosaic's boot check reads it.
- Phones matter: keep it light (one canvas, no new heavy textures) and keep touch working (the HUD's red button is a real button).
- Change one thing at a time, boot it, look at the picture, then go on.

## The stack (pinned, vendored; fetch once)
| Piece | Version | Licence | Used for |
|---|---|---|---|
| three.js | 0.187.0 | MIT | render, bones, geometry |
| Jolt Physics (jolt-physics, WASM) | 1.1.1 | MIT | the bodies, traps and the Ragdoll |
| postprocessing (pmndrs) | 6.39.6 | Zlib | bloom, tone mapping, SMAA (src/render.js) |
| ZzFX | 1.4.0 | MIT | all sound, drawn in code (src/fx.js) |
| Lilita One font | n/a | SIL OFL 1.1 | HUD text |
Plain ES modules and an import map (index.html); no bundler, no npm install. The library code is not in git: run `sh fetch_vendor.sh` once in this folder (needs npm, curl, shasum; it checks every file against the hashes in ../RECEIPTS.md). `vendor/*/LICENSE.txt` ships.

## Run it
```
cd ep-ragdoll/game
sh fetch_vendor.sh                     # once
python3 -m http.server 8080
# open index.html on port 8080 of localhost ; Space / the red button = press, R = reset, S = slow-mo, J = joint view
```
Query switches (for tuning and checks): `?seed=N` `?plain=1` (fallback render) `?joints=1` `?film=1`; any number in src/layout.js written `Q('name', default)` can be overridden as `?name=value` for one load (try `?sd=520` for a faster sweeper).

## The chat copy is not the repo
The live build the chat door remixes holds the game's runtime files: `src/*.js`, `style.css`, `vendor/` (the libraries are already in it), `assets/`, `index.html` (not changeable from the chat). REPO ONLY, not in the chat copy: `fetch_vendor.sh`, `tests/walls.mjs` (the walls), `tools/`, `shots/`, and any README. From the chat there is no way to run the walls: the check there is `playtest_game` then `get_playtest` (a boot and a real device run); tell the person so, and run the walls only in a terminal.

## Check it (the game's own walls)
The walls open the real page in Chromium and WebKit and need Playwright from a folder you name:
```
PROVEN_STACK=/path/to/a/folder/with/node_modules/playwright node tests/walls.mjs            # clean: every wall GREEN
PROVEN_STACK=... node tests/walls.mjs --prove       # each planted defect must turn its wall RED
```
W1 the switch (0 bodies before the press, 11 dynamic after) . W2 joint limits hold . W3 traps hit . W4 no tunnelling . W5 boot + touch tap on the red button + no outside requests . W6 fps . W7 tumbles, not skates. Plants are query strings (`?plant=stiff|nolimits|notraps|thin|unbound|skate`). Quick check without Playwright: serve the folder, open index.html, and read `window.__MOSA_BOOT.ok` in the console (true) with no red errors.

## The file map: the ONE place each visible thing is built
| You see | Built in | Numbers in |
|---|---|---|
| The dummy DR-01 (bones, body parts, painted target chest, colours) | src/dummy.js `createDummy()`; colours `COLORS` (line 9) | |
| The ragdoll it becomes at the kick (11 bodies, 10 joints, limits) | src/ragdoll.js (`LIMBS` table) | built by `Run.kick()` in src/run.js |
| The stairs, plate, sweeper, hammer, pop pad, rails and their hidden colliders | src/stage.js `createStage(P)` | src/layout.js (`STEPS`, `PLATE`, `SWEEPER`, `HAMMER`, `POP`, `GROUND`) |
| How the stage looks (textures, sign "THE LONG WAY DOWN", trees, cones, boxes, fence) | src/dressing.js `dress()`; the sign is `sign()` | |
| Sky, sun, light, bloom, tone mapping | src/render.js | `SUN_DIR` |
| Camera (orbit, follow the pelvis, shake) | src/camera.js | |
| HUD: body chart (HEAD..R LEG), STABLE/CRITICAL, red button, RESET, SLOW MO, speech bubbles | src/hud.js; layout and colours in index.html (inline style) and style.css | |
| Dust, hit ring, thuds, the pop whump, camera trauma | src/fx.js | |
| One run: idle, press, 0.35 s flinch, THE KICK, tumble, rest; damage model; every speech line | src/run.js (`LINES`, `LAUNCH`) | src/layout.js `TIMING` |
| The Jolt world and its fixed 60 Hz step | src/physics.js | src/layout.js `PHYS` |
| The loop, input keys, boot signal, test hooks `window.__DR` | src/main.js | |
The trick to keep: before the press the dummy is bones animated by code with NO physics bodies; at the kick `new Ragdoll(...)` builds the Jolt ragdoll from the dummy's CURRENT pose and gives it the kick velocity. Wall W1 guards it.

## Three worked changes (each applied, booted, looked at, then reverted)
1. **A body: make the dummy blue.** src/dummy.js line 9: `body: 0xEFE8D8` becomes `body: 0x3FA9F5`. Boot: the dummy stood on the plate in blue with graphite joints, HUD and bubble unchanged, `__MOSA_BOOT.ok` true, no console errors.
2. **A stage piece: re-word the roadside sign.** src/dressing.js in `sign()`: `signTexture('THE LONG WAY DOWN')` becomes `signTexture('THE LONGER WAY DOWN')`. Boot: the sign over the stairs read THE LONGER WAY DOWN (the text drawn to a canvas texture; the long word fits tight in the frame).
3. **A trap: a faster sweeper.** src/layout.js `SWEEPER`: `Q('sd', 170)` becomes `Q('sd', 520)` (degrees per second). Boot, then press Space and wait 4 s: the dummy tumbled, the bubble read "WHEEEE... oh no.", the chart read CRITICAL, no errors. (Walls W3/W7 are tuned to the stock numbers: after a trap change run them and re-pick seeds or bars with a note, never loosen a bar silently.)
More ideas, same shape: `LINES` in src/run.js (what the dummy says), `LAUNCH` (kick strength), `STEPS.count` is NOT free (the colliders and the sign are placed for 11), `POP.size`, the HUD word "STABLE".

## Two doors to make it yours
**Chat door (claude.ai, the Claude app, ChatGPT): the person has no shell.** Use the NotesMosaic tools in this order: `remix_game {game_id: "4b71b67c-c345-4228-9f2f-eda5481bc881"}` (gives the person a private copy, credited to the original) → `read_game_files` on the copy for `["AGENTS.md"]` and the module you will change → `write_game_files` with the changed text file → `playtest_game` (omit engines; the run is inside the chat's panel) then `get_playtest` → `play_game` on the copy so the person plays it right there. The door works (it writes your text files into a NEW version of the person's private copy; the version the person plays is the newest). Two limits, say them plainly: (1) the build's own `index.html` cannot be changed from the chat (on an uploaded game that path is the platform's page), so changes go in the JS, CSS and data files: the HUD's chart, buttons and bubbles are styled in `style.css` and built in `src/hud.js`, so HUD changes from the chat go there; only the page background, the joint tag `#jvtag` and the plain-fallback `#plainhud` are styled in index.html's inline style, and from the chat you can override those from `style.css` with a more specific selector or `!important` (the page's inline style comes after the sheet); (2) the build's README.md is not reachable from the chat; AGENTS.md is. If `write_game_files` refuses a file, say what it said and offer the terminal door.
**Terminal door (Claude Code, Codex, Cursor, Gemini CLI):**
```
git clone --depth 1 https://github.com/starrandy123/remake-with-5 && cd remake-with-5/ep-ragdoll/game && claude
```
`.mcp.json` declares the NotesMosaic MCP (https://notesmosaic.com/mcp); approve it once and sign in. Then: make the change here, run `sh fetch_vendor.sh` and the checks above, then publish through NotesMosaic: `remix_game {game_id: "4b71b67c-c345-4228-9f2f-eda5481bc881"}` first (so the copy is the person's and credited), then `get_runtime` (one script does uploads) or `begin_bundle_upload {game_id: <the copy>}` with this folder's files (vendor files included, `node_modules` none), then `playtest_game` with `engines: ["chromium","webkit"]`, run the `run_it_here` lines it returns, `get_playtest`, and hand back the `play_link`. Do not publish publicly unless the person asks (`check_game`, `certify_game`, `launch_game`, `publish_game`, and rights.json: this game is original).
Game ids of the series (all published on NotesMosaic): DUMMY RUN 4b71b67c-c345-4228-9f2f-eda5481bc881 (this), Knockoff Isle 5c1a8abc-f338-4b78-a3bb-14a2436cd926, Long Shot Ranch 93334bfc-f847-46bd-9c28-6bd69e45e521.

## Do not
Do not weaken a wall to make it pass. Do not add a network request (W5 fails on any request outside this folder). Do not call `Math.random` in the simulation (seeds make runs repeatable). Do not commit `vendor/**/*.js` or `assets/`.
