# SUNNY SIDE UP: requirements, in a viewer's words (the orchestrator, 10 Dec 2026)

## How the walls run
- Each requirement is a wall in `game/tests/walls.mjs`. `--prove` runs each one twice:
  - first with its PLANT on (`?plant=<name>`, the defect put in on purpose), where it must read RED;
  - then clean, where it must read GREEN.
- It prints ONE JSON line per run: `{"check","plant","pass","measured":{...},"ms"}`. That log is capture C6.
- The numbers are DESIGNED (DESIGN.md §5) unless the footage gave them (REFERENCE_READ.md).
- The walls drive the REAL input handlers: the tap on the TOSS pill, the tap on the meter, holding TRAIN. Never a function called for the player (memory `feedback_a_remake_is_walked_by_the_players_hands`).

## Phase 1: the throw and the climb (the reel's hero)
| # | In plain words (the card on screen) | check | how it is measured | plant (must go red) |
|---|---|---|---|---|
| 1 | A perfect tap throws higher | `perfect_beats_bad` | Same Strength. A tap in the sweet zone against a tap at the bar's bottom 20%. Pass: the peak ratio is at least 2.5x, and PERFECT! is painted only on the first. | `flatmeter` (the score ignores where the tap lands) |
| 2 | Frame perfect adds 20% | `frame_perfect` | A tap within 40 ms of the top against a tap in the sweet zone but 150 ms off. Pass: peak ratio 1.20 ± 0.02, and FRAME PERFECT! is painted. | `noframe` (the bonus is never applied) |
| 3 | The egg flies through the zones in order, and the number explodes | `zones_in_order` | `?save=late`, a PERFECT tap. The banner reads Rooftops, Cloud Shelf, The Thin Blue, Moonside, The Fizz, in that order. The unit goes m, km, light years. The climb takes 8-12 s. Each zone's backdrop layer is drawn (its node visible, its pixels changing). | `stuckzone` (the zone index never passes 2) |
| 4 | Every zone looks different | `zones_differ` | One frame per zone at the same moment of its band. The mean colour of each pair differs by at least 25 (RGB distance), and each frame's top third has at least 2 distinct layers moving (frame difference). | `samesky` (every zone uses the Rooftops backdrop) |
| 5 | The egg stays centred and the trail follows | `egg_centred` | Over the climb, the egg's screen position stays within 5% of the centre, the trail's tail is below it, and the trail is at least 25% of the screen's height. | `drift` (the camera lags the egg) |
| 6 | Higher means luckier | `luck_by_height` | The luck panel's value at each zone rises strictly. A x2 LUCK pickup collected doubles it. | `flatluck` (luck is a constant) |
| 7 | It always comes back down and cracks | `always_cracks` | 30 AUTO throws on random taps. Each one lands, paints the crack and the flash, and bursts the shell, and the next TOSS is enabled within 6 s of the landing. | `stuck` (the fall never ends past Moonside) |
| 8 | Training makes the next throw higher | `strength_matters` | Hold TRAIN until one level, then the same tap. The peak rises, and the +XP numbers were painted. | `nostrength` (Strength is ignored by the height) |
| 9 | It looks as bright as the original | `tone_match` | Six frames of ours against `research/TONE_REF.json`. Pass: mean saturation within ±12% and value within ±10%, per frame. | `grey` (the post pass desaturates 40%) |

## Phase 2: the hatch, the pen, the phone (after his word on the points)
| # | In plain words | check | how it is measured | plant |
|---|---|---|---|---|
| 10 | Every egg hatches a pet, and the odds roll first | `odds_roll` | The roll shows at least 8 different "1 in N" values over 1.5-2.2 s, the last is the pet's real odds, and the silhouette fills with colour after it. | `noroll` (it jumps straight to the result) |
| 11 | Rare pets are rare, and luck helps | `odds_true` | 20,000 seeded rolls at luck 1 and at luck 25. Each rarity's rate is within 10% of the table, and rare+ is at least 5x more frequent at luck 25. | `flatodds` (every pet is equally likely) |
| 12 | The pet goes to the pen and earns | `pen_earns` | After the reveal, the pet stands in the pen within 3 s, and cash rises by its $/s within 2 s. Gold earns x2. | `noearn` |
| 13 | Played by taps on a phone, upright and turned, every end back to play | `player_walk` | remake5/tools/player_walk.mjs: real taps through TOSS, the meter, the climb, the hatch, TRAIN and again, twice, upright and turned. | `deadtoss` (the TOSS pill ignores a touch) |
| 14 | It fits on a phone | platform | Under 192 MB at a phone's ratio, every surface at or under 4096 (the platform's certification). | - |
