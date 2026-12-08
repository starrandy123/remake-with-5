# Proof pack: Stiltwater Raid ("Can I remake Clash of Clans with less than 5% of my Claude usage?", the raid)

Written 7 Dec 2026 by a Sonnet builder (P) for the Opus lead, from the session transcript, the episode's PROGRESS.md and the builders' own reports. No re-run of the build was made to write it. Episode usage, read once at the end: **about 2.5% of the weekly limit (this build session 2.06%, band 2.04 to 2.08, from engine/tools/session_usage.py; the scout and feasibility study before it about 0.4)** (end time 15:36 EST, 7 Dec 2026). That is the only usage figure in this pack.

## What this is
1. The steps we really took to build an original base-raid game with the feel of the one in the question, in our order: the prompts, what success looked like, and the walls that held each step.
2. Built by one Claude orchestrator (Opus 5.5) that designed and judged, and Sonnet 5.5 builder agents that built. The orchestrator never built.
3. It exists because viewers asked for the framework and the prompts. The guide is the proof and a path a viewer can follow: research and proven tools first, every rule a test planted red then green, read the result at full size, send specific corrections.

## The result
STILTWATER RAID, a browser game (three.js r187, vite), a three-minute raid on a phone. The experience in one sentence: you land a crew of harbour raiders on the tidal flats of a stilt-house village, they storm it on their own, the village fights back with harpoons, flare darts and lobbed stone pots, buildings flash, shake and burst apart into the very parts they were built from, and the razed % climbs while three brass compass stars pop at half, at the Hearth, and at everything.
- One hand-authored base, "Stiltwater": 16 buildings, 51 palisade segments (an inner ring that is sealed, an outer ring with one two-tile gap on the north-east), on a 40 by 40 tile grid.
- Four raiders of our own: Brute, Slinger, Bulwark, Breacher (52 raiders an army). Four defense types: Bolt Post, Watch Spire, Lobber, plus the Hearth as the prize.
- 27 models, every one written as code in Forma 0.4.5 (watertight, strict), in one 19-colour palette. No image textures, no AI-generated images, models, video or audio.
- A deterministic sim of our own (20 Hz, seeded, no Math.random, no Date): the same replay always gives the same end hash, and the browser reproduces Node's hash exactly.
- Sound: ZzFX presets of our own. HUD: sailcloth panels, one OFL font.
- Touch first: tap lands a squad, press-hold-drag lays a line, quick drag pans, pinch zooms. "TAP TO START" on a phone.
- The stretch (built, local, then merged into the ship): MY HARBOUR (lift, slide and drop your own buildings; a drop that seals the Hearth is refused), save it in the game's shared sandbox database through the NotesMosaic bridge (one key per row: `MosaicBridge.db.set/query`), raid it, and RAIDS ON YOUR HARBOUR lists each raid with WATCH, which replays it frame for frame from a stored input list. Proven live on NotesMosaic for the owner: save, reload to the same hash, raid, the row listed, WATCH to the same ending. A FRIEND's raid is built and walled (S-R2, S-R3) but NOT proven live: a private game's store refuses every non-owner, and the game stays private until the creator says otherwise.
- Shipped PRIVATE on NotesMosaic (game <private game id>): playtest in Chromium and WebKit, phone weight under the ceiling upright, turned and back. See RECEIPTS.md. Certify, launch and publish wait for the creator's word.

