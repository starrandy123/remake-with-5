# PROMPTS_ORIGINAL: the prompts as they were sent, verbatim
Source: the session transcript of the orchestrator (Opus lead, session <session id>), extracted by script: the first message the lead was started with, every `prompt` of an Agent call (the briefs to builders R, B, C, D, E, G and P) and every `message` of a SendMessage call to a builder (the correction rounds). Clock times are EST (the transcript stamps are UTC minus 5 hours). The text is unedited, including local paths and the lead's long briefs. The cleaned, paste-ready versions are in PROMPTS.md; each entry below says which step it maps to.
Not in this file: the creator's own words that came inside other sessions' relays (his words are quoted inside the briefs themselves, as they were given to the builders); the scout and feasibility study that came before the session (the two files the first message points to: HANDOFF_BRIEF.md and FEASIBILITY.md in `scout/2026-12-07_remake5_clash/`); builders' hand-backs (reports, not prompts); the lead's messages to other Claude sessions (not prompts to a builder); anything inside system reminders.
The first message was not typed by the creator: the scout session wrote it for the lead (`scout/2026-12-07_remake5_clash/START_PROMPT.txt`), with his words inside the brief it points to.
Builder letters: R reference read of the footage · B the sim and its walls · C the Forma pack · D the render, effects, HUD, touch and film pages · E the ship (NotesMosaic checks) · G the stretch (your harbour, a friend's raid) · P this proof guide.

---

## 01. 12:49:38 EST · THE LEAD (launch prompt) · 
Maps to: P0

````
You are the Opus lead for "Can I remake Clash of Clans with less than 5% of my Claude usage?": one raid on one base, as our own original harbour village and troops. Read <ContentFunnel>/scout/2026-12-07_remake5_clash/HANDOFF_BRIEF.md first, then FEASIBILITY.md beside it: together they are the whole brief, the creator's words included. Claim your 4 points, write the start meter, then design (DESIGN.md) and send Sonnet builders. If the lessons file or the series plan's §9 is not there yet, carry on and read it when orgo-u-f1 tells you it has landed. Capture the SNIPE-format moments as you build, and stop at the brief's kill points.
````

---

## 02. 12:57:06 EST · ORCHESTRATOR to a NEW agent · R: reference read of footage
Maps to: P1

````
You are research agent R for the episode "Can I remake Clash of Clans with less than 5% of my Claude usage?" (the creator's content series). The Opus lead designs; you READ THE ORIGINAL'S FOOTAGE so our original game can match its timing and mechanics (never its look). the creator's words (7 Dec): "see if we can remake clash of clans with less than 5% with the high quality and all I asked for". His earlier verdict on the sniping episode, when its blast frames were rebuilt beat for beat from the original's: "Perfect!".

EP = <EP> . Read first: EP/DESIGN.md (§2, §4 "Impact frames", §10 C5/C8) and <ContentFunnel>/scout/2026-12-07_remake5_clash/FEASIBILITY.md §1-§2. The method you copy: <remake5>/ep2_snipe/research/REFERENCE_READ.md (skim its first 40 lines).

THE JOB: watch the credited footage by FRAME-STEPPING in a headless browser — LOOKING ONLY. No downloads: no yt-dlp, no saving the video stream, no ffmpeg on the stream. Screenshots of the paused player are fine (that is how the sniping episode read its source).
Videos: primary https://www.youtube.com/watch?v=u2y7VRsVi88 (TH5 giant & archer 3-star war attack), second https://www.youtube.com/watch?v=uZgXZLygkCQ . Read on each page and record verbatim: title, channel, view count, upload date (the scout could NOT verify these).
Method: Playwright Chromium (require it via createRequire(process.env.PLAYWRIGHT_DIR ? process.env.PLAYWRIGHT_DIR + "/" : process.cwd() + "/")('playwright'), headless, args ['--use-angle=metal','--ignore-gpu-blocklist']); dismiss consent; pick the highest quality offered; then `v.pause(); v.currentTime=t;` and wait for 'seeked' before each screenshot of the video element. Step at 1/30 s around impact beats. If the watch page refuses headless playback, try https://www.youtube-nocookie.com/embed/<id>; if that also fails, STOP and report what you saw — do not download.

WHAT TO MEASURE (each with its timestamp, the frame file, and the duration as frames at 30 fps and seconds):
a) The camera at rest: estimated pitch, the fixed 45° yaw, how orthographic it looks (do parallel edges converge?), how much of the village fills a 16:9 frame at the default zoom; zoom range seen.
b) Landing troops: what a tap shows (puff, how many appear), the look of the no-deploy border when shown (describe only).
c) The first defense shot (a cannon-type and the archer-tower type): turret turn, recoil, muzzle flash frames, projectile flight time and speed in tiles/s (count wall segments as 1-tile rulers), the hit flash on the troop.
d) A building being hit: flash? shake (how far, how long)? when does smoke/fire appear?
e) A building destroyed: frames from the last hit to rubble, the dust cloud's size against the footprint, debris, how long smoke lingers.
f) A wall-breaker blast: frames, flash, ring, how many wall segments go, radius.
g) A star earned and the % counter: the star's pop-in timing (appear, hold, fly to its slot), the counter's behaviour when a building falls.
h) Troop heights against a building footprint (ratio), walking speeds in tiles/s for the melee troop, the ranged troop and the tank.
i) The mortar: shot interval, arc flight time, splash look.
j) The end screen: describe the layout in words only (we will NOT copy it).
k) Brand colours for our clean-room palette check: sample hex values from your screenshots for the grass, wall stone, the gold/yellow, the purple resource colour, roofs, HUD gold, HUD green — a list of ~10 hex in research/ORIGINAL_BRAND_COLOURS.json with where each was sampled.
l) For the reel (C8): candidate SAME-MOMENT timestamps in the original for: the first defense hit, a wall blown, a building crumbling, a star popping; and ONE continuous 6-8 s stretch that holds a landing, a tower firing, a wall blown and a building falling (the creator's audience asked for longer stretches, not 1 s clips).

OUTPUT: EP/research/REFERENCE_READ.md (sections a-l; a short "beat table" of impact frames at the top; every number with its source timestamp; mark anything you could not see as NOT SEEN), EP/research/frames/*.png (30-60 frames, named like yt1_2m03s15f_cannon_flash.png), and EP/research/IMPACT_SHEET.png — a tile sheet of the impact beats frame by frame (shot, hit, crumble, blast, star), each tile labelled with its timestamp (the lessons say impact frames are read on a tile sheet). Update the report file as you go so nothing is lost if your tools are stopped by the usage guard.

RULES: looking only, no downloads (the creator's rule: downloads need his yes). Do not read or open Sir-Teo/web-coc, necm1/coc-html5 or the Fandom wiki. Do not write outside EP/research/. Do not touch other episodes' folders (reading ep2's REFERENCE_READ is fine). Keep it efficient: one browser, no more than ~70 screenshots. Your final message: the beat table, the C8 timestamps, the views/dates as read, and anything that blocked you — concise.
````

---

## 03. 12:57:29 EST · ORCHESTRATOR to a NEW agent · B: deterministic raid sim + walls
Maps to: P2

````
You are builder B for "Can I remake Clash of Clans with less than 5% of my Claude usage?" — our ORIGINAL game STILTWATER RAID (one raid on one harbour village). the creator's words (7 Dec): "see if we can remake clash of clans with less than 5% with the high quality and all I asked for". Standing rule: proven open tools first, every rule a test proven RED with a planted defect then GREEN. You build THE SIM and its walls only (no rendering).

EP = <EP> . Read first: EP/DESIGN.md (all; §6 technical approach, §7 our numbers, §8 the base, §9 walls are your spec) and <ContentFunnel>/scout/2026-12-07_remake5_clash/FEASIBILITY.md §1 and §5 (rows S1-S5).

BUILD (EP/sim/, pure ES modules that run in Node AND the browser — no three.js, no DOM, no Math.random, no Date/performance in the sim):
1. Vendor EasyStar.js (MIT): `npm pack easystarjs@0.4.4` in a scratch dir (<scratch dir>), check package.json has no install scripts, read its LICENSE, and copy the bundled dist file into EP/vendor/easystarjs/ with LICENSE, VERSION.txt (version + tarball sha) and a note that it bundles `heap` (MIT) — record both. Make it importable from an ES module in both Node and a browser (a tiny ESM shim around the UMD is fine). Use `enableSync()`, diagonals on, no corner cutting, walls acceptable with a tile cost, building tiles closed. Verify sync calculation finishes in one call (set iterations accordingly).
2. EP/sim/rules.js — every number of DESIGN §7 in one place (the ONE source). EP/sim/base.json — the Stiltwater layout of DESIGN §8 (40×40, 16 buildings with ids/model/footprint, ~40 wall segments, the inner ring SEALED, the outer arc with ONE two-tile gap on the north-east, the island/water mask) with an ASCII map in a header field. Use the model names: hearth, bolt_post, watch_spire, lobber, smokehouse, cottage, net_loft, boat_shed, cistern, salt_pan; wall segments as `wall`.
3. EP/sim/sim.js — createSim({base, rules, seed, debug}) with: deploy(type,x,z) → {ok, reason} (margin/water/army refusals); step() advances one 20 Hz tick and returns EVENTS (deploy, retarget, path, shot{from,to,kind,travelTicks}, hit, wall_down, building_down, troop_down, pct, star, phase, end); a read-only state snapshot for a renderer (buildings, walls, troops with prev/curr positions and facing and state idle|move|attack|dead, projectiles with from/to/progress, clock {tick, phase scout|battle|over, remaining}, pct, stars[3], army left); hash() over a canonical state; in debug, each troop's current path and target per tick (for a film of the paths, capture C4). Scout 30 s then battle 180 s; the battle starts at the first landing or at scout end. End conditions per DESIGN §3.6 plus retreat().
   Targeting, pathing, projectiles, splash, dead zone, Breacher behaviour exactly as DESIGN §6 "Targeting". Razed % and stars as DESIGN §7.
   EP/sim/replay.js — runReplay({base, seed, deploys:[{t,type,x,z}]}) → {events, end:{stars,pct,ticks,hash}}.
4. Walls W1-W12 of DESIGN §9 as node:test files in EP/tests/ (one file per wall or grouped), each with small purpose-built mini-bases where that is clearer than the full base (e.g. W9: a sealed pen vs a pen with a gap; W5: a troop at 3 tiles from the Lobber; W6: a synthetic air target).
5. EP/tools/prove.mjs --prove: for EACH wall, copy EP/sim to a temp dir, apply that wall's PLANTED DEFECT as a real source edit on the copy (e.g. W1 adds a Math.random to the step; W4 counts buildings equally; W5 removes the dead-zone check; W8 makes the Bulwark take the nearest; W9 sets wall cost to 0 or infinite; W10 lets the Breacher survive …), run the wall against the copy (must FAIL), then against the real sim (must PASS). One JSON line per wall into EP/reel/capture/C6_prove.jsonl: {wall, words, plant, red:{pass:false,msg}, green:{pass:true}, ts}. Exit non-zero if any plant fails to go red or any real wall is not green. No plant flags in the shipping code.
6. EP/REQUIREMENTS.md — one plain-word card per wall (how it would read on a reel card, e.g. "A bulwark walks past houses straight at the guns"), the check's name, and the FEAS source or "ours, tuned by footage".
7. Replays for the film: EP/sim/replays/demo_raid.json (a deliberate, good raid: west landing, breachers on the inner ring, earns 3 stars or 2 with ≥ 80 %), EP/sim/replays/naive_spread.json (taps spread around, 1-2 stars). EP/tools/ascii_replay.mjs prints the grid at chosen ticks (troops, walls, rubble) for debugging. Report the tuning outcome; if the numbers of DESIGN §7 do not give "naive 1-2 stars, planned 3", tune within the same ratios and record the change in rules.js comments as OURS.
8. Performance: measure the mean and the worst step time with 52 troops in Node; target mean < 2 ms.

RULES: research before code — read EasyStar's README/API at source before using it; the architecture idea (sim apart from presentation, fixed 20 Hz, replay from inputs) may be cited as Sir-Teo/web-coc's README idea, but DO NOT open its code, data or art. Downloads: only easystarjs (cleared). Do not write outside EP/sim, EP/tests, EP/tools, EP/vendor/easystarjs, EP/REQUIREMENTS.md, EP/reel/capture/C6_prove.jsonl. Never touch other episodes' folders or git stash. Keep a running EP/sim/B_REPORT.md updated after each milestone (the usage guard can stop tools and a lost report costs a redo).
DONE TEST: `node --test EP/tests/` all green; `node EP/tools/prove.mjs --prove` exits 0 with every wall red-then-green in C6_prove.jsonl; both replays run headless with their summaries in B_REPORT.md; step timings recorded. Final message: concise — files, the prove summary line per wall, replay results, timings, any design point you could not meet and why.
````

---

## 04. 12:57:53 EST · ORCHESTRATOR to a NEW agent · C: Forma asset pack + lineups
Maps to: P3

````
You are builder C for "Can I remake Clash of Clans with less than 5% of my Claude usage?" — our ORIGINAL game STILTWATER RAID: a stilt-house tidal harbour village raided by harbour raiders. the creator's words (7 Dec): "see if we can remake clash of clans with less than 5% with the high quality and all I asked for". Every mesh is written as CODE in Forma (as the sniping episode did). A comment on the winning reel: "forma is only good if your game is very blocky it sucks at making rounded objects" — so the round things must read round, and the troops are judged at full size early.

EP = <EP> . Read first: EP/DESIGN.md §4 (the art direction, the palette, the building table with PART NAMES IN BUILD ORDER, the raiders), §5 (clean room), §10 C2; and <remake5>/ep2_snipe/forma/FORMA_NOTES.md (Forma 0.4.5's syntax, gotchas, `--scene`, world-space vertices). Run `forma spec` once.

TOOLS: Forma is already installed (GPL-3.0, build-time only): run `<your forma.sh> eval --strict --critique --scene --out EP/forma/out/<name>.glb EP/forma/assets/<name>.forma` from EP (never write inside ep2_snipe; keep our .forma files in EP/forma/assets — Forma's eval can read any path). For full-size looks, make EP/package.json pinned like ep2 (three 0.187.0, vite 6.4.6; `npm install --ignore-scripts`) and a viewer page EP/tools/viewer/ adapted from a COPY of ep2's viewer/ and tools/shot.mjs (Playwright via createRequire(process.env.PLAYWRIGHT_DIR ? process.env.PLAYWRIGHT_DIR + "/" : process.cwd() + "/")('playwright')), lit our way: warm low sun #FFD9A8 from WSW at ~28°, hemisphere #9FD3D0/#7C6448, flat shading, a thin dark-tar inverted-hull outline #241913, on wet-sand ground #B9A27A.

BUILD (1 world unit = 1 tile; footprint centred on the origin, sitting on z0=0; Z-up in Forma — check how the GLB arrives in three.js and note it):
1. The 10 building models of DESIGN §4's table (hearth 4×4, bolt_post, watch_spire, lobber, smokehouse, cottage, net_loft, boat_shed 3×3, cistern 2×2, salt_pan 3×3). Each part a named variable IN BUILD ORDER exactly as the table says (the game throws these same parts when a building crumbles, and the reel assembles them in this order). Heights: cottages ~3, Hearth ~5.5, Watch Spire ~7, Bolt Post ~3, Lobber ~3.5 at rest.
2. The palisade: wall_segment (1 tile: tarred driftwood stakes, rope lashing, ~1.3 tall), wall_post (joint), wall_broken (stumps). Rubble: rubble_2, rubble_3, rubble_4 (planks, stone, a roof slab; low, darker).
3. The four raiders (DESIGN §4: Brute 0.8 tall with a two-handed mallet; Slinger 0.75 lean with a sling loop over the head; Bulwark 1.3 with a door-sized nailed plank shield and a ROUND riveted copper diving-bell helmet; Breacher 0.6 rolling a big ROUND banded black powder keg with a fuse) as separate rigid parts: body, head, arm_l, arm_r, leg_l, leg_r, prop (+ shield / keg). Everyone wears a rust-and-ochre sash. ≤ 600 tris each. Round parts: enough segments (≥ 12) or revolve/loft so they read ROUND at full size.
4. Projectiles: harpoon, dart, stone_pot, sling_stone. Props: rowboat, crate, lantern.
5. Materials: ONLY the palette of DESIGN §4, one `mat()` per palette key named by the key (e.g. mat("weathered_wood", color=…)), so a census can match every colour. No textures, no images.
6. EP/forma/out/pivots.json: per model, the pivots the game needs (troops: hips, shoulders, neck; bolt_post/watch_spire/lobber: the turret pivot and which parts turn; lobber: the arm pivot; smokehouse/hearth: the smoke emitter point; hearth/spires: the pennant mount).
7. Full-size looks (YOU check them before reporting): EP/forma/LINEUP.png (all 10 buildings + a wall run + rubble, at a 45° yaw / ~52° pitch narrow-FOV camera like the game's, 1920×1080), EP/forma/LINEUP_troops.png (the 4 raiders big, front and three-quarter, 1920×1080), EP/forma/SILHOUETTES_64.png (each raider as a black silhouette 64 px tall on white — they must be told apart at a glance), and per-asset front/side/top under EP/forma/shots/. If a raider reads as a pile of boxes at full size, rebuild it rounder (more segments, revolve, loft) before you report; if Forma truly cannot do a part, say which and propose the route (a three.js lathe written as code) — do not silently switch.
8. C2 capture for the reel (the hero is the Hearth): EP/reel/capture/C2/ — the hearth's .forma at 5 stages (stilts → deck → walls → roof → chimney+cupola+pennant), the GLB after each stage, the exact command line and Forma's real output (ms, parts) for each, and 36 turntable frames of the finished Hearth at 1080×1080; a NOTES.md listing them.
9. EP/CREDITS.md section "Models (ours, written in Forma 0.4.5)": every GLB, its source file, tris; Forma's licence (GPL-3.0-or-later, build-time; we ship only exported geometry — cite the GPL FAQ entry on program output). EP/tools/a1_census.mjs (wall A1): every GLB in EP/forma/out is listed in CREDITS.md; every material colour is within a small ΔE of a palette entry and the palette count equals the list; the silhouette sheet exists. Prove it RED with plants (an off-palette colour in a copied GLB; a GLB missing from CREDITS), then GREEN; append the lines to EP/reel/capture/C6_prove.jsonl in the same JSON shape B uses ({wall, words, plant, red, green, ts}).

RULES: clean room — none of the original's names, shapes or palette (no stone castle, no grass, no gold, no purple, no knights/orcs/goblins); no AI-generated images or models; downloads only three and vite at ep2's pins. Do not touch EP/sim, EP/tests, EP/game or other episodes' folders (reading/copying ep2's viewer is fine). Never git stash. Keep EP/forma/C_REPORT.md updated after each milestone (the usage guard can stop your tools). Triangle budget: buildings 200-1500, walls ≤ 120, raiders ≤ 600.
DONE TEST: every model evals under --strict (watertight, or the exception named); the LINEUP / LINEUP_troops / SILHOUETTES_64 images exist and you looked at them at full size; pivots.json; C2 captured; A1 red then green. Final message: concise — files, tri counts, what you judged weak, the image paths for the lead to judge.
````

---

## 05. 13:16:44 EST · ORCHESTRATOR to a running agent (SendMessage) a2936207812b3a6a4 · C correction round 1: palisade, spire, others
Maps to: P3 (correction round 1)

````
Lead's verdict on LINEUP.png and LINEUP_troops.png, read at full size. The RAIDERS ARE ACCEPTED as they are: the silhouettes are distinct and the round parts read round. Most buildings are accepted. Correction round 1 below; rebuild in place under the same file names, part names and pivots (builder D is already loading forma/out/*.glb). Your round-1 budget is small, so make only these changes:
1. PALISADE, the most-seen asset at about 100 tiles of it: it reads as a row of mushrooms or cupcakes (rounded caps plus a thick white band). It must read as a sharpened-stake palisade. Use 5-6 stakes per tile, each a 6-8-sided post with a POINTED tip (a cone or a pyramid cut). Vary the heights between 1.1 and 1.45, and lean a few slightly. Use driftwood #A39A8A and weathered wood, no rust caps. Lash with TWO thin dark tar rope lines (thin, not a white band). wall_post becomes a thicker taller post (1.6) with a lashed crosspiece. wall_broken becomes 2-3 splintered short stumps plus one stake lying down.
2. WATCH SPIRE: it reads as a WATER TOWER (the solid bowl). Make the top a crow's nest: an open plank floor with a post-and-rail railing (posts at the corners plus a rail), and a small pointed sailcloth or slate cap on 4 thin poles above it. Hang the lamp as an ochre lantern (no teal gem). Keep the dart thrower clearly visible on the rail, about 1 tile long. The turret parts stay the turret.
3. BOLT POST: the ballista is too small for its tub, and at game zoom it vanishes. Scale the bow and stock up about 1.6x (a bow span of about 2.2 tiles, harpoon shaft thicker) so it pokes out of the parapet. Make the parapet's top edge weathered wood, not grey.
4. LOBBER: the turntable is a big black disc. Make it weathered wood with tar bands.
5. COTTAGE: the roof is bland beige. Make it rust with a thin ochre ridge, so the village gets warm roofs among the slate, sailcloth and verdigris.
6. RUBBLE (2/3/4): too flat and scattered. Give each pile a low irregular MOUND base (mud #7C6448, darkened, about 0.35 tall at its centre) with planks and stones poking out of it at angles, so it reads as a heap where a building stood.
7. Fix the rowboat cavity (shell or cut) and seat its oars in the oarlocks; it bobs at the dock in the opening shot.
After the changes: re-run build_forma.py, make_pivots.py, make_credits.py and a1_census (it must stay green), re-render LINEUP.png plus a close shot of the palisade (a 6-tile run with a post and a broken stretch) at the game camera, LOOK at both, and report in 5 lines with the image paths. If B's prove.mjs rewrote C6_prove.jsonl, re-append your A1 line.
````

---

## 06. 13:17:21 EST · ORCHESTRATOR to a NEW agent · D: render, game, HUD, VFX, film pages
Maps to: P4

````
You are builder D for "Can I remake Clash of Clans with less than 5% of my Claude usage?". The game is our ORIGINAL STILTWATER RAID: one three-minute raid on a stilt-house tidal harbour village, played on a phone. the creator's words (7 Dec): "see if we can remake clash of clans with less than 5% with the high quality and all I asked for". The bar that rejected an earlier build of his: "Look at the promo videos, they had a literal world and motion and all ... Where is the quality and depth!". You build the GAME people play and the film pages the reel is cut from. The Opus lead judges your screenshots at full size beside the original's footage, so polish counts, not only green checks.

EP = <EP> . READ FIRST (all of it; it is your spec): EP/DESIGN.md. Then EP/sim/B_REPORT.md (the sim API, events, snapshot; the sim is DONE and proven: EP/sim/*.js, EP/sim/base.json, EP/sim/replays/*.json), EP/forma/C_REPORT.md and EP/forma/out/pivots.json (27 GLBs: part ORDER per model, the AXES — a GLB arrives Y-up, Forma (x,y,z) → glTF (x,z,-y), models face +x — the turret/arm/raider pivots, smoke emitters, pennant mounts; vertices are baked in world space so parts are re-pivoted at load), EP/CREDITS.md. Also EP/tools/viewer/look.js (builder C's lighting) as a starting point. EP/research/REFERENCE_READ.md is being written by another agent now; when it exists, its beat table sets the impact timings and the camera pitch. Until then use DESIGN's numbers, and keep EVERY feel number (timings, shake, flash frames, camera) in ONE file EP/game/src/feel.js so the lead can retune it.

Builder C is rebuilding a few GLBs right now in a correction round (the palisade, the spire, the bolt post, the rubble, the cottage roof, the rowboat): same file names, part names and pivots. Load them from EP/forma/out at build time; do NOT edit EP/forma/src or EP/forma/assets.

BUILD — EP/game/ as a vite app (EP/package.json already pins three 0.187.0 and vite 6.4.6). It builds to a static folder with relative paths, because it gets uploaded to NotesMosaic.
1. Libraries (cleared by the brief; scan each first: package.json scripts, LICENSE): three.quarks (MIT) and @three.ez/instanced-mesh (MIT) at versions compatible with three 0.187 (check their peerDependencies; if instanced-mesh will not run on r187, use THREE.InstancedMesh and say so), and ZzFX (MIT). `npm install --ignore-scripts` with exact pins; copy each LICENSE into EP/vendor/<lib>/ with a VERSION.txt; add a "Code libraries" section to CREDITS.md (also easystarjs, already in EP/vendor/easystarjs).
2. The sim runs in a fixed 20 Hz accumulator (import EP/sim directly; do not change its rules). The render interpolates prev→curr. EVENTS drive every effect. Support a MANUAL CLOCK: `window.__advance(nFrames)` steps a fixed 1/60 s per frame with no real time, so headless capture is deterministic at any resolution.
3. The world. A mud island with planked boardwalks; wet-sand flats around it; teal water beyond, as a shader plane (deep #1F6F73 → shallow #3FA39A by distance to the island, a moving foam band at the shore and around stilts, sun glints). The village is ALIVE before any tap: water lapping, pennants waving (vertex shader), chimney smoke (quarks) from the Hearth and both smokehouses, two rowboats bobbing at a dock, two gulls circling. DRESS the courtyard between the palisade rings and the island with LOW decor the sim ignores: boardwalk strips, crates, barrels, lantern posts, drying racks, puddles. Right now the base reads bare between the rings, and the lead wants a lived-in village.
4. Buildings: per model, merge the parts into ONE vertex-coloured geometry (part material colour → vertex colour), keep the part list for the crumble, and instance models that repeat. Turrets (bolt post, spire, lobber) turn to face their target and recoil; the Lobber's arm swings on its shot (check the sign flagged in pivots.json). Walls: each sim wall segment is 2 tiles, so place two 1-tile wall_segment instances along it and wall_post at ends and corners; on wall_down, swap in wall_broken. Shadows: one directional shadow map from the warm low sun, autoUpdate OFF, re-rendered on a structural change. Raiders get a soft blob shadow.
5. Raiders: animate with instance matrices or, better for draw calls, a vertex shader. A recommended route is ONE instanced draw per raider type: merge its parts with a partId attribute and pass per-instance state (position, facing, phase, action) so legs swing on a walk, the mallet or shield or sling swings on an attack, and the Breacher's keg rolls. Faces turn to the target. Landing = a sand puff and a small squash-and-stretch pop.
6. IMPACT FRAMES, the money shot (DESIGN §4): a muzzle star and recoil on each shot; projectiles that fly (harpoon streak, dart glow, lobbed stone-pot arc with a dust trail, sling stones); a white hit flash on troops and an emissive white-hot pulse plus shake plus splinters on buildings; roof smoke below 50 % HP and fire flicker below 25 %; the CRUMBLE, where the building's OWN Forma parts burst up and out, tumble and sink in ~0.5 s with a dust ring ~1.5× the footprint, then rubble_N appears with smoke lingering ~3 s, and a small camera shake for the Hearth only; the keg blast (flash, shock ring from the sim's `blast` event, stakes thrown); a star burst (a brass 8-point compass star big at centre, then flying to its slot) with the razed % ticking up.
7. Camera: PerspectiveCamera with fov ~25, a fixed 45° yaw and ~52° pitch (retune from the reference read), pinch zoom clamped between the whole village and a close view, pan clamped, no rotation. The opening frame holds the whole village in both 16:9 and 9:16.
8. Input (DESIGN §3.2): a tap lands a squad; press-hold 0.2 s then drag lays a line; a quick drag pans; two fingers pinch and pan; desktop has click, hold-drag, right or space-drag pan and wheel zoom. A refusal shows the dashed bone tide-line margin for 1.5 s with a rust ripple.
9. HUD (DESIGN §4 HUD, a DOM overlay): sailcloth panels with rope edging, bone text with a tar outline, one OFL font ALREADY ON DISK. Search EP/../, <the NotesMosaic repo> and <ContentFunnel> for .woff2/.ttf with an OFL licence file; pick a condensed face, NOT a chunky cartoon one, and record it in CREDITS. Top-left: RAZED % with a bar and three compass-star slots. Top-right: the clock (scout 0:30, then 3:00). Bottom: the four tags with counts. A "Sound the retreat" plate. The results card is a pinned sail (stars, % razed, time, raiders spent, "Raid again"). TAP TO START on touch devices. No HUD element overlaps another, upright or turned.
10. Sound: ZzFX presets of our own (DESIGN §4 Sound), started after the first tap.
11. Boot: `if (window.__MOSA_BOOT) window.__MOSA_BOOT.ok = true;` on the first PAINTED frame. URL params: `?replay=demo_raid|naive_spread` plays a stored replay; `?seed=`; `?debug=paths`.
12. Film pages (the reel is animated from these; the game's own files stay as they are): EP/film/assemble.html?assemble=1 (C3: the water draws, the island and docks appear, the palisade rises segment by segment, the buildings drop in one by one in their part ORDER, on the manual clock); EP/film/paths.html (C4: a replay with each troop's A* path and target line drawn on the grid from the sim's debug output, the Bulwark's and a Breacher's highlighted, a wall going sealed → blown); EP/film/replay.html?replay=…&w=&h=&cam=wide|close|follow (any resolution, manual clock). A Playwright script EP/tools/film_capture.mjs renders a frame range of any of these to PNGs (require playwright via createRequire(process.env.PLAYWRIGHT_DIR ? process.env.PLAYWRIGHT_DIR + "/" : process.cwd() + "/")('playwright'), chromium with --use-angle=metal --ignore-gpu-blocklist).
13. Walls, each planted RED then GREEN, appended to EP/reel/capture/C6_prove.jsonl in the existing shape: G1 boot.ok fires on the first painted frame (plant: set it before the first render); G2 TAP TO START shows on a touch-emulated page (plant: remove it); G3 no HUD overlap at 390×844 and 844×390 (plant: overlap two elements); X1 the browser replays demo_raid to the SAME end hash as Node (plant: a Math.random in a render-side call into the sim); C1 the clean-room scan of the built bundle and the repo for the banned names in DESIGN §5 (plant: "Elixir" in a string) plus the palette distance against EP/research/ORIGINAL_BRAND_COLOURS.json once the reference agent writes it (until then, the names half, said so).
14. Performance: read renderer.info. Draw calls < 150 mid-raid with 50 raiders and effects, 60 fps on this laptop. Cap the pixel ratio at 2; the shadow map is 2048 on desktop and 1024 on touch.

BEFORE YOU REPORT, look at your own full-size screenshots and fix what reads as a prototype. Save them to EP/game/shots/: the opening frame (1920×1080 and 1080×1920, no tap), mid-raid when the first tower fires (demo_raid), a building mid-crumble, a keg blast, the results card, and the debug paths view.
RULES: no AI-generated images, models or audio; no other downloads; clean room (DESIGN §5). Do not change EP/sim's rules or numbers (if you find a sim bug, fix it minimally, re-run `node --test tests/` and `node tools/prove.mjs --prove`, and report it). Do not touch EP/forma/src|assets or other episodes' folders, and never git stash. Keep EP/game/D_REPORT.md updated after each milestone (the usage guard can stop your tools). DONE TEST: `npx vite build` passes; the walls are green after red; demo_raid plays to 3 stars in the browser with the Node hash; the screenshots exist and you judged them. Final message: concise — what was built, renderer.info numbers, the wall lines, the screenshot paths, what you judge weakest.
````

---

## 07. 13:22:20 EST · ORCHESTRATOR to a running agent (SendMessage) a1d5995e7eaa0c28c · Feel retune from the reference read
Maps to: P4 (the feel retune from the reference read)

````
From the lead: the reference read has landed (EP/research/REFERENCE_READ.md, IMPACT_SHEET.png, ORIGINAL_BRAND_COLOURS.json). Set these in game/src/feel.js; they override DESIGN where they differ, beat for beat with the original at 30 fps.
1. CAMERA: pitch about 36° above the horizon, not 52°. The original's map diamond is 1.68:1 on screen and reads orthographic, so use a narrow fov (about 18-20°) or an OrthographicCamera, with a fixed 45° yaw. The opening frame still holds the whole village.
2. LANDING: a pale ground ring for 2 frames at the tap, a puff about 2 tiles wide for 11 frames, and the raiders step out of it about 12-14 frames after the tap.
3. DEFENSE SHOT: a ground glow plus a white muzzle puff for 3 frames, then grey smoke lingering at least 14 frames. Keep the turret turn, recoil and projectile flight: the original's are too small to read, so ours are a readable upgrade.
4. KEG BLAST: a white flash for 3 frames. The wall segment goes to broken on the SAME frame as the flash (the original swaps in one frame). Smoke grows from +3 frames and lasts at least 0.9 s; splinters from +5 frames last about 1.5 s, thrown about 2 tiles.
5. CRUMBLE, a change from DESIGN: the original swaps building → rubble in ONE frame on the last hit, with a small dust puff (about 0.4 of the footprint, at least 7 frames). So on building_down, show the rubble pile on that same frame and burst the building's own Forma parts OUT of the spot as debris (tumble and sink about 0.5 s), plus a dust puff about 1× the footprint and lingering smoke. It is richer than theirs and on the same beat: no half-second delay before the rubble.
6. % AND STARS: the razed % JUMPS to its new value on the building_down frame (no count-up). A star appears IN ITS HUD SLOT one frame later and grows (scale 0 → 1.25 → 1 over about 8 frames) with a chime and a brass glint: NO centre-screen burst. Our 8-point compass star stays our shape.
7. C1: ORIGINAL_BRAND_COLOURS.json now exists, so do the palette-distance half of C1 too.
Carry on with everything else as briefed.
````

---

## 08. 13:47:04 EST · ORCHESTRATOR to a running agent (SendMessage) a1d5995e7eaa0c28c · D correction round 1 from the lead
Maps to: P5

````
Lead's verdict at full size (01, 03, 04, 09). The world is right: the island, the water, the long shadows, the palisade and the sailcloth HUD read as a real game and plainly not the original. ACCEPTED as the base. Correction round 1 (of 2); keep everything else as is:
1. HIT FLASH: a hit turns the whole Hearth flat WHITE (09) and makes the cottage's rust roof PINK (04). That reads as a bug. Make it a short pulse: about 2 frames, about 35 % toward bone #E6DCC6 (or a bright rim), never a white-out, and never stacked when hits land on consecutive frames (re-trigger, don't add).
2. CRUMBLE: in 04 the Bolt Post reads as one big slab tipping over, and there is almost no dust. On building_down, the rubble shows on that frame (keep). The Forma parts fly as SEPARATE chunks: random spin, outward 2-4 tiles/s, up 3-5 tiles/s, gravity, a bounce or settle, then sink and fade by ~0.8 s. Then a DUST CLOUD that is the beat's body: 8-14 billowing sand-coloured puffs (dry sand #D2BE94 to mud #7C6448, fairly opaque at first), bursting to about 1.5× the footprint, rising and thinning over about 1.2 s, plus a few dark splinters and the lingering smoke. It must read as "a building collapses in a cloud" from the whole-village zoom.
3. THE SHOT must read from the whole-village zoom on a phone; it is the hook frame. In 03 it is a thin orange hairline. Use a bone-white muzzle star big enough to see at full zoom (3 frames), the projectile mesh at about 1.5× with a bright emissive streak about 0.8 tiles long, and the grey smoke puff for at least 14 frames. The turret visibly swings to its target first.
4. WATCH SPIRE: in 03 the left spire's sail cap is tilted and shifted. The cap, poles, lantern and nest NEVER move. Only the dart thrower turns, about the vertical axis through its own pivot, and recoil is a small slide along its barrel, never a tilt. Check the Bolt Post and the Lobber the same way.
5. HINT STRIP: "Tap the sand to land your raiders" is still up at RAID 2:59 (03). Hide it on the first landing.
6. RAIDERS READ AS A CREW from afar: replace the plain blob shadow with a soft blob plus a thin ochre ring (#D9A23E, about 0.7 tile) on the ground under each raider, so the crowd reads at the whole-village zoom. Keep the 1.55× scale.
7. PORTRAIT FRAMING: in 09 the village sits in the bottom half with about 40 % empty water above it. Centre the island in the space between the top HUD and the tray, and zoom so the village's width fills about 95 % of the screen width. Same for the opening portrait frame.
8. GULLS: at close zoom a gull is a big white paper plane (03). Make them smaller (about 0.6 tile), with dark wingtips and a slow flap.
9. A REPLAY FOR THE FIRST FIVE SECONDS: add EP/sim/replays/opening.json. Three Brutes land on the west flats about 1 s into the battle, then a Bulwark, then more, so that in the first ~4 s the west Bolt Post turns and fires on the brutes. Keep demo_raid as it is (its hash is walled).
Then refresh shots 01-09, plus 10_opening_tap_fire.png (opening.json at about the first shot, at the whole-village zoom, 1920×1080) and 11_crumble_dust.png (whole-village zoom, the cloud at its peak). LOOK at them at full size, re-run `node tools/prove.mjs --prove` then `node tools/game_walls.mjs --prove` (both must stay green), and `npx vite build`. Report in under 12 lines with the paths. Also send one contact sheet of 8 frames each from film/assemble.html (C3) and film/paths.html (C4) as EP/game/shots/12_C3_C4_sheet.png.
````

---

## 09. 13:53:53 EST · ORCHESTRATOR to a running agent (SendMessage) a1d5995e7eaa0c28c · D round 2 (final) + C8 capture
Maps to: P5 (round 2, final, and the C8 capture)

````
Lead's verdict on round 1 at full size: ACCEPTED, all of it. The spire stays put, the shot reads from the whole-village zoom (10), the portrait is centred (02), and the C3 assemble reads as a real build-up. Round 2 is the last round, then C8:
1. MUZZLE STAR: 4.6 tiles is too big. In 10 it covers the Bolt Post and the brutes it is shooting at. Make it about 2.2 tiles at the same brightness, for 3 frames.
2. CRUMBLE DUST (your own read is right): make the cloud read as a collapse from the whole-village zoom. About 1.5× bigger, with a lighter cream top layer, a short upward column for the first ~0.3 s, then spread and thin over ~1.2 s.
3. In 11 there is a small RED DOT on the left cottage's roof. Find out what it is (fire on the wrong building? a projectile's glow?) and fix it if it is wrong.
4. C3: frame 1 of the sheet has a dark circular shape in its top-left corner (an overlay or vignette artefact). Remove it.
5. C4 PATHS must read on a phone-sized reel. They are hairlines now. Draw each path as a thick line, about 5 px at 1080 wide, coloured by type: Bulwark ochre #D9A23E, Breacher ember #FF9A3C, Brute rust #B4532A, Slinger verdigris #5D9C8A. Put dots at the waypoints, a dashed bone line from the raider to its target, and a pulsing ring on the target. The wall that seals a path glows red until it is blown, then the path redraws through the gap. Frame the camera on the village core so the paths fill the frame.
Then C8, into EP/reel/capture/C8/, from our replays at 1920×1080 AND 1080×1920:
(a) THE UNBROKEN STRETCH: 8 s of demo_raid as one PNG sequence at 30 fps, plus an mp4 encoded with ffmpeg from OUR frames. It holds a landing, a tower firing, a keg blast on the inner ring and a building crumbling in the same 8 s. Pick the window from the sim events and a camera that keeps every raider in the frame (cam=follow or a fixed close framing). Also render the same window at the wide camera.
(b) SAME-MOMENT PAIRS against the reference frames in EP/research/frames/ (REFERENCE_READ.md §l: first defense fire 49s18f, wall blown 31s20f, crumble and star 73s20f-73s23f): for each beat, our matching frame range (8-12 frames around the beat), and one labelled side-by-side still (theirs on top, "CLASH OF CLANS (Supercell)", ours below, "OURS: STILTWATER RAID"), built only from the research screenshots and our frames.
(c) EP/reel/capture/C8/NOTES.md: each file, its replay, tick window, camera and command.
Afterwards re-run the walls (prove.mjs then game_walls.mjs, then `node tools/a1_prove.mjs` to put C's A1 line back), `npx vite build`, look at 10, 11 and 12 again at full size, and report in under 12 lines.
````

---

## 10. 13:54:51 EST · ORCHESTRATOR to a NEW agent · E: ship prep on NotesMosaic
Maps to: P6

````
You are builder E for "Can I remake Clash of Clans with less than 5% of my Claude usage?". The game is STILTWATER RAID, an original stilt-house harbour village raid built in three.js r187 and vite. Your job is to SHIP it PRIVATE through NotesMosaic's checks and to prove the phone weight. The lead (Opus) designs and judges; you build and test.

the creator's words (the brief): "Ship through NotesMosaic's checks: get_rules PUBLISHING.md, playtest_game and get_playtest in Chromium AND WebKit, `__MOSA_BOOT.ok` on the first painted frame, rights.json (an original, clean room; read LEGAL.md in orgo_u), TAP TO START on touch, no HUD over HUD, and the phone weighed upright, turned and back. Keep it PRIVATE: certify, launch and publish wait for his word."

EP = <EP>
- Game source is in EP/game/src and EP/game/index.html; the built bundle is EP/game/dist (relative paths). EP/game/D_REPORT.md describes it. Credits are in EP/CREDITS.md; the design is EP/DESIGN.md (§5 names, §11 what is not bought).
- Builder D is STILL EDITING EP/game/src and rebuilding EP/game/dist (round 2 of VFX polish). So:
  (1) NEVER edit anything under EP/game, EP/sim, EP/forma or EP/tools. Put all your files in EP/ship/.
  (2) For the upload, copy the current EP/game/dist to EP/ship/snapshot_<HHMM>/ and upload THAT copy.
  (3) Anything the game itself lacks (no TAP TO START, a HUD overlap, a missing boot signal, a WebKit error) goes in your report as a precise fix (file, what to change, how you proved it), and the lead relays it to D.

Steps:
1. Run NotesMosaic `get_rules` for PUBLISHING.md (also PORTING.md if it covers uploaded builds) and follow it. You are in a terminal: the server says a multi-step job is ONE SCRIPT via `get_runtime` (runtime.mjs), so use it if it fits. Read <the NotesMosaic repo>/LEGAL.md (only the parts on games, names and clean-room remakes).
2. Write rights.json in EP/ship/ per PUBLISHING.md §5b. Declare it an original work: our own code, every mesh authored as Forma code by us, the libraries with their licences from EP/CREDITS.md and EP/vendor/*/LICENSE, and the font (Sofia Sans Extra Condensed, OFL). It is inspired only by the GENRE (a base-raid tower-defense mechanic), with no names, art, sounds or UI of the original. Before you write it, web-search the title "Stiltwater Raid" (and "Stiltwater" for games) for an existing game or trademark, and record what you found with the links.
3. Create the game PRIVATE (create_game, or begin_bundle_upload → finish_bundle_upload for a built bundle; the rules say which). Upload the snapshot, rights.json included where the rules say. Never call certify_game, launch_game or publish_game.
4. Run playtest_game with engines ["chromium","webkit"], run its `run_it_here` lines one at a time, then get_playtest. Read the whole verdict: boot, the TAP TO START, the HUD overlap, phone upright and turned, the weight in MB and the largest surface. The phone ceiling is 192 MB, with a warning from 128; a surface over 4096x4096 fails. The weight must be read upright, turned and turned back. If the playtest does not weigh turning, find the workshop's weigh tool: grep <the NotesMosaic repo> for `weigh.mjs` (under a `_kit` folder) and the certification's `turnsOf`, and use the proven one, never a new one. This is wall P1: write EP/ship/p1_weigh.json with each reading (upright, turned, back: MB and the largest surface).
5. Also run the game yourself in headless Chromium AND WebKit (Playwright is installed; see EP/tools/film_capture.mjs and EP/tools/game_walls.mjs for how D drives it). At a phone viewport, 390x844 with DPR 3, and turned to 844x390, use the real touch path: a tap to start, a tap on the sand that lands a squad, a press-hold-drag that lands a line, a one-finger quick drag that pans, a two-finger pinch that zooms. Assert each with a predicted result written FIRST: the troop count drops, the camera position changes, the zoom changes. Save EP/ship/touch_walk.json plus 4 screenshots per engine in EP/ship/shots/. A screenshot is evidence, not the test; the assertions are the test. Plant one defect to prove the walk can fail (for example run it against a copy with the tap handler removed) and record the red, then the green.

Report in under 15 lines:
- the game id, play_link and private status;
- each engine's verdict;
- the P1 readings;
- the touch-walk results with its red then green;
- the name search result;
- exact fixes for D, if any.
Do not spend on extra passes. One run each, re-run only to confirm a fix.
````

---

## 11. 14:01:18 EST · ORCHESTRATOR to a running agent (SendMessage) a1d5995e7eaa0c28c · Relay E's ship fixes to D
Maps to: P6 (two ship fixes relayed to D)

````
Lead: two fixes from the ship check. Add them to round 2, then rebuild:
(1) TAP TO START: tapping the #start card itself does nothing, because userGesture() is only wired to the canvas pointerdown. This fails P1 on the device in all 4 runs. Wire #start's pointerdown (and click) to game.userGesture(), then hide the card. E proved this fix in a copy: EP/ship/snapshot_fixP1, touch walk green.
(2) CREDITS at the build root: the upload raised W-RIGHTS-NO-CREDITS. Put CREDITS.md and every library's LICENSE (EP/vendor/*/LICENSE, the font's OFL) into game/public/ so vite copies them into dist. Add a small "Credits" link on the opening HUD that opens a sailcloth panel listing the libraries, the font and "models authored as Forma code". It must not overlap other HUD.
Optional: the static check says W-GAME-NO-RESIZE. If the resize comes only from a ResizeObserver, also add a window 'resize' listener that calls the same handler.
Include these in your report, with dist rebuilt.
````

