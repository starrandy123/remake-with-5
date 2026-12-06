# PROMPTS: the originals, then the reusable version

Read this first. Part A is copied by script from the two session transcripts, in time order (UTC; EST = UTC minus 5). It is verbatim except for redactions made before publishing, each marked inline as `[redacted: kind]` or replaced by a label: private local paths, a private chat URL, session and agent ids (`build-session`, `research-session`), the creator's name ("the creator"), a local GPU-lock wrapper, and internal usage-guard notes. Files the prompts name (DESIGN.md, FORMA_NOTES.md, PROGRESS.md, plans, scout notes) lived in the private working folder and are not in this repo. Part B is a CLEANED rewrite for users and is NOT an original. Nothing in Part B was ever sent as written.

Sources: build session `build-session` and research/reel session `research-session`, both in `[redacted: path to local transcripts]/`. Extraction: the `prompt` field of each `Agent` tool call and the `message` field of each `SendMessage` call (transcript JSONL, `type=assistant`, `tool_use`).

## What the record shows about prompt count (read before Part A)
- The creator typed very few words to the build session: one line to start, then 'Yes' x2 (budget clearances), 'We need to replicate the actual blast frames too', 'Go', 'Perfect!'. His request words were typed in the research session (research-session).
- The orchestrating Claude then wrote 5 builder briefs (plus a reference study and a Forma proof) and 21 follow-up messages (corrections). Those are the prompts that produced the game. They are long and reference files (DESIGN.md, FORMA_NOTES.md, reference frames) that the orchestrator wrote earlier. DESIGN.md (the orchestrator's design, written 12:45 EST) is NOT in the transcript as a prompt; it is a file: `remake5/ep2_snipe/DESIGN.md`.
- The Forma 'prompts' are not prompts. Forma is a modeller with its own language; each mesh is a `.forma` source file written by the builder, kept in `remake5/ep2_snipe/forma/assets/*.forma` (22 files). Those files are the receipt for the meshes.
- So the commenter's '5% would be 2-3 prompts' is half right: The creator's own prompts were few. The work was done by Claude's own briefs to agents.
- The pinned caption's 'Paste: Make a canyon sniping game from Forma models...' is a user-facing starter prompt. It was NOT sent in this build (the game was built in Claude Code with agents and then uploaded to NotesMosaic as a bundle). It has not been tested to reproduce the result. See README.md gaps.

---
# PART A. THE ORIGINALS (verbatim)

## A0. The creator's own words that drove ep 2 (typed in session research-session and build-session)

- `2026-12-05T15:52:04Z (research-session)`: no no, we want ot use forma to recreate something. Lets recreate a viral roblox game with 5% usage and continue that trend and use forma. This will show users how to do it and we'll have the framework in the description and all. I want another sweep. The topics weren't interesting man
- `2026-12-05T17:24:47Z (research-session)`: Let's do number 1 but we already know about the 2 and 3! We need to find viral Roblox games to recreate dude!
- `2026-12-05T17:26:51Z (research-session)`: Let's do number 2 for the remake one. I fired up a new claude terminal VS code to handle it and do the rest. Iron man is getting views shares and saves but no comments yet.  [the rest of this turn is a relayed message, omitted here]
- `2026-12-05T17:26:47Z (build-session, first turn)`: You are to handle the roblox clone with 5% usage with instructions from the other claude
- `2026-12-05T20:53Z (build-session)`: Yes   [answer to an internal usage-budget check, redacted]
- `2026-12-05T21:32:33Z (build-session)`: We need to replicate the actual blast frames too
- `2026-12-05T21:52Z (build-session)`: Yes
- `2026-12-05T22:20:42Z (build-session)`: Go
- `2026-12-05T22:43:30Z (build-session)`: Perfect! Scripts now please. I need the scripts for this and the other videos. Tell the orchestrator claude and will go
- `2026-12-05T23:08:14Z (research-session)`: Give the next script. I have the clips coming for the roblox one. I chanhed the hook to, I remade this roblox sniping game with less than 5% of my usage. Then I broke it dwn. [...]
- `2026-12-05T23:10:30Z (research-session)`: be sure to tell the agent cutting up my roblox reel to use real illustrations of forma and all to get my reel right. [...]
- `2026-12-06T02:36:00Z (research-session)`: You need to actually show the game in the chat for me to do it and give to you
- `2026-12-06T04:28:39Z (research-session)`: We need actual animations for when we show forma and the requirements etc. I need the video redone. Go. You are free to use usage

(Turns longer than shown are cut with [...]; the full text is in the transcripts. Turns that were relayed messages from other sessions are not the creator's words and are omitted.)

## A1. Briefs and corrections to the build agents, in order (session build-session)

### A1.1 Agent brief: Reference study of Snipe For Animals  (2026-12-05T17:28:58.686Z, model arg: default)

````text
You are a Sonnet research agent. The orchestrator (Opus) needs a reference study of a Roblox game before writing the design. Your job is looking and measuring only.

WHO AND WHY: The creator makes Instagram reels. The series is "Can I remake this with 5% of my Claude usage?" Episode 2 remakes one portion of a viral Roblox game as an original browser game (three.js). The meshes are made by Forma, an open-source modeller for AI agents. His words: "Lets recreate a viral roblox game with 5% usage and continue that trend and use forma." His pick: SNIPE FOR ANIMALS (Marde Studios, Roblox, created about 14 Nov 2026, around 200K concurrent players on 5 Dec). The research so far is in <workspace>/scout/2026-12-05_remake5_ep2/ROBLOX_TARGETS.md (row 1). Read that row first. It says: "the sniping loop on one stretch of track: stand at the rail, scope in, shoot an animal far away, it lands in your pen and pays out in floating money; buy a better rifle; train Range on a dummy stand". NOBODY HAS WATCHED THE GAME YET. That description comes from the game's text, not its footage. Your job is to find out what the game really shows.

THE RULES THAT BIND (hard):
- Looking only. Download nothing: no video files, no yt-dlp, no installs. Sign in to nothing. Post, like, comment or subscribe to nothing.
- Use the Playwright MCP browser (mcp__playwright__*; load the tools with ToolSearch "select:mcp__playwright__browser_navigate,mcp__playwright__browser_take_screenshot,mcp__playwright__browser_snapshot,mcp__playwright__browser_click,mcp__playwright__browser_evaluate,mcp__playwright__browser_press_key,mcp__playwright__browser_wait_for,mcp__playwright__browser_resize"). Screenshots of frames for private study are allowed. Save them as PNGs in <project>/research/frames/ with names like yt1_0m42s_scope.png. To step a YouTube video to a time, use the URL `&t=NNs`, or `browser_evaluate` with `document.querySelector('video').currentTime=N; document.querySelector('video').pause()`. Skip or dismiss ads. Set the player to its highest quality if you can, and the window to 1600x1000 or larger.
- Web search is allowed: load WebSearch with ToolSearch "select:WebSearch".
- Write nothing outside <project>/research/.
- Stay token-efficient. Watch 3 or 4 good gameplay videos, not 20. Aim for about 25-40 saved frames.

WHAT TO FIND, every claim with its source (video URL + timestamp):
1. THE CLIPS: the most-viewed gameplay videos or shorts of Snipe For Animals on YouTube, and TikTok's web results if they show counts. For each: URL, channel, view count, upload date, length. Also the game's own Roblox page (roblox.com/games/134649509355224): its description, its thumbnail(s) and any trailer. Pick the best clip for the reel's first second, the one that shows the sniping loop most clearly in the first 3 seconds, and say why.
2. THE LOOP, beat by beat with timings: what the player does from spawn to first money. Where they stand. How they aim (third person? first person? a scope overlay?). The scope: zoom level, the reticle's look, any sway or bullet drop. The shot: muzzle flash, tracer, sound cue (describe), hit marker. What happens to the animal when hit: it ragdolls? flies? is teleported to the pen? Does it "land in the pen"? How long from shot to money? The money: floating numbers? their colour, font style, size, frequency (per second?). The Range stat: what it is, how it's shown, what the dummy stands look like.
3. THE MAP: the layout. Is it a long strip or track with players at one end and animals far away? How far (studs, if shown)? Is there a range or distance marker or sign? Terrain (grass, sand, snow?), sky, lighting, fog. What does the player's own area or pen look like? Is it a plot per player, like a tycoon? Fences, gates.
4. THE ANIMALS: which species (list), their sizes, how they move (walk cycle, idle, bob), rarity tiers (colours, labels), any special animals (golden or giant). How chunky or low-poly they are.
5. THE UI: the HUD layout (money counter, range, buttons, shop), colours, the font style (describe it; do not name Roblox's fonts as ours), the shop: rifles, their names (record them but they will NOT be copied), and how the rifle upgrades change the view.
6. THE FEEL: what makes it satisfying in the first 10 seconds of a clip. The one moment a viewer would screenshot.
7. HOW IT IS MADE (best guess from looking): Roblox default lighting or custom? Parts or meshes? Particle effects? Anything that tells the orchestrator how close a three.js remake can get.

Save frames that show: the spawn or overview, the scope view (several), a hit moment, the animal arriving or in the pen, money pop-ups, the HUD, the dummy stands, the shop, each animal type, the map from far.

OUTPUT: <project>/research/REFERENCE_READ.md, with sections 1-7 above plus a "FRAMES" table (file, source URL+time, what it shows). End it with a list called "THE 8 FRAMES THE ORCHESTRATOR SHOULD LOOK AT". Mark everything you could not see as NOT SEEN and never guess. In your final message, return a summary of no more than 25 lines: the best clip with its count, the loop in 6 lines, and the 8 frame paths.

DONE TEST: REFERENCE_READ.md exists with all 7 sections, each claim sourced; at least 20 frames saved; the 8 frame paths exist on disk.
````

### A1.2 Agent brief: Prove Forma on this Mac  (2026-12-05T17:30:29.502Z, model arg: default)

````text
You are a Sonnet builder. The orchestrator (Opus) designs; you build and report with evidence.

WHO AND WHY: The creator's reel series "Can I remake this with 5% of my Claude usage?" Episode 2 remakes the sniping loop of the viral Roblox game Snipe For Animals as an ORIGINAL browser game in three.js. EVERY MESH IS MADE BY FORMA. His words: "Lets recreate a viral roblox game with 5% usage and continue that trend and use forma. This will show users how to do it and we'll have the framework in the description." Forma (github.com/wrong-nebula/forma, GPL-3.0) is a pure-Rust, agent-driven polygon modeller with a pipe language (`box | bevel | shell | cut`). The research on it is <workspace>/scout/2026-12-05_remake5_ep2/TOOL.md. Read it first. Your job is the TOOLING PROOF: install it, learn its language from its own docs, and prove on this Mac that a Forma mesh lands in three.js looking good. The orchestrator writes the game's design from what you prove Forma can and cannot do.

The work folder is <project>/ (call it EP). Write nothing outside EP.

THE CREATOR'S YES COVERS EXACTLY THESE DOWNLOADS, AND NOTHING ELSE:
(a) npm `forma-3d@0.4.5`, pinned and exact: `cd EP/forma && npm init -y && npm install --ignore-scripts --save-exact forma-3d@0.4.5`. Before running anything from it, confirm `npm view forma-3d@0.4.5 scripts dependencies` (expect no install scripts and no dependencies) and read its package.json `bin` entries. Never `npx -y` unpinned. Never cargo or rustup. Run it only inside EP/forma/ (an outside report, issue #95, says eval can read any file path, so keep scripts and outputs in that folder).
(b) ONE OFL font, Lilita One: `https://raw.githubusercontent.com/google/fonts/main/ofl/lilitaone/LilitaOne-Regular.ttf` and `.../ofl/lilitaone/OFL.txt`, into EP/assets/fonts/.
three.js and vite are NOT downloaded. Copy them from ep 1: `cp <workspace>/remake5/ep1_oil_rig/package.json EP/` (rename the package to "remake5-ep2-snipe") and `cp -R <workspace>/remake5/ep1_oil_rig/node_modules EP/` (three 0.187.0, vite 6.4.6).

STEPS:
1. Install (a), then read what Forma ships: the package's README, SKILL.md, llms.txt, AGENTS.md, docs, the GBNF grammar if present, and `forma spec` or the CLI's help. Find out how the WASM CLI is invoked (the bin name). Write EP/forma/FORMA_NOTES.md (under 150 lines): the invocation; the language's primitives and ops with one-line examples; selectors; materials (`mat(...)`: which fields reach the glb as PBR); how a multi-part scene exports (`--scene`: separate nodes? names? one material per part?); `--strict` and `--critique`; render and draw; and the known bugs from TOOL.md (booleans, shell, bevel order). Quote the docs. Do not guess.
2. Prove it with ONE test asset: a stylised sniper rifle, about 1.2 m long, of chunky readable parts: stock, receiver, a long barrel with a muzzle brake, a scope tube with two lens rings and turrets, a bolt handle, a magazine and a bipod. Hard-surface bevels. Two or three materials (dark gunmetal, a warm wood or coloured polymer stock, an emissive-free glass lens). Write it as EP/forma/assets/rifle.forma. Eval it with --strict (and --critique if it exists), fix until watertight, and export EP/forma/out/rifle.glb. Also export Forma's own 4-view PNG preview to EP/forma/out/rifle_forma_preview.png. Record the eval facts (verts, tris, watertight, time).
3. A viewer that every later mesh goes through: EP/viewer/index.html + main.js (vite, three 0.187 WebGLRenderer, ACES tone mapping, sRGB). It loads `?glb=<path>`, puts the model on a soft studio set: a hemisphere light, a warm key with shadows, a rim light, a neutral ground, three's RoomEnvironment via PMREM for reflections. It frames the model's bounding box, then sets `window.__READY = true` when the first frame is painted. Plus EP/tools/shot.mjs: Playwright (use the playwright already installed on this machine; find it with `ls <workspace>/node_modules/playwright* <workspace>/engine/node_modules 2>/dev/null`, or the one the ep1 tools use: `grep -rl "playwright" <workspace>/scripts/2026-11-30/*.mjs | head -2`). It starts vite (or serves the folder), opens the viewer at 1600x1000, waits for __READY, and saves PNGs from 3 angles (front three-quarter, side, top three-quarter) to EP/forma/out/<name>_<angle>.png. Use `[redacted: GPU-lock wrapper] run remake5-ep2-viewer -- <cmd>` around the browser run if [redacted: GPU-lock wrapper] exists (it is the machine's lock for heavy jobs).
4. Shoot the rifle through the viewer. Then look at your own PNGs (Read them) and judge them honestly: does it read as a good stylised game rifle, or as a pile of boxes? Make at most 2 improvement passes on the .forma script.
5. A FEASIBILITY PROBE for the hard part. The game's animals (a deer, a pig, a sheep or cow, a bird) are organic, and Forma is hard-surface. Write ONE stylised low-poly animal, a deer or a pig, built only from Forma ops: loft, subsurf, revolve, booleans, bevel. Chunky and faceted on purpose, like a toy figurine, with 2-3 materials. Export it as EP/forma/out/animal_probe.glb, shoot it through the viewer, and say honestly whether it reads as the animal at a glance. Note how the legs could be separate parts or nodes, so the game can swing them for a walk cycle (does --scene give separately named nodes?).
6. Write EP/CREDITS.md: Forma (GPL-3.0, github.com/wrong-nebula/forma, used as a tool, its output only), three.js (MIT), vite (MIT), Lilita One (OFL 1.1, Juan Montoreano), Playwright (Apache-2.0).

DO NOT TOUCH: anything in <workspace>/ outside EP; ep1_oil_rig (read and copy only); any NotesMosaic account; any post.

DONE TEST (report each line with its evidence):
- `ls EP/forma/node_modules/forma-3d/package.json` and the version reads 0.4.5; the install-scripts check output
- FORMA_NOTES.md exists
- rifle.glb and animal_probe.glb exist, each with eval facts (watertight yes/no, tris)
- 3 viewer PNGs each for the rifle and the animal, plus Forma's own preview PNG
- your honest one-paragraph judgement of each, and what Forma could NOT do
Final message: at most 25 lines, with the PNG paths the orchestrator should look at (the rifle's best angle and the animal's best angle).
````

### A1.3 Agent brief: Builder A: Forma asset pack  (2026-12-05T17:40:37.848Z, model arg: default)

````text
You are Sonnet builder A. The orchestrator (Opus) wrote the design; you build exactly what it says and report with evidence.

THE ASK, in the creator's words: "Lets recreate a viral roblox game with 5% usage and continue that trend and use forma. This will show users how to do it and we'll have the framework in the description and all." We remake the 6-second sniping beat of the Roblox game Snipe For Animals as our own browser game, "Long Shot Ranch". EVERY MESH IS WRITTEN AS TEXT BY FORMA, and that is the point of the episode.

EP = <project>/. READ FIRST: EP/DESIGN.md (all of it; §4 the art direction and §6 THE ASSET CONTRACT are yours), EP/forma/FORMA_NOTES.md (the language and the traps a previous builder hit: `#` comments only; extrude2d needs counter-clockwise polygons; bevel(sharp|all) on a concave extrude goes non-manifold, so bevel(vertical) before rotating; no vertex colours or textures; one flat PBR material per part), and the two proof scripts EP/forma/assets/rifle.forma and EP/forma/assets/animal_probe.forma (working examples of the syntax). Forma runs through EP/forma/forma.sh (forma-3d 0.4.5 WASM). Run it only inside EP/forma/. The viewer: `node EP/tools/shot.mjs forma/out/<x>.glb <name>` (run from EP, inside `[redacted: GPU-lock wrapper] run remake5-ep2-shot -- ...`) writes 3 angles to forma/out/.

LOOK AT THE REFERENCE before you model (Read these PNGs): EP/research/frames/yt3_1m28s_shoot_an_animal.png (the canyon: tiles, walls, cave rims, trees, the chick), yt1_3m20s_canyon_hud.png (the horse, the fox, a cow at the right edge), yt3_1m34s_egg_1in3.png (the chick's CAPSULE: yellow studded stepped egg with an orange crest), yt1_3m32s.png (the fox's capsule: an orange stepped ball with dark ears and a white tail tip), yt3_1m46s.png (the fence, a chick pet). The look is studded toy bricks in a voxel style. Match the STYLE. Never copy a specific model; ours are our own shapes.

BUILD every asset in DESIGN.md §6, each as EP/forma/assets/<name>.forma → EP/forma/out/<name>.glb, evaluated with --strict (and --critique), all parts watertight. Save each eval's facts (parts, tris, watertight, ms) as EP/forma/out/<name>.facts.json, a small JSON you write from the eval output. Rules for the set:
- Studs are REAL GEOMETRY: low cylinders (8-12 sides) on top faces, about 0.6 of a cell wide and 0.12 of a cell high, laid with pattern_linear (see FORMA_NOTES). The *_flat twins are the same shape with no studs.
- Tinted assets (tile_floor, block_wall, tree canopy, fence) use a WHITE material (base colour #ffffff, roughness 0.55, metalness 0), because three.js tints them per instance. Animals and capsules carry their own colours as separate materials per part: sample them from the reference frames (python3 with PIL, the median colour of a region you choose; write the hexes you used into EP/forma/out/COLOURS.md with the frame and region).
- Animals: blocky voxel figures of boxes (not lofted blobs), slightly bevelled, studs along the back. The parts are separate and named exactly as §6 says (body, head, leg_fl, leg_fr, leg_bl, leg_br, tail, plus features), so the game can swing the legs. Check the node names in the glb (python3 -c with json over the GLB's JSON chunk) and list them in the report. Stand each animal on y=0, facing +Z.
- Capsules: an egg of 8-10 stacked stepped rings (each ring a low-sided cylinder or box ring a little wider or narrower than the last, so the silhouette is visibly stepped like the reference), with studs on the ring tops, split into named `top` and `bottom` at about 55% of the height, plus features (chick: an orange crest of 3 blocks on top and a small orange beak block on the front; fox: two dark-brown ear blocks, a white tail-tip bulge at the back lower side, a cream face patch). The bottom sits on y=0.
- rays.glb: 16 thin flat wedges radiating from the centre (white), lying in the XY plane (facing +Z), radius 4.
- Keep the triangle budgets sane: tile_floor ≤ 600 tris, block_wall ≤ 1,500, each animal ≤ 3,000, each capsule ≤ 6,000.

SHOOT AND JUDGE: shoot every asset through the viewer. Then build one LINE-UP image, EP/forma/out/LINEUP.png: all animals and both capsules side by side, plus a tree, a wall block with a cave arch and 4 floor tiles, rendered through the same viewer (add `?scene=lineup` support to EP/viewer/main.js, or write a small lineup page in EP/viewer/). Read your own PNGs at full size and judge them against the reference frames. Do they read as the same STYLE (studded toy bricks, chunky, saturated)? Make up to 2 improvement passes on the weakest pieces. Say honestly what still falls short.

DO NOT TOUCH: EP/game/ (builder B works there now, in parallel), EP/DESIGN.md, EP/PROGRESS.md, anything outside EP. Download nothing (Forma is already installed). No posts, no accounts.

DONE TEST (report each line with evidence):
1. Every §6 asset exists as .forma + .glb + .facts.json with watertight true. Print one table: name, parts, tris, ms.
2. Animal and capsule node names, listed per glb.
3. COLOURS.md exists.
4. LINEUP.png exists, plus your honest judgement and the 2 weakest pieces.
Final message: at most 25 lines, with the LINEUP.png path and the best single-asset shot paths for the chick, the fox capsule and a wall with a cave arch.
````

### A1.4 Agent brief: Builder B: canyon scene and game  (2026-12-05T17:41:03.796Z, model arg: default)

````text
You are Sonnet builder B. The orchestrator (Opus) wrote the design; you build exactly what it says and report with evidence.

THE ASK, in the creator's words: "Lets recreate a viral roblox game with 5% usage and continue that trend and use forma. This will show users how to do it and we'll have the framework in the description and all." We remake the 6-second sniping beat of the Roblox game Snipe For Animals as our own browser game, "Long Shot Ranch", in three.js. Every mesh comes from Forma; another builder (A) is making them in parallel right now.

EP = <project>/. READ FIRST: EP/DESIGN.md (all of it: §3 the journey table is your script, §4 the art direction, §5 the technical approach, §6 the asset CONTRACT you load, §8 the walls). Then LOOK at the reference frames at full size (Read the PNGs): EP/research/frames/yt3_1m28s_shoot_an_animal.png (THE frame-1 target), yt3_1m31s_shot_swoosh.png, yt3_1m34s_egg_1in3.png, yt1_3m20s_canyon_hud.png, yt1_3m32s.png, yt3_1m46s.png. three 0.187 and vite are in EP/node_modules. EP/viewer/main.js and EP/tools/shot.mjs show how this machine already serves a vite page and shoots it with Playwright. Reuse that pattern. The ep 1 film tool, <workspace>/scripts/2026-11-30/film_sevenbells.mjs, is the frame-stepped capture pattern (Playwright steps `window.__step(dt)` and takes one screenshot per frame).

YOUR ROUND 1 (this brief): THE CANYON AT THE FRAME-1 CAMERA, ALIVE. Round 2 (the shot, the reveal, the pen) comes in a later message. Write clean code so it slots in.
1. EP/game/: index.html + src/*.js (vite, three r187 WebGLRenderer, NeutralToneMapping, sRGB, PCF soft shadows), DESIGN.md §4 lighting, sky gradient (a big sphere with a vertical-gradient ShaderMaterial), linear fog into the lilac haze. A palette script, EP/tools/palette.py (python3 + PIL), samples the reference frames into EP/research/palette.json (floor greens, dirt, grass lip, cave rim, sky top and horizon, haze, pink tree, yellow-green zone: each the median of a region you choose, the regions written in the JSON). The game reads its colours ONLY from palette.json (import it).
2. The canyon (§4 numbers): the floor as an InstancedMesh of tile_floor.glb in a two-tone checker (near) and tile_floor_flat.glb past 60 m; the zone colours by distance; walls of block_wall.glb instances in 3 terraces each side with grass-lip blocks and overhangs; cave_arch.glb set into the lowest terrace about every 25 m; tree_block.glb instances along the wall feet (green near, pink in the 110-200 m zone; tint the canopy node); cloud.glb in the sky drifting slowly; range_marker.glb floating and bobbing at 220 m; a fence.glb run at the near-left corner like the reference.
3. Animals: load animal_*.glb. Re-pivot each leg with a Group at its hip (Forma bakes the vertices in world space; FORMA_NOTES.md in EP/forma explains it) and swing the legs in a walk cycle while moving. Simple wander AI: pick a point in your zone, walk there at a species speed, idle 1-3 s, repeat. There are 6-10 animals between 20 and 200 m, and the chick for the film starts at about 150 m near the centre line. Over the film chick: a sprite "COMMON" (Lilita One, white with a dark outline) and a bobbing yellow down-triangle.
4. ASSET LOADING: load from EP/forma/out/<name>.glb (serve EP/forma/out through vite: `publicDir`, or copy them in a build step; a symlink is fine). If a .glb is not there yet, log `[ASSET MISSING] <name>` and show NOTHING in its place (no grey boxes in any shot). Builder A is still making them: when you need to shoot, check `ls EP/forma/out/*.glb` first. If key assets are missing, build and test everything else, and run your final shoot last.
5. The HUD (§4 type): the top banner "TAKE THE SHOT!", and at the bottom left the range (a red crosshair SVG + "150") and the money (a green cash SVG + "0"). Load Lilita One from EP/assets/fonts/LilitaOne-Regular.ttf via @font-face.
6. FILM MODE: `?film=1` makes the page fully deterministic: a seeded RNG (mulberry32), the clock advances ONLY through `window.__step(dt)`, the render happens on step, and `window.__READY = true` is set once every asset that exists has loaded and the first frame is painted. Live mode (no flag) runs on requestAnimationFrame with the same update code.
7. Tools: EP/tools/film.mjs `<out_dir> <seconds> [w h]` (default 1920x1080, 30 fps) shoots frames via __step and encodes EP/out/<name>.mp4 with ffmpeg (yuv420p, crf 16). Run browsers inside `[redacted: GPU-lock wrapper] run remake5-ep2-film -- ...`.
8. THE WALLS (§8): write EP/tools/check_ep2.mjs with W2 (framing IoU vs yt3_1m28s at 96x54; HSV classes sky / floor-green / wall; sky ≥ 0.55, floor ≥ 0.60), W3 (the forbidden strings, scanned in game/ and forma/assets/) and W4 (two film runs of frames 0-60 hash the same; consecutive frames differ). W1 (Forma provenance) also goes in: every glb the game references has forma/assets/<name>.forma and forma/out/<name>.facts.json with watertight true (it passes once builder A finishes). Prove EACH wall red with its plant (W2: camera pitch +12°; W3: a forbidden string in a temp file; W4: a Math.random() in the sim update) and then green, and print the outputs. It exits 1 on any red.
9. TUNE the camera (eye 3.2 m, FOV 70°) and the canyon proportions until W2 passes AND your frame reads like the reference when the two are stacked. Write EP/out/frame1_side_by_side.png: the reference resized to 1080x608 above, ours at t=1.0 s resized to 1080x608 below. Read it yourself at full size and fix what is off (brightness, saturation, wall height, floor width, horizon position).

DO NOT TOUCH: EP/forma/assets and EP/forma/out (builder A's; read only), EP/DESIGN.md, EP/PROGRESS.md, anything outside EP. Download nothing. No posts, no accounts.

DONE TEST (report each line with its evidence):
1. `npx vite build` (or the dev server) runs clean; the live page loads with no console errors (list them if any).
2. check_ep2.mjs: each wall's red-with-plant output and its green output, printed.
3. EP/out/frame1_side_by_side.png exists, with your honest comparison in 5 lines.
4. A 6 s film of the canyon alive: EP/out/r1_canyon.mp4.
5. The list of assets that were missing at your final shoot, if any.
Final message: at most 25 lines, with the side-by-side path.
````

### A1.5 Follow-up message to Builder A (Forma assets)  (2026-12-05T17:48:10.592Z)

````text
Orchestrator's corrections, round 2 for builder A. I judged LINEUP_close.png at full size against the frames. The tiles, trees, cow, pig, fence and arch are accepted. Fix two pieces, and keep the same rules (Forma only, --strict, facts.json, write only in EP/forma and EP/tools and EP/viewer; EP/game belongs to builder B).

1. THE CAPSULE, rebuilt as real voxels. The reference capsule (Read research/frames/yt3_1m34s_egg_1in3.png and yt1_3m32s.png again) is a voxel sphere-egg: every surface cell is a small cube with one stud, so the silhouette is stepped in EVERY direction. Ours is smooth rings and reads as a beehive. The new approach:
   a) forma/assets/voxel_brick.forma → out/voxel_brick.glb: one cube of 1 unit, a small bevel, ONE round stud on top (diameter 0.6, height 0.15), WHITE material (tinted per instance), node `brick`. Also out/voxel_brick.facts.json.
   b) tools/gen_vox_capsule.py writes forma/out/capsule_chick.vox.json and capsule_fox.vox.json: `{ "voxel": 0.16, "cells": [[i,j,k,"#hex"], ...] }`, the SHELL only (cells inside the egg whose 6 neighbours are not all inside). The shape is an egg 1.7 m wide and 2.2 m tall: a sphere whose top half is stretched 1.25x in y, the bottom on y=0. Colour per cell by region, sampled from the frames like before:
      - chick: a yellow body; a pale cream-green cap over the top ~22%; an orange crest of 3 stacked cells plus 2 side cells on the very top; a small orange beak (2x2 cells protruding 1 cell) on the front (+Z) at 60% height; two dark eye cells above it.
      - fox: an orange body; a cream face patch on the front; two dark-brown ear blocks (3x2x3 cells) on top; a white tail-tip bulge (a small sphere of cells) at the back lower right, as in yt1_3m32s.
      Print the cell counts (expect a few hundred to ~1,500).
   c) Add the voxel capsule to the lineup page (InstancedMesh of voxel_brick with instanceColor from the JSON, one instance per cell at (i,j,k)*voxel). Shoot LINEUP_capsules.png: both capsules side by side, close, with the rays behind them, at the reference's angle (camera about 4 m away, slightly above). Read it and compare with yt3_1m34s at full size. It must read as a studded voxel egg, not a beehive.
   Leave the old capsule_*.glb files on disk, but they are retired. Write that into COLOURS.md.
2. THE HORSE reads as a llama or giraffe: the neck is near vertical and the head points down. Read research/frames/yt1_3m20s_canyon_hud.png (the horse at the bottom right). Rebuild it: a long horizontal body; the neck leaning FORWARD about 40° from horizontal and short (about the body's height); the head HORIZONTAL and pointing forward with a darker muzzle block; a dark-brown mane strip of blocks along the top of the neck; a dark tail hanging from the rump; white socks on the lower legs (a separate node per leg, so it stays as leg_fl etc.; the sock can be the same node with a second material if Forma allows it per part, or separate `sock_fl` nodes). Shoot it side-on and compare.

DONE TEST: voxel_brick.glb + facts.json (watertight); both .vox.json with their cell counts; LINEUP_capsules.png; a new horse side shot; your honest 3-line judgement of each against the frames. Final message ≤ 15 lines with the paths.
````

### A1.6 Follow-up message to Builder B (canyon, game)  (2026-12-05T18:07:23.947Z)

````text
Orchestrator's corrections, round 1b for builder B. I judged out/frame1_side_by_side.png (13:02) at full size. Your solved camera and your metre scale are accepted (keep floor hw 6, the zones you measured). The heavy lock is held by another session's SHORT film (46 frames). the GPU-lock wrapper's run waits by itself, so let it wait; do not give up on the lock and do not kill anything. Fix these, in this order, then run the done test from your first brief (walls proven red with their plants and then green, frame1 side by side, r1_canyon.mp4 6 s).

What reads wrong beside the reference:
1. THE WALLS ARE A CORRIDOR; the reference is a VALLEY. The reference walls are TERRACES that step back outward as they rise (4-5 steps, each stepping out about one block), so the top edges recede and a WIDE band of sky shows over the middle of the frame. Ours rise near-vertical and close, and the right wall fills 40% of the frame as one flat brown slab with huge green blocks. Rebuild them as stepped slopes. Make the wall blocks about 1/3 of their current size relative to the frame, so a wall reads as MANY small studded bricks with the studs visible (the reference brick reads fine-grained). Use more instances of block_wall, with block_wall_flat past your LOD distance. Each step's top is a grass-green lip block row; the faces are brown dirt near and salmon-pink brick in zone 2 (the reference's mid walls are pink-brick).
2. THE NEAR FIELD: the reference shows big cave arches at the wall FOOT close to the camera on BOTH sides (a large one at the bottom right, x 80-100%, y 50-90%; one on the left, x 0-15%), a block tree near-left (x≈15%) and one right of centre (x≈60-70%), small light-blue and yellow block "rocks" on the floor, and the white fence at the bottom left (x 5-15%, y 75-90%). Ours has none of these in view. Place them to match.
3. ANIMALS: ours crowd the near field (a horse at ~10 m centre-right, a pig near-left). The reference's near field is EMPTY of animals: the nearest chick stands at about x 60%, y 55%, and the COMMON-tagged one is at about x 50%, y 48%. Keep every animal beyond that depth, and the horse beyond 40 m. TRIANGLES: only TWO, as in the reference: the COMMON chick and one other chick. Ours has a triangle over every animal, and that's clutter.
4. THE RANGE MARKER: the reference's marker hangs at about x 30%, y 37%, big: a red crosshair icon plus the words in red-orange with a dark outline, about 4% of the frame tall. Ours is tiny and far. Move it to that depth and that size. Our words stay "RANGE LIMIT".
5. THE FAR END: the reference ends in a lilac haze with a stepped purple gate or arch and rainbow-coloured floor bands. Add a stepped purple arch of block_wall instances at the far end (its own tint) and 2-3 coloured floor bands just before it (lilac, pale blue).
6. Re-run the palette check by eye: our near floor greens are right. Our mid-zone floor yellow-green is fine.

Keep the camera unless the terraces change the vanishing point. If they do, re-solve it with fit_camera.mjs. Then W2 should pass on content, not on a lowered bar: never lower the thresholds.

Final message ≤ 20 lines: each wall's red-with-plant and green output, the new side-by-side path, the film path.
````

### A1.7 Follow-up message to Builder B (canyon, game)  (2026-12-05T18:20:08.928Z)

````text
Orchestrator, round 1c for builder B. I judged the new side by side at full size. The composition is right now: the camera, the chick with COMMON, the range marker position, the zones, two triangles. The walls plant-proof and the honest RED report are good; keep the 0.55 bar. MY CORRECTION 1b WAS WRONG ABOUT THE WALLS. "Terraces" made horizontal green stripes, and the reference has none. Look at the reference's right wall again: a TALL, NEAR-VERTICAL BRICK CLIFF FACE (brown near, salmon-pink in zone 2) rising from the floor, with the cave arches at its foot, and on TOP a GRASS CAP: 2-4 layers of green blocks that slope UP and AWAY from the canyon like a hilltop, with a JAGGED edge (per column, 0-2 blocks of overhang or notch, from a seeded noise). No green rows on the cliff face at all. The cliff face itself is lightly irregular (patches stepped back by one brick, not rows). Mid-canyon wall tops carry yellow-green grass and pink or green trees on the rim (the reference's skyline is a row of trees on the wall tops). Do only these, in your world code (another builder, C, is now adding NEW modules for the shot, the reveal and the pen; they don't touch your files, and you don't touch theirs: src/shot*.js, src/reveal*.js, src/pen*.js, game/stage.html):
1. Walls as above. Near the camera the right cliff's grass cap should reach the top-right corner of the frame, as in the reference.
2. The near-right tree is too big and too close, and it hides the big arch. Push it back so it is about the reference's size at x≈65%. The big near-right arch must read clearly: a tall black opening about 35% of the frame tall, with a THIN 1-brick light-blue stepped rim (ours are thick). Same for the left arch.
3. The fence is too big and long and crosses the corner. The reference's is a short 2-post segment, small, at x 5-15%, y 75-90%.
4. The yellow-green block stack right of centre is too tall and reads odd. Make it small rocks (a 2x2 yellow block, a few green blocks) as in the reference.
5. The far end: the purple gate closes the canyon too near and too big, so the canyon reads short. Lengthen the canyon so the walls converge to the vanishing point, move the gate far, and make it about 5% of the frame wide, with the colour bands before it.
6. The COMMON tag is too small. Make it about 3% of the frame tall, as in the reference (white with a dark outline).
Then: check_ep2 --prove (all four red-with-plant then green; W2 must PASS at ≥ 0.55 from the content), the new frame1_side_by_side.png, and the 6 s film. Final message ≤ 15 lines.
````

### A1.8 Agent brief: Builder C: shot, reveal, pen  (2026-12-05T18:20:33.835Z, model arg: default)

````text
You are Sonnet builder C. The orchestrator (Opus) wrote the design; you build exactly what it says and report with evidence.

THE ASK, in the creator's words: "Lets recreate a viral roblox game with 5% usage and continue that trend and use forma. This will show users how to do it and we'll have the framework in the description and all." We remake the 6-second sniping beat of the Roblox game Snipe For Animals as our own browser game, "Long Shot Ranch", in three.js r187. Every mesh comes from Forma (already made). Builder B has built the canyon world and is fixing its walls right now. YOU BUILD THE PAYOFF: the shot, the catch, the capsule reveal and the pen, as NEW modules plus a stage page that plays them alone.

EP = <project>/. READ FIRST: EP/DESIGN.md (§3's journey table, rows 2.0-9.0 s, is your script; §4 is the art direction; §6's voxel_brick + .vox.json row is the capsule). Then read the game's code to learn its conventions: EP/game/src/*.js (config.js, how palette.json is imported, how glbs are loaded from forma/out, how `?film=1` steps the clock through `window.__step(dt)` with the seeded RNG, the HUD and the Lilita One font). EP/viewer/capsules.js shows how a capsule is drawn from voxel_brick.glb plus a .vox.json. LOOK at the reference frames at full size (Read the PNGs in EP/research/frames/): yt3_1m31s_shot_swoosh.png (the shot: a huge white-blue crescent slash near the camera and a streak down the canyon, the "Luck x1" clover banner, a dark biome pill, black letterbox bars), yt3_1m34s_egg_1in3.png and yt1_3m26s.png, yt1_3m29s.png, yt1_3m32s.png (the reveal: the capsule on the floor a few metres ahead, the white ray burst behind it, "[1 in N]" above rolling up, the size word below), yt1_0m40s_gold_chick_reveal.png (confetti), yt3_1m46s.png (the pet in the pen with its 3-line label).

BUILD (new files only; never edit B's world files. If you need ONE hook in main.js, add it in a clearly marked block and say so in your report):
1. src/shot.js: `fireShot(scene, camera, from, to, t0)`. A white-blue crescent slash flare in screen space at the lower right (an additive ShaderMaterial on a camera-attached quad: a thick arc with a hot-white core and cyan edge and streak lines, growing and fading over 0.3 s). A tapered ribbon streak from the muzzle point (camera space: right 0.35, down 0.3, forward 0.6) to the target: white core, cyan edge, additive, its width tapering to 0, fading in 0.35 s. A camera kick (pitch up 1.5°, eased back over 0.25 s). Letterbox bars (8% each, top and bottom) that slide in over 0.15 s and out at the reveal's end.
2. src/banner.js: HTML overlays in Lilita One with a thick dark outline, in OUR words: "LUCK ×1" between two clovers (our SVG: 4 green circles and a stem) in the top centre with a pop-in, and the dark rounded pill "Meadow" below it with a small tractor-free leaf icon.
3. src/catch.js: the hit animal flashes white (emissive), scales 1.0→1.3 over 0.12 s, and bursts into 24 small studded cubes (voxel_brick instances in the animal's colours) that fly out, tumble and fall under gravity on the floor, fading out by 0.6 s.
4. src/reveal.js: `playReveal(kind, at, t0)` for kind chick|fox. The capsule from voxel_brick.glb + capsule_<kind>.vox.json as an InstancedMesh, dropped from 3 m above its floor spot with a squash-and-stretch bounce (squash 0.8/1.15 on landing, 2 small bounces). Behind it, rays.glb (white, additive, opacity 0.55, facing the camera, rotating 20°/s, scaling in from 0). Above it, a world-anchored HTML label "[1 in N]" that ROLLS: ticks through 2 → 3 → 5 → 3 over 1.2 s, each tick a small punch, landing on the final with a bigger punch. Below it, the size word ("BIG", pale blue fill #a9d8ff, dark outline) that pops in 0.3 s after the odds land. Studded-cube confetti in 5 colours bursts on landing. Then 3 wobbles. Then the POP: the capsule BURSTS INTO ITS OWN BRICKS (each instance flies outward and up on its own velocity, spins, falls, fades), and the pet appears.
5. src/pen.js: a pen beside the firing line: a square of fence.glb segments (white) on the floor, 6 pet slots. A pet = the animal glb at 1.0 scale with an idle bob. Over it, a 3-line label sprite or HTML: the name ("Chick", white), the size ("BIG", pale blue), the rate ("$6/s", green #49e34a), each with a dark outline. The money counter in the HUD ticks up by the rate every second.
6. game/stage.html + src/stage.js: a small page with a floor of tile_floor instances, the sky and the lights copied from the game's setup (import them, don't fork them, if the code allows). It plays: fire at a chick 20 m away → catch → reveal → pen. `?film=1` makes it deterministic with `window.__step(dt)` and `window.__READY`, as in the game. Film it with the game's own EP/tools/film.mjs if it can take a page path (or add a `--page` option to it, the only change you make there): EP/out/r2_reveal_stage.mp4, 9 s at 1920x1080, inside `[redacted: GPU-lock wrapper] run remake5-ep2-stage -- ...` (that lock waits if another job holds it; let it wait).
7. Stills for the orchestrator: EP/out/r2_shot.png (the frame at the slash's peak), EP/out/r2_reveal.png (the frame when the odds land, with rays and size word), EP/out/r2_pen.png. Also stack each one under its reference frame (reference resized to 1080x608 above, ours below): r2_shot_sbs.png against yt3_1m31s, r2_reveal_sbs.png against yt3_1m34s, r2_pen_sbs.png against yt3_1m46s. Read them yourself at full size and fix what is off before you report (at most 2 passes).

RULES: the words on screen are OURS (never "Luck x1", "SHOOT AN ANIMAL", "MAX RANGE", "Farm", any Roblox or game name, or any Roblox font); the clean-room scanner EP/tools/check_ep2.mjs W3 must stay green. Download nothing. Write only in EP/game (new files plus the marked hook), EP/tools/film.mjs (the --page option only) and EP/out. Never kill processes you did not start.

DONE TEST: stage.html plays the whole beat live with no console errors; `?film=1` is deterministic (two runs of frames 0-30 hash the same); r2_reveal_stage.mp4 exists; the three _sbs.png exist; `node tools/check_ep2.mjs` W3 is green. Final message ≤ 20 lines with the paths and your honest 3-line judgement of each still against its reference.
````

### A1.9 Follow-up message to Builder B (canyon, game)  (2026-12-05T18:29:42.173Z)

````text
Orchestrator: good, honest report. Finish round 1c. Let the GPU-lock wrapper's run wait for the lock (another session's reel build holds it), then:
1. frame1 at 1080p. If sky is < 0.55, make ONE content pass toward the reference, not a blind hill-climb:
   - Put the near-right arch where the reference's is: its rim hugging the right edge, its top at about y 50%, the black opening running into the bottom-right corner.
   - Make the left wall's grass cap step down toward the vanishing point as the reference's does. The reference's sky reaches the top-left corner region between the tree crowns.
   - Keep the clouds where the reference has them, top-centre and right of the banner.
   Then measure again. Never lower 0.55 and never exclude regions to pass. If it still reads below the bar, report the number and the masks; I decide.
2. `node tools/check_ep2.mjs --prove` (all four, red with the plant and then the clean result).
3. frame1_side_by_side.png and the 6 s film r1_canyon.mp4.
Final message ≤ 12 lines.
````

### A1.10 Follow-up message to Builder B (canyon, game)  (2026-12-05T18:33:17.796Z)

````text
Orchestrator, round 1d for builder B, the last one on frame 1. I read the 1080p side by side and the masks. It reads as the same game now; well done. The sky gap has ONE cause that the masks show plainly: the reference's TOP-RIGHT CORNER (x 70-100%, y 0-30%) is a big green grass mass, the near cliff's cap rising up and over toward the camera. In ours that corner is SKY, with only a thin green band at y≈5%. Fix, in this order:
1. The right cliff's grass cap near the camera (z from the camera to about 15 m out) rises steeply as a big stepped green mass. It's several layers higher and leans in over the canyon by 1-2 bricks, so it fills the top-right corner the way the reference's does. Farther down the canyon it falls back to your current cap height.
2. The near-LEFT arch is far too big: a black slab over x 0-12%, y 20-70%. The reference's is a smaller arch at x 10-15%, y 38-55%, set in a brown wall, with a block tree in front of it near-left (yours is at x≈20%, fine). Shrink it, or push it out to match.
3. The cliff faces read as flat two-tone brown cells, while the reference's bricks show STUDS facing the viewer. Near the camera (the first 30 m), lay the face bricks with block_wall's studded face turned INTO the canyon, so the nubs read at 1080p. Keep flat past 30 m.
Then frame1 at 1080p, `check_ep2.mjs --prove` (all four), the side by side and the 6 s film. If W2 sky is still < 0.55 after 1-3, report the number and both masks and stop. Do not hill-climb. Final message ≤ 10 lines, sent with SendMessage to the orchestrator if your report tool refuses.
````

### A1.11 Follow-up message to Builder B (canyon, game)  (2026-12-05T20:53:40.823Z)

````text
Orchestrator: [redacted: internal usage-guard note] Your round-1d report never reached me. Do one of these, whichever fits:
(a) If 1d finished, send the report: W2 sky/floor at 1080p, the `--prove` line for each of W1-W4, and the paths of the side by side, the masks and the 6 s film.
(b) If the guard stopped you partway, finish only the 1d steps you had left (the top-right grass mass, the smaller near-left arch, studded faces in the first 30 m), measure once, and report.
Same rule as before: if sky is still < 0.55, report the number and the masks and stop. Do not hill-climb. ≤ 10 lines, sent with SendMessage to the orchestrator if the report tool refuses.
````

### A1.12 Follow-up message to Builder C (shot, reveal, pen, play)  (2026-12-05T20:53:43.528Z)

````text
Orchestrator: [redacted: internal usage-guard note] Your report never reached me. If the payoff is done (shot.js, banner.js, catch.js, reveal.js, pen.js, game/stage.html, out/r2_reveal_stage.mp4, r2_shot_sbs.png, r2_reveal_sbs.png, r2_pen_sbs.png), report it now. If the guard stopped you partway, finish only what is left of that list and then report. Report: each file's path, what each side by side shows against its reference frame (yt3_1m31s, yt3_1m34s, yt3_1m46s), and anything you could not do. Don't touch B's canyon files (world.js, config.js). ≤ 12 lines, sent with SendMessage to the orchestrator if the report tool refuses.
````

### A1.13 Follow-up message to Builder C (shot, reveal, pen, play)  (2026-12-05T20:55:00.031Z)

````text
Orchestrator, round 2b for builder C. I read all three side by sides at full size. The beats are right: the crescent slash and LUCK ×1 read like the reference, and the [1 in 3] / BIG reveal is the right moment. The biggest gap is the WORLD. stage.js builds its own stand-in canyon (flat two-tone walls, bare floor, sky down to the horizon), so none of the three reads as the same game the way frame 1 now does. Fix, in this order:
1. Stage plays in B's canyon. In stage.js, drop buildStage's walls, floor and trees, and `import { buildWorld } from './world.js'` (read-only: never edit world.js or config.js; B is finishing it now). Put the payoff in that world: the target animal 15-25 m down the canyon with arches and trees around it; the reveal on the canyon floor with an arch behind it; the pen on the canyon floor beside the studded cliff. If world.js throws mid-edit, wait a few minutes and retry. Never patch it.
2. Reveal rays (ref yt3_1m34s). The ref has a SOFT burst: about 20 rays, white at the centre fading to clear at the tips, additive, over a soft round glow behind the capsule, turning slowly. Ours has ~10 hard flat planks. Rebuild them as a radial-gradient texture (canvas) on additive planes plus one glow sprite. Raise the capsule so it is whole in the frame, centred at y≈58%, about 40% of the frame's height, with [1 in 3] above it at y≈28% and BIG under it.
3. Shot (ref yt3_1m31s). The streak must read: a cyan beam from the lower right (the muzzle side) to the slash, as long and bright as the ref's (≈6 px core plus glow at 1080p, fading over 0.25 s). Remove the speed lines that smear on the cliff face.
4. Pen (ref yt3_1m46s). Frame it 3/4 from above, with the cliff wall across the top of the frame and no sky. Put 3 pets inside (the new chick and two earlier ones, e.g. pig and fox) walking slowly, each with its label. Single posts at the corners. Add ONE sign board of our own beside the pen, made of brown bricks, with our own words "PEN SPACE 6 › 8" and a "$5K" button. Never their words or numbers.
Then re-film out/r2_reveal_stage.mp4 and re-make the three side by sides. Look at each at full size yourself before you report, and fix what you see once. Run check_ep2 W3 and W4. ≤ 12 lines, sent with SendMessage to the orchestrator if the report tool refuses.
````

### A1.14 Follow-up message to Builder B (canyon, game)  (2026-12-05T20:55:33.613Z)

````text
Orchestrator, round 1e for builder B, measured and bounded. I read both masks at full size. The top-right green mass is right now, so keep it. The sky loss is on the LEFT. The ref's left cliff top edge runs from (x 0, y≈15%) to the vanishing point at (x 45%, y 28%), and the sky spans x 12-62% at the top of the frame. Ours: the 6.0 m left cliff fills the top-left corner with brown up to y 0, and the right cap's lean pushes green left to x≈55%, so our sky is a narrow V at x 33-60%.
1. Copy world.js to world.1d.js first, so you can go back.
2. Make two numbers live through `?cfg=`: the near-left cliff height (now 6.0 m) and the right cap's lean (now 1 m). Then run ONE grid: left height {3.5, 4.25, 5.0} × lean {0.5, 1.0} = 6 measurements of W2 at 1080p, each logged with its sky/floor numbers. That is a planned sweep of two named numbers, not hill-climbing. Nothing else changes.
3. Keep the best cell whose floor stays ≥ 0.60. If one reaches sky ≥ 0.55, write it into config.js, and run `check_ep2.mjs --prove`, the side by side, the masks and the 6 s film. If none do, keep the best cell anyway, report the six numbers and stop.
Leave the studs; drop that item. ≤ 10 lines, sent with SendMessage to the orchestrator if the report tool refuses.
````

### A1.15 Follow-up message to Builder B (canyon, game)  (2026-12-05T20:55:39.373Z)

````text
Orchestrator: I have your 1d report (it came twice). Round 1e is the work now, as sent: save world.1d.js; make the near-left height and the right lean live through ?cfg=; run the 6-cell grid (left {3.5, 4.25, 5.0} × lean {0.5, 1.0}) at 1080p; keep the best cell with floor ≥ 0.60. If sky ≥ 0.55, write it into config.js and run --prove, the side by side, the masks and the film; if not, report the six numbers and stop. ≤ 10 lines.
````

### A1.16 Agent brief: Calibrate W2 on the original clip  (2026-12-05T20:56:56.539Z, model arg: sonnet)

````text
You are builder D on the creator's reel "Can I remake this with 5%?", episode 2. It remakes the viral Roblox game Snipe For Animals (Marde Studios) as our own three.js game, "Long Shot Ranch". EP = <project>/. You do two jobs: download the original's clip that the creator approved, then calibrate the framing check W2 on it. The orchestrator makes the decisions; you measure and report.

WHY: W2 (EP/tools/check_ep2.mjs, function w2) renders our frame 1 and compares it with the reference frame EP/research/frames/yt3_1m28s_shoot_an_animal.png. It calls classify() from EP/tools/lib_game.mjs, which does HSV classes at 96x54 and returns an IoU for sky, floor and wall. The bar is sky ≥ 0.55 and floor ≥ 0.60. That bar was picked by hand and never calibrated. Our best frame scores sky 0.511 / floor 0.671 after five rounds. Before anyone moves the bar or keeps building, we need to know what the ORIGINAL scores against ITSELF: its own frames a moment before and after 1:28, at the same view.

JOB 1, THE CLIP (The creator approved exactly this: "one gameplay clip of the original, credited"):
- Source: https://www.youtube.com/watch?v=iNsXKXD6fW4 (Sunny and Melon), section 1:20-1:45 only. Use yt-dlp (/opt/homebrew/bin/yt-dlp) with `--download-sections "*1:20-1:45"`, best ≤1080p mp4 with audio, into a NEW empty folder EP/research/clip/ as v3_1m20_1m45.mp4. Download nothing else. Never run anything from that folder.
- Write EP/research/clip/CREDIT.txt with: "Snipe For Animals by Marde Studios · footage: Sunny and Melon (YouTube iNsXKXD6fW4, 1:20-1:45)". Add one matching line to EP/CREDITS.md.

JOB 2, CALIBRATE W2:
- With ffmpeg, extract frames at 4 fps over the clip's 1:24-1:32 (clip time 0:04-0:12) into EP/research/clip/frames/.
- Find the frames that show the SAME view as yt3_1m28s: the canyon looking down the floor, with the "SHOOT AN ANIMAL!" banner up and the player not yet zoomed in. View the frames to judge this.
- Write EP/tools/calibrate_w2.mjs. It must reuse classify() from lib_game.mjs; do not copy its code. Run it under the heavy lock, `[redacted: GPU-lock wrapper] run calib_w2 -- node tools/calibrate_w2.mjs`, and let it wait if another job holds the lock.
- Measure: (a) each same-view frame against yt3_1m28s (the original against itself), giving sky and floor IoU per frame; (b) our current frame 1 against each same-view frame. Our frame 1 is made the way check_ep2's w2 makes it; reuse that path, don't copy it.
- Write all the numbers to EP/out/w2_calibration.json and a small contact sheet EP/out/w2_calibration.png (each frame's mask beside its numbers).

DO NOT: change the W2 bar, check_ep2.mjs's logic, the game, world.js or config.js. Never kill another session's process; use TaskStop only on your own tasks. Never delete anything in hidden folders. Clean room: no Roblox assets, names, fonts or text go into our game; the clip is reference and credited footage only.

DONE: the clip and its credit are on disk. The calibration json exists, and the sheet is viewed by you at full size. Report in ≤ 10 lines, sent with SendMessage to the orchestrator ("main") if the report tool refuses: the clip's path and duration; how many same-view frames there were and their times; the original-vs-itself sky IoU (min, median, max) and floor IoU (min, median); and ours against the best-matching original frame (sky, floor).
````

### A1.17 Follow-up message to Builder D (calibrate W2, tools beat, comparison)  (2026-12-05T20:59:15.890Z)

````text
Orchestrator: good work. I checked your sheet at full size and your reading holds. The 0.55 bar fails the original against its own clean frame 0.75 s earlier (f_14: sky 0.454). My decision: W2 is recalibrated on the original's own data, never on our score. Two jobs, in order.

JOB 1, W2 v2 (edit only w2() in tools/check_ep2.mjs, and keep classify() as it is):
- The reference is the SHOT: yt3_1m28s plus the clean same-view frames f_14, f_15, f_16.
- The bars are the lowest scores the original gets against yt3_1m28s across that shot: sky ≥ 0.45, floor ≥ 0.70. Write the receipt into the check as a comment: "w2_calibration.json: f_14 0.454 / 0.703".
- PASS = for at least ONE frame of the shot, our sky AND floor (the same frame) are both at or over the bars. Print every frame's pair either way.
- Add a line to DESIGN.md §8, under W2: "Recalibrated 5 Dec on the original against itself (out/w2_calibration.json): the 0.55 bar failed the original's own frame 0.75 s earlier; v2 compares against the shot, bars = the shot's lowest self-scores."
- Prove it with `[redacted: GPU-lock wrapper] run w2v2 -- node tools/check_ep2.mjs --prove`. All four walls must be GREEN clean and RED planted. The W2 plant (pitch +12) must fail on every frame of the shot. If the plant passes anywhere, stop and report: that would mean v2 is too loose.

JOB 2, THE TOOLS BEAT (the reel's "here are the tools" moment). This is a 1920x1080 30 fps film, 8 s, deterministic and frame-stepped like tools/film.mjs, run under the heavy lock. It shows 4 Forma assets, 2 s each: animal_chick, voxel_brick together with the chick capsule built from out/capsule_chick.vox.json, cave_arch, and tree_block.
- Left half: the asset's own .forma source (EP/forma/assets/<name>.forma), monospace, about 22 px, on a dark panel. Above it a title in Lilita One (EP/assets/fonts): the asset's name. Under it: "forma 0.4.5 · <N> ms", where N is measured by timing forma.sh on that file once (note it in the json).
- Right half: the asset's glb turning one half-turn over its 2 s, lit like the game (Neutral tone mapping, soft sun), on our green studded tile, with the sky gradient behind.
- A cut between assets, no fades.
- Build it as a page beside the viewer (EP/viewer/tools_beat.html), plus EP/tools/film_tools_beat.mjs, output to EP/out/tools_beat.mp4.
- Look at frames 0, 60, 120 and 180 at full size before you report. The code must be readable, nothing clipped, and the mesh centred and filling about 70% of its half.

Don't touch the game, world.js, config.js or stage.js (other builders own them). Report in ≤ 10 lines, sent with SendMessage to "main" if the report tool refuses.
````

### A1.18 Follow-up message to Builder C (shot, reveal, pen, play)  (2026-12-05T21:03:11.394Z)

````text
Orchestrator, round 2c for builder C, the last one on the journey. I watched r2_reveal_stage.mp4 as a sheet every 0.5 s, plus the three side by sides at full size. The journey works now: the canyon, the zoom, LUCK ×1 / Meadow, the odds rolling [1 in 2] → [1 in 3] → [1 in 5] → [1 in 3], BIG, the brick burst, the pen. Fix exactly these:
1. The pen's white fence is in the opening frame, the shot frame and every reveal frame (bottom right). Move the pen BEHIND the spawn: on the canyon floor 8-12 m behind the frame-1 camera, against a cliff. At 7.2 s, cut to a camera there (a hard cut, as now). Nothing of the pen may be in view from 0 to 7.2 s.
2. 0-2 s must be EXACTLY frame 1: the same camera as main.js / check_ep2 w2 (read it from config.js CAMERA; don't change it), with "TAKE THE SHOT!" up, the COMMON marker, RANGE LIMIT and the HUD. Today t=0 is a lower, different view with no banner. Make the banner leave at the zoom.
3. The shot beam: a 14 px core, cyan (#7fe8ff to white), with a ~40 px cyan glow, from the lower right to the slash, like the ref's broad beam.
4. Pen camera: pull it back and left so the sign "PEN SPACE 6 › 8 / $5K" is whole in the frame. Space the three pets so their labels never overlap (≥ 1.2 m apart, labels at their own heads).
Then re-film r2_reveal_stage.mp4 and re-make the three side by sides. Look at a 0.5 s sheet of the film and each side by side at full size, and fix what you see once. W3 and W4 green. Don't touch world.js, config.js, check_ep2.mjs or the viewer. ≤ 10 lines, sent with SendMessage to "main" if the report tool refuses.
````

### A1.19 Follow-up message to Builder D (calibrate W2, tools beat, comparison)  (2026-12-05T21:06:09.528Z)

````text
Orchestrator: both jobs accepted. W2 v2 is green on f_15/f_16 with the plant red on all four frames, and the tools beat reads well. I viewed one frame per asset. Leave the caption.

JOB 3, THE COMPARISON. This is the reel's ending and the creator's standing rule: "the comparison BIG, up and down, both clips playing to the last frame".
- Output: EP/out/compare_vertical.mp4, 1080x1920, 30 fps, silent. Also write EP/out/compare_vertical_with_orig_audio.mp4, the same video with the original's audio from its segment.
- TOP: the original, from research/clip/v3_1m20_1m45.mp4. Clip time 0:08.0-0:17.0 is video 1:28.0-1:37.0: the canyon, the shot swoosh at ~1:31, the [1 in 3] capsule at ~1:34. Check at 1 fps that this 9 s really holds those beats with no face-cam or cut. If a better 9 s window inside the clip holds them, use it and say which. Scale it to 1080x608, no stretching.
- BOTTOM: ours, EP/out/r2_reveal_stage.mp4 (9 s), scaled to 1080x608.
- Both play from their first frame to their last together, with no freeze and no early cut. If the lengths differ by more than 1 frame, trim the original window to match ours. Never retime either.
- Layout: the top panel at y 300-908 and the bottom at y 980-1588, on a near-black background (#0d0f14).
- Labels in Lilita One (EP/assets/fonts), white with a dark outline, ≥ 44 px. Above the top: "THE ORIGINAL". Under it, ≥ 26 px: "Snipe For Animals by Marde Studios · footage: Sunny and Melon". Above the bottom: "MY REMAKE". Under it: "Forma + three.js · built inside 5% of my Claude usage". The 5% line is a placeholder; the real reading goes in at the end.
- Leave y 1600-1920 empty. The creator's cut-out stands there.
- Make it a script, EP/tools/compose_compare.sh, taking the bottom clip's path as an argument, because builder C is re-filming ours right now. Run it on the current film as a draft. Look at 6 frames (t = 0, 1.5, 3, 4.5, 6, 8.9) at full size before you report: the labels readable, nothing clipped, both panels moving.
Don't touch the game or C's files. ≤ 8 lines, sent with SendMessage to "main" if the report tool refuses.
````

### A1.20 Follow-up message to Builder D (calibrate W2, tools beat, comparison)  (2026-12-05T21:10:40.227Z)

````text
Orchestrator: the comparison draft is good. I viewed it at 1 fps, and ours is already C's final film. One fix, then one small new piece.
1. Start the original on its CANYON, the way ours starts. Your window starts at the swoosh, so the top is 2 s ahead of the bottom. In the clip, the face-cam and the "Too Far!" text end with a black cut at about 6.75-6.9 s. The clean canyon (SHOOT AN ANIMAL!, COMMON) runs from just after that cut to the swoosh at ~8.0. Find the cut's exact frame and set orig_start to the first clean frame after it. Keep 300 frames, no retime. Re-run compose_compare.sh on out/r2_reveal_stage.mp4 for both versions. Look at t = 0, 1, 2.5 and 9.9 at full size: both panels must open on a canyon.
2. The OPENER: EP/out/opener_original_vertical.mp4, 1080x1920, the same layout and background. Only the original, in the top panel (y 300-908), with "THE ORIGINAL" and the credit line, the panel area below left empty. The window is clip 0.0-25.0 s whole, with its own audio, so the creator can choose where to cut. Keep its face-cam: it is the creator's video, credited.
≤ 6 lines, sent with SendMessage to "main" if the report tool refuses.
````

### A1.21 Follow-up message to Builder C (shot, reveal, pen, play)  (2026-12-05T21:10:50.327Z)

````text
Orchestrator: round 2c accepted. I watched the comparison draft built on your final film. It opens on frame 1, the pen stays out of view until the cut, and the pen view is clean. The thin beam and the wobble can stay.

ROUND 3, MAKE IT PLAYABLE. The reel shows this game being PLAYED. Build it on EP/game/index.html (main.js), reusing your modules. Don't fork them.
- The loop: the frame-1 view with "TAKE THE SHOT!".
  - Drag (mouse or touch) to aim, with a small crosshair in the centre.
  - A ZOOM button (or right mouse) eases the FOV to the zoom view your stage uses.
  - A SHOOT button (or left click / tap with nothing to drag) fires at whatever animal is under the crosshair. That means your slash, beam, LUCK ×1 / zone pill, the catch, the capsule reveal with the odds roll and rays, then BIG, then the brick burst.
  - The new pet then appears in the pen. Your back-yard pen, shown in a small picture-in-picture at the bottom right for 2.5 s, then the view returns to the canyon.
  - An animal past the range shows a "RANGE LIMIT" toast and no shot.
  - The pen holds up to 6 pets and the money HUD ticks with their $/s.
  - The odds and the size come from the seeded rng, so every shot differs.
- The phone: SHOOT and ZOOM drawn as big round buttons, bottom right, ≥ 72 px. It must work upright and turned, with the HUD never over the buttons.
- The platform it will go to (NotesMosaic) needs: `if (window.__MOSA_BOOT) window.__MOSA_BOOT.ok = true;` on the first painted frame, and no console errors. It must pass in Chromium and WebKit. Run `npx vite build` into EP/out/game_dist/ with relative paths (base './').
- Keep ?film=1 and stage.html working exactly as now. W3 and W4 stay green.
- PROOF: a Playwright script, EP/tools/play_proof.mjs, run under the heavy lock. It drives the REAL input, both mouse and touch at 390x844, and in WebKit too. It aims at the COMMON chick, shoots, and asserts that the reveal ran and the pen count went 0 → 1. It then shoots past the range and asserts the toast. Save play_proof_desktop.png, play_proof_phone.png and a 12 s 1080p clip, out/play_live.mp4, of a real played loop, frame-stepped.
Look at the clip and the phone shot at full size yourself before you report. Don't touch world.js, config.js or check_ep2.mjs. ≤ 10 lines, sent with SendMessage to "main" if the report tool refuses.
````

### A1.22 Follow-up message to Builder D (calibrate W2, tools beat, comparison)  (2026-12-05T21:12:03.200Z)

````text
Orchestrator: good, both accepted. One last alignment so the two shots fire together, with no retime. The original fires at about 0.8 s into its window and ours at 2.2 s. Add an `ours_start` argument to compose_compare.sh and set its default so that ours' fire lands at the original's swoosh: ours_start = 2.2 − (the original's swoosh time − 7.2167). Measure the swoosh's first frame the way you found the cut. Ours then runs from ours_start to its last frame (10.0 s), and the original is cut to the same length. Both still play to their own last frames, so ours ends on the pen. Re-run both versions and look at t=0, the shot moment and the last frame at full size. ≤ 4 lines.
````

### A1.23 Follow-up message to Builder C (shot, reveal, pen, play)  (2026-12-05T21:17:26.756Z)

````text
Orchestrator: round 3 accepted. I watched play_live.mp4 at 1 fps and the phone still at full size. Aim, shoot, the odds roll, HUGE, the burst, the pen picture-in-picture and the money ticking all read. Last small round, then you're done:
1. On a phone held upright, the letterbox bars during the shot and reveal cut the ZOOM/SHOOT buttons in half (play_proof_phone.png). When the aspect is < 1, draw no bars, or bars at most 4% high with the buttons always above them.
2. Hide the crosshair from the fire until the view returns to the canyon. It sits on the capsule during the reveal.
3. Run the FULL `[redacted: GPU-lock wrapper] run p3 -- node tools/check_ep2.mjs --prove` (you touched main.js and assets.js) and play_proof.mjs again on a fresh vite build. Report all four walls clean and planted, plus the proof's count.
Look at the phone still upright and turned at full size after the fix. ≤ 6 lines.
````

### A1.24 Follow-up message to Builder C (shot, reveal, pen, play)  (2026-12-05T21:53:07.954Z)

````text
Orchestrator, round 4 for builder C. The creator's own words: "We need to replicate the actual blast frames too". Change ONLY the shot moment, from the fire to the capsule. Everything before and after stays as it is, just shifted later.

THE REFERENCE. I studied it at 10 fps: research/blast/s_01..s_20.png, 384 px, clip 7.95-9.95 s. The original fires at clip 8.10 s. Extract it again yourself at full 1920 from research/clip/v3_1m20_1m45.mp4 (8.10-9.95 s at 30 fps) into research/blast/full/ and work from that. The beats, timed from the fire (+0.00):
- +0.00-0.30 THE BLAST. A hard cut to a LOW SIDE camera: the shooter stands right of centre, firing to the left. A huge irregular WHITE STARBURST (12-16 sharp uneven spikes, a white-hot core, a faint blue rim) fills about 50% of the frame at the left of centre. Behind it, DARK-NAVY speed wedges (#14205c, anime-style) radiate out. White streak particles fly left. Letterbox bars. It is an impact frame: re-seed the spikes every 2 frames so it shivers.
- +0.30-0.45 A WHIP PAN to the left following the shot: yaw about 40° in 0.15 s, the burst falling back to the top right, a white-blue bullet streak at the left.
- +0.45-0.75 THE VORTEX. A big spinning crescent "claw" ring at about (35%, 55%) of the frame, about 45% of its height: a navy outer rim, white-grey streaky claws inside, spinning about 1 turn/s. "LUCK ×1" (your banner) pops BIG in the centre, then shrinks and rises to the top centre by +0.75. Your Meadow pill comes after, as now.
- +0.85-1.80 THE DIE. A white die with rounded edges and black pips tumbles in the vortex's centre: seeded, 3-4 bounces with spin decay. It lands on 1, and "×1" pops above it (Lilita One, white with a dark outline). Then your capsule beat continues as it is now.

HOW:
- THE SHOOTER and THE DIE are new Forma assets, because every mesh in this episode is Forma. Read EP/forma/FORMA_NOTES.md first. Write assets/rancher.forma: our OWN block rancher, a brown wide-brim hat, a red bandana, blue overalls, tan skin, about 1.8 m tall, with an arm group at the shoulder that holds the existing rifle.glb. Never the original's yellow avatar or any Roblox body. Write assets/die.forma: a bevelled cube with recessed black pips. Build both with forma.sh --strict --critique and record their facts (W1 must cover them).
- The starburst, speed wedges, vortex and streaks are seeded canvas textures on screen-space quads, like your slash, normal and additive blending as each needs. They are not new assets.
- The blast camera is a scripted shot, cut in and out, in both stage.js (film) and play.js (live). The live game plays the same sequence on every shot.
- Keep LUCK ×1, the zone pill, the catch, the capsule, the odds, the burst and the pen exactly as they are, only later in time.

PROOF:
1. tools/blast_sbs.mjs writes out/blast_sbs.png: 20 tiles at +0.0 to +1.9 s every 0.1 s, each the original's frame ABOVE ours at the same offset from the fire. Look at it at full size, fix what reads wrong ONCE, then report.
2. Re-film out/r2_reveal_stage.mp4 and out/play_live.mp4.
3. Run `tools/compose_compare.sh out/r2_reveal_stage.mp4` again. Its ours_start default assumes our fire at 2.167 s; if the fire moved, pass the right ours_start so both blasts start on the same frame.
4. `check_ep2.mjs --prove` (W1 with the two new assets) and play_proof.mjs, both green.
Never edit world.js, config.js or the W2 logic. ≤ 10 lines, sent with SendMessage to "main" if the report tool refuses.
````

### A1.25 Follow-up message to Builder C (shot, reveal, pen, play)  (2026-12-05T22:20:46.403Z)

````text
Orchestrator: [redacted: internal usage-guard note] Your round 4 (the blast frames) was cut off and no report reached me. Pick up where you stopped. Don't redo finished steps; check what is on disk first. Finish the list as sent:
- rancher.forma and die.forma, built and with their facts;
- the blast, whip, vortex and die sequence in stage.js and play.js;
- out/blast_sbs.png, viewed and fixed once;
- the re-film of r2_reveal_stage.mp4 and play_live.mp4;
- compose_compare.sh with the right ours_start;
- check_ep2 --prove and play_proof green.
Report ≤ 10 lines, sent with SendMessage to "main" if the report tool refuses.
````

### A1.26 Follow-up message to Builder C (shot, reveal, pen, play)  (2026-12-05T22:33:26.566Z)

````text
Orchestrator, round 4b for builder C. I read blast_sbs.png at full size. The timing is right: burst, whip, vortex, LUCK ×1 big then small, die, ×1, all on the original's beats. Three looks are wrong. Fix exactly these:
1. THE SHOOTER IS TOO SMALL. In the original (+0.0 to +0.3) the shooter fills the RIGHT HALF, from about x 45% to 85% and y 25% to the bottom edge, close to the camera, with the gun at the top centre pointing left and the burst at its muzzle. Ours is a thin figure far right, behind the star. Move the blast camera to about 1.5-2 m from the rancher, low and behind his right shoulder, so he is that big. The muzzle sits at about (42%, 30%).
2. THE BURST reads as a clean geometric 16-point star. The original's is an OVEREXPOSED soft white bloom: a big radial-gradient glow (white core to soft white to clear, about 45% of the frame) with RAGGED spikes of very uneven length and width. The longest are thin streaks to the left, some short and fat, none symmetric. There are only 5-7 thin dark-navy slashes, mostly into the sky at the top, never a full radial sunburst. Keep the re-seed every 2 frames.
3. THE VORTEX reads as a pinwheel or fan, with crisp comma claws in a ring. The original's is a SMEARED SPIN BLUR: a crescent opening to the right, about 55% of the frame's height, centred near (30%, 60%). It is made of 40-60 soft grey-white arcs along the crescent, at low alpha and varied radius, drawn into a canvas and blurred (ctx.filter = 'blur(5px)'), with a thin dark-navy rim on the crescent's outside. It turns slowly; the streaks give the speed, not the rotation.
Also: the die is too big. It should be about 4% of the frame's height, like the original's.
Then remake blast_sbs.png and look at it once at full size. Re-film r2_reveal_stage.mp4 and play_live.mp4, and re-run compose_compare.sh with the same ours_start if the fire did not move. W1-W4 --prove and play_proof stay green. ≤ 8 lines.
````

### A1.27 Follow-up message to Builder C (shot, reveal, pen, play)  (2026-12-05T22:38:11.903Z)

````text
Orchestrator, round 4c for builder C, the vortex only, and the last blast round. I read the new blast_sbs at full size. The shooter close up and the soft burst now read like the original, and the die size is right. The VORTEX is the one gap left. Ours is a clean white "C" ring; the original's (+0.5 to +1.9) is a SMEARED CLAW crescent:
- dense streaks in mixed tones: white at the leading edge, then light grey and mid grey, with some dark-navy streaks woven in;
- thick at the crescent's back (the left), breaking into 8-12 ragged claw tips that trail into the centre and to the right;
- a dark-navy rim along the outer left edge.
Fix:
1. Bake the vortex texture ONCE at init with a manual blur in JS (a stack or box blur on the canvas ImageData, 2-3 passes), not ctx.filter, so WebKit and phones get the same look as Chromium.
2. Paint 80-120 arc streaks with those tones, varied in width (1-6 px) and length, and give the claw tips tapered ends.
3. Make the burst at +0.0-0.3 a little denser: add 4-6 short FAT white spikes near the core so the white covers about 40% of the frame, as in the original.
Then blast_sbs.png once, viewed at full size. Re-film r2_reveal_stage.mp4 and play_live.mp4, re-run compose_compare.sh (same ours_start), and run --prove and play_proof. ≤ 6 lines.
````

## A2. Research, reel, chat and animation briefs for ep 2 (session research-session)

### A2. Agent brief: Find viral Roblox game to remake  (2026-12-05T15:52:47.323Z)

````text
You are finding the target for episode 2 of the creator's reel series "Can I remake this with just 5% of my Claude usage?". His words (5 Dec 2026): "we want ot use forma to recreate something. Lets recreate a viral roblox game with 5% usage and continue that trend and use forma. This will show users how to do it and we'll have the framework in the description and all."

WHY ROBLOX: his #1 reel is REA GAMES (33,446 views): a Roblox game (Miner's Haven) remade and shown side by side. Its commenters ask for proof of how it was made and for more Roblox remakes ("w miners haven pull"). Read its row in `<workspace>/WINNERS.md` and `scout/2026-12-05_analytics/NUMBERS.md`.

READ FIRST (in <workspace>/): `plans/2026-12-03_SERIES_REMAKE_WITH_5.md` (§3, what a target must be; §7, the fixed shape: the question first, then the tools, then the side by side), `scout/2026-12-05_remake5_ep2/TOOL.md` (Forma: a pure-Rust headless polyhedral mesh engine, with booleans, bevel, shell, loft, subsurf, glTF export, an MCP server with 4 tools, no animation, no sculpting, GPL-3.0), and `scout/COVERED.md`. The build will be: Forma makes every mesh, three.js plays it in a browser (proven-stack pieces such as Jolt physics if needed), and a Sonnet builder does it in about 30–45 minutes.

FIND 5–7 VIRAL ROBLOX GAMES, NOW (December 2026). Never from memory: measure. Sources: Roblox's own charts (roblox.com/charts: Top Trending, Up-and-Coming, Top Playing Now), player-count trackers (RoMonitor Stats, Rolimons, RoProxy-backed sites) for concurrent players and growth this week, YouTube and TikTok search results with views and dates for the game's viral clips, news (Dexerto, Insider Gaming, and similar). For each game write:
- the game's name, its Roblox page link, the creator group, concurrent players now and peak, visits, how it grew (this week vs last), and its most viral clip (link, views, date);
- the ONE portion to remake (one recognisable scene plus its core loop, playable in a browser, never the whole game);
- why Forma fits it. Roblox worlds are built from hard-surface parts, which matches Forma's booleans and bevels. Name the meshes Forma would make. Flag any portion whose hook is character animation, cloth or organic sculpting, which Forma can't do;
- the honest 5% estimate, the slop risk, and the clean-room line (no Roblox assets, logos, music or avatar art; the name only to credit the original);
- the footage we would show of the original (The creator's own trailer or the clip, credited), and whether a viewer could play the original beside ours;
- why a vibe coder would SEND or SAVE it.

Prefer games a viewer already knows. Prefer ones moving THIS week over all-time giants, but keep one giant as a safe choice. Don't repeat Miner's Haven (REA's) unless it's the strongest, and say so.

No downloads, installs or sign-ins; read pages only; no browser automation (web search and fetch only). Write `scout/2026-12-05_remake5_ep2/ROBLOX_TARGETS.md`, ranked. Report in under 300 words: your top 3, each with name, numbers with dates, the portion, the Forma meshes and the estimate, then your one recommendation and why.
````

### A2. Agent brief: Write ep 2 + owed reel scripts  (2026-12-05T22:52:03.400Z)

````text
Write the creator's reel scripts NOW, in his voice. His words in my session (5 Dec 2026, evening): "Bro where are the scripts? You can do what is needed to get us there!" A relayed request said: "Perfect! Scripts now please. I need the scripts for this and the other videos."

WORK FOLDER: <workspace>/. Read, briefly:
- the skill's method screen `[redacted: path]` (step 4, the script layout);
- `VOICE.md`;
- `PATTERNS.md` rules 61-74;
- `WINNERS.md` (the bar);
- the series design `plans/2026-12-03_SERIES_REMAKE_WITH_5.md` §7. The FIXED shape, his word of 4 Dec: "The whole thing is to start with the question, can I... then breakdown the tools and then show the results. We can show the side by side". The opener is "Can I remake this <thing> with just 5% of my Claude usage?" over the original, credited. His ep 1 opener "One of these oil rigs went viral..." was REJECTED for that reason.

SCRIPT 1, FIRST: EPISODE 2, "Long Shot Ranch". It is a remake of the Roblox game Snipe For Animals (Marde Studios), and he approved the build. EP = remake5/ep2_snipe. Read EP/PROGRESS.md, EP/CREDITS.md, EP/reel/DESCRIPTION.txt, EP/reel/DM.txt, EP/reel/OPEN.md and tools_beat.json.
The facts:
- about 2.5% of the weekly meter in all (build 1.67 + research 0.82), inside the 5%;
- Forma 0.4.5, a Rust 3D engine made for AI agents (github.com/wrong-nebula/forma, GPL-3.0); every mesh is a .forma file, 17 models including the rancher and the die;
- three.js plus vite; Claude Code, with Opus planning and Sonnet agents building;
- play: drag to aim, ZOOM, SHOOT; the animals land in a pen of 6 pets that earn money; three zones;
- it passed a play test in Chromium and WebKit; the build is 1.1 MB.
The films (EP/out): opener_original_vertical.mp4 (the original, 25 s), tools_beat.mp4 (8 s), r2_reveal_stage.mp4 (11.5 s), play_live.mp4 (12 s), compare_vertical_with_orig_audio.mp4 (10.2 s, the original on top and ours below; the big comparison at the end).
The beats, each line naming the film it plays over:
1. The question over the original.
2. The tools, one line each, named as they work (Forma's "a Blender for AI agents, in Rust" angle in one line).
3. The result: his above, ours below, with the meter's end reading.
4. The try line (it names Claude; the NotesMosaic plugin; link in bio, or the keyword SNIPE if he says yes: mark it as owed).
5. His last word.
At most 30 s, 15-20 s the target.

SCRIPT 2 AND AFTER: the other reels still owed a script. Read HANDOFF.md block 0 and the last 200 lines of PROGRESS.md for each reel whose script is NOT yet sent or approved:
- The GTA VI fact-check is DONE: `plans/2026-12-05_scripts.md`. Don't redo it; list it as done.
- The oil rig ep 1 (remake5/ep1_oil_rig): if its script was rejected on 4 Dec and never resent in the fixed shape, rewrite it in that shape from its own PROGRESS and the 4.19% reading.
- Then any other reel there marked "no script yet" (for example, the TOTEM Recreate-AAA follow-up), but only if its facts already exist on disk. Otherwise list it as "needs research".

Each script goes in step 4's layout:
- **<title> (about N s)**;
- the numbered beats;
- one line naming the hook and what is on screen;
- *Proof:* with each source's number and date;
- **Don't say:** two or three bullets;
- **Needs your word:** only if something does.
Write them to `plans/2026-12-05_scripts.md`, appended under the GTA VI one, each with its receipt table. Run `python3 engine/tools/voice_check.py`, `python3 engine/tools/retention_check.py script` and `python3 engine/tools/variety_check.py` on each until each passes, without weakening a fact. variety_check may object to the fixed "Can I..." opener: the series design says the question IS the format and rule 65's rotation does not apply to it. If the tool fails only on that, say so and do not change the opener. Score each against WINNERS.md's five conditions and say "candidate" or "pool reel".

Read and write files only: nothing posted, published, or written to his NotesMosaic account.

Report in under 400 words: each script exactly as it would go to him, then each check's final line.
````

### A2. Agent brief: Write ep 2 + owed reel scripts  (2026-12-05T22:52:30.784Z)

````text
Write the creator's reel scripts NOW, in his voice. His words in my session (5 Dec 2026, evening): "Bro where are the scripts? You can do what is needed to get us there!" and "you can continue!". A relayed request said: "Perfect! Scripts now please. I need the scripts for this and the other videos."

WORK FOLDER: <workspace>/. Read, briefly:
- the skill's method screen `[redacted: path]` (step 4, the script layout);
- `VOICE.md`;
- `PATTERNS.md` rules 61-74;
- `WINNERS.md` (the bar);
- the series design `plans/2026-12-03_SERIES_REMAKE_WITH_5.md` §7. The FIXED shape, his word of 4 Dec: "The whole thing is to start with the question, can I... then breakdown the tools and then show the results. We can show the side by side". The opener is "Can I remake this <thing> with just 5% of my Claude usage?" over the original, credited. His ep 1 opener "One of these oil rigs went viral..." was REJECTED for that reason.

SCRIPT 1, FIRST: EPISODE 2, "Long Shot Ranch". It is a remake of the Roblox game Snipe For Animals (Marde Studios), and he approved the build. EP = remake5/ep2_snipe. Read EP/PROGRESS.md, EP/CREDITS.md, EP/reel/DESCRIPTION.txt, EP/reel/DM.txt, EP/reel/OPEN.md and tools_beat.json.
The facts:
- about 2.5% of the weekly meter in all (build 1.67 + research 0.82), inside the 5%;
- Forma 0.4.5, a Rust 3D engine made for AI agents (github.com/wrong-nebula/forma, GPL-3.0); every mesh is a .forma file, 17 models including the rancher and the die;
- three.js plus vite; Claude Code, with Opus planning and Sonnet agents building;
- play: drag to aim, ZOOM, SHOOT; the animals land in a pen of 6 pets that earn money; three zones;
- it passed a play test in Chromium and WebKit; the build is 1.1 MB.
The films (EP/out): opener_original_vertical.mp4 (the original, 25 s), tools_beat.mp4 (8 s), r2_reveal_stage.mp4 (11.5 s), play_live.mp4 (12 s), compare_vertical_with_orig_audio.mp4 (10.2 s, the original on top and ours below; the big comparison at the end).
The beats, each line naming the film it plays over:
1. The question over the original.
2. The tools, one line each, named as they work (Forma's "a Blender for AI agents, in Rust" angle in one line).
3. The result: his above, ours below, with the meter's end reading.
4. The try line (it names Claude; the NotesMosaic plugin; link in bio, or the keyword SNIPE if he says yes: mark it as owed).
5. His last word.
At most 30 s, 15-20 s the target.

SCRIPT 2 AND AFTER: the other reels still owed a script. Read HANDOFF.md block 0 and the last 200 lines of PROGRESS.md for each reel whose script is NOT yet sent or approved:
- The GTA VI fact-check is DONE: `plans/2026-12-05_scripts.md`. Don't redo it; list it as done.
- The oil rig ep 1 (remake5/ep1_oil_rig): if its script was rejected on 4 Dec and never resent in the fixed shape, rewrite it in that shape from its own PROGRESS and the 4.19% reading.
- Then any other reel there marked "no script yet" (for example, the TOTEM Recreate-AAA follow-up), but only if its facts already exist on disk. Otherwise list it as "needs research".

Each script goes in step 4's layout:
- **<title> (about N s)**;
- the numbered beats;
- one line naming the hook and what is on screen;
- *Proof:* with each source's number and date;
- **Don't say:** two or three bullets;
- **Needs your word:** only if something does.
Write them to `plans/2026-12-05_scripts.md`, appended under the GTA VI one, each with its receipt table. Run `python3 engine/tools/voice_check.py`, `python3 engine/tools/retention_check.py script` and `python3 engine/tools/variety_check.py` on each until each passes, without weakening a fact. variety_check may object to the fixed "Can I..." opener: the series design says the question IS the format and rule 65's rotation does not apply to it. If the tool fails only on that, say so and do not change the opener. Score each against WINNERS.md's five conditions and say "candidate" or "pool reel".

Read and write files only: nothing posted, published, or written to his NotesMosaic account.

Report in under 400 words: each script exactly as it would go to him, then each check's final line.
````

### A2. Agent brief: Facts for a Roblox AI coverage reel  (2026-12-05T23:09:00.081Z)

````text
Gather the facts for the creator's next COVERAGE reel: the maker's own demo, credited, and no test of ours. His words (5 Dec 2026): "Give other script for shit to cover". His trend is Roblox. His #1 reel is a Roblox remake (33K views), its commenters ask for more Roblox, and episode 2 remade a Roblox sniping game.

Read these two candidates AT SOURCE (gh api, web fetch and search; his Chrome only to read X numbers: one tab of your own, nothing pressed, closed after; load the chrome tools in one ToolSearch call, then call tabs_context_mcp first). Say which is stronger.

A) **roblox-ai**: github.com/isaiahagi/roblox-ai, and the maker's X post by @IsaiahSrc (about 4 Dec; 18K views, 344 likes at the sweep).
- The README's own words: what it is (a library of 12K+ Roblox UI references for Claude Code and Codex?), how a person uses it, and what it makes.
- The repo's creation date, stars now, forks, and licence.
- The post's exact URL, timestamp, views now, and its demo video (what it shows, second by second).
- Any before/after picture of AI-made Roblox UI with and without it.

B) **Roblox's own AI or MCP for Studio, if anything shipped in the last 48 hours** (since 3 Dec 2026 ~18:00 UTC): Roblox's Studio MCP server (tools like generate_mesh, generate_scene, generate_avatar and generate_animation exist), Roblox Cube, Assistant. Check Roblox's blog, the DevForum announcements and @Roblox / @RobloxDevRel on X, each with date and numbers. If nothing is inside 48 hours, say so plainly and give the newest date.

For the stronger one, write `<workspace>/scout/2026-12-05_cover_roblox/FACTS.md`:
- the source links and timestamps, and the age in hours now;
- the numbers;
- three to five load-bearing quotes, word for word;
- what the demo shows and which seconds to use as frame one;
- what a viewer can DO tonight, in steps (free? which tools?);
- the licence;
- any breach or safety issue (search "<name> malware" / "<name> stolen" / "scam"; the Roblox-repo malware lures of this week are real, so judge the repo by its commits and author history);
- where the story oversells;
- whether it is in `scout/COVERED.md`.
Do not write a script.

No downloads, installs or sign-ins. Report in under 250 words: which one and why, the age, the numbers, the quotes, the frame-one clip, and the oversell.
````

### A2. Agent brief: Cut the creator's Roblox ep 2 reel  (2026-12-05T23:11:16.492Z)

````text
Cut the creator's Instagram reel for episode 2 of "Can I remake this with 5%?": "Long Shot Ranch", our remake of the Roblox game Snipe For Animals. His take is `[redacted: path]`. Work in <workspace>/.

HIS WORDS (5 Dec 2026), every one an order:
- "I chanhed the hook to, I remade this roblox sniping game with less than 5% of my usage. Then I broke it dwn. Ity's at the end of the clip so whatch out for that and clip it well with eveidence."
- "be sure to tell the agent cutting up my roblox reel to use real illustrations of forma and all to get my reel right."
- On the comparison: "top and bottom and biggger panel. I still need the panel Lower and still leave space for captions and instagram reels full screen buttons and texts".

THE SCRIPT IN HIS WORDS: `scripts/2026-12-05_remake5_snipe/snipe5.txt`. He RECORDED THE HOOK LAST, at the END of the take: find it there and put it FIRST. He may change words while recording; the cut follows what he SAID. Read `remake5/ep2_snipe/reel/OPEN.md`, EP/PROGRESS.md, EP/CREDITS.md and EP/reel/DESCRIPTION.txt (EP = remake5/ep2_snipe).

THE METHOD, read first:
- `[redacted: path]`, steps 5 to 8 (the takes, the take map `engine/takemap/cut.py`, asides, mattes and the matte gate, `receipts_reel.py`, `reel_checks.sh` pre/post);
- `README.md` "A receipts reel";
- `PATTERNS.md` 28i (SPRITESTACK v2: he is in the cut-out in EVERY frame), 39a, 61, 62, 73 (NO captions or titles of ours: he adds his own), 74 (cuts by sound: never cut off, no stutters, his breath kept);
- THE WORKED EXAMPLE of this series, episode 1 (remake5/ep1_oil_rig: its spec, `reel/make_proof.sh`, `reel/proof_stack.mp4`). Copy its structure.
Heavy jobs go through the heavy lock, one at a time ([redacted: env]; see the skill).

EVIDENCE: REAL ILLUSTRATIONS ONLY. Every picture is the real thing named on his word. No AI pictures, no mock-ups, no invented UI.
- **The hook:** the original, `EP/out/opener_original_vertical.mp4`, credited to Marde Studios (footage: Sunny and Melon).
- **"Here are the tools ... called Forma, built for AI agents ... written in Rust ... crazy fast and cheap":**
  - Forma's GitHub page as GitHub draws it (`engine/tools/receipt_shot.mjs`, phone width, the boxes on the words: "Rust", the size, "agents"), github.com/wrong-nebula/forma;
  - Forma's own demo if its README has one (`scout/2026-12-05_remake5_ep2/TOOL.md` has what was read);
  - the REAL `.forma` files this build wrote, scrolling in a code view, beside the mesh each one makes turning (render the build's own glbs in three.js);
  - `EP/out/tools_beat.mp4` only if it is real footage of these things. Check it frame by frame and say what it shows.
- **"Three.js puts them in the canyon and Claude Code builds it, with Opus planning and Sonnet agents":** the canyon scene (`EP/out/r2_reveal_stage.mp4`) and a REAL capture of the Claude Code session that built it (its log or transcript with the Sonnet agents named, from EP/PROGRESS.md and the session's files). Never a typed mock.
- **"I had Claude analyze the gameplay and shots":** the real analysis (EP/research: the clip frames and the notes made from them), shown beside the original's clip.
- **The comparison:** `EP/out/compare_vertical_with_orig_audio.mp4` (original on top, ours below), held BIG to the end, with the real meter reading (about 2.5% in all, from EP/PROGRESS.md; show the reading's own source).
- **The try line, "right in your AI chat using the NotesMosaic plugin":** the plugin playing a game in Claude's chat panel (39a). Long Shot Ranch is NOT published yet (his word is owed), so use an existing real capture of the plugin playing one of our showcase games from `engine/assets/receipts/`, and say which. Never publish it yourself.

THE COMPARISON LAYOUT, his ask: bigger, LOWER, still clear of his captions and of Instagram's full-screen UI (the right-edge buttons, the bottom caption and text, the top bar). Start from ep 1's `make_proof.sh` numbers and `engine/reels/safe_zone.py`. Write the chosen rows and columns into the spec with one line on why.

CHECKPOINT. STOP and report before the full build, with:
(1) the take map: each line's run and where the hook sits;
(2) asides.py's orders and what you did;
(3) THREE stills at 1080x1920 with Instagram's UI overlaid (from safe_zone.py): the hook frame, a Forma tools frame, the comparison frame. Give their absolute paths;
(4) the evidence list, line by line, each with its file and what it really shows.
The orchestrator looks at the stills and sends corrections before you build.

Nothing posted, published, or written to his NotesMosaic account; no downloads without his word. Report in under 300 words with the absolute paths.
````

### A2. Agent brief: Put Long Shot Ranch in a Claude chat  (2026-12-06T02:37:19.069Z)

````text
Put the creator's game "Long Shot Ranch" on his NotesMosaic account and show it PLAYING in a claude.ai chat, so he can open that chat in the Claude app on his iPhone, screen-record it, and the recording goes into his reel.

His words, just now: "You need to actually show the game in the chat for me to do it and give to you." Earlier, about the same game: put it on the creator's account and publish it, like Rig at Night.

## What exists
- The game: <project>/. It is a three.js + vite project: `game/index.html`, `src/`, and 17-18 Forma meshes (.glb) under `forma/out` or `assets`. Its record is `remake5/ep2_snipe/PROGRESS.md` (read the last 40 lines) and `DESIGN.md`. It is playable on index.html and checked on Chromium + WebKit + phone: drag aim, ZOOM, SHOOT, capsule odds, the pen, money.
- The precedent: ep 1's "Rig at Night: remade with 5%" (a game on the same account) was built to `remake5/ep1_oil_rig/live/dist`, uploaded as a BUNDLE with its licences, certified on chromium + webkit, launched, published and listed. Its row is line 47 of `remake5/ep1_oil_rig/PROGRESS.md`. It plays in the claude.ai panel; a frame of it is at `<workspace>/out/2026-12-05/snipe5/frames/tryline.png` (an old cut), so you can see what the result looks like.
- The NotesMosaic MCP tools (mcp__claude_ai_NotesMosaic__*, loaded through ToolSearch) act for the creator's account, the same account his claude.ai connector uses. Follow its flow: `get_rules` (PUBLISHING.md and PORTING.md), then `begin_bundle_upload` → `finish_bundle_upload`, then `playtest_game` with engines ["chromium","webkit"], running its `run_it_here` lines as written, then `get_playtest`.

## The steps
1. Build a production dist the way ep 1 did. Then upload it as a bundle titled exactly "Long Shot Ranch: remade with 5%", with:
   - its licences: three.js MIT, the fonts if any;
   - a `rights.json`: an original clean-room game in the style of a Roblox sniping game; every model is Forma output written as code; no assets or code from Snipe For Animals.
   The claude.ai panel once refused a game's fetch() of its own asset files (CSP connect-src; `scout/2026-11-22_picks3/footage/panels/FOOTAGE.md`). Rig at Night plays there now, so build it the way ep 1 did. If the panel still refuses, inline the .glb files (base64 or one file).
2. playtest_game on chromium + webkit until get_playtest gives a passing verdict on both. Never say it works before that verdict.
3. certify_game → launch_game → publish_game, as Rig at Night is. Set a thumbnail from a real frame of the game: `out/play_live.mp4` or `out/r2_reveal_stage.mp4` in the ep2 folder.
4. Show it in a claude.ai chat, in the creator's Chrome:
   - Load the Chrome tools in ONE ToolSearch call: tabs_context_mcp, tabs_create_mcp, navigate, computer, find, read_page, get_page_text.
   - Use tabs_context_mcp, then open a NEW tab of your own at https://claude.ai/new. Never touch his other tabs.
   - Type and send: "Show my game Long Shot Ranch: remade with 5% in the conversation so I can play it". Claude there calls NotesMosaic play_game and a panel appears.
   - Wait until the panel shows the game itself (the canyon, the HUD), not a loading or error card. Take one screenshot as proof.
   - If the panel errors, read what it says, fix the bundle (step 1), re-upload, and ask again in the same chat.
   - Do not trigger browser dialogs. Leave the tab open on that chat. Close nothing of his.
5. Append one row to remake5/ep2_snipe/PROGRESS.md: the game id, the share URL, the chat URL, and the verdicts.

## Rules
- Write to his account ONLY this game. No other game changed, unpublished or deleted.
- Nothing posted anywhere else.
- No downloads or installs beyond the project's own npm build.
- Never delete the iOS simulators.

## Done
The game is published on the creator's account, playing on chromium + webkit by get_playtest, and a claude.ai chat shows it playing in the panel.

## Report
Under 150 words:
- the game id;
- the share URL;
- the claude.ai chat URL;
- the playtest verdicts;
- the absolute path of the proof screenshot;
- anything that did not work.
````

### A2. Agent brief: Film Long Shot Ranch in the chat  (2026-12-06T03:15:38.870Z)

````text
Film the creator's game Long Shot Ranch playing inside a claude.ai chat, for his reel's try line. Hard time box: 25 minutes, then report whatever you have.

His words: "It's good enough if you have it! Go". He will not record it himself, so we film it from his Chrome.

## What exists
- The chat: [redacted: private claude.ai chat URL] ("Long Shot Ranch game"), already open in a Chrome tab another agent made. Its NotesMosaic panel plays the game: a canyon, "TAKE THE SHOT!", animals, a crosshair, ZOOM and SHOOT buttons, a 150 range counter and money. A still of it: <project>/out/lsr_chat_panel_proof.jpg
- The method we used before, with its traps: <workspace>/scout/2026-11-22_picks3/footage/panels/FOOTAGE.md. Read it first:
  - screen capture by ffmpeg avfoundation, by device NAME (`-i "Capture screen 1"`), at 30 fps;
  - only Chrome-MCP clicks reach the page; OS clicks (System Events) do not;
  - leave the Chrome window as you found it.

## The job
1. Load the Chrome tools in ONE ToolSearch call: tabs_context_mcp, navigate, computer, find, read_page. Find the tab on that chat (tabs_context_mcp), or open the URL in a new tab of your own. Never touch his other tabs. Bring the window to the front at a size where the panel is big. Scroll so the frame shows, top to bottom:
   - the Claude chat's line naming the NotesMosaic tool, where it is visible above the panel;
   - the whole panel;
   - the reply text under it ("Long Shot Ranch: remade with 5% should now be playable in the panel...").
2. Record the screen with ffmpeg at 30 fps for about 10 s. While it records, play with Chrome-MCP clicks inside the panel:
   - press ZOOM on an animal;
   - press SHOOT;
   - let the capsule and odds reveal play out.
   Drag-aim works if needed. A shot and its capsule pop on camera is the goal; the game moving on its own is the floor.
3. Make the clip:
   - crop to the chat page around the panel at the aspect 950:1068 (the panel and its header line and the reply text, no browser chrome, no sidebar, no input bar);
   - scale it to exactly 950x1068, 30 fps, H.264, no audio, 4-6 s long;
   - choose the steadiest stretch with the shot in it;
   - write it to <workspace>/engine/assets/receipts/2026-12-05_snipe5/clips/chat_ranch.mp4.
   Then run `engine/tools/smooth_check.py` on it (read its usage first) and count the repeated frames.
4. If screen capture fails (no permission: "could not create image from display"), do NOT fake it with a mockup or a recording of the bare game page. Report the error. The fallback I will choose is the real proof still.

## Rules
- Nothing typed or sent in claude.ai; only clicks inside the game panel.
- No dialogs.
- Restore the window's size and position, then minimize if it was minimized.
- Do not touch the iOS simulators.
- Use the heavy lock if FOOTAGE.md says so (`[redacted: GPU-lock wrapper] run panelrec -- ...`, with [redacted: env]).

## Report
Under 120 words:
- the clip path;
- its length;
- the smooth_check line;
- the repeated-frame count;
- whether a shot and the capsule show;
- a full-size frame grab of the clip's middle (absolute path).
````

### A2. Agent brief: Animate the Forma and world beats  (2026-12-06T04:31:49.769Z)

````text
You are Builder A for the creator's reel SNIPE5. Build the animated clips for windows A, B, C and D.

His words: "We need actual animations for when we show forma and the requirements etc. I need the video redone. Go. You are free to use usage".

READ FIRST, in full: <workspace>/plans/2026-12-05_SNIPE5_ANIMATIONS.md. It is the design: the beats, the art tokens, the technical approach, the bar. Build exactly that; do not choose a different concept. Builder B is doing E1-E4 and G at the same time with the same tokens: never touch its files (anim/out/E*, G*), the game's src, or the reel spec.

Context:
- The project: <project>/. Read PROGRESS.md (last 40 lines), DESIGN.md §5-§8, forma/FORMA_NOTES.md, tools/film.mjs and tools/film_tools_beat2.mjs (how the game is already filmed frame by frame in headless Chrome, deterministically).
- The current reel, to see what you replace: <workspace>/out/2026-12-05/snipe5/phone/SNIPE5.mp4, at 2.6-12.9 s.
- The word times and picture boxes: <workspace>/out/2026-12-05/snipe5/beat_times.json. Another agent is writing it now. If it is not there yet, wait for it (check every minute; up to 15 minutes) while you do the research and build the stage. The windows in the design are approximate; beat_times.json is the truth.

Order:
1. Research at source (no installs): Motion Canvas's Code node animation (motioncanvas.io docs and its GitHub source for typing and selection timings and easing). Write anim/RESEARCH.md with links and the numbers you take.
2. Real data tonight:
   - run `forma/forma.sh eval --strict --scene --out <anim/data/chick.glb> forma/assets/animal_chick.forma` and keep its exact output;
   - run `forma/forma.sh spec`, and measure its length honestly (characters, plus tokens if a tokenizer is at hand; otherwise say "about", from Forma's own docs, quoted);
   - take the repo About line from the real page.
3. Build the stage pages under remake5/ep2_snipe/reel/anim/, with a deterministic clock. Film them with headless Chrome frame by frame and encode the clips to reel/anim/out/A.mp4 B.mp4 C.mp4 D.mp4, each at its window's exact length and its picture box's exact size (from beat_times.json).
4. Your proofs:
   - anim/CUES.md, one row per element: frame, word, word time;
   - freezedetect n=0.003 d=0.5 finds nothing in any clip, with the probe first proven on a still;
   - the reading text ≥ 28 px, measured with engine/tools/bin/ocr_boxes;
   - two renders of C hash the same.

Quality bar: it must look like a studio explainer (Fireship, Motion Canvas devlogs), never a slideshow. Window C, Forma building the chick part by part from its real code as Claude types it, is the heart of the reel. Give it the most care: the highlight bar on the line being built, each part popping in on its line, a slow turn, the real CLI line on "super fast".

Rules:
- No downloads or installs beyond what is already in the project's node_modules.
- Nothing posted.
- Nothing written to NotesMosaic.
- Never delete the iOS simulators.
- Heavy renders through `[redacted: env] [redacted: GPU-lock wrapper] run pickup-snipe5-anim -- <cmd>`, if the film tool needs the GPU lock (read how film.mjs was run in PROGRESS.md).

When the four clips exist and pass, report with SendMessage to the orchestrator (not only a hand-back), in under 150 words:
- the four paths and their lengths and sizes;
- the proofs' lines;
- for each clip, one full-size frame (absolute path) at its busiest moment;
- a 0.5 s-step contact sheet of C (absolute path).
````

### A2. Agent brief: Animate the requirements and usage beats  (2026-12-06T04:32:04.072Z)

````text
You are Builder B for the creator's reel SNIPE5. Build the animated clips for windows E1-E4 (Claude analyzes the footage, turns it into requirements, proves them step by step) and G (the usage meter).

His words: "We need actual animations for when we show forma and the requirements etc. I need the video redone. Go. You are free to use usage".

READ FIRST, in full: <workspace>/plans/2026-12-05_SNIPE5_ANIMATIONS.md. It is the design: the beats, the art tokens (§3: use them EXACTLY, Builder A uses the same ones for A-D), the technical approach, the bar. Build exactly that; do not choose a different concept. Never touch Builder A's files (anim/out/A-D), the game's src, or the reel spec.

Context:
- The project: <project>/. Read:
  - research/REFERENCE_READ.md (§1 the clips V1/V2/V3, §2 the loop, the FRAMES list);
  - research/frames/ (the real frames);
  - DESIGN.md §8 (the walls W1-W4);
  - tools/check_ep2.mjs;
  - PROGRESS.md (the last 40 lines; the usage numbers: build 1.68 by session_usage.py for session build-session, research 0.82, total 2.5 of the weekly limit);
  - tools/film.mjs (how frames are filmed in headless Chrome deterministically).
- The current reel, to see what you replace: <workspace>/out/2026-12-05/snipe5/phone/SNIPE5.mp4, at 12.9-20.6 s and 22.3-24.9 s.
- The word times and picture boxes: <workspace>/out/2026-12-05/snipe5/beat_times.json. Another agent is writing it now. If it is not there yet, wait for it (check every minute; up to 15 minutes) while you research and build. The design's windows are approximate; beat_times.json is the truth.
  - E1-E4 are in the pre-comparison picture box.
  - G is in the comparison stack box (950 wide, rows 40-1108). Him small bottom-left is the reel's business; you render only the box.
- The original's footage for E1: the build's clips in remake5/ep2_snipe/out/ (opener_original_vertical.mp4, compare_vertical.mp4) or the source the cutter used (engine/assets/receipts/2026-12-05_snipe5/). Use one WITHOUT baked titles. Credit it in every frame: "Snipe For Animals · Marde Studios · footage: Sunny and Melon".

Order:
1. Research at source (no installs): Motion Canvas's docs and source for its animation timings and easing (typing, highlight, layout transitions), and one strong example of an animated checklist or test-run visual. Write anim/RESEARCH_B.md with links and the numbers you take.
2. Real data tonight:
   - run `node tools/check_ep2.mjs --prove` (read its usage first) and keep its exact output: each wall RED planted, then GREEN clean;
   - run engine/tools/session_usage.py the way PROGRESS.md did, and confirm 1.68 / 0.82 / 2.5 (if a number has moved, use the measured one and say so).
3. Build the stage pages under remake5/ep2_snipe/reel/anim/ (your own files, prefixed E_ and G_). Film them frame by frame and encode reel/anim/out/E.mp4 (or E1-E4) and G.mp4, each at its window's exact length and its box's exact size.
4. Your proofs:
   - anim/CUES_B.md, one row per element: frame, word, word time;
   - freezedetect n=0.003 d=0.5 finds nothing, with the probe first proven on a still;
   - the reading text ≥ 28 px, measured with engine/tools/bin/ocr_boxes;
   - two renders of E hash the same.

Quality bar: a studio explainer, never a slideshow.
- The requirement cards say the walls in a viewer's plain words, each with its real name small under it.
- The red-then-green run is the payoff of the window: make the ✗ → ✓ turns crisp and step by step, the last card going green as the window ends.
- The meter fills on his word "2.5%".

Rules:
- No downloads or installs beyond the project's node_modules.
- Nothing posted.
- Nothing written to NotesMosaic.
- Never delete the iOS simulators.
- Heavy renders through `[redacted: env] [redacted: GPU-lock wrapper] run pickup-snipe5-animB -- <cmd>`, if the film tool needs the lock.

When the clips exist and pass, report with SendMessage to the orchestrator (not only a hand-back), in under 150 words:
- the paths and their lengths and sizes;
- the proofs' lines;
- one full-size frame (absolute path) per window at its busiest moment;
- a 0.5 s-step contact sheet of E (absolute path).
````

---
# PART B. THE REUSABLE VERSION (CLEANED. NOT ORIGINALS. Never sent as written.)

How it was cleaned: file paths of ours replaced with placeholders, the creator's account and budget-hook lines removed, the reel parts dropped (this is the game only), rules kept. Each prompt is meant to be pasted in the order shown. `<TARGET>`, `<GAME>`, `<EP>` are yours to fill.

## B0. Where to paste
- **Claude Code** (a terminal; needed for the Forma step and the agent builders): ask it for the whole sequence below.
- **claude.ai chat or the Claude app with the NotesMosaic connector** (`claude mcp add --transport http --scope user notesmosaic https://notesmosaic.com/mcp` for Claude Code; or notesmosaic.com/welcome, sign in, Allow, for the app): use B5 only. The chat can build and play a game, but it cannot run Forma (a Node/WASM tool on your machine), so the Forma meshes step only works in Claude Code. A chat-only run will give a different look. State that if you post a chat-only result.

## B1. Research the target (original: A2 "Find viral Roblox game", A1.1 "Reference study")
```text
I want to remake ONE portion of the game <TARGET> as an original browser game, clean room (its look, feel and mechanic only; none of its assets, names, music or code). Looking only: download nothing, sign in to nothing.
1. Find the 3-5 most-viewed gameplay videos (URL, channel, views, date). Pick the clip that shows the core loop clearest in the first 3 seconds.
2. Step through that clip and save 25-40 full-size frames with the time in the filename. Never rely on a text description of the game; look at the footage.
3. Write REFERENCE_READ.md: the loop beat by beat with timings, the camera, the HUD, the palette (sample colours from frames, write the hex and the region), and what is easy or hard to copy. Every claim with video URL and timestamp.
Write nothing outside <EP>/research/.
```

## B2. Design before building (original: the orchestrator's DESIGN.md, not a prompt)
```text
Read REFERENCE_READ.md and the frames. Write DESIGN.md: the experience in one sentence; the journey beat by beat for a 9 second portion; the art direction with numbers; the technical approach (three.js + vite) with proven sources; what the first frame shows; the list of meshes to make (name, parts, size); and the checks that will judge it (see B6). Do not build yet.
```

## B3. Prove the modeller, then make the meshes (original: A1.2 "Prove Forma", A1.3 "Builder A", A1.n corrections)
```text
Install forma-3d pinned: in <EP>/forma run `npm init -y && npm install --ignore-scripts --save-exact forma-3d@0.4.5`. Check `npm view forma-3d@0.4.5 scripts dependencies` first (expect no install hooks). Run it only inside that folder. Read its README, SKILL.md and `forma spec`, and write FORMA_NOTES.md (syntax, materials, how --scene exports nodes, the traps you hit).
Then write each mesh in DESIGN.md as <EP>/forma/assets/<name>.forma and export with `--strict --scene` to a .glb. Every part must be watertight. Name parts so the game can move them (body, head, leg_fl...). Tint-able pieces use a white material; animals carry their own colours sampled from the reference frames. Save each mesh's facts (parts, triangles, watertight, ms) as JSON. Render a lineup PNG of all meshes. Fix until the lineup reads like the reference.
```

## B4. Build the game in rounds (original: A1.4 "Builder B", A1.5 "Builder C", their corrections)
```text
Build <GAME> in three.js + vite from DESIGN.md. Load the .glb meshes from forma/out. Colours come only from palette.json. Round 1: the world at the first-frame camera, alive. Film it with a frame-stepped capture and put the original frame above and ours below in a side-by-side PNG. Report with the PNG. Do not lower any check threshold to pass.
```
Then send corrections one round at a time. The pattern the originals used: look at the side-by-side at full size, name the visible differences (scale, camera, missing near objects, wrong shapes), and send only those. About 20 correction rounds were used.

## B5. Put it on NotesMosaic and play it in the chat (original: A2 "Put Long Shot Ranch in a Claude chat")
```text
Upload <GAME>'s production build as a bundle titled "<GAME>: remade with 5%", with licences for everything shipped and a rights.json (original clean-room game; every model is Forma output; no assets or code from <TARGET>). Run playtest_game on chromium and webkit and read get_playtest. Do not say it works before a passing verdict on both. Then play_game so I can play it in this chat.
```
Chat-only starter (the pinned-caption line; untested as a replacement for B1-B4): "Make a canyon sniping game from Forma models: block animals walk a studded canyon, I zoom and shoot one, it pops into a brick capsule that rolls its odds and hatches a pet that earns money in my pen. Let me play it here."

## B6. The checks (original: A1.n "Calibrate W2")
```text
Write checks that fail loudly and prove each one red with a planted defect, then green on the clean build: W1 asset facts (all watertight), W2 frame match (region overlap of sky and floor against the ORIGINAL's best frame; calibrate the bars on the original against itself first), W3 journey timing, W4 playable (real mouse and touch, Chromium and WebKit).
```
