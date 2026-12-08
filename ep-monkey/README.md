# Proof pack: HAND OVER FIST ("Can I remake this with just 5% of my Claude usage?" ep 4, the monkey)

Written 7 Dec 2026 at the end of the build. No re-run of the build was made to write it: every number comes from the build's own notes (PROGRESS.md and the builders' PROGRESS files), the walls' log and the files named in RECEIPTS.md.

## What this is
1. The steps we really took to remake the feel of a viral Roblox game, Untitled Monkey Game ("escape the monster. you're an ape with no legs, just arms"), as an original browser game, in our order, with the prompts, what success looked like, and the measured usage.
2. Built by one Claude orchestrator (Opus-class) that read, designed and judged, and Sonnet agents that researched and built. The orchestrator wrote no game code.
3. It exists because viewers of the earlier episodes asked for the prompts and the steps. The guide is the proof, and a framework a viewer can follow.

## The result
HAND OVER FIST, a browser game (plain JavaScript modules, three.js), original in name, art and code:
- **Mo**, a legless ape: barrel chest, very wide shoulders, two long arms ending in mitten hands, no legs. Made from code in headless Blender (1,618 polys, 21 parts).
- **The Idol**, a stone guardian 2.6 m tall with gold slit eyes and a gold rim light. Made from code in Forma (17 parts). It finds the long way round with Recast & Detour: it cannot climb.
- **The ruin**, one arena about 40 m across: a 3 m wall (WALL A), a terrace, a 3 m gap, a column, and a 9 m temple ledge with a gold shrine. Written from code in Forma (1,068 chamfered blocks in the court alone). The layout is one data file that feeds the meshes, the physics colliders and the navmesh.
- **The locomotion is real physics.** Every step is a hand planted on stone and pulled; nothing is a canned animation. It is a port of GorillaLocomotion (MIT, Gorilla Tag's arm locomotion, a Unity C# VR project) onto Jolt Physics, plus one gait of ours that reaches the next hand toward the heading and, on a wall, up the face.
- **The loop:** TAP TO START, a 1.0 s "GET TO THE TOP", then run, climb WALL A (about 2.3 s), cross the terrace, leap the gap, climb the column, leap to the ledge and reach the gold shrine. The Idol wakes 2.7 s after the tap, with a growl, a thud, dust and eyes that light over 0.3 s. A still ape is caught in 6.6 s. The catch is a lift and a shake in slow motion, filmed from a camera that holds the Idol's face and Mo together.
- **Controls:** PC [wasd] move, [shift] sprint, [space] leap, mouse look, [c] switches between third person (default) and first person (the original's own view). Phone: a floating move pad, a LEAP button, a SPRINT button, and dragging the open screen to look; painted, upright and turned.
- Sound: ZzFX only. Dust: three.quarks.
- **23 rule walls** (tests), each shown red on a planted defect and green clean, in one log: 51 runs, 28 planted (all red) and 23 clean (all green).
- Shipped **private** through NotesMosaic: the platform's check found 0 errors and 0 warnings, and its playtest passed in Chromium and in WebKit (iPhone's engine), boot 0.5 to 1.1 s, 59 to 60 fps. 

## The honest boundaries
- **The original is first person.** Its body is never on screen, so its body numbers (reach, run speed, launch speed, climb rate, gravity) could not be measured from footage. Ours are DESIGNED, marked so in REQUIREMENTS.md, and tuned by eye against two first-person stretches of footage. What was measured: about 2 arm pulls a second, a stamina drain of about 4 s (low confidence), a field of view of about 90 to 100 degrees, tumbles that settle fast, and arms about as long as the torso.
- **The original's touch controls were not found** (two searches, no phone clip). Our phone controls are our design, not a copy.
- **NOT built:** multiplayer, the player-voted monster, tasks, doors, guns, coins, cosmetics, other maps, menus, shop, music. One arena, one ape, one chaser.
- A person has not played it on a phone yet and has not heard its sounds; the playtest runs the real page in two engines and the walls read the numbers, nothing more.
- The Idol's near-miss window is a razor edge by nature: the route delayed 2.013 s escapes, 2.017 s is caught (the wind-up phase flips at a tick). That is the take the reel films; a normal play is far from it.
- A finer climb sweep (48 starts) left two non-sprint starts with a half-second window of minus 3 to 4 cm at the lip (a pause, not a fall). Said by the builder; not in the 12-start wall.
- Used only to measure: the credited footage was watched in a browser and frame-stepped, and the public game page was read. Nothing of the original ships: no art, names, sounds, UI, code or files. Nothing decompiled, ripped or leaked; nothing downloaded from the original.
- Single run: nobody else has followed this guide yet.

## The usage
**Total for this episode: 2.9 %** of the weekly limit (one number, read once at the end, including the scout before the build).
Method: the weekly meter (`seven_day`) read at the start, the build's own spend measured with `engine/tools/session_usage.py` (the API-equivalent dollars of the session's transcripts times a factor from the meter), and one reading at the end. The meter read **52 %** at the start (about 12:49 EST), and the lead claimed 4 points of the day's 22. The episode's cap was 5, including the scout's about 0.3; own kill points were 2.0 (locomotion not right: fall back to a different game), 3.0 (stop features, polish), 3.5 (stop building, capture, write this guide) and 4.0 (never without the creator's word).
The only mid-build reading the log kept was 0.04 % at 12:50 (the reading of the brief and the scout). Readings per step were not taken, so RECEIPTS.md gives each step's order and its work, not a per-step percentage: nothing is invented.
Caveat: use on claude.ai or the phone also fills the meter, so any figure derived from it leans high, not low. the creator's own filming is not counted.

