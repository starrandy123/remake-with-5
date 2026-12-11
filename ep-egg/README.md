# SUNNY SIDE UP: ep "the egg" of "Can I remake this with just 5% of my Claude usage?"

Written 10 Dec 2026. This folder is **source and a record only**: it is not published on NotesMosaic and is not routed in the repo's AGENTS.md.

## What it is
An original browser game that plays like the Roblox game "Throw An Egg Into Space" (Port Studioz), built with Claude (an Opus-class orchestrator that designed and judged, plus Sonnet agents that researched and built). Our own hero (Bo), egg, pets, zones and numbers; nothing of the original's art, names, sounds or code.
- The loop: stand on the pad, TOSS, tap the moving rainbow meter (PERFECT!, FRAME PERFECT +20%), watch the egg climb through five zones (Rooftops, Cloud Shelf, The Thin Blue, Moonside, The Fizz) with a counter that grows from metres to light years, a luck number that rises, x2 LUCK gift boxes, then the crack, the odds roll over a black silhouette ("MYTHIC 1 in 104", LUCKY!, a gold mutation), and the pet goes to the pen of seven that earns cash per second; hold TRAIN to raise Strength.
- Made with three.js 0.187.0, ZzFX 1.4.0 (sound), models written as code in Forma (forma-3d 0.4.5), Playwright for the checks. Phone first: upright and turned, touch only; weighed at 154 MB peak (under the 192 MB ceiling).

## Run it
```
git clone --depth 1 https://github.com/starrandy123/remake-with-5 && cd remake-with-5/ep-egg/game
python3 -m http.server 8080      # any static server on game/, then open port 8080 of this machine
```
Add `?save=late` to start on a late-game save (high Strength), `?seed=N` for a fixed roll.

## The checks
- `node game/tests/walls.mjs --prove`: 14 checks plus planted defects. Each check is run twice, once with its defect planted (it must go red), then clean (it must go green). It ends `PROVE PASS: every check red under its plant and green clean`.
- The walk: `node tools/player_walk.mjs game/tests/journey.json --engine webkit` taps through toss, meter, climb, crack, hatch, pen, TRAIN and toss again, twice, upright and turned (it is also check 13 inside the walls). `python3 tools/walls_drive_the_player.py game/tests/walls.mjs` proves the walls never call into the game.
- The checks need Playwright (and sharp) from a folder with them installed: set `PROVEN_STACK` to that folder (`npm i playwright sharp` in it, then `npx playwright install chromium webkit`); a default folder is tried if it is unset. The static server is `game/tools/_serve.mjs`.
- Models: `forma/assets/*.forma` are the sources; `forma/build_all.sh` rebuilds `game/assets/*.glb` (needs the forma-3d 0.4.5 command-line tool at `forma/forma.sh`, which is not in this repo; the built GLBs are).

## Files
DESIGN.md · REQUIREMENTS.md (the 14 checks in a viewer's words) · research/ (REFERENCE_READ, VIRAL_HOOKS, RESEARCH, LIMITS, TONE_REF.json, LOOK_READ) · CREDITS.md (every tool and licence) · PROMPTS.md (the asks we gave) · `game/` · `forma/` · `tools/` (the touch walk).

## The tools and their licences
three.js 0.187.0 (MIT) and its post-processing and GLTF addons (MIT) · ZzFX 1.4.0 (MIT) · Fredoka (OFL) · forma-3d 0.4.5 (GPL-3.0; its licence does not reach its output, the .forma sources and GLBs are ours) · Playwright (Apache-2.0). Details in CREDITS.md and `game/vendor/` (licences beside each library).

## The honest limits
- **Five of the original's nine zones**: Rooftops, Cloud Shelf, The Thin Blue, Moonside, The Fizz. Not the Sun, the Multiverse, the Glitch or the Crimson Verse, nor their psychedelic skies.
- **Eight pets, not 111.** One gold mutation; no sizes, no index of all pets.
- **Bo never walks and the pet hops itself.** There is no throw animation (a held egg, then a cut) and no pet follows Bo or is carried to the pen; the pet hops there on its own.
- **Not built:** the trail shop, trading, leaderboards, multiplayer, rebirth, codes, events and music (only ZzFX sound effects, never listened to by a person yet).
- **The numbers are designed, not the original's.** The original's meter speed, throw formula, zone thresholds and odds were not found; ours are our own and said so (`game/data/*.json`). Only the hatch dimming steps and the look's saturation and brightness were measured from the original's frames.
- The original was read from public footage and guides in a browser, looking only. Credited videos (not in this repo): More Techy, "ROBLOX THROW AN EGG INTO SPACE!" https://www.youtube.com/watch?v=0NglfUfkJ7Q and FoltynPlays https://www.youtube.com/watch?v=GOI3Sd_ejFY .

## The usage
**About 1.5 to 1.6 points of the weekly meter for the whole episode**: 0.64 for the design session plus 0.9 for the build session including its Sonnet agents, measured by `session_usage` (our script, which reads the session transcripts and converts dollars to the meter with a measured factor; see the repo README). The meter read 6 at the start and 9 when phase 2 landed; it shows whole percents only, so the transcript measure is the number. The reel, the comparison clips and this push are not in it.