---

## 12. 14:07:10 EST · ORCHESTRATOR to a running agent (SendMessage) a1d5995e7eaa0c28c · D: dust disc defect + a real 8 s stretch
Maps to: P7

````
Lead, after viewing C8 at full size. The crumble_star pair is strong: the Hearth bursting into chunks, the % jump, the second star. Two defects remain, both in what the reel shows. This is a defect fix, not a taste round.
(1) THE DUST READS AS A HOLE IN THE ISLAND. In stretch_land_wide f0010-f0040 (net_loft_n2) the cloud is a flat dark-brown DISC with a cream rim, lying on the ground like a crater decal, with huge white triangles in it. Likely cause: the puffs are ground-aligned or one big quad, and the core colour is dark. Fix:
  - every dust puff is a camera-facing billboard (quarks BillBoard render mode, or a sprite) with a SOFT radial alpha texture (no hard edge);
  - each puff is lit as a volume: cream #EFE6D2 / bone #E6DCC6 on its upper half, shading to mud #7C6448 at about 40 % only on its underside, so it reads against the sand by light and shade, never as a dark core;
  - puffs overlap, rise and grow (scale 1 → 2.5) while their alpha fades;
  - cap a debris chunk at about 0.8 of a tile, so a sailcloth roof breaks into several small shards, never one big white triangle.
  Prove it with three frames at the whole-village zoom (peak, +0.4 s, +1.0 s) in game/shots/13_dust_fixed.png.