## Play, and which version
Live link: https://notesmosaic.com/sim/rIuNu_rCSbaiPLu7. **That link plays version 2, the launch build, which does NOT have the grab.** The code in `game/` here is the later build WITH the grab (the monster's hold and the 8-press break-free, below): it passed NotesMosaic's check (0 errors, 0 warnings), its playtest in Chromium and WebKit, and its certification, but it has not been launched, so no public link plays it yet. To play it today, serve `game/` from any static server and open `index.html` (see REPRODUCE.md).

Fixed 7 Dec: after a catch, tapping to go again works (a guard re-stamped every frame); keys work with or without a key code.

And the "tap to go again" prompt now shows only once a tap works.

## Files
README.md (this) · CREDITS.md and TOOLS.md (every licence; the vendored libraries sit in `game/vendor/` with their LICENSE files) · DESIGN.md · REQUIREMENTS.md (the 28 rows) · `research/` (the reads) · `forma/`, `blender/` (the sources of the meshes) · `proof/prove_final.jsonl` (the final walls log) · PROMPTS.md (cleaned, paste-ready, in order) · PROMPTS_ORIGINAL.md (verbatim) · REPRODUCE.md (the steps and the walls) · RECEIPTS.md (evidence per step) · TOOLS.md (tools and licences). `checkpoints/` and `meter/` are empty: no checkpoint of his was recorded during this build, and the meter was read at the start and the end only.

## After the launch: the grab (the original's hook, H3)
The original's hook is a monster that grabs you and a mash to break free. After version 2 went live we added it: the Idol's grab holds Mo for up to 2.5 s, his arms flail on real physics joints (never past 45 degrees from straight down), and 8 presses of LEAP tear him free while the Idol staggers. Five more walls (rows 24-28), each red with its defect planted and green without it, in one log; the brief is `proof/briefs/B6_hooks_H3_H1.md`. A friend playing the monster (H1) was designed and then left out, so the number above stays true.


## What is not in this folder
The original game's footage and frames (credited links only, in TOOLS.md), the reel and its takes, the builders' day-by-day progress notes and the private briefs. The briefs' prompts are in PROMPTS.md and PROMPTS_ORIGINAL.md. Some files above name notes (PROGRESS.md, `proof/briefs/`, `reel/`) that were left out of this public copy.
