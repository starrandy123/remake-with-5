# CAPTURE.md: the index of C1-C9 for the filming session

Written 7 Dec 2026 by builder P for the Opus lead. EP = `ContentFunnel/remake5/ep_clash`; paths below are under EP. The reel follows the sniping episode's frame (the winning format): the question, the tool cards (each with what the tool does for the viewer), each tool WORKING, Claude reading the footage, the requirements red then green, the meter comparison, then the game, beside the credited footage. Episode usage for the meter card, read once at the end: **about 2.5% of the weekly limit (this build session 2.06%, band 2.04 to 2.08, from engine/tools/session_usage.py; the scout and feasibility study before it about 0.4)** (end time 15:36 EST, 7 Dec 2026).

Every capture below is made by the build's own scripts on the MANUAL CLOCK (`?manual=1`, a fixed 1/60 s per game frame, no real time) from a stored replay, so the film can re-render the same raid at 4K from any angle. The frame counts and sizes are as found on disk on 7 Dec; the disk sizes of the PNG folders are large (the stretch folders hold 330-447 MB each), the mp4s are small.

## The disclaimer line the reel must carry (for the credited footage)
The reel carries Supercell's own notice, verbatim from its Fan Content Policy (https://supercell.com/en/fan-content-policy/, read 7 Dec 2026, "Last updated: September 27, 2023", section "Insert disclaimers."), legible on screen whenever the original's footage is shown:
> This material is unofficial and is not endorsed by Supercell. For more information see Supercell's Fan Content Policy: www.supercell.com/fan-content-policy.
Beside it, the credit for the footage's creator. Two lines of the policy bind the reel too: "You cannot create the impression that Supercell is a sponsor or creator of or otherwise endorses your Fan Content" and "You cannot create new products or content based on Supercell Assets" (our game uses none of them: the clean room, wall C1). The policy calls fan content non-commercial (ads are allowed); a reel that ends on our own product is HIS call (owed, PROGRESS). Our game uses none of the original's names, art, sound or UI, and the reel must not suggest Supercell made or approved it. The original is named only in the reel's question, the side-by-side label and this line.
The footage credit: V1 https://www.youtube.com/watch?v=u2y7VRsVi88 (channel "Clash of Clans 3 Stars Clan Wars", 208,438 views, uploaded 12 Sep 2014, as read on the page 7 Dec); V2 https://www.youtube.com/watch?v=uZgXZLygkCQ (6,724 views, 5 Sep 2014). The footage was never downloaded: only our screenshots of the paused player are used.

## Honest lines the reel should say
- Not bought: the economy, upgrades, training, heroes, guilds, spells, a second map, skinned animation, multiplayer.
- No open three.js base exists for this genre; the sim is ours, written from the nearest sources (EasyStar.js for the grid paths).
- Some beats are ours because the footage showed nothing there (turret turn, projectile flight, hit flash, shake): the originals were too small to read.
- The 8 s stretch is a stored replay (the original raid had no 8 s window with all four beats in one frame); the landing falls in its first second and the crumble comes before the wall.

## C1. The tool cards
- What: four cards, one per tool, each with what it does for the viewer. No file: they are made in the edit.
  1. **Forma 0.4.5** (GPL-3.0, BUILD TIME only; we ship its exported geometry, never its code): turns a short text description of a model into a watertight 3D mesh, every model written as code.
  2. **three.js r187 + three.quarks** (MIT): draws the village in the browser and the smoke, dust and sparks.
  3. **EasyStar.js 0.4.4** (MIT): finds the route for every raider on the grid, the proven pathfinder in one call.
  4. **Claude reading the footage into walls**: frame-stepping the paused footage into a beat table in frames, then every rule written as a test planted red then green.
- Source of facts: proof/TOOLS.md and CREDITS.md. Reel beat: after the question, before each tool works.

## C2. One building written in Forma, built part by part
- What: the Hearth's `.forma` at 5 stages (stilts, deck, walls, roof, chimney and cupola and pennant), the GLB after each, Forma's real output and timing per stage, a 36-frame turntable of the finished Hearth.
- Path: `reel/capture/C2/` (NOTES.md has the exact command and output per stage). Files: `hearth_stage1.forma` to `hearth_stage5.forma` (+ `.glb`, `.forma.out.txt`, `_iso.png` each); `turntable/hearth_000.png` to `hearth_350.png`.
- Count and size: 5 stages x 4 files; 5 stills at 1080x1080; 36 turntable frames, 1080x1080, 10 degrees apart; folder 2.8 MB. Forma runs 41-76 ms a stage.
- Re-render: stills and turntable: `node tools/shot.mjs` with `tools/viewer/look.html?solo=hearth&view=turn&ry=<radians>` (see NOTES.md). The stage GLBs: `../ep2_snipe/forma/forma.sh eval --strict --critique --scene --out reel/capture/C2/hearth_stageN.glb reel/capture/C2/hearth_stageN.forma` from EP.
- Reel beat: "Forma works": the file typing in while the Hearth assembles part by part, then it turns.

