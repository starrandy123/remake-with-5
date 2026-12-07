# AGENTS.md: Knockoff Isle (ep-fighter/game)

You are working on **Knockoff Isle**, an original browser platform fighter: two fighters (Wren, fast and light; Hob, slow and heavy), one island stage, weapons (Cleaver, Mallet), stocks, a CPU opponent. It is a fork of the open-source Ultimate Crashout (MIT) with our own art, sounds and feel. This file is the ONE source of this game's framework. Read it whole, then change only what the person asks.

## The rules (not negotiable)
- An original clean-room game. It remakes ONE feel (the platform-fighter feel of Brawlhalla), from public facts only (the wiki's mechanics and timings, each number with its source in `src/game/feel.json`). Credit that game by NAME only. Never add its assets, names, characters, music, text or code, nor any footage or frame of it. Read `../CLEANROOM.md` before adding a number from outside.
- Art and sound are ours and CC0 (`rights.json`, `../CREDITS.md`): no downloaded art, no AI-generated art or audio. Sounds are ZzFX parameter rows (`src/game/sfxBank.ts`). A new asset needs a row in `../CREDITS.md` with its licence.
- Prefer DATA over engine edits: a fighter, a stage, a weapon, a rule number or an effect is JSON. Change `src/game/engine.ts` only when no data field can do it.
- Keep the boot signal: `window.__MOSA_BOOT.ok` goes true on the first painted frame of the title or a match (`src/main.ts`). NotesMosaic's boot check reads it.
- Phones matter: touch controls are painted on screen (`src/ui/touchControls.ts`); keep the performance budget (`npm run build` enforces it).
- Never "make the tests pass" by weakening or deleting a test, or by editing an expectation to match a bug. Fix the cause. If a test reads data you changed on purpose, change the data and say so.

## The stack (pinned in package-lock.json)
| Piece | Version | Licence | Used for |
|---|---|---|---|
| three.js | 0.185.1 | MIT | the stage and effects renderer (`src/game/threeStageRenderer.ts`) |
| Vite | 8.3.4 | MIT | dev server and build |
| TypeScript | 7.0.2 | Apache-2.0 | `tsc --noEmit` in the build |
| Vitest / happy-dom | 4.1.x / 21.x | MIT | the tests |
| Playwright | 1.56.1 | Apache-2.0 | `e2e/` only |
| ZzFX (vendored) | 2.29 | MIT | all sound (`src/game/vendor/zzfx/`) |
| Draco (vendored) | n/a | Apache-2.0 | `public/assets/vendor/draco/` |
| Ultimate Crashout (the base) | upstream commits in `../CREDITS.md` | MIT code, CC0 originals | the engine and the content-pack system |
Needs Node 20.19+ or 22.12+.

## Run it
```
cd ep-fighter/game
npm ci --ignore-scripts
npm run dev          # vite; open the address it prints. content:build runs first
npm run build        # content:build, public-source check, tsc, vite build, performance budget, public-dist check (dist/)
```
Into a fight, alone, in three presses: on the title press Enter (or tap), Play (Enter) makes P2 the CPU (the other fighter) and opens the select, Fight! (Enter on the chosen fighter, or the Fight button) starts at once. P1: A/D move, W or Space jump, J light, K heavy, L dodge, H pick up / throw. Switch P2 to Human on the select for two players (arrows, Comma, Period, Slash, M).

## The chat copy is not the repo
The live build the chat door remixes is the game's own vite build, readable: `minify` off, one output file per source module, so our code is unminified. Differences:
- There is NO `content:build` step and no JSON loader. A `.json` import is a JS module named `<name>.json.js`; the generated registries are plain JS (`src/game/generated/openFighterRegistry.js` and `src/game/generated/openStageRegistry.js`). In the chat you edit THOSE built files directly (the terminal edits fighter.json or stage.json and rebuilds; the next repo rebuild overwrites the registry, so keep the two in step). Keep each file's `export` line and its default object.
- Fighters: `src/game/generated/openFighterRegistry.js` holds `OPEN_FIGHTER_IDS_BY_ORDER` and `OPEN_FIGHTER_PACKS = [{...},{...}]` (Wren, then Hob), with the same keys as fighter.json.
- Stages: `src/game/generated/openStageRegistry.js` holds `OPEN_STAGE_IDS`, `DEFAULT_STAGE_ID` and `OPEN_STAGE_PACKS`; its pictures come from `stages/isle/assets/*_url.js` (each wraps a file's URL).
- Rules: `src/game/feel.json.js` holds inline vars (`match` holds stocks and the time limit). Every number is `{ "value": N }`; the build strips the `source` and `_*` keys. Weapons: `src/game/weapons.json.js`. Effects and colours: `src/game/vfx.json.js`. Stage parallax: `src/game/stageScene.json.js`. Art markers: `src/game/packArtMarkers.generated.json.js`.
- WARNING, JSON STRINGS: `src/game/weaponMoves.generated.json.js` and `src/game/packFrames.generated.json.js` hold `JSON.parse("{...}")` of an escaped string. Do not hand-edit them in the chat. To change a move from the chat, change the numbers in the pack (`OPEN_FIGHTER_PACKS`) instead, or parse, change and rewrite the whole string. In the terminal: edit fighter.json, then `node scripts/build_moves.mjs`. `packFrames` is matched to the sprite sheets and changes only with the art.
- CSS: one stylesheet named `styles-` plus a hash, in `assets/src/` (chat copy: `assets/src/styles-*.css`); the hash changes with every build, so list that folder to find it, never assume the name.
- three.js and its loaders are under `vendor/`, minified: never edit them.
- REPO ONLY, not in the chat copy: package.json, package-lock.json, vite configs, `scripts/`, tests and `e2e/`, `fighters/*/sprites/` sources (the pictures are webp files under `assets/characters/open/`), `src/game/artManifest.generated.json`, `src/game/stageV2Manifest.generated.json`, KNOCKOFF.md and the other docs. `index.html` and README cannot be changed or read from the chat.

## Check it
- `npm run build` must exit 0 (it includes `tsc`, the performance budget and the public-asset boundary).
- Content checks: `npm run content:build` (regenerates the registries from the packs, must stay green), `npm run fighter:check`, `npm run stage:check`.
- Tests: `npx vitest run src/game/roster.test.ts src/game/content.test.ts src/game/publicContent.test.ts` is the quick content check (seconds). The whole green subset: `npx vitest run --exclude src/game/characterAssets.test.ts --exclude src/game/engine.test.ts --exclude src/game/matchStats.test.ts --exclude src/rules/r3_art.test.ts --exclude src/rules/r3_run.test.ts --exclude src/rules/r4_stage.test.ts --exclude src/ui/testLab.test.ts` (68 files, 418 tests, about 2 minutes). One of my runs of it showed 14 timing-flavoured failures that were gone on the next run: if a file fails, rerun that file alone before believing it.
- Be plain about what is red: a fresh clone's full `npx vitest run` fails 21 tests in those seven files (owed, not triaged; `KNOCKOFF.md` says 36 from before the pipeline fix). They read round-6 data (testLab slot counts 50 vs 52, a jab hitbox and others). Do not "fix" them by editing expectations; compare your change against a clean run and report any NEW failure.
- Walls not shipped here: the INGAME wall (a match starts within three presses against the CPU, in Chromium and WebKit, in the panel's frame) lives in the working repo, not in this folder. The check here is to boot into a fight yourself: dev server, title, Enter x3, wait for the fight (`document.querySelector('[data-screen]').dataset.screen === 'gameplay'`), read `window.__ULTIMATE_CRASHOUT__.getSnapshot()` (fighters, positions, `percent`, `stocks`, `size`) and look at the picture.

## The file map: the ONE place each visible thing is built
| You see | Built in |
|---|---|
| A fighter's stats and identity (weight, run, jump, gravity, specials, colours) | fighters/wren/fighter.json, fighters/hob/fighter.json (schema: fighters/fighter.schema.json); chat copy: `src/game/generated/openFighterRegistry.js` (inside `OPEN_FIGHTER_PACKS`, same keys) |
| A fighter's pixels (one PNG strip per animation slot) and how they are cut | fighters/wren/sprites/, fighters/wren/render.json; slot names in fighters/pipeline.config.json |
| The registry the game actually reads for fighters and stages | src/game/generated/openFighterRegistry.ts and src/game/generated/openStageRegistry.ts, GENERATED by `npm run content:build` (scripts/fighter_packs.mjs, scripts/stage_packs.mjs): in the terminal edit the JSON, rebuild, never edit these by hand; chat copy: `src/game/generated/openFighterRegistry.js` and `src/game/generated/openStageRegistry.js`, which you DO edit there |
| The stage (platforms, spawns, blast zone) | stages/isle/stage.json (collision and spawns); the picture is baked art: stages/isle/assets/arena.webp and backdrop.webp, composed in src/game/stageScene.json and src/game/threeStageRenderer.ts; chat copy: stage data in `src/game/generated/openStageRegistry.js` (`OPEN_STAGE_PACKS`), parallax in `src/game/stageScene.json.js`, pictures wrapped by `stages/isle/assets/*_url.js` |
| Global rules with their sources (stocks, time limit, jump counts, hit pause, respawn) | src/game/feel.json; chat copy: `src/game/feel.json.js` |
| Weapon pickups, throw, disarm numbers | src/game/weapons.json (moves per art frame: src/game/weaponMoves.generated.json); chat copy: `src/game/weapons.json.js`, `src/game/weaponMoves.generated.json.js` (JSON STRINGS, see below) |
| Effects (hit rings, trails, dust) | src/game/vfx.json, src/game/vfx.ts; the hard-cut blast starburst: src/game/blast.ts; chat copy: `src/game/vfx.json.js`, `src/game/vfx.js`, `src/game/blast.js` |
| Sounds | src/game/sfxBank.ts (rows), src/game/sfx.ts and audio.ts (playback); chat copy: `src/game/sfxBank.js` |
| The simulation: movement, attacks, hit stun, knockback, stocks, KO | src/game/engine.ts; chat copy: `src/game/engine.js` |
| The CPU opponent (levels, spacing, attacks) | src/game/ai.ts (`CpuController`); wired in src/main.ts; chat copy: `src/game/ai.js`, `src/main.js` |
| Keyboard, controllers, touch | src/game/input.ts, src/game/gamepad.ts, src/ui/touchControls.ts; chat copy: `src/game/input.js`, `src/ui/touchControls.js` |
| The battle HUD (damage plaques, stock pips, timer) | src/game/hud.ts (drawn on the game canvas); chat copy: `src/game/hud.js` |
| Menus: title, home, character select, loading, pause, results | src/ui/ui.ts (screens are the `UIScreen` union), styled in src/styles.css; markup shell in index.html; chat copy: `src/ui/ui.js`, styles in `assets/src/styles-*.css` (the hash changes each build: find the file by listing that folder) |
| The fighter-to-fight flow | src/ui/ui.ts: `SOLO_DEFAULT_CPU` (Play makes P2 the CPU) and the fight/stage-confirm actions; src/main.ts `startMatch` builds and starts the match; chat copy: `src/ui/ui.js`, `src/main.js` |
| The 2D renderer (sprites, afterimages, camera shake) | src/game/render.ts, src/game/fighterVisuals.ts, src/game/knockoffCamera.ts; chat copy: `src/game/render.js`, `src/game/fighterVisuals.js`, `src/game/knockoffCamera.js` |
| The art import that produced the shipped atlases | scripts/import_knockoff_art.mjs writes src/game/packFrames.generated.json and public/assets/knockoff/; it needs the art source folder that is NOT in this repo, so it cannot be re-run here: change atlases by editing the generated JSON only for numbers, never the images |
| Content tooling | scripts/fighter_packs.mjs (new, build, check), scripts/stage_packs.mjs, scripts/content_doctor.mjs, scripts/validate_content.mjs |

## Three worked changes (each applied in a fresh clone, run INTO A FIGHT against the CPU, looked at, then reverted)
Each is data only. Terminal form first: after a change under fighters/ or stages/ run `npm run content:build` (the dev server needs the regenerated registry); `src/game/feel.json` is read directly. The chat form follows each (checked against the real text of the readable build).
1. **A fighter stat: Wren jumps much higher.** fighters/wren/fighter.json `"jump": 3.537` becomes `"jump": 5.5`, then `npm run content:build`. Fight: holding W, Wren's height over the same 1.2 s went from a top of 295 to 658 (world units) and the picture showed her high above the left soft platform; no console errors. Chat form: in `src/game/generated/openFighterRegistry.js`, Wren's object (the first in `OPEN_FIGHTER_PACKS`) has the line `"jump": 3.537,`; change it to `"jump": 5.5,` (Hob's is `"jump": 3.458,` further down).
2. **A stage piece: both fighters spawn near the centre.** stages/isle/stage.json spawns `"x": -300,` becomes `"x": -100,` and `"x": 300,` becomes `"x": 100,`, then `npm run content:build`. Fight: at the start Wren stood at x -100 and Hob at about 61 (he had moved) instead of -300 and 280; the baked picture is unchanged (the art does not move, only the spawn points). Chat form: in `src/game/generated/openStageRegistry.js` the stage's `"spawns"` list reads `"x": -300,` then `"x": 300,` (each with `"y": 60`); change them to -100 and 100.
3. **A rule: two stocks.** src/game/feel.json, `match.stocks` (the row quoting "usually 3 stocks"): `"value": 3` becomes `"value": 2`. Fight: both HUD plaques showed two stock pips and the snapshot read `stocks` 2 and 2. Chat form: in `src/game/feel.json.js`, `var match = {` has the line `"stocks": { "value": 3 },`; change it to `{ "value": 2 }`.
More ideas, same shape (in the chat, in the files named above): another fighter's `weight` or a special's `damage` in its fighter.json, `match.timeLimitSeconds` in feel.json, weapon numbers in src/game/weapons.json, a skin's palette in a fighter's fighter.json (`visual.skins`).

## Two doors to make it yours
**Chat door (claude.ai, the Claude app, ChatGPT): the person has no shell.** The NotesMosaic tools, in this order: `remix_game {game_id: "5c1a8abc-f338-4b78-a3bb-14a2436cd926"}` (a private copy, credited to the original) → `read_game_files` on the copy for `["AGENTS.md"]` and the file to change → `write_game_files` with the changed text file → `playtest_game` (omit engines; it runs inside the chat's panel), then `get_playtest` → `play_game` on the copy so the person plays it right there. Limits: the build's `index.html` and README.md cannot be changed or read from the chat.
- The chat copy is not the repo: read the next section before you change data from the chat.
**Terminal door (Claude Code, Codex, Cursor, Gemini CLI):**
```
git clone --depth 1 https://github.com/starrandy123/remake-with-5 && cd remake-with-5/ep-fighter/game && claude
```
`.mcp.json` declares the NotesMosaic MCP (https://notesmosaic.com/mcp); approve it once and sign in. Make the change, run the checks above, `npm run build`, then publish through NotesMosaic: `remix_game {game_id: "5c1a8abc-f338-4b78-a3bb-14a2436cd926"}` first (so the copy is the person's and credited), then `get_runtime` or `begin_bundle_upload {game_id: <the copy>}` with the contents of `dist/`, then `playtest_game` with `engines: ["chromium","webkit"]`, run the `run_it_here` lines, `get_playtest`, and hand back the `play_link`. Do not publish publicly unless the person asks (`check_game`, `certify_game`, `launch_game`, `publish_game`; rights.json is in this folder).
Series ids on NotesMosaic: Knockoff Isle 5c1a8abc-f338-4b78-a3bb-14a2436cd926 (this), DUMMY RUN 4b71b67c-c345-4228-9f2f-eda5481bc881, Long Shot Ranch 93334bfc-f847-46bd-9c28-6bd69e45e521.

## Do not
Do not commit `node_modules/` or `dist/`. Do not hand-edit src/game/generated/*. Do not add a network request or an external asset. Do not weaken a check.
