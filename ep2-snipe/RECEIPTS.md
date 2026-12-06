# RECEIPTS

All numbers below were read on 6 Dec 2026 from files on this Mac.

## The measuring command
`python3 session_usage.py --session <prefix>`
It sums each session's own messages and its subagents' messages at API-equivalent dollars, then multiplies by a factor: the weekly meter's rise over a window divided by all dollars spent in the window. Factor printed: 0.0445 %-of-weekly-limit per API-dollar (meter 33% over $741 of local use, 2 Dec 22:00 UTC to 6 Dec 20:34 UTC). Band is the meter's own +-0.5 rounding. Caveat printed by the tool: use outside this Mac (claude.ai, phone) also fills the meter, so a session's percent is more likely over- than under-estimated.

## Output, build session build-session (start 5 Dec 17:26:52 UTC)
```
own $13.70 (147 msgs) + subagents $24.91 (489 msgs, 6 agents) = $38.61
% of weekly limit 1.72% (band 1.69% to 1.75%)
 agent-1 $1.54 Reference study of Snipe For Animals
 agent-2 $0.90 Prove Forma on this Mac
 agent-3 $9.13 Builder B: canyon scene and game
 agent-4 $1.76 Builder A: Forma asset pack
 agent-5 $9.78 Builder C: shot, reveal, pen
 agent-6 $1.80 Calibrate W2 on the original clip
```
## Output, research and reel session research-session (start 5 Dec 15:27:47 UTC)
Whole session: own $21.94 + 19 subagents $40.05 = $61.99 = 2.76%. This session also did GTA 6, 99 Nights, the usage-budget guard, the Rust-Blender research and the ep 1 chores, so 2.76% is NOT ep 2. The ep 2 subagents in it (from the same tool's list):

| Agent | $ |
|---|---|
| Find viral Roblox game to remake | 0.46 |
| Write ep 2 + owed reel scripts | 0.52 |
| Facts for a Roblox AI coverage reel | 0.68 |
| Cut the creator's Roblox ep 2 reel | 21.47 |
| Put Long Shot Ranch in a Claude chat | 0.94 |
| Film Long Shot Ranch in the chat | 0.90 |
| Animate the requirements and usage beats | 1.52 |
| Animate the Forma and world beats | 2.98 |
| Sum | 29.47 = 1.31% at 0.0445 |

## Reconciliation (what is counted, what is not)
| Piece | % of weekly | Basis |
|---|---|---|
| The game build (build-session, orchestrator and all builders) | 1.72 | session_usage.py, above |
| ep 2 agents inside research-session (pick, scripts, reel cut, chat, animations) | 1.31 | the table above, factor 0.0445 |
| Sum, measured | **3.03** | |
| The orchestrator's own turns in research-session that were about ep 2 | not recorded | research-session's own cost is $21.94 (0.98%) for ALL its work; the ep 2 share cannot be separated from the transcript without reading it turn by turn. Upper bound 3.03 + 0.98 = 4.01 |
| the creator's own filming, his iPhone recording, his edits, claude.ai chat use on the phone | not recorded | not on this Mac's transcripts; it fills the meter but is not in the tool |
| NotesMosaic server-side compute for playtest/certify | not on his meter | NotesMosaic's own cost, not his Claude meter |

Honest range: about 3.0% to about 4.0% of one weekly meter for the whole of ep 2 including the reel, measured; the game alone 1.72%.

## What the reel and memory said, and the gap
- PROGRESS.md (16:18 EST, 5 Dec): "ep 2 <= 2.1% of the weekly meter" = build 1.3 + research session's 0.82 at that moment. That figure was true for the game build at that time. It was written BEFORE the reel cut ($21.47), the chat panel, the animation redo and the blast-frame rounds, so it is out of date for "the whole of ep 2". The meter readings logged then were integers: 28 at 12:28 EST, 29, 30 at 16:18 EST (`usage_state.json` `seven_day`). An integer meter cannot show +1.7 by itself: only the transcript tool can.
- The hook line in the creator's reel is "less than 5% of my usage". Measured 3.0-4.0% supports "less than 5%". It does not support "2.1%" if the reel or description says so; check the final cut's usage label. NOT CHECKED in this pass: the label text inside the final video.
- No screen recording of the meter at start and end of ep 2 was kept in the record. Not recorded.
- The `5%` is of the weekly limit of the creator's plan, not a count of prompts or tokens. The plan tier is not recorded in these files.

## Time of readings
`[redacted: path]` at the time of this pack: `seven_day` 33, `written_at` 1796589226 (6 Dec ~20:33 UTC). The tool's own factor used 33 over its window, so every number is relative to a meter that moved while ep 1 and other work also ran. Earlier ep 2 meter marks: 28 (5 Dec 12:28 EST), 30 (16:18 EST).

## File hashes (SHA-256)
The shipped bundle `remake5/ep2_snipe/out/lsr_bundle/` (zip: `out/lsr.zip`):
```
ff58b4a4e13f9e0983b7b6af5af01fbac039f5f1863426a1d14622add3447826  out/lsr.zip
c92719bdc81787302296c74442903de7075a3dc0dc2e79d0ef422a3c8955db22  index.html
01d7b33bbd52b408aabe342d5f486bde88616d94ed9cc499149cc267a7662bb1  assets/index-D8-pBjgX.js
a8a2aa5767e2f3ff553e78f76413935f083f72c7fee127cb173b02a949546cb1  assets/index-tkdzzM-N.css
f5b641c45c69d772ee4eda687bc9fda411d5cad6b0b45371491da4580cbc8d59  assets/LilitaOne-Regular-DWEPn4H6.ttf
19ff89c7ad145802463283c15da64530748cb0730fa31eb274ae7617c3cb4945  rights.json
dbc100e245b3b1d0cb7d3210d9e8fb1ccbed6c0d52792cf869ed188f121bec89  rifle.glb
a4ac5bdaa72a15c6f26a331e959f384ec85e7dbfb5acf3c22722766ae35bca4d  animal_chick.glb
16af20382b05ecdb941d492a6e7b0d5687041be34446c7ea4c9e0e526760e6ca  animal_fox.glb
310e2d8c5fb4e0a03bcdc43868522efe226947e5a385dae8aac6e42a371e23a0  animal_pig.glb
11b49c054245f9629fe4c60262a9febb7bc4531365c142d8af69c099e2953649  animal_cow.glb
780769e7b82231c069cb6a82a3c44e7fc92d16894031aee2d01a2b4d60af526d  animal_horse.glb
506c8fca96323d3cea225fda0a01f2eeec2d1e28edff1b918f607c7f90ca9526  rancher.glb
91c0e4f25927cbc4e7d23503ea1a283ac5934b373b203b0403ae0bcb12b4b4e6  die.glb
15066abe07ce335a46ca679003a0bd7bbdda3c70cf4f8fb5fddfb2a4bbdc537f  voxel_brick.glb
9d88dd64fbe9b8ee63f0da12bcb8a9aaf3a3f229383f2261eaa024bd52dc0e4f  tile_floor.glb
74d2463ec875d3ae361df2633fb677bfdfb6cd8e89dc19e403356c3e4b67f582  tile_floor_flat.glb
723f95b5be3b8a410de43daf6cad5f709646a07499adae73216f187128e15f4f  block_wall.glb
00bf60305331c99a8bd743b6313b803e925f8d825757ef6e07a095a78b075b2b  block_wall_flat.glb
f97955dc3b462765fc6ce8ab06f62bc1b2beab36da227d44092948e76eb61080  cave_arch.glb
6f75b4b0213b55810a0b58f6856afa4b58e2ac4a126368dd03e1cfe3fe306ace  tree_block.glb
46f12215e9354157607d794b611dbf754fc73f840e4664ea2a5782bf63bf8809  fence.glb
2210615990ca9e61415be3bfaaf11b3c348d87156e9791e855af3475a3dcb3fc  cloud.glb
03e8a5317733baf98982af8e2363412efbef2c1d6bdccf8e8e43c573530912e9  range_marker.glb
2aac14ae84b4bca5da4dba2654d88c8d697a58bd9b6d66bc1e41080bed8fa05f  capsule_chick.vox.json
7e6e60a8b5433d299125e52d6162ad5e292a5a59913adaa61aa536b170cbb85b  capsule_fox.vox.json
```
Reel file now on disk (`<workspace>/out/2026-12-05/snipe5/`), which may not be the exact posted cut:
```
98622e0d6e78aeb340911e665bd290e100b679264f5ef62a5a0eeb10c3e9dcda  SNIPE5.mp4 (file time 6 Dec 00:30 local)
6e782c91c26abc1475919068a1e60414ff41f75056a0333bea8a3bd3c48bea1e  phone/SNIPE5.mp4
```
PROGRESS.md says the reel was redone with animations at 00:40; the hash above predates or may differ from the posted one. Re-hash the file the creator actually uploaded before publishing this pack.

## Platform ids (from PROGRESS.md)
Game `<game-id>`, commit `<commit>`, share https://notesmosaic.com/sim/E5m_TDmc9oGvvPnW, playtest and certify chromium PASS, webkit PASS (60-71 fps desktop/phone, 46-51 MB phone). Chat [redacted: private claude.ai chat URL]. Reel on Instagram: https://www.instagram.com/marcel_.williams/reel/DgmJiBjRsom/ (posted by the account in the link).

## Pitfalls and honesty about "the check passed"
W2 (frame match) bar was recalibrated mid-build: 0.55 failed the original against itself, so the bar became the shot's lowest self-scores (sky >= 0.45, floor >= 0.70; receipt `out/w2_calibration.json`). The change was made by the orchestrator and recorded; a viewer could read it as moving the goalposts, so say it plainly.
