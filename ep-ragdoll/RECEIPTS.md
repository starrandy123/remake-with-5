# RECEIPTS

Numbers below were read on 6 and 7 Dec 2026 from files on this Mac. The lead re-runs the usage command at the end and updates the number.

## The start reading
From the session log (PROGRESS.md, 15:47 EST, 6 Dec): "claimed 3.5 of the day's 15 ... `seven_day` 34 (usage_state.json, written by Claude Code's own rate_limits through the status line, 15:47:39). Session spend ... 0.11% at 15:50." Later reading in the same log: "`seven_day` 36 at 17:05 (34 at 15:47; other sessions run too)". The meter shows whole percents only.

## No screen recording of the meter
PROGRESS.md: "ON-SCREEN RECORD, start: NOT captured by me. Chrome refuses claude.ai Settings to Claude in Chrome (by design), and `screencapture` from this shell has no screen-recording permission." the creator's word on it, 17:10 EST, quoted from PROGRESS.md: "Don't have the stuff. They will say it's fake anyway even if I have mine so you already have the starting meter number. As long as we have 5% threshold, we can show the total count of this session". So the proof is the start reading above plus the transcript sum below. There is no recording of the meter.

## The measuring command, and its whole output
`python3 ContentFunnel/engine/tools/session_usage.py --session [redacted: id]`, run 7 Dec 2026, 00:09 UTC (the lead's final run replaces this block):
```
session  [redacted: id]   [sessionId prefix]
start    2026-12-06T20:47:33.155000+00:00
$ own 14.22 (135 msgs) + subagents 26.54 (657 msgs, 12 agents) = $40.76 API-equivalent
% of weekly limit   1.85%   (band 1.84% to 1.87%, from the meter's +-0.5 rounding)   [FINAL, re-read 7 Dec after the publish, cut at 02:52; the meter's own seven_day read 40 then, 34 at the start, but every session and his own chats fill it]
factor   0.0456 %/$  (meter 40% / $877.74 over 2026-12-02T22:00:00+00:00 .. 2026-12-07T00:09:32+00:00, 14707 msgs)
   sub [redacted: id]  $   1.03  20:50:14 .. 21:07:35  Study the original ragdoll game
   sub [redacted: id]  $   0.60  20:50:14 .. 20:52:45  Run the Jolt rig base demos
   sub [redacted: id]  $   3.21  21:13:07 .. 21:33:40  Builder A: body and machine
   sub [redacted: id]  $   1.83  21:13:08 .. 21:24:11  Builder B: look and HUD
   sub [redacted: id]  $   3.49  21:35:45 .. 22:25:44  Builder B round 2: frame and films
   sub [redacted: id]  $   3.84  21:35:46 .. 22:18:55  Builder A round 2: correct and wire
   sub [redacted: id]  $   0.68  21:38:57 .. 21:49:11  Download the credited original clip
   sub [redacted: id]  $   4.13  22:20:53 .. 23:27:46  Builder B round 3: look and films
   sub [redacted: id]  $   3.10  22:20:53 .. 22:59:35  Builder A round 3: traps, rest, facing
   sub [redacted: id]  $   1.92  23:29:31 .. 00:07:56  Builder C round 4: final frame and films
   sub [redacted: id]  $   0.30  00:09:18 .. 00:09:32  Draft the episode proof pack
   sub [redacted: id]  $   0.33  00:09:19 .. 00:09:35  Sign fix, side by side, ship private
CAVEAT: use outside this Mac (claude.ai, the phone, cloud sessions) also fills the meter; the factor charges it to the local sessions, so a session's % is if anything an OVERestimate (conservative).
```
How it works: the tool sums the session's own messages and its subagents' at API-equivalent dollars, then multiplies by a factor (the weekly meter's rise over a window divided by all dollars spent in the window). The band is the meter's own rounding.

## What is counted and what is not
| Piece | % of weekly | Basis |
|---|---|---|
| This session: the Opus lead and all 12 agents (research, builders, clip download, ship, this pack) | 1.85 | the tool's output above (final) |
| The content orchestrator's turns that picked the game and wrote the handoff, and the reel cut | not in this number | other sessions; not read here |
| the creator's own filming, voice takes, phone, claude.ai use | not in this number | not on this Mac's transcripts; it fills the meter |
| NotesMosaic server compute for playtest and certify | not on his meter | NotesMosaic's own cost |

So 1.85% is the measured cost of building the game in this session; with about 0.04% for the publish the episode's final figure is 1.89%, not counting the reel. If the reel says "the whole thing", add the other sessions' number first. Interim figures in PROGRESS.md (0.53% at 16:55 EST, "1.4 of 3.5" at 20:05 EST) were earlier readings of the same tool.

## The walls' proof output (`out/r4/walls_prove.txt`, round 4)
Each wall is run with a planted defect (must go RED), then clean (must go GREEN), in Chromium and WebKit. Whole file: `out/r4/walls_prove.txt`. Chromium section, as written:
```
RED  (as planted) W1 with ?plant=stiff: before 0/0 bodies, joint turned 42.5 deg in 1 s (stiff animation), after kick 0 dynamic of 11, 10 constraints, elbow moved 0 deg, knee 0 deg in 0.5 s
RED  (as planted) W2 with ?plant=nolimits: worst limit overshoot 171.4 deg (max 8), worst anchor drift 3.18 cm (max 3)
RED  (as planted) W3 with ?plant=notraps: seeds 1-20, press at 1 s: sweeper 0/20 (bar 14), hammer 0/20 (bar 12), both 0/20 (bar 9) | rest within 3 s of the last landing 20/20 (bar 20) | down off the stairs 20/20 (bar 18)
RED  (as planted) W4 with ?plant=thin: deepest part centre inside a step/rail/trap: 13.4 cm (max 5)
RED  (as planted) W5 with ?plant=unbound: __MOSA_BOOT.ok true, touch tap on the red button sent, run state after the tap "idle", external requests 0, page errors 0
RED  (as planted) W7 with ?plant=skate: fast share of stair time (pelvis > 6 m/s) 0.50 (bar 0.35), mean pelvis speed on the stairs 6.1 m/s, per run 0.62/0.26/0.62
GREEN W1: before 0/0 bodies, joint turned 42.5 deg in 1 s (stiff animation), after kick 11 dynamic of 11, 10 constraints, elbow moved 85 deg, knee 67 deg in 0.5 s
GREEN W2: worst limit overshoot 2.0 deg (max 8), worst anchor drift 1.84 cm (max 3)
GREEN W3: seeds 1-20, press at 1 s: sweeper 17/20 (bar 14), hammer 15/20 (bar 12), both 13/20 (bar 9) | rest within 3 s of the last landing 20/20 (bar 20) | down off the stairs 20/20 (bar 18)
GREEN W4: deepest part centre inside a step/rail/trap: 0.0 cm (max 5)
GREEN W5: __MOSA_BOOT.ok true, touch tap on the red button sent, run state after the tap "tumble", external requests 0, page errors 0
GREEN W6: median 59.9 fps over a 9 s run (541 frames, p95 frame 16.7 ms, run ended in "rest"), 1280x720, Chromium + GPU (red under 50)
GREEN W7: fast share of stair time (pelvis > 6 m/s) 0.22 (bar 0.35), mean pelvis speed on the stairs 4.7 m/s, per run 0.22/0.19/0.24
```
The WebKit section of the file shows the same RED and GREEN lines for W1 to W5 and W7 (W6 is Chromium only); it ends "ALL WALLS GREEN". W6 has no plant, so it is a measurement with a bar, not a wall proven red.

## Bars that moved
PROGRESS.md records that W7's bar moved from 0.45 to 0.35 after its run ("both readings still separate; rerun owed at the end"), and the round-4 output above is the later run with the bar at 0.35. Say this plainly if asked: the bar was set after seeing the numbers, between the planted 0.50 and the clean 0.22.

## Playtest and certify verdicts
Not recorded when this pack was drafted. PROGRESS.md at 20:10 EST says the game goes to NotesMosaic private with playtests (brief 11); launch and publish wait for the creator's word. Add the verdicts here only from `get_playtest` output.

## File hashes
Not recorded in this draft (no shipped bundle yet). To add: SHA-256 of the published game bundle and of the reel file the creator posts. Do not publish this pack with a hash of a file that is not the posted one.


## SHA-256 of the fetched libraries (read by game/fetch_vendor.sh)

104f56145899722094556490d787aae0617cc2fc3382f31df02d724ea1aee341  vendor/three/three.module.js
613e370f76638fdef83926642bf256dc9615684922de1ce1f63a8583e5d78578  vendor/three/three.core.js
c5feab96123858ed8823c889b238dc8734adab7e760e3cfd21e7f3f2f3e348e3  vendor/three/addons/geometries/RoundedBoxGeometry.js
34121b60a3bd9adc004a5a637f6135e9d2b72757eeb9e476ae1988fe2db6a9fb  vendor/three/addons/objects/Sky.js
55f466192cc84298755a424c5e040345006b2ee1455589b3b54126c2ea4123f4  vendor/three/addons/environments/RoomEnvironment.js
2f9eb56edeae8da295c776d5e7884e0cabac60a8c47453042453ab95442b3687  vendor/postprocessing/index.js
43f321101a935892c112a291e2e943b4da33159b43fcd4a21f3eae710f4a27ff  vendor/zzfx/ZzFX.js
34b3660f914ea23d196ae0b7e0014bab08e2a241f4a6bb9c3701a3a8bed11635  vendor/jolt/jolt-physics.wasm-compat.js
f5b641c45c69d772ee4eda687bc9fda411d5cad6b0b45371491da4580cbc8d59  assets/fonts/LilitaOne-Regular.ttf
