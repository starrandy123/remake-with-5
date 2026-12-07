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

## Check it
- `npm run build` must exit 0 (it includes `tsc`, the performance budget and the public-asset boundary).
- Content checks: `npm run content:build` (regenerates the registries from the packs, must stay green), `npm run fighter:check`, `npm run stage:check`.
- Tests: `npx vitest run src/game/roster.test.ts src/game/content.test.ts src/game/publicContent.test.ts` is the quick content check (seconds). The whole green subset: `npx vitest run --exclude src/game/characterAssets.test.ts --exclude src/game/engine.test.ts --exclude src/game/matchStats.test.ts --exclude src/rules/r3_art.test.ts --exclude src/rules/r3_run.test.ts --exclude src/rules/r4_stage.test.ts --exclude src/ui/testLab.test.ts` (68 files, 418 tests, about 2 minutes). One of my runs of it showed 14 timing-flavoured failures that were gone on the next run: if a file fails, rerun that file alone before believing it.
- Be plain about what is red: a fresh clone's full `npx vitest run` fails 21 tests in those seven files (owed, not triaged; `KNOCKOFF.md` says 36 from before the pipeline fix). They read round-6 data (testLab slot counts 50 vs 52, a jab hitbox and others). Do not "fix" them by editing expectations; compare your change against a clean run and report any NEW failure.
- Walls not shipped here: the INGAME wall (a match starts within three presses against the CPU, in Chromium and WebKit, in the panel's frame) lives in the working repo, not in this folder. The check here is to boot into a fight yourself: dev server, title, Enter x3, wait for the fight (`document.querySelector('[data-screen]').dataset.screen === 'gameplay'`), read `window.__ULTIMATE_CRASHOUT__.getSnapshot()` (fighters, positions, `percent`, `stocks`, `size`) and look at the picture.

## The file map: the ONE place each visible thing is built
| You see | Built in |
|---|---|
| A fighter's stats and identity (weight, run, jump, gravity, specials, colours) | fighters/wren/fighter.json, fighters/hob/fighter.json (schema: fighters/fighter.schema.json) |
| A fighter's pixels (one PNG strip per animation slot) and how they are cut | fighters/wren/sprites/, fighters/wren/render.json; slot names in fighters/pipeline.config.json |
| The registry the game actually reads for fighters and stages | src/game/generated/openFighterRegistry.ts and src/game/generated/openStageRegistry.ts, GENERATED by `npm run content:build` (scripts/fighter_packs.mjs, scripts/stage_packs.mjs): edit the JSON, rebuild, never edit these by hand |
| The stage (platforms, spawns, blast zone) | stages/isle/stage.json (collision and spawns); the picture is baked art: stages/isle/assets/arena.webp and backdrop.webp, composed in src/game/stageScene.json and src/game/threeStageRenderer.ts |
| Global rules with their sources (stocks, time limit, jump counts, hit pause, respawn) | src/game/feel.json |
| Weapon pickups, throw, disarm numbers | src/game/weapons.json (moves per art frame: src/game/weaponMoves.generated.json) |
| Effects (hit rings, trails, dust) | src/game/vfx.json, src/game/vfx.ts; the hard-cut blast starburst: src/game/blast.ts |
| Sounds | src/game/sfxBank.ts (rows), src/game/sfx.ts and audio.ts (playback) |
| The simulation: movement, attacks, hit stun, knockback, stocks, KO | src/game/engine.ts |
| The CPU opponent (levels, spacing, attacks) | src/game/ai.ts (`CpuController`); wired in src/main.ts |
| Keyboard, controllers, touch | src/game/input.ts, src/game/gamepad.ts, src/ui/touchControls.ts |
| The battle HUD (damage plaques, stock pips, timer) | src/game/hud.ts (drawn on the game canvas) |
| Menus: title, home, character select, loading, pause, results | src/ui/ui.ts (screens are the `UIScreen` union), styled in src/styles.css; markup shell in index.html |
| The fighter-to-fight flow | src/ui/ui.ts: `SOLO_DEFAULT_CPU` (Play makes P2 the CPU) and the fight/stage-confirm actions; src/main.ts `startMatch` builds and starts the match |
| The 2D renderer (sprites, afterimages, camera shake) | src/game/render.ts, src/game/fighterVisuals.ts, src/game/knockoffCamera.ts |
| The art import that produced the shipped atlases | scripts/import_knockoff_art.mjs writes src/game/packFrames.generated.json and public/assets/knockoff/; it needs the art source folder that is NOT in this repo, so it cannot be re-run here: change atlases by editing the generated JSON only for numbers, never the images |
| Content tooling | scripts/fighter_packs.mjs (new, build, check), scripts/stage_packs.mjs, scripts/content_doctor.mjs, scripts/validate_content.mjs |

## Three worked changes (each applied in a fresh clone, run INTO A FIGHT against the CPU, looked at, then reverted)
Each is data only. After a change under fighters/ or stages/ run `npm run content:build` (the dev server needs the regenerated registry); `src/game/feel.json` is read directly.
1. **A fighter stat: Wren jumps much higher.** fighters/wren/fighter.json `"jump": 3.537` becomes `"jump": 5.5`, then `npm run content:build`. Fight: holding W, Wren's height over the same 1.2 s went from a top of 295 to 658 (world units) and the picture showed her high above the left soft platform; no console errors.
2. **A stage piece: both fighters spawn near the centre.** stages/isle/stage.json spawns `"x": -300,` becomes `"x": -100,` and `"x": 300,` becomes `"x": 100,`, then `npm run content:build`. Fight: at the start Wren stood at x -100 and Hob at about 61 (he had moved) instead of -300 and 280; the baked picture is unchanged (the art does not move, only the spawn points).
3. **A rule: two stocks.** src/game/feel.json, `match.stocks` (the row quoting "usually 3 stocks"): `"value": 3` becomes `"value": 2`. Fight: both HUD plaques showed two stock pips and the snapshot read `stocks` 2 and 2.
More ideas, same shape: another fighter's `weight` or a special's `damage` in its fighter.json, `match.timeLimitSeconds` in feel.json, weapon numbers in src/game/weapons.json, a skin's palette in a fighter's fighter.json (`visual.skins`).

## Two doors to make it yours
**Chat door (claude.ai, the Claude app, ChatGPT): the person has no shell.** The NotesMosaic tools, in this order: `remix_game {game_id: "5c1a8abc-f338-4b78-a3bb-14a2436cd926"}` (a private copy, credited to the original) → `read_game_files` on the copy for `["AGENTS.md"]` and the file to change → `write_game_files` with the changed text file → `playtest_game` (omit engines; it runs inside the chat's panel), then `get_playtest` → `play_game` on the copy so the person plays it right there. Limits: the build's `index.html` and README.md cannot be changed or read from the chat.
- TODO (the chat copy is not the repo; rows owed by the NotesMosaic session, from its path list): which paths the live readable build has (three.js is minified under `vendor/`; our modules unminified), and WHERE a data change must land. The chat copy has no `content:build` step, so editing fighters/wren/fighter.json there changes nothing the game reads; the change must go into whatever built file holds the registry. That file is not named here because it has not been checked. Until this section is filled, do the JSON changes in the terminal door, and from the chat only change files you have read and confirmed in the copy.
**Terminal door (Claude Code, Codex, Cursor, Gemini CLI):**
```
git clone --depth 1 https://github.com/starrandy123/remake-with-5 && cd remake-with-5/ep-fighter/game && claude
```
`.mcp.json` declares the NotesMosaic MCP (https://notesmosaic.com/mcp); approve it once and sign in. Make the change, run the checks above, `npm run build`, then publish through NotesMosaic: `remix_game {game_id: "5c1a8abc-f338-4b78-a3bb-14a2436cd926"}` first (so the copy is the person's and credited), then `get_runtime` or `begin_bundle_upload {game_id: <the copy>}` with the contents of `dist/`, then `playtest_game` with `engines: ["chromium","webkit"]`, run the `run_it_here` lines, `get_playtest`, and hand back the `play_link`. Do not publish publicly unless the person asks (`check_game`, `certify_game`, `launch_game`, `publish_game`; rights.json is in this folder).
Series ids on NotesMosaic: Knockoff Isle 5c1a8abc-f338-4b78-a3bb-14a2436cd926 (this), DUMMY RUN 4b71b67c-c345-4228-9f2f-eda5481bc881, Long Shot Ranch 93334bfc-f847-46bd-9c28-6bd69e45e521.

## Do not
Do not commit `node_modules/` or `dist/`. Do not hand-edit src/game/generated/*. Do not add a network request or an external asset. Do not weaken a check.
