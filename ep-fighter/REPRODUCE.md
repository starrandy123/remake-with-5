# REPRODUCE: the steps, in order, with the tools and the walls

This mirrors what we did. It has not been run by anyone else. The cleaned prompt for each step is in PROMPTS.md (P-numbers below). Roles: one orchestrator Claude (designs, briefs, reads results at full size, sends specific corrections, never builds) and Sonnet builder agents (build, one or two at a time).

## The method in four rules
1. Research before code, on every piece: the closest open-source base, the real footage, the public rules.
2. Every rule is a test that is planted red (shown failing on a deliberate defect) and then green. No next piece of work while one is red. A screenshot judged by eye is never the test; the orchestrator also reads the picture, but the walls are the floor.
3. The orchestrator reads each result at full size against the design and sends specific corrections ("the rafts read as benches: make planks with lashings"), never "make it better".
4. A builder owns files. When two build in parallel, each has its own folders and an event contract in between.

## Step 0. Research the closest open-source base and fork it (P0, P1)
- Tools: GitHub search, `git`, `npm ci --ignore-scripts`, Playwright (headless).
- We chose Ultimate Crashout (MIT, with CC0 originals): fixed 60 Hz sim, data-driven moves and stages, a CPU, a hitbox overlay, an art pipeline. A from-scratch sim was the fallback and was not needed.
- Scan before anything runs. Census every asset's licence and whether it was AI-made.
- Walls: A0 (`check_assets.mjs`: every shipped asset has a CREDITS row, a licence, ai_generated no). Red on the base as it was (23 AI-made or unattributed files), red on a planted fake asset, green after cleanup.
- Success: AUDIT.md says fork it, and names the feel gap row by row.

## Step 1. Measure the feel from footage and public rules (P2, P3)
- Tools: a browser with frame stepping, public wiki pages, our own `clip_track.py` (pure Python frame-difference tracking, plus or minus 4 px).
- Express every size in H (a fighter's standing height) so proportions copy no art. Every number carries its URL and timestamp, or is marked "ours".
- Gaps are said: hit-pause could not be measured, so the game's 3 and 6 frames are marked ours.
- Walls: C1 (no original proper names in the built bundle), plus CLEANROOM.md listing what may and may not go in.

## Step 2. The design, before any builder (P0)
- Orchestrator only. DESIGN.md: the one-sentence experience, the journey of one match, the first five seconds, the art direction with hex values, the technical approach with a source for every piece, the bar, the walls, the order of builders. It was revised as his steers arrived (v1 16:00, v5 17:27 EST).
- A decision recorded early and kept: the sim stays in IEEE basic operations (walls D1 and R2) so replays are deterministic; online play dropped when the base showed no save/load and trig in the sim.

## Step 3. Art from code in headless Blender (P4, P8, P9)
- Tools: Blender 5.2.2 headless with Python, EEVEE toon (Diffuse, Shader to RGB, constant Color Ramp), an inverted-hull outline plus a baked alpha-dilated outer line, an orthographic camera. No image textures. No AI images.
- Order: rig and look, fighters and weapons, animation library and 192 px strips into the base's own pack format, stage and HUD, then the moving scene, then the choreography clips.
- Walls: the phone silhouette test (a 40 px fighter must read), `check_clips.py` (edge clipping, duplicate frames, silhouette against idle IoU under 0.75, air knees at least 45 degrees), `check_sigs.py` (six planted defects), the contrast check by script (`contrast_check.py`).

## Step 4. The core rounds (P5, P6, P7)
- Round 1: cleanup, movement, dodge, knockback that is ours, hit-pause, the damage ramp. Walls A0 C1 F1 F2 F3 R2 NS KM.
- Round 2: weapons, throw, disarm, camera. Walls W1 W2 W3 WM PS CAM.
- Round 3: our art in, HUD, VFX, match flow, memory. Walls ART RUN HUD OFF MEM and more (23 green).
- Tools: TypeScript, Vite, vitest, Playwright; heavy jobs one at a time through a lock on an 8 GB machine.
- Each wall's plant is shown red with `check_rules.mjs --prove`, which plants one defect per wall in a temp copy.

## Step 5. The choreography (P9, P10)
- Public facts about what each move does (function, not names or frames), then DESIGN section 13: the 8-row grid per weapon, 14 new signatures, the spin rule, the combat rules. Two art builders in parallel (lights, signatures), then 4A imports them and builds the rules (recovery once per air time, 3 air actions, chase dodge, dash jump, strings), the CPU uses them.
- Walls: CH1 (every row has its own clip), CH2 (the weapon's tip is inside or within 0.15 H of an active hitbox on every active frame), CH3, AIR (7 plants), CPU coverage (every slot fires in a 120 s replay).

## Step 6. The look in the game (P11)
- ZzFX for all sound, vendored unmodified. A data-driven VFX module, timelines per signature. The 35-layer stage on the match clock.
- Walls: V2 VXT HUDC TRAIL SWOOSH SND CONTRAST. CONTRAST was restated with its reason in the record, not loosened silently.

## Step 7. Fix what the orchestrator saw, then ship (P12)
- The orchestrator's read of a frame-stepped 20 s clip found a damage-rate defect (0 to 160 in a second), a flat band, thin VFX, and tiny fighters on a phone. Round 5 measures the damage first, then fixes at the root, adds touch controls, the boot signal, rights.json and a phone memory weigh. Walls: DMG TOUCH SEA P1 and a thickness minimum.
- Publishing on a platform was not part of this session.

## What to keep from this, if you copy it
Kill points on the episode total in the brief. A meter reading written at the start and at each checkpoint. One orchestrator, one or two builders at a time, never five overnight. Fix what you measured, not what you guessed: the damage defect was measured in a hit log before it was touched.