(2) THE STRETCH MISSES ITS BEATS: in 700-860 the crumble is in the first second and off the framed camera, and the rest is breachers walking. Use the sim's speed instead of guessing. Write tools/find_stretch.mjs. It searches for an 8 s window holding all four beats inside one camera footprint (a box of about 14 tiles): a landing, a defense firing at those raiders, a wall segment destroyed, a building down. Score each window by the beats it covers, then by how close together they are. Search demo_raid first. If no window holds all four, build sim/replays/stretch.json: start from demo_raid's deploys up to some tick T, then add ONE fresh landing (a squad plus 1-2 Breachers) beside a damaged building behind a wall near a live defense, and search T and the spot over a few thousand runs (each is about 30 ms). Write the winner's beats with their ticks into C8/NOTES.md. Then re-render stretch_{land,port}_{framed,wide} for that window, the framed camera centred on the beats' box. demo_raid's hash stays as it is (stretch.json is a new file). Also re-render the three pairs with a WIDE variant (the whole village, like the reference's framing) beside the current close ones: pairs/*_side_by_side_wide.png.
Finally: prove.mjs, game_walls.mjs, a1_prove.mjs, `node --test tests/` and vite build. Look at 13 and at the new stretch (tile 8 frames, 1 s apart) at full size before reporting. Report in under 10 lines.
Boundary: another builder (G) will be adding the harbour/layout mode in NEW files (game/src/harbour.js, game/src/store.js) plus small hooks in main.js, hud.js and index.html. Keep your edits to fx.js, tools/ and sim/replays/stretch.json, and tell me if you must touch main.js.
````

---

## 13. 14:07:31 EST · ORCHESTRATOR to a NEW agent · G: harbour layout + friend raid stretch
Maps to: P8

````
You are builder G for "Can I remake Clash of Clans with less than 5% of my Claude usage?". The game is STILTWATER RAID, an original stilt-house harbour raid (three.js r187, vite 6.4.6). It is built, walled and uploaded PRIVATE to NotesMosaic (game id <private game id>). Your job is the STRETCH from the brief: "save a layout in the sandbox database, a friend loads it and attacks (replay stored as an input list)". The wall is: "layout round trip equals the same hash; replay from stored inputs reproduces the same stars".

EP = <EP>. Read these first:
- EP/DESIGN.md §15. It is THE design for this piece; build exactly that. Also read §4 (art direction, palette) and §14 (feel).
- EP/sim/B_REPORT.md: the sim API, replay `{base, seed, deploys}` → end hash; `sim/replay.js`, `sim/base.json` and `tools/make_base.mjs`.
- EP/game/D_REPORT.md and EP/game/src: game.js, hud.js, input.js, camera.js, main.js, and index.html for the HUD's sailcloth panels and buttons.
- EP/ship/ (E's ship work): runner.mjs, rights.json, touch_walk.mjs.
- For the NotesMosaic bridge's storage API, use get_rules (PUBLISHING.md and anything on the sandbox database or storage), search_knowledge / read_knowledge with "save" / "store" / "sandbox database", and get_starter. Use ONLY the documented calls; quote each one you use in your report. Two rules to respect: a person's own store is personal, and a visitor without an account has none. A game that must SHARE a store LOADS it. Choose where the owner's layout and the friends' raids live from those docs.

Constraints:
- Another builder, D, is editing game/src/fx.js, tools/c8_capture.mjs, tools/find_stretch.mjs and sim/replays/stretch.json right now. Do NOT touch those.
- Put your code in NEW files: game/src/harbour.js (the build view: lift, slide, drop, refusal), game/src/store.js (the bridge wrapper, plus an in-memory stub with the same API used when there is no bridge, i.e. locally and in walls), and game/src/raids.js (the list and WATCH). Keep the hooks into main.js, hud.js and index.html small.
- The sim stays the one source of rules. A layout is applied by building a base object for the sim (base.json walls plus the layout's building positions), never by changing sim logic.
- Validate a drop with the sim's own pathing: is there still a path from the island edge to the Hearth? Use the EasyStar instance and grid the sim already builds.
- demo_raid's hash 00315b0d40e768ca and every existing wall must stay green: run `node tools/prove.mjs --prove`, then `node tools/a1_prove.mjs`, then `node tools/game_walls.mjs --prove`, then `node --test tests/`.
- Do NOT run `vite build` into game/dist while D works; build to `npx vite build --outDir ../ship/build_stretch --emptyOutDir` from EP/game, or check vite.config for the right form.
- Clean room: none of the original's names. The C1 wall scans for them; never write "Builder", "Clan", "Town Hall", "Gold" as a resource, or "Elixir". Use the design's words: Harbour, Hearth, Raid, Raiders.
- Write the walls S-L1, S-L2, S-R1 and S-R2 exactly as §15 says, in tools/stretch_walls.mjs. Each plant is a real source edit applied to a temp copy (no plant flags in shipping code), each goes red then green, and each appends one JSON line to EP/reel/capture/C6_prove.jsonl (do not rewrite the file).
- Touch: press-hold 0.2 s lifts a building, drag slides it, release drops it; a quick drag still pans; pinch still zooms. Prove this with a Playwright touch walk at 390x844 DPR 3 in Chromium and WebKit. Reuse EP/ship/touch_walk.mjs's approach and write the predictions first.
- No Math.random or Date in anything the sim reads.

Capture for the reel, at 1080x1920 and 1920x1080 on the manual clock (see how tools/film_capture.mjs drives `?manual=1`):
- C9a: the build view with a building lifted, slid and dropped (8 frames).
- C9b: a refused drop glowing rust and springing back.
- C9c: the RAIDS ON YOUR HARBOUR list with one row.
- C9d: WATCH replaying that raid (8 frames).
Put them in EP/reel/capture/C9_stretch/ with a NOTES.md.

On the platform, after your local walls are green:
- Ask the lead (end your report) before uploading. The lead will re-upload the merged build once D is done too, so do NOT upload yourself.
- Do write EP/ship/stretch_live_check.mjs: it plays through the play_link as the owner, saves a layout, reads it back, raids, and checks that the raid row appears. The lead will run it after the upload.

Kill point: if this grows beyond about 0.6 of the lead's budget (roughly 90 tool calls), stop and report what is green and what is not.

Report in under 15 lines:
- the bridge calls used (quoted);
- the 4 walls red then green;
- the touch walk;
- the existing walls still green;
- the capture paths;
- what is not done.
````

---

## 14. 14:32:25 EST · ORCHESTRATOR to a running agent (SendMessage) a0b1272d536d6ce90 · G round 1 corrections + the friend path
Maps to: P8 (round 1 corrections)

````
Lead, after viewing C9 at full size. ACCEPTED as the base: the raids list (TOVE ★★★ 100 % 7 DEC WATCH) reads well, and WATCH reads exactly like a live raid. Your deviations are right (both rows in the shared store, the layout carried on the raid row). Round 1, with D still on fx.js and tools/ (stay off those, and no dist build or upload yet):
1. THE POOL STAYS BEHIND: in C9a the net loft moves but its water pool and ring stay at the old spot, and the loft lands on dry sand. On every drop, re-bake the terrain's pools for the new layout (the same path a saved-harbour reload uses) under a sand puff and the thud. If re-baking costs over about 30 ms, move the pool as its own decal while lifted, then re-bake on the drop. Prove it with C9a re-shot: the pool goes with the building, and none is left behind.
2. BUILD VIEW CAMERA: in landscape the build view is a close shot that cuts off the island. Open the build view on the opening's wide camera (the whole village, portrait and landscape); pan and pinch still work.
3. HUD OVER HUD: in landscape the title reads "RAIDS ON YOUR HARBOU" with ×1/×2 sitting over it. Lay the speed buttons out on their own row or to the right, never over the title. Add the build view and the list to G3's HUD-overlap check at 390x844, 844x390 and 1920x1080, planted red once.
4. WATCH MUST READ AS A REPLAY: during WATCH, hide the troop tray and "Sound the retreat". Show a sailcloth banner, top centre: "WATCHING TOVE'S RAID" with ×1 ×2 and a close (✕) that returns to the harbour.
5. THE FRIEND'S DOOR WITHOUT A URL: a `?harbour=` query may never reach a game framed by the platform. Since harbours live in the game's shared store, the opening screen (beside MY HARBOUR) shows "HARBOURS TO RAID": a short sail list of the other people's saved harbours (name, building count, WHEN), each with RAID. Keep `?harbour=` as a shortcut when it is present. "SEND TO A FRIEND" then shares the game's own link (the bridge's or the platform's share, if documented; otherwise copy the page URL) and says "They'll find your harbour under HARBOURS TO RAID".
6. A LIVE CHECK WITH TWO PEOPLE (you write it; it runs after the merged upload): extend ship/stretch_live_check.mjs with a SECOND browser context and NO account (a visitor) on the same play_link. The owner saves a harbour; the visitor finds it under HARBOURS TO RAID, raids it, and the raid row is written; the owner reloads and sees the row; WATCH replays it to the same hash. Predict each step first. If the visitor's app.insert is refused, the check must print the bridge's exact answer; do not paper over it.
Re-run all walls (prove, a1, game_walls, stretch_walls, node --test) and the stretch touch walk. Re-shoot C9a-C9d, plus C9e (HARBOURS TO RAID with one row). Look at each at full size before reporting. Report in under 12 lines.
````

---

## 15. 14:48:30 EST · ORCHESTRATOR to a running agent (SendMessage) afe013d2ff846ca54 · E: merged build, upload, playtests, live check
Maps to: P9

````
Lead: builders D (VFX, C8) and G (the harbour/friend-raid stretch: game/src/harbour.js, store.js, raids.js, layout.js) are both DONE, and nobody else is editing EP/game now. You own the merged ship. Steps in order, one run each:
1. HIT PULSE HUE: the hit pulse mixes about 36 % toward bone, which turns rust roofs PINK (see game/shots/13_dust_fixed.png frames 1 and 3: the cottages). Change it to preserve the hue: brighten the material's own colour (for example emissive = base colour × 0.35 for 2 frames), never a mix toward a neutral. Write a small wall (in tools/game_walls.mjs or alone): render one hit on a cottage and read the roof's pixel hue on the pulse frame. It must stay within ±10° of rust #B4532A's hue. Plant red with the old mix, then green.
2. ONE ORDER FOR THE WALL RECORD: prove.mjs rewrites C6_prove.jsonl, so G's 4 stretch lines are gone now. Write tools/prove_all.mjs that runs, in order: `prove.mjs --prove`, `a1_prove.mjs`, `game_walls.mjs --prove`, `stretch_walls.mjs --prove`, plus your pulse wall. Run it once; C6_prove.jsonl must end with every wall (15 + A1 + 5 game + 4 stretch + yours), each red then green. Also `node --test tests/`.
3. `npx vite build` (from EP/game) into game/dist. Snapshot it into EP/ship/snapshot_<HHMM>/ with rights.json, then re-upload to the SAME game <private game id> (begin_bundle_upload with game_id). It stays PRIVATE: no certify, launch or publish.
4. playtest_game with engines ["chromium","webkit"], then get_playtest: boot, errors, HUD, P1 upright, turned and back. The terrain re-bake is new, so check that nothing grows when turned. Update ship/p1_weigh.json.
5. Locally on the built dist: ship/touch_walk.mjs and ship/stretch_touch_walk.mjs in both engines. All green; the TAP TO START card must start the game now.
6. THE TWO-PERSON LIVE CHECK: ship/stretch_live_check.mjs (written by G, never run) on the new play_link. RULE FIRST: every play session a check opens on prod must be marked as a check. Its install_id must start with `mosa-check-` (orgo_u: playSessions.CHECK_INSTALL; grep <the NotesMosaic repo>/server for `mosa-check-` and the web app for how the play page reads its install id), so no creator number counts it. Make sure both browser contexts send such an id before any game loads, and say how you made sure. The owner leg needs the owner signed in: find how the play page knows who is playing (the bridge's mpRoom me). If a signed-in owner in a headless browser is not possible, say so and run what is possible. The key question is the visitor's raid write: print the bridge's exact answer. Never paper over a refusal.
Report in under 15 lines: the pulse wall, prove_all (wall count), the upload and playtest verdicts, P1, both touch walks, the live check step by step with the visitor-write answer quoted, and the new play_link.
````

---

## 16. 14:49:14 EST · ORCHESTRATOR to a NEW agent · P: proof guide + CAPTURE index
Maps to: P10

````
You are builder P for "Can I remake Clash of Clans with less than 5% of my Claude usage?". The game, STILTWATER RAID, is built; another builder (E) is doing the final upload and playtests right now. You write the PROOF GUIDE and the capture index. Change no code.

The brief's words: "Proof guide: `remake5/ep_clash/proof/` (README, PROMPTS_ORIGINAL verbatim and PROMPTS cleaned, REPRODUCE, RECEIPTS, TOOLS), the shape of `remake5/ep3_fighter/proof/`. One usage number in every public file, read once at the end (the ragdoll's pushed files once disagreed: 1.54 vs 1.69 vs a real 1.89)." the creator's standing words (6 Dec): "make sure they get the correct framework and guide ... mimics the steps we took".

Paths: CF = <ContentFunnel>; EP = CF/remake5/ep_clash.
1. Read the SHAPE first: CF/remake5/ep3_fighter/proof/, every file plus its meter/ and checkpoints/ folders. Copy the shape: section order, tone, and how a stranger reproduces the work with Claude. Do not copy its content.
2. Read the sources:
   - EP/PROGRESS.md: the log, the readings, the his-words lines.
   - EP/DESIGN.md: the design, §1-§15.
   - CF/scout/2026-12-07_remake5_clash/HANDOFF_BRIEF.md and FEASIBILITY.md.
   - EP/CREDITS.md and EP/REQUIREMENTS.md.
   - The reports: EP/sim/B_REPORT.md, EP/forma/C_REPORT.md, EP/game/D_REPORT.md, EP/research/REFERENCE_READ.md.
   - EP/reel/capture/C6_prove.jsonl: the walls red then green, and the plain-words line for each.
   - EP/reel/capture/C8/NOTES.md, EP/reel/capture/C9_stretch/NOTES.md, EP/reel/capture/C2/NOTES.md.
   - EP/ship/: p1_weigh.json, touch_walk.json, stretch_touch_walk.json, rights.json.
3. PROMPTS_ORIGINAL.md (verbatim) comes from the session transcript <the session transcript> It is large: NEVER cat or Read it whole. Use python3 or jq to pull out, in time order:
   (a) the first user message (the creator's ask to the lead);
   (b) every Agent tool_use input's `prompt` (the briefs to builders R, B, C, D, E, G and P) with its description;
   (c) every SendMessage tool_use input's `message` sent to a builder (the correction rounds). Leave out messages to other sessions (those whose `to` starts with "uds:").
   Write them verbatim with a header per entry (time, to whom, which round). Exclude anything inside <system-reminder> tags and any tool results. Then PROMPTS.md is the cleaned version: the same steps in the order a stranger would give them to Claude, shortened, with the paths made relative to the repo the game will live in (remake-with-5/ep-clash/game; the layout is EP's game/, sim/, forma/, tools/, vendor/).
4. Also write:
   - README.md: what was built, the one-sentence experience, what it is not (the original's names, art, sound and UI are not used; the clean room), the tools with licences, the walls in plain words, the honest limits, and what was not bought (DESIGN §11).
   - REPRODUCE.md: the commands, in order: npm install, the Forma build, make_base, the sim walls, `node tools/prove_all.mjs` (E is writing it now; if it does not exist when you read, name the four commands it runs in order: prove.mjs --prove, a1_prove.mjs, game_walls.mjs --prove, stretch_walls.mjs --prove), vite build, the film pages, c8_capture, c9_capture, find_stretch.
   - RECEIPTS.md: every wall from C6 (red message → green), the C8/C9 captures, the playtest ids, and P1. For anything E has not finished yet, write a line containing exactly `{{E_PENDING}}` and I fill it in.
   - TOOLS.md: each tool, its version, licence, and what it did here. Forma 0.4.5 GPL-3.0 (build-time only, its output shipped), three.js r187, three.quarks, EasyStar.js 0.4.4, ZzFX, vite 6.4.6, the Sofia Sans Extra Condensed font (OFL), and Playwright for the walls. Name @three.ez/instanced-mesh as tried and dropped, and why. STUDY-ONLY references are never linked. Claude's role: Opus 5.5 lead (design and corrections), Sonnet 5.5 builders.
   - proof/meter/: the start reading from PROGRESS.md (seven_day 52 at 12:50 EST on 7 Dec) and show_meter.sh in the fighter's form.
5. EP/reel/capture/CAPTURE.md: the index of C1-C9 for the filming session. For each item give what it is, its path, its frame count and size, how to re-render it, and the reel beat it serves. C1 is the tool cards: Forma 0.4.5 GPL-3.0 build-time, three.js r187 + three.quarks MIT, EasyStar.js 0.4.4 MIT, and Claude reading the footage into walls. C5 is the footage read (research/). C7 is the meter (PROGRESS). Add the Supercell fan-content disclaimer line the reel must carry: find its wording in CF (grep for "fan content" or "Fan Content Policy" in CF/plans and CF/remake5). If you cannot find it, write `{{DISCLAIMER}}`.
THE USAGE NUMBER: never write a usage figure anywhere. Wherever the episode's usage goes (README, RECEIPTS, the meter end, CAPTURE), write exactly `{{USAGE}}`; the lead fills every one with ONE reading at the end. The same goes for the end time: `{{END}}`.
Clean room: never write the original's terms in our own voice: "Town Hall", "Barbarian", "Archer", "Giant", "Wall Breaker", "Wizard", "Mortar", "Gems", "Elixir", "Gold", "Clan", "Builder". Use our names: Hearth, Brute, Slinger, Bulwark, Breacher, Bolt Post, Watch Spire, Lobber. The original's name appears ONLY where it names the credited reference (the reel's question, the side-by-side label, the disclaimer). The verbatim prompts keep their words as they were.
Report in under 10 lines: the files, the count of verbatim entries, the placeholders left and where.
````

---
