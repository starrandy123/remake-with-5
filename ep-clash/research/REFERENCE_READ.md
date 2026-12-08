# CLASH OF CLANS (TH5 war attack) - reference read for Stiltwater Raid (looking only, 7 Dec 2026)
Method: Playwright Chromium headless, the watch page, quality set to hd720 (the highest the page offered: hd720/medium/tiny/auto), player paused, `currentTime=t`, wait for `seeked`, screenshot of the video element (1111x592 per shot). No downloads, no yt-dlp, no ffmpeg on the stream (ffmpeg only cropped/measured MY OWN screenshots). Video is 30.0 fps (measured with requestVideoFrameCallback: 30.33 and 30.25 fps over 3 s), so 1 frame = 0.0333 s. Frame labels below are `<s>s<frame>f` = second + frame at 30 fps.
Frames: `research/frames/` (51 PNGs, native 1111x592 shots). Tile sheet: `research/IMPACT_SHEET.png` (landing / defense shot / wall blast / crumble / star / big wall-and-building stretch, each tile labelled).
Palette samples for the clean-room check: `research/ORIGINAL_BRAND_COLOURS.json`.

## The two videos, read on the page
- **V1** https://www.youtube.com/watch?v=u2y7VRsVi88 - title "Clash of Clans TH5 vs TH5 Giant & Archer Clan War 3 Star Attack"; channel "Clash of Clans 3 Stars Clan Wars" (14.4K subscribers); **208,438 views**; uploaded **Sep 12, 2014** (page says "12y ago"); length 2:38 (158.1 s); 1280x682 stream. Description: attacker TH5 with 48 Lv3 Archers, 16 Lv2 Giants, 2 Lv4 Giants, 6 Lv2 Wall Breakers; defender TH5 rank 25/25. It is a game REPLAY (button reads 1x, "Replay ends in" clock), so timings are real-time speed.
- **V2** https://www.youtube.com/watch?v=uZgXZLygkCQ - "Clash of Clans TH5 vs TH5 Giant, Archer & Healer Clan War 3 Star Attack"; same channel; **6,724 views**; uploaded **Sep 5, 2014**; length 2:44 (164.5 s); 30 fps. Attacker: 19 Lv3 Archers, 21 Lv2 Giants, 6 Lv2 Wall Breakers, 1 Lv1 Healer, 1 Lv3 Lightning Spell. Only 8 overview shots taken (3, 6, 12, 20, 28, 36, 44, 52 s): same camera, a different base (a complete wall ring); healer and lightning NOT SEEN (not looked for in detail). V1 carried all the detailed reading.
- Both play headless on the watch page; the embed fallback was not needed. Playwright seeks failed ~1 in 8 loads (white page / "something went wrong"); the script reloaded and retried, nothing was downloaded.