## C3. The village assembling
- What: `film/assemble.html?assemble=1` on the manual clock: water, island, docks, palisade rising, buildings dropping in. A film-only page (the game does not need it).
- Path: page `film/assemble.html`; one contact sheet kept at `game/shots/12_C3_C4_sheet.png`; no frame sequence is stored, render it.
- Re-render: `node tools/film_capture.mjs assemble <outDir> --w 1920 --h 1080 --from 0 --to 300` (or `--w 1080 --h 1920` for portrait; `--dpr 2` for 4K). `window.__advance(n)` steps 1/60 s a frame.
- Reel beat: "the tools working together": the village built in front of the viewer.

## C4. The paths on the grid
- What: `film/paths.html`: each raider's path and target line drawn from a replay (thick lines coloured by type: Bulwark ochre, Breacher ember, Brute rust, Slinger verdigris; dots at waypoints; a dashed line to the target; a pulsing ring on it), with a wall going from sealed to blown.
- Path: page `film/paths.html`; the contact sheet `game/shots/12_C3_C4_sheet.png`; `game/shots/07_debug_paths.png`; render for frames.
- Re-render: `node tools/film_capture.mjs paths <outDir> --replay demo_raid --w 1080 --h 1920 --from 0 --to 600`.
- Reel beat: "EasyStar works": paths drawn, the Bulwark going straight at the guns, the breacher choosing the wall that seals the way.

## C5. The footage read (Claude reading the footage)
- What: the frame-stepped read of the credited footage, looking only.
- Path: `research/REFERENCE_READ.md` (beat table at the top), `research/frames/` (51 PNGs, native 1111x592, named by timestamp, for example `yt1_2s24f_landing_tap.png`), `research/IMPACT_SHEET.png` (the labelled tile sheet of landing, shot, wall blast, crumble, star and the big stretch), `research/ORIGINAL_BRAND_COLOURS.json`.
- Re-render: not needed (screenshots of the paused player). To redo: see PROMPTS.md P1.
- Reel beat: "Claude reads the footage": the beat table scrolling over the tile sheet; the numbers that became walls (ring 2 frames, puff 11, shot glow 3, the wall gone in 1 frame, a building to rubble in 1 frame).