## What it is not (the clean room)
- Nothing of the original ships: no names, art, sounds, UI, numbers or files. The original appears here only as the credited reference (the reel's question, the side-by-side label and the disclaimer). The footage of two public replays was WATCHED in a paused player and read frame by frame for timing and mechanics (landing ring 2 frames, puff 11 frames, shot glow 3 frames, wall gone in 1 frame, a building to rubble in 1 frame, the % jumping in 1 frame). Nothing was downloaded, saved or ripped.
- Our names: Stiltwater, the Hearth, Brute, Slinger, Bulwark, Breacher, Bolt Post, Watch Spire, Lobber, Razed %, compass stars, Sound the retreat. Wall C1 fails the build if a name from the original is in the bundle or the repo (planted red with one banned word in a string), and fails if a palette colour is within a small distance of the original's sampled brand colours.
- Our look is a tidal harbour on stilts: teal water, rust and bone wood, sailcloth, warm late sun. Not the original's palette, silhouettes, HUD or number colours. The same camera ANGLE is the genre's mechanic and is used.
- The game's name was searched on the web on 7 Dec: nothing called Stiltwater Raid. A trademark search by the person is advised before any public release (ship/rights.json).
- Reel line, required: the reel carries the fan-content notice for the footage it shows (see CAPTURE.md).

## The tools (full table in TOOLS.md)
Forma 0.4.5 (GPL-3.0, build-time only; we ship its exported geometry, never its code) · three.js r187 (MIT) · three.quarks (MIT) · EasyStar.js 0.4.4 (MIT) · ZzFX (MIT) · vite 6.4.6 (MIT) · Sofia Sans Extra Condensed (OFL) · Playwright (Apache-2.0, walls and captures only). Tried and dropped: @three.ez/instanced-mesh (failed on r187). Claude: Opus 5.5 lead (design and corrections), Sonnet 5.5 builders.

## The walls, in plain words
A wall is a test, shown failing on a planted defect and then passing on the real thing. 26 are in the record (RECEIPTS.md has each one, with its failing message):
- The sim: same raid, same seed, same ending, every time (W1) · you cannot land on top of a house (W2) · three minutes, not 3:01 (W3) · the percent counts how much was smashed, not how many houses (W4) · the lobber cannot hit what is right under it (W5) · the harpoon post cannot see a gull, the spire can (W6) · a stone pot hurts the two raiders it lands between, not one three tiles off (W7) · a bulwark walks past houses straight at the guns (W8) · raiders use the gap in the fence and only break a fence that is sealed (W9) · a breacher goes off once and a keg does forty times the damage to a fence (W10) · star one at exactly half, star two when the Hearth falls, star three at everything (W11) · one hundred percent means every single building (W12).
- The base and the tools: the inner fence is sealed, the outer fence has one gap (B1) · paths come from EasyStar in one call (E1) · the planned raid takes three stars, tapping everywhere takes one or two (R1).
- The assets: every model is ours, in the palette and in the credits (A1).
- The game: the loading screen goes away only when the game has painted (G1) · on a phone it waits for a tap (G2) · nothing sits on top of anything else, upright or turned (G3) · the phone plays the same raid to the same ending as the test machine (X1) · nothing of the other game, no name, no colour (C1) · a hit pulse keeps the building its own colour (H1).
- The stretch: save your harbour and load it again, the same village to the tile (S-L1) · you cannot wall in the Hearth (S-L2) · a stored raid replays to the same stars and the same ending (S-R1) · a friend's raid row reaches your list (S-R2) · a friend's raid and your own save never erase each other (S-R3, one key per row).
- The ship: the phone weighs under 192 MB upright, turned and back (P1, 26 MB measured) · a touch walk in both engines, both orientations (tap to start, tap lands, hold-drag, pan, pinch).
Green is the floor. The verdict was the lead's eye on the moving result at full size, beside the footage.

## The honest limits
- Single run: nobody else has followed this guide yet.
- The sim's balance is OURS, tuned so a naive spread takes one or two stars and a planned raid takes three. The raiders' numbers keep the design's ratios; building hit points were raised and defense damage raised after the first numbers gave a naive spread three stars in 36 s. The footage did not show turret turn, projectile flight, hit flash, shake or the splash defense; those beats are our own and are said so.
- Fixed camera angle, no rotation (pan and pinch only).
- On NotesMosaic today a solo play gets no player id from the host (`mpRoom().me` stays null), so a signed-in owner is told "Sign in to save your harbour"; the live owner check set the id by hand. That is a platform gap, said here and handed to the platform.
- The stretch's one list row in the captures is a real raid, but filmed in one browser with the store's "who am I" switched to a friend and back; the owner-reads-the-friend's-row mechanics are wall S-R2, not the film. The sealing refusal cannot be filmed on the real village (no legal drop seals the Hearth); wall S-L2 proves the check on a village with its palisade cleared.
- The unbroken 8 s stretch film is built, not found: the original replay had no 8 s window with all four beats in one frame, so a stored replay was assembled (the replay's deploys plus one fresh landing). Its landing falls in the first second and the crumble comes before the wall.
- Dust and smoke are soft beside the flying parts; the Brute and Slinger faces are dark at the opening zoom.
- Sound was checked by the wall reading its synthesised samples; a person has not listened to all of it.

## What was not bought (DESIGN section 11)
The economy, upgrades, training, heroes, guilds, spells, a second map, skinned animation, multiplayer. The reel says so in one honest line.

## Files
README.md (this) · PROMPTS.md (cleaned, paste-ready, in order) · PROMPTS_ORIGINAL.md (verbatim, 16 entries) · REPRODUCE.md (the commands in order) · RECEIPTS.md (evidence per step and per wall) · TOOLS.md (tools and licences). `meter/` holds the start reading, `show_meter.sh`, and the end reading's slot. `checkpoints/` is empty: no mid-build push by the creator happened in this session.

## Not in this folder
The footage frames and clips of the original game (`research/frames`, `research/clip_orig`, the impact sheet cut from them) are someone else's video and are not published; `research/REFERENCE_READ.md` records what was read from them. Also left out: our own reel takes, build output (`game/dist`), the ship snapshots and screenshots, and `node_modules`.
