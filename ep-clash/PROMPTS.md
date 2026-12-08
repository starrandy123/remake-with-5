# PROMPTS: cleaned, paste-ready, in the order we used them

How to read this. The orchestrator (an Opus-class Claude) did not write code. It designed, wrote the briefs below, looked at every result at full size and sent corrections. Sonnet agents built. Run it the same way: one Claude as orchestrator, the Agent tool with a Sonnet model for each builder (one or two at a time). The originals, verbatim and timestamped, are in PROMPTS_ORIGINAL.md (each says which step it maps to; 16 entries).

Layout the game lives in: `remake-with-5/ep-clash/` with `game/` (the vite app), `sim/` (the pure rules), `forma/` (the `.forma` sources and exported GLBs), `tools/` (walls and captures), `vendor/` (pinned libraries with licences), `tests/`. Paths below are relative to `remake-with-5/ep-clash`. `<EP>` = that folder. `<GAME>` = the game you remake, named only in your own notes, never in the game. the creator's words are quoted where they steered a step: "see if we can remake <GAME> with less than 5% with the high quality and all I asked for" · "find open source games and tools that will get us close ... so we can do it well with no slop" · "the sniping one needs to be the winning format and us breaking down and showing what's up".

Standing rules every brief carries: research and proven tools first, on every piece; clean room (none of the original's names, art, palette, sounds, UI; nothing decompiled, ripped or leaked; footage is watched, never downloaded); every rule a test planted red then green; builders write only into their own folders; no AI-generated images, models, video or audio; judge at full size, at most two correction rounds per piece.

## P0. Scout, then design (the orchestrator's own work, before any builder)
Paste to your orchestrator:
```
Remake the feel of <GAME>'s base raid as an original game with our own village, troops, names and art. Read the scout brief and the feasibility study first (every fact, link, number and wall). Record the usage meter now. Then write DESIGN.md before any builder starts: the experience in one sentence; the first five seconds; the journey beat by beat; the art direction (palette hex values, outline, shading, models with their parts in BUILD ORDER because the crumble throws those same parts); the technical approach with a proven open-source source for every piece; our numbers (recorded as ours); the base as data; the walls (each planted red then green); what the reel needs captured; what is not bought; the bar; the builders and the order. Builders build the design and do not choose the concept. Set kill points on the episode total: drop the optional stretch, stop building and capture, never past the cap without the creator's word.
```
Success: DESIGN.md of 13 sections (later 15), the palette of 19 colours, the 16-building base, the walls W1-W12 plus A1, C1, P1, G1-G3, the capture list C1-C9. The meter reading written down before anything else.

## P1. Read the footage, looking only (Sonnet R, parallel with P2 and P3)
```
You are a research agent. The lead designs; you READ THE ORIGINAL'S FOOTAGE so our game can match its timing and mechanics (never its look). Read <EP>/DESIGN.md (the impact-frame section) and the feasibility study sections on mechanics and footage.
Watch the credited footage by FRAME-STEPPING in a headless browser, LOOKING ONLY: no downloads, no stream saving, no ffmpeg on the stream; screenshots of the paused player only. Record verbatim from each page: title, channel, views, upload date. Pause, set currentTime, wait for 'seeked', screenshot, 1/30 s steps around the beats.
Measure, each with a timestamp, a frame file and a length in frames: the camera at rest (pitch, yaw, how orthographic); a landing tap; the first defense shot; a building being hit; a building destroyed; the wall-breaker blast; a star and the % counter; troop heights and speeds; the end screen in words only; ~10 brand colours as hex for our clean-room palette check; candidate same-moment timestamps for the reel and ONE continuous 6-8 s stretch holding a landing, a tower firing, a wall blown and a building falling.
Output: research/REFERENCE_READ.md (a beat table at the top, every number with its source timestamp, anything unseen marked NOT SEEN), 30-60 frames in research/frames/, a labelled tile sheet research/IMPACT_SHEET.png, research/ORIGINAL_BRAND_COLOURS.json. Do not open any fan-made clone's code, data or art. Write only into research/. At most about 70 screenshots.
```
Success: 51 frames, a beat table in frames (landing ring 2, puff 11, shot glow 3, smoke 14 or more, wall blast flash 3 and the wall gone in 1 frame, building to rubble in 1 frame, % jumps in 1 frame, the star in its slot 1 frame later), and a list of what could not be seen.

## P2. The sim and its walls (Sonnet B)
```
You are the builder of THE SIM and its walls only (no rendering). Read <EP>/DESIGN.md (technical approach, our numbers, the base, the walls) and the feasibility study's sim rows.
Build sim/ as pure ES modules that run in Node and the browser: no three.js, no DOM, no Math.random, no Date.
1. Vendor EasyStar.js (MIT) at an exact version: pack it in a scratch folder, check it has no install scripts, read its LICENSE, copy the bundle into vendor/easystarjs/ with LICENSE and a VERSION record (version, tarball hash, bundled deps). Sync mode, diagonals on, no corner cutting, walls passable at a tile cost, building tiles closed.
2. sim/rules.js: every number of the design in ONE place. sim/base.json: the layout (40x40, 16 buildings, wall segments, the inner ring SEALED, the outer arc with ONE two-tile gap, an ASCII map in its header).
3. sim/sim.js: createSim({base, rules, seed}) with deploy(type,x,z) -> {ok, reason}, step() at 20 Hz returning EVENTS (deploy, retarget, path, shot, hit, wall_down, building_down, troop_down, pct, star, phase, end), a read-only snapshot for a renderer, hash() over a canonical state, and per-troop paths in debug. Targeting, pathing, projectiles, splash, dead zone and the breacher exactly as the design says. sim/replay.js: runReplay({base, seed, deploys:[{t,type,x,z}]}) -> end {stars, pct, ticks, hash}.
4. Walls W1-W12 as node:test files, small purpose-built mini-bases where clearer.
5. tools/prove.mjs --prove: for EACH wall, copy sim/ to a temp dir, apply that wall's PLANTED DEFECT as a real source edit, run the wall against the copy (must FAIL), then against the real sim (must PASS). One JSON line per wall into reel/capture/C6_prove.jsonl. Exit non-zero if a plant does not go red or a real wall is not green. No plant flags in shipping code.
6. REQUIREMENTS.md: one plain-word card per wall, as it would read on a reel card.
7. Replays: a deliberate good raid (3 stars) and a naive spread (1-2 stars), and a tool that prints the grid at chosen ticks. If the design's numbers do not give "naive 1-2 stars, planned 3", tune within the same ratios and record the change in rules.js as OURS.
8. Performance: mean step under 2 ms with 52 raiders.
Rules: read EasyStar's README and API at source before using it; do not open any clone's code. Write only into sim/, tests/, tools/, vendor/easystarjs/ and REQUIREMENTS.md.
```
Success: 46 tests green; every wall red on its planted source edit, green on the real one; demo raid 3 stars; naive spread 1 star; step mean 0.012 ms.

## P3. The Forma models (Sonnet C), then one correction round
```
You are the builder of the 3D models. Every mesh is written as CODE in Forma 0.4.5 (build-time only, GPL-3.0: we ship only the exported GLBs). A comment on an earlier winning reel said Forma "sucks at making rounded objects": the round things must read round, and the raiders are judged at full size early.
Read <EP>/DESIGN.md (art direction, palette, building table with PART NAMES IN BUILD ORDER, raiders, clean room) and the Forma notes (syntax, gotchas, --scene, world-space vertices). Run `forma spec` once.
Build: the 10 building models (each part a named variable in build order exactly as the table says); the palisade (segment, joint post, broken stumps) and three rubble piles; the 4 raiders as separate rigid parts (body, head, arms, legs, prop; at most 600 tris each; round parts with at least 12 segments or a revolve); the projectiles and props. Materials: ONLY the palette, one mat() per key, named by the key. No textures. Write pivots.json (turret pivots, arm pivots, smoke emitters, pennant mounts, build order).
Full-size looks you check BEFORE reporting: LINEUP.png (buildings, a wall run and rubble at the game's camera), LINEUP_troops.png (front and three-quarter), SILHOUETTES_64.png (each raider a black 64 px silhouette on white: they must be told apart at a glance), per-asset front/side/top. If a raider reads as a pile of boxes, rebuild it rounder before reporting; if Forma truly cannot do a part, say which and propose a route.
Capture C2 for the reel: the hero building's .forma at 5 stages (stilts, deck, walls, roof, chimney and cupola and pennant), the GLB after each, the exact command and Forma's real output, 36 turntable frames, and a NOTES.md.
Write CREDITS.md (every GLB, its source, tris; Forma's licence with the GPL FAQ entry on program output) and tools/a1_census.mjs (every GLB listed in CREDITS, every material within a small colour distance of a palette entry, the silhouette sheet exists), proven RED with two plants then green.
```
Success: 27 GLBs, all `--strict` watertight, buildings 268-1440 tris, raiders 500-600, A1 red on two plants then green.
Correction round 1 (the lead read LINEUP.png at full size; the raiders and most buildings were accepted): paste a numbered list of defects with the fix for each, in the same file and part names so the game can keep loading them. Ours: "the palisade reads as mushrooms: 5-6 stakes a tile, each with a POINTED tip, heights 1.1-1.45, two thin dark rope lines, no rust caps" · "the Watch Spire reads as a water tower: an open crow's nest with a railing, a small cap on four poles, an ochre lantern" · "the Bolt Post's ballista is too small for its tub" · "the cottage roof is bland: rust with an ochre ridge" · "the rubble is flat: a heap" · "the rowboat cavity". Success: all seven fixes accepted at full size, the pack closed.

## P4. The game: render, effects, HUD, touch, sound, film pages (Sonnet D), then the retune
```
You are the builder of the GAME people play and the film pages the reel is cut from. The lead judges your screenshots at full size beside the original's footage, so polish counts, not only green checks. The bar that rejected an earlier build: "they had a literal world and motion and all ... where is the quality and depth".
Read <EP>/DESIGN.md (all), sim/B_REPORT.md (the sim API and events), forma/C_REPORT.md and forma/out/pivots.json (part order, axes, pivots), CREDITS.md. Keep EVERY feel number in ONE file, game/src/feel.js, so the lead can retune it.
Build game/ as a vite app that builds to a static folder with relative paths (it gets uploaded):
1. Libraries (scan each first: scripts, LICENSE; exact pins; copy each LICENSE into vendor/<lib>/ with a VERSION record; add a "Code libraries" section to CREDITS.md): three.quarks, @three.ez/instanced-mesh (if it will not run on this three version, use THREE.InstancedMesh and say so), ZzFX.
2. The sim in a fixed 20 Hz accumulator, the render interpolating between ticks, EVENTS driving every effect. A MANUAL CLOCK: window.__advance(n) steps a fixed 1/60 s a frame so headless capture is deterministic at any resolution.
3. The world alive before any tap: a shader water plane (deep to shallow by distance, a moving foam band, glints), pennants waving in the vertex shader, chimney smoke, rowboats bobbing, gulls. DRESS the courtyard with low decor the sim ignores.
4. Buildings merged per model into one vertex-coloured geometry with the part list kept for the crumble; turrets turn and recoil; one shadow map, autoUpdate off, re-rendered on a structural change. Raiders: one instanced draw per type with per-instance state in a vertex shader.
5. The impact frames, the money shot: muzzle star and recoil, projectiles that fly, a hit pulse on troops and buildings, shake and splinters, roof smoke, a crumble where the building's OWN parts burst out then dust and rubble, a keg blast, the % that jumps, the stars that pop into their slots.
6. HUD of sailcloth panels, one OFL font, no HUD over HUD upright or turned; touch: tap lands a squad, press-hold-drag lays a line, quick drag pans, pinch zooms, TAP TO START on a phone; __MOSA_BOOT.ok on the first painted frame.
7. Film pages that play the stored replays on the manual clock: the village assembling (C3) and the paths on the grid (C4).
8. Walls G1 (boot on the first painted frame), G2 (TAP TO START on touch), G3 (no HUD over HUD, three sizes), X1 (the browser ends the demo raid on Node's hash), C1 (the clean room: banned names in bundle and repo, palette distance from the original's samples), each planted red on a real source edit then green.
Report renderer.info (draw calls, triangles, ms a frame) and your own weakest points, honestly.
```
Success: a 1.7 MB vite build; the browser plays the demo raid to Node's hash; 66-78 draw calls; G1, G2, G3, X1, C1 red then green.
The feel retune (send as soon as the reference read lands; it overrides the design where they differ): camera pitch about 36 degrees, fov 18-20 or orthographic, fixed 45 degree yaw · landing: ring 2 frames, puff about 2 tiles for 11 frames, raiders out at 12-14 frames · defense shot: glow and muzzle puff 3 frames then smoke 14 or more (keep our turret turn, recoil and flight: the original's are too small to read) · keg blast: flash 3 frames, the wall broken on the SAME frame, smoke 0.9 s or more, splinters about 1.5 s over 2 tiles · crumble: the rubble on the last-hit frame AND on that frame the building's own parts burst out and a dust puff about 1x the footprint · the % jumps, the star appears in its slot one frame later and grows 0 to 1.25 to 1 over about 8 frames, no centre-screen burst.

## P5. Correction round 1 for the game (the lead read four shots at full size)
```
Verdict at full size: the world is right (island, water, long shadows, palisade and sailcloth HUD read as a real game and plainly not the original). ACCEPTED as the base. Round 1 of 2, keep everything else as is:
1. HIT FLASH: a hit turns the Hearth flat white and a rust roof pink. Make it a short pulse: about 2 frames, about 35% toward bone, never a white-out, re-triggered not stacked.
2. CRUMBLE: it reads as one slab tipping and there is almost no dust. The Forma parts fly as SEPARATE chunks (random spin, outward, up, gravity, settle, sink and fade by 0.8 s), then a dust cloud of 8-14 billowing sand-coloured puffs bursting to about 1.5x the footprint. It must read as "a building collapses in a cloud" from the whole-village zoom.
3. THE SHOT must read from the whole-village zoom on a phone; it is the hook frame: a bone-white muzzle star big enough to see, the projectile at 1.5x with a bright streak.
4. The spire's cap tilts with the turret: keep it still. 5. The hint strip stays after the first landing: hide it. 6. Ochre crew rings under the raiders. 7. Portrait framing: 40% of the frame is empty water. 8. Gulls. 9. An opening replay for the first five seconds. 10. A contact sheet for C3 and C4.
Prove each with a named shot at full size.
```
Success: all accepted at full size.
Round 2, the LAST, plus C8: "muzzle star 4.6 tiles hides the brutes: make it 2.2 · the dust 1.5x bigger with a lighter cream top and a short upward column · a small RED DOT on a cottage roof: find out what it is and fix it · C3 has a dark corner artefact: remove it · C4 paths are hairlines: draw them about 5 px at 1080 wide, coloured by raider type, dots at waypoints, a dashed line to the target, a pulsing ring on it · C8: tools/c8_capture.mjs renders from the stored replays on the manual clock at 30 fps: same-moment pairs (first defense fire, a wall blown, a crumble with the star) and an unbroken 6-8 s stretch, four cameras, mp4 from OUR frames only, plus side-by-sides built only from the reference screenshots and our frames."

## P6. Ship PRIVATE through the platform's checks (Sonnet E, beside P5)
```
You SHIP the game PRIVATE through NotesMosaic's checks and prove the phone weight. Never edit anything under game/, sim/, forma/ or tools/: put your files in ship/. Copy the current game/dist to ship/snapshot_<HHMM>/ and upload THAT copy. Anything the game lacks goes in your report as a precise fix (file, what to change, how you proved it) and the lead relays it.
1. get_rules (PUBLISHING.md; PORTING.md if it covers builds) and follow it; a multi-step job is one script through get_runtime. Read the legal notes on names and clean-room remakes.
2. rights.json per the rules: an original work, our code, every mesh authored by us as Forma code, each library with its licence, the font; inspired only by the GENRE. Before writing it, web-search the title and record what you found with links.
3. Create the game PRIVATE and upload the snapshot (begin_bundle_upload / finish_bundle_upload). Never certify, launch or publish.
4. playtest_game with engines ["chromium","webkit"], run its `run_it_here` lines, read get_playtest: boot, errors, HUD overlap.
5. P1: weigh the phone upright, turned and turned back with the platform's own runner, at pixel ratio 3; the ceiling is 192 MB, and the weight must not grow when turned.
6. A touch walk (ship/touch_walk.mjs): tap to start, tap lands a squad, hold-drag lays a line, quick drag pans, pinch zooms; in Chromium and WebKit, upright and turned; first planted RED on a build with a defect, then GREEN on the real one.
```
Success: playtest passed, P1 23-26 MB, the walk red on the plant (20 of 24 failing) and on the real build all green except TAP TO START on the card itself (found and relayed).
Relay to the game builder: "(1) tapping the #start card does nothing because the gesture is wired only to the canvas: wire the card's pointerdown and click, hide the card (proven in a copy, walk green); (2) the upload raised W-RIGHTS-NO-CREDITS: put CREDITS.md and every library's LICENSE and the font's OFL into game/public/ so they reach dist, and add a small Credits link on the opening HUD."

## P7. A defect fix and a real 8 s stretch (the lead read C8 at full size)
```
Two defects remain in what the reel shows; this is a defect fix, not a taste round.
(1) THE DUST READS AS A HOLE IN THE ISLAND: a flat dark disc with a cream rim lying on the ground like a crater decal, with huge white triangles. Fix: every dust puff a camera-facing billboard with a soft radial alpha texture; lit as a volume (cream and bone on the upper half, shading to mud only on the underside), overlapping puffs that rise and grow while the alpha fades; cap a debris chunk at about 0.8 tile. Prove it with three frames at the whole-village zoom (peak, +0.4 s, +1.0 s).
(2) THE STRETCH MISSES ITS BEATS: the crumble falls in the first second, off the framed camera, then breachers walk. Use the sim's speed instead of guessing: write tools/find_stretch.mjs to search for an 8 s window holding all four beats (a landing, a defense firing at those raiders, a wall destroyed, a building down) inside one camera footprint, from the stored raid; if it finds none, build a stored stretch replay from the raid's deploys plus one fresh landing, search candidates, and keep the smallest box with the beats closest in story order. Re-render the stretch in four cameras (portrait and landscape, framed and wide) and add wide variants of the pairs.
```
Success: the dust reads as cream billows with small shards; the search ran 6,837 candidate raids and found 14 that hold all four beats; one is the stretch.

## P8. The stretch: your harbour, a friend's raid (Sonnet G; only if the usage kill point allows it)
```
Build the STRETCH exactly as <EP>/DESIGN.md section 15 says: MY HARBOUR (lift, slide, drop; a footprint that overlaps, sits off the sand or SEALS the Hearth glows rust and springs back), SAVE HARBOUR, a friend raids it, and RAIDS ON YOUR HARBOUR with a WATCH button that replays the raid frame for frame.
Storage: use ONLY the NotesMosaic bridge's documented calls (get_rules, search_knowledge/read_knowledge for "sandbox database", get_starter) and quote each one you use. A person's own store is personal; a visitor with no account has none; a game that must SHARE a store LOADS it.
Constraints: NEW files only (game/src/harbour.js, store.js with an in-memory stub of the same API for walls, raids.js, layout.js) and small hooks into main.js, hud.js, index.html. The sim stays the one source of rules; a layout is applied by building a base object for the sim. Validate a drop with the sim's own pathing. Another builder is editing game/src/fx.js and tools/ right now: do not touch those. Build to a separate outDir, no upload. The demo raid's hash and every existing wall must stay green.
Walls (planted red then green, tools/stretch_walls.mjs, one JSON line each into the record): S-L1 save then load gives the same base hash; S-L2 a drop that seals the Hearth is refused; S-R1 a stored raid replays to the same end hash and stars; S-R2 the owner's list shows the row the friend's raid wrote. Capture C9 on the manual clock at 1080x1920 and 1920x1080.
Kill: if the usage kill point is reached before S-R1 is green, stop and say "not built" in one line.
```
Round 1 corrections (the lead read C9 at full size; the list and WATCH accepted): "a moved building leaves its water pool behind: re-bake the pools on every drop (or move the pool as a decal while lifted) · the build view's landscape camera is too close: open it on the wide opening camera · the list title sits under the x1/x2 buttons: own row, and add the build view and the list to G3 · WATCH must hide the tray and the retreat plate and show a banner 'WATCHING <name>'S RAID' with x1 x2 and a close · a friend's door must not depend on a URL query a framed game may never see: a HARBOURS TO RAID list from the shared store · write, and run, a two-person live check (the owner and a visitor with no account) whose first question is whether the bridge accepts a visitor's raid row."

## P9. The merged ship (Sonnet E again)
```
Both builders are DONE; nobody else is editing. You own the merged ship, one run each, in order:
1. HIT PULSE HUE: the pulse mixes toward bone and turns rust roofs pink. Change it to brighten the material's own colour (emissive = base colour x 0.35 for 2 frames), never a mix toward a neutral. Write a wall: render one hit on a cottage and read the roof's pixel hue on the pulse frame; it must stay within 10 degrees of rust. Plant red with the old mix, then green.
2. ONE ORDER FOR THE WALL RECORD: prove.mjs rewrites the record, so write tools/prove_all.mjs that runs prove.mjs --prove, a1_prove.mjs, game_walls.mjs --prove, stretch_walls.mjs --prove and the pulse wall, then counts the record: every line red then green. Also run node --test tests/.
3. vite build into game/dist; snapshot it into ship/ with rights.json; re-upload to the SAME game (begin_bundle_upload with game_id). It stays PRIVATE.
4. playtest_game in Chromium and WebKit, read get_playtest. The terrain re-bake is new, so check nothing grows when turned. Update ship/p1_weigh.json.
5. The touch walk and the stretch's touch walk on the built dist, both engines, upright and turned; all green.
6. The two-person live check with every session marked as a check (an install id starting with `mosa-check-`).
```
Success: see RECEIPTS.md (the lines marked pending were filled by the lead).

## P10. This proof guide and the capture index (Sonnet P)
```
Write the proof guide in proof/ in the shape of the previous episode's proof pack: README, PROMPTS_ORIGINAL (verbatim from the session transcript by script), PROMPTS (cleaned), REPRODUCE, RECEIPTS, TOOLS, meter/. Write the capture index reel/capture/CAPTURE.md for the filming session. Change no code. One usage number in every public file, read once at the end by the lead: write about 2.5% of the weekly limit (this build session 2.06%, band 2.04 to 2.08, from engine/tools/session_usage.py; the scout and feasibility study before it about 0.4) and 15:36 EST, 7 Dec 2026 wherever it goes and never a figure. Clean room: the original's terms never in our voice.
```
Success: this pack.

## What the creator typed
the creator's own typed prompts were few, and all of them came through the series' scout session before the build began: the kickoff ("see if we can remake <GAME> with less than 5% with the high quality and all I asked for"), "the sniping one needs to be the winning format and us breaking down and showing what's up", and the allowance to use the day's shared budget. The first message the lead received is entry 01 of PROMPTS_ORIGINAL.md. Everything else was the orchestrator's.
