# REPRODUCE: the steps, in order, with the tools and the walls

This mirrors what we did. It has not been run by anyone else. The cleaned prompt for each step is in PROMPTS.md (P-numbers below). Roles: one orchestrator Claude (reads, designs, briefs, looks at every result at full size, sends specific corrections, never builds) and Sonnet agents (research and build, one or two at a time).

## The method in five rules
1. Research before code, on every piece: the original's footage, the closest open-source base, the proven tools. Read at source, with links.
2. Every rule is a test that is planted red (shown failing on a deliberate defect) and then green. A screenshot judged by eye is never the test, but the orchestrator's eye on the moving result at full size is the verdict: green walls are only the floor.
3. The orchestrator steps the clips at a few frames a second and sends specific corrections ("Mo does not rise: log his height every 0.5 s on the film's own record"), never "make it better".
4. A builder owns files. When two build in parallel, each has its own files and a data file (the layout) sits between them.
5. Kill points on the episode's usage: stop features at 3.0, stop building at 3.5, never past 4.0 without the owner's word. A meter reading at the start and the end.

## Step 0. Read the brief, claim the budget, write the start meter (P0)
- Tools: the usage meter file, `usage_budget.sh claim`, `session_usage.py`. Success: the start reading (52 %) and the kill points are in PROGRESS.md before anything else.

## Step 1. Read the original (P1, two readers in parallel with step 2)
- Tools: a browser (Chrome driven by Claude), seeking each video to exact times and drawing frames onto a canvas grid in the page, timestamps printed on every cell. Nothing downloaded. Public pages: the game page's stats, guides.
- Success: REFERENCE_READ.md with every numbered item answered by a number with an error bar or "not found" and where it was looked for.
- What it changed: the biggest finding was that the original is FIRST PERSON, so body-height numbers cannot be measured. DESIGN section 4 and 7 were amended the same day: the move keys drive an arm gait whose every step is a real planted hand, third person by default, first person on a key for the comparison shots.

## Step 2. Read the open base at source (P2)
- GorillaLocomotion (MIT) at a pinned commit: how a hand plants, how the body moves by minus the hand's motion, how the push-off is averaged from a velocity history, the arm clamp, the surface slip. Written with permalinks to line ranges in RESEARCH.md. The package was scanned and nothing in it was run.
- The Jolt calls the port needs (a probe script checks them), how the proven-stack vendors Recast & Detour, and how Forma is used.
- Success: a port with each function citing its source line range.

## Step 3. The design, before any builder (P0)
- Orchestrator only. DESIGN.md: the experience in one sentence, the cast and the name (ours), the arena as a data table, the controls, the locomotion port, the chaser, the numbers (said to be designed where they could not be measured), the six-hue art direction with hex values, the first five seconds, the HUD, the technical approach with a source for every piece, and the bar.
- REQUIREMENTS.md right after: 14 rules in a viewer's plain words, each with how it is measured and its plant. It grew to 23 as the lead's eye found defects.

## Step 4. The look (P3, builder B1)
- Tools: `stack.mjs add three jolt recast quarks zzfx` (vendors pinned, hash-checked tarballs with their licences, no CDN), Forma 0.4.5 installed with `--ignore-scripts` after its scripts were read, Blender 5.2.2 headless.
- The ruin and the Idol are Forma; the ape is Blender. Mo v1 in Forma was judged at full size and read as a can, not an ape; it was rebuilt in Blender (stick skeleton, Skin modifier, Subsurf 1, Decimate, flat shading) with the same node names. Ruin round 1 (real chamfered blocks, flagstones, a stepped temple, a gradient sky, a 3:1 sun) and round 2 (flagstone tops, a warm horizon band) were the two corrections allowed.
- Walls: the look fits the colliders (36 boxes, none off by more than 3 cm; a planted 10 cm offset reads red).
- Captures made here: the Idol's source typing in while its parts assemble, Mo's script and its three stages, the ruin assembling.