## C6. The walls going red then green
- What: 26 walls, each shown failing on its planted defect, then passing; each has a plain-words card.
- Path: `reel/capture/C6_prove.jsonl` (26 lines: wall, words, plant, red message, green result, time); `REQUIREMENTS.md` (the sim walls' cards: W1-W12, B1, E1, R1); proof/RECEIPTS.md (the whole table with the failing messages).
- Count and size: 26 lines, about 13 KB. Re-run: `node tools/prove_all.mjs` (it rewrites the record in one order; about a few minutes).
- Reel beat: "requirements red then green": the card in words ("A bulwark walks past houses straight at the guns"), the red line, the green line.

## C7. The meter
- What: the weekly usage meter, read at the start and read once at the end.
- Path: start: `PROGRESS.md` ("The meter (C7)": seven_day 52 at 12:50 EST on 7 Dec, written 12:49:48) and `proof/meter/meter_start_2026-12-07.txt`; the end: `proof/meter/meter_end.txt`; the on-screen tool `proof/meter/show_meter.sh <session id>`. Episode usage: **about 2.5% of the weekly limit (this build session 2.06%, band 2.04 to 2.08, from engine/tools/session_usage.py; the scout and feasibility study before it about 0.4)**.
- Reel beat: the comparison with the meter, before the game in the chat.

## C8. Same-moment pairs and the unbroken stretch (beside the credited footage)
All rendered by `node tools/c8_capture.mjs stretch|pairs|compose|all` (Playwright chromium with `--use-angle=metal`; ffmpeg libx264 crf 16 yuv420p 30 fps from OUR PNG frames only). Notes: `reel/capture/C8/NOTES.md`.
- **The unbroken 8 s stretch** (sim/replays/stretch.json, ticks 655-815, 240 frames at 30 fps; landing t660, a net loft down t710, a Bolt Post firing t738, a wall out t782; the four beats in one 14-tile box). Four cameras:
  - `C8/stretch_land_framed/` + `stretch_land_framed.mp4`: 1920x1080, fixed on the beats' box (zoom 0.4, target 17, 7.5), 240 frames, 330 MB; mp4 5.3 MB.
  - `C8/stretch_land_wide/` + `.mp4`: 1920x1080, the opening wide camera, 240 frames, 447 MB; mp4 6.8 MB.
  - `C8/stretch_port_framed/` + `.mp4`: 1080x1920, zoom 0.5, 240 frames, 393 MB; mp4 5.6 MB.
  - `C8/stretch_port_wide/` + `.mp4`: 1080x1920, the opening wide camera, 240 frames, 436 MB; mp4 9.7 MB.
  - Re-render: `node tools/c8_capture.mjs stretch` (the window itself: `node tools/find_stretch.mjs --write`).
- **Same-moment pairs** (landscape 1920x1080, 12 frames at 30 fps each, starting 2 game frames before the beat; our frame 3 of each is the one set beside the credited one):
  - `C8/pairs/first_defense_fire/` (+ `_wide/`) and `first_defense_fire_side_by_side.png` (+ `_wide.png`): the Bolt Post and Spire fire on the first Brutes (tick 37, opening replay); theirs 49s18f-49s23f (shown 49s20f).
  - `C8/pairs/wall_blown/` (+ `_wide/`) and `wall_blown_side_by_side.png` (+ `_wide.png`): a keg blast on an inner wall (demo_raid tick 820); theirs 31s19f-31s26f (shown 31s20f).
  - `C8/pairs/crumble_star/` (+ `_wide/`) and `crumble_star_side_by_side.png` (+ `_wide.png`): the Hearth falls, rubble on the same frame, the % jumps, the star lands one frame later (tick 960); theirs 73s18f-73s27f (shown 73s21f).
  - 3 beats x 2 cameras x 12 frames = 72 frames; folder 137 MB. Re-render: `node tools/c8_capture.mjs pairs` then `node tools/c8_capture.mjs compose`.
- The side-by-sides are built only from the research screenshots and our frames (theirs on top, ours below). The crumble_star pair is the strongest. Reel beat: the comparison, "what Claude built beside the original", then the unbroken stretch as the proof it plays, not a clip (the winning reel's commenters asked for "full results, not a 1 second clip").

## C9. The stretch: your harbour, a friend's raid
- What: MY HARBOUR's build view and the raids list, on the manual clock, driven by a real mouse through the real input class. Notes: `reel/capture/C9_stretch/NOTES.md`, `capture_log.json`.
- Path and counts (each folder has `portrait/` 1080x1920 and `landscape/` 1920x1080; 89 MB in all):
  - `C9_stretch/C9a/`: 8 frames: a net loft lifted (rise, blob shadow, green footprint), slid four tiles east, dropped (thud, sand puff), settled.
  - `C9_stretch/C9b/`: 8 frames: the west cottage lifted and dragged off the island: rust footprint and tint pulse, release, refusal ring, springs back with one overshoot (refusal reason read back: off_island).
  - `C9_stretch/C9c/`: 1 frame: RAIDS ON YOUR HARBOUR with one row (Tove, 3 stars, 100 %, date, WATCH, x1/x2).
  - `C9_stretch/C9d/`: 8 frames: WATCH replaying that raid at x1, sim ticks 0, 150, 480, 700, 980, 1300, 1720, 2400.
  - `C9_stretch/C9e/`: 1 frame: HARBOURS TO RAID on the opening screen with one row (the friend's door).
- Re-render: `node tools/c9_capture.mjs [outDir]` (default `reel/capture/C9_stretch`).
- Said honestly: the one list row is a real raid (24 taps through the game's own deploy on the SAVED harbour) but filmed in one browser with the store's who-am-I switched to a friend and back; the owner-reads-the-friend's-row mechanics are wall S-R2. The sealing refusal cannot be filmed on the real village (wall S-L2 proves it on a village with its palisade cleared).
- Reel beat: the close: "I saved my harbour, raided it, and watched the raid back from 24 taps" (24 = the filmed raid's taps). NOT "my friend raided it": a friend's raid is built and walled (S-R2, S-R3) but not proven live, because a private game's store refuses every non-owner; that line waits for the game to be published (his word) and a two-account run.

## The playable game, for the film
The game on NotesMosaic (PRIVATE): game id <private game id>; the merged version's playtest id and weigh: version <version id>, playtest PASSED in Chromium + WebKit; receipts in proof/RECEIPTS.md. Locally: `cd game && npx vite build`, or the dev server with `?replay=demo_raid&manual=1`. The film's takes of the game in the chat are the filming session's own work.