## BEAT TABLE (V1, 30 fps; every row has frames in research/frames/ and a tile on IMPACT_SHEET.png)
| beat | start (s f) | what changes, frame by frame | length |
|---|---|---|---|
| Opening cloud wipe | 0s03f | white cloud cover wipes off the village | ~0.8 s (to 0s27f) |
| Damage panel slides in | ~2s27f | "Overall Damage 0%" panel appears at the first deploy | - |
| Landing tap | 2s24f | a pale ground ring (about 1.5 tiles) at the tap | 2 frames |
| Landing puff | 2s26f -> 2s36f | grey-white cloud puff ~2 tiles wide rises over the landing spot | 11 frames (0.37 s) |
| Troop appears | 2s38f | the troop (pink wall-breaker) steps out of the cloud and runs | at 2s38f |
| Target reticle | 2s24f | orange 4-arrow crosshair ring appears on a building (the wall-breaker's target marker, ~1.2 tiles) and stays | until the target dies |
| Defense shot (stout dark-barrel emplacement) | 49s18f | ground around it glows yellow-white (~2 tiles), white muzzle puff on top | 3 frames (49s18f-49s20f) |
| Shot smoke | 49s21f | glow gone, grey smoke puff, drifts/fades | >=14 frames (still faint at 49s32f) |
| Wall-breaker blast | 31s20f | white flash + the 2 wall stones in front vanish in ONE frame (wall intact at 31s19f) | flash 3 frames (31s20f-31s22f) |
| Blast smoke / debris | 31s23f | grey-black cloud grows (31s23f-31s26f+), debris splinters appear 31s25f | cloud >=0.9 s, splinters >=1.5 s |
| Bigger blast | 35.5 s -> 36.0 s | dark cloud ~3 tiles wide, 3 wall stones gone, planks thrown ~2 tiles | splinters persist to 37.5 s |
| Building crumble | 73s20f | intact storage at 73s19f becomes a rubble pile at 73s20f (one-frame swap, no tumbling), coins fly up from 73s20f | rubble permanent |
| Crumble dust | 73s21f -> 73s27f+ | small grey dust puff ~0.4 footprint, hangs | >=7 frames (0.23 s+) |
| % counter | 73s20f | 49% -> 52% in ONE frame (no count-up), next +3 (55%) read by 74.5 s | - |
| Star | 73s21f | silver star appears in the HUD slot, one frame after the % jump, grows 73s21f-73s23f+ | >=3 frames pop |

## a) The camera at rest
- Fixed 45 degree yaw, never rotated. The map is a diamond: 990 px wide by ~590 px tall in the 1111x592 frame (1.68:1), so the ground foreshortening is about 0.58 -> camera elevation roughly 30-37 degrees above the horizon (a 2:1 tile would be 30). Source: yt1 30s frame (`yt1_30s_default_camera_full.png`).
- Looks orthographic: wall lines and the diamond edges stay parallel, no convergence seen (the village is ~28% of frame width, so a mild perspective would barely show; call it orthographic-like, not proven).
- Default zoom shows the whole diamond map: the village (buildings plus walls) spans x 400-710 and y 150-395 of 1111x592 = 28% of the width and 41% of the height. Tile size at that zoom: a wall stone is ~22 px wide by ~13 px tall (2:1 tile).
- Zoom range: NOT SEEN (replay camera; only the default zoom). Pan seen at 130-150 s (village slides down in frame about 90 px, `yt1_130s_zoom_pan_89pct.png`), same scale.

## b) Landing troops
- A tap shows (2s24f-2s40f, `yt1_2s24f_landing_tap.png` ...): pale ring 2 frames, then a 2-tile grey-white puff for 11 frames, the troop emerging at 2s38f. Number per tap: one figure per tap in this replay (the replay drops troops one at a time; a cluster appears over 24-30 s: pale white ghost silhouettes fade in near the bottom of the frame at 24 s, `yt1_24s00f_...`).
- The no-deploy border: NOT SEEN (the replay UI does not show it; the red/white grid is not in the footage).

## c) First defense shot
- The stout dark-barrel emplacement at the village centre (cannon or mortar type: I cannot tell which from the footage) fires at 49s18f: yellow-white ground glow ~2 tiles, white puff on the barrel, 3 frames, then smoke (see beat table). Turret turn and recoil displacement: NOT SEEN (the barrel is a few px). Projectile flight time and tiles/s: NOT SEEN (no ball is resolvable at 30 fps and this zoom). Hit flash on a troop: NOT SEEN.
- Archer-type volleys: yellow streak lines ~25 px (about 1 tile) long, 1-2 frames each (`yt1_60s00f_archer_arrow_streak.png`, `yt1_50s00f_...`). Archer-tower pink muzzle flicker on the tower top visible 50s12f-50s26f.
- Health bars above buildings/troops appear when attacked: green (troop), purple (building being hit), red (low giant).

## d) A building being hit
- Flash: a single yellow-white glow on a collector at 36s15f (`yt1_36s15f_wall_blown_then_building_falls.png`, ~3 tiles of light, one sample). Shake: NOT SEEN. Smoke/fire at low HP: NOT SEEN (the storage shows none at 73s18f-73s19f).

## e) A building destroyed
- 73s19f intact -> 73s20f rubble: ONE frame, no tumbling parts, no flash. Rubble is a low brown-grey pile ~0.8 of the footprint; coins pop up and rise ~1 tile for 7+ frames; dust puff from 73s21f, ~0.4 footprint, >=7 frames. Rubble stays for the rest of the battle (rubble tiles all over the base at 70 s, `yt1_70s_rubble_tiles_49pct.png`). Dust size vs footprint: ~0.4x for a 3x3 storage. Our design's burst-of-parts crumble is richer than this and fine (it is our look); keep the 1-frame beat: last hit -> rubble.
- A bigger structure falling at 37.0 s (left of the village): grey-black cloud ~4 tiles wide and planks thrown outward 2+ tiles, persisting >1.5 s (`yt1_37s00f_...`).

## f) Wall-breaker blast
- 31s19f wall intact -> 31s20f white flash + 2 stones gone; flash 3 frames; smoke grows over the next 6+ frames; debris from 31s25f. Ring: no distinct ring seen, a round white burst then a grey puff. Wall segments removed: 2 at 31s20f, 3 at 36.0 s. Radius: ~1.5 tiles (2-3 stones). Earlier blast at 26.0 s: black-grey cloud covering the troop (`yt1_26s00f_...`).

## g) Star and % counter
- % jumps in whole steps in ONE frame when a building turns to rubble (+3 at 73s20f: 49->52, 55 read at 74.5 s). First star: HUD slot at 73s21f, one frame after the % reached 52 (threshold crossed 50). No centre-screen star burst was seen. Star size settle time NOT SEEN (grows through 73s23f at least). Second star seen between 80 s (1 star, 55%) and 90 s (2 stars, 63%); third star: end screen reads 100% with 3 stars at 152 s. Loot counters tick up as buildings fall.

## h) Troop heights and speeds
- Heights (rough, from 24 s): a giant is ~1.6 wall-stone heights, ~0.33 of a 3-tile building's width; an archer ~0.18. Walking speeds in tiles/s: NOT SEEN with enough precision (archers mostly stood and shot in the frames I took; one 4-frame sample gave ~3 tiles/s for an archer with low confidence). Use the PG ratios in FEASIBILITY for relative speeds.

## i) The mortar
- Not isolated. Shot interval, arc flight and splash: NOT SEEN. The 49s18f emplacement shot above may be the mortar or a cannon.

## j) The end screen (words only, we do not copy it)
- The map darkens under a veil; centre-top "Total Damage 100%" with the three stars below it; the two names at the sides with loot rows; a row of the troop icons used in the middle; a green "Play Again" arrow button at the bottom-right; the replay HUD goes away. Seen at 152 s onward (`yt1_154s_end_screen.png`).

## k) Brand colours
- See `ORIGINAL_BRAND_COLOURS.json` (12 samples: grass #B3A45C, wall stone #717264/#79786B, gold wall #EAC86E, town hall roof #EFAE38, storage stone #354451, HUD gold #F1D747, HUD purple resource #E975D9, archer purple #EA58C6). For the check only; ours uses the Stiltwater palette.

## l) For the reel (C8) - same-moment timestamps in V1 (https://www.youtube.com/watch?v=u2y7VRsVi88)
- First defense fire: 49s18f (muzzle glow, 3 frames); arrow volleys 35.0-35.5 s and 29.5 s.
- Wall blown: 31s20f (flash, clearest), 36.0 s (biggest), 26.0 s.
- Building crumbling: 73s20f (storage to rubble + coins), 37.0 s (big falling structure with debris).
- Star popping: 73s20f-73s23f (% jump at 73s20f, star at 73s21f).
- ONE continuous stretch: **29.5 s - 37.0 s (7.5 s)** holds arrow volleys (29.5 and 35.0-35.5), wall blown 31s20f and 36.0 s, a building falling at 37.0 s, troops streaming in at 29.5. A true landing TAP exists only at 2s24f-2s38f; no 6-8 s stretch holds the tap AND a wall blast AND a falling building. Option: open on 2s24f-3s10f (1 s, the tap), then the 29.5-37.0 stretch, or use 24.0-31.5 s (landing ghosts at 24 s, black wall blast 26.0, blast 31s20f) as the landing-plus-blast stretch and cut to 73s20f for crumble + star.