## Step 5. The game (P4, builder B2)
- The port on Jolt (hands, push-off, slip, grip), the gait, Mo's drawn arms on two-bone IK with a stiff spring, the input record (one record per step, so a run replays and hashes), the cameras, the Idol on a Recast navmesh, the round and the HUD, the dust and the sounds, and the walls.
- Two lead stops with clips: STOP 1 (the feel). The numbers were right and the look was not: the climb showed both arms spread sideways like a crab, so the wall plant moved 0.9 m above the shoulder and the hands 0.35 m outboard at most; the wall camera pulls back; then a third correction found that Mo did not rise on film at all (the cause: the chest ray called "wall" at 1.15 m, beyond the high plant's reach, so no hand ever planted; wall mode now starts at 0.85 m). Locomotion approved.
- Walls: 13 at the end of this step, each red planted and green clean.

## Step 6. Round 3: the chase that bites, the catch, the hands (P6, builder B3)
- The Idol was too slow to bite and could not reach Mo in the pit (the pit stairs were off the navmesh at the first bake settings; the bake went finer). The catch became a shot. First person was rebuilt so the mittens are in view. Three climb stalls were found frame by frame and fixed in the gait. The prove log now holds every wall.
- Judged by the lead from the stepped clips: the Idol at 5.4 m/s with a 0.9 s wake would catch a phone player in the first five seconds, the near miss showed a sliver of the Idol, the catch filmed from inside stone, and the lifted stone vanished against the terrace.

## Step 7. Round 3b: margin, near miss, catch, the Idol's look (P7, builder B4)
- The wake moved to 2.7 s counted from the tap (the clock had run on the title screen): a route 1.5 s late escapes, 3.0 s late is caught. A near-miss record (2.013 s late) is the reel's chase. The wall camera pulls back when the Idol is close. The catch shot picks a clear line first, turns the Idol to present Mo toward it, and a ray test requires the camera to see Mo's head, the Idol's head centre and both eyes, with a still catch where the Idol holds Mo out to its side. The Idol is B1's dark mossy stone with a gold rim light.
- Two corrections came from the lead's eye after the walls were green: the shot still missed the Idol's face, and the rays were measuring stone, not the Idol's own body. The measure was rewritten and planted with the failing shot first.

## Step 8. The private ship (P8, inside B3 and B4)
- Tools: NotesMosaic (read the remake skill and the publishing rules, rights.json, `__MOSA_BOOT.ok` on the first painted frame, TAP TO START on touch), `check_game`, `playtest_game` with Chromium and WebKit, then the result read by the lead.
- Never certify, launch or publish without the owner's word.

## Step 9. The captures (the lead's two files, then B4)
- C1 tool cards (Forma, GorillaLocomotion on Jolt, Recast & Detour), C4 the physics drawn (hand contacts lit, push arrows, navmesh outlines, the Idol's corridor), C6 the walls going red then green from the log, C8 five comparison pairs (the original's credited windows beside ours) with one unbroken 4-6 s take of ours climbing and leaping, in first and third person. All on a frame clock at 1080x1920.

## Step 10. This guide (P9)
- A builder wrote it from the files named in RECEIPTS.md; the usage total was read once at the end.

## What to keep from this, if you copy it
Read the original first and say what you could not measure. Read the open base at source and port it faithfully, then say every place you differ. Judge each result at full size and send a specific correction; a wall that passes a bad picture measures the wrong thing, so fix the measure first and plant it with the bad case. Keep fresh builders for each round (a builder's context gets expensive past a few hundred thousand tokens): the lead started B3 and B4 fresh rather than resuming.


## Running the tools in `game/tools/` and the walls
The walls and film tools need Playwright and a static server from a proven-stack checkout: set `PROVEN_STACK=/path/to/proven-stack` (read by `game/tools/_env.mjs`; without it the folder `../../proven-stack` next to the repo is tried). To just play the game: `cd game && python3 -m http.server 8080` and open `index.html` on port 8080. The libraries are already in `game/vendor/`.
