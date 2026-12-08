# Stiltwater Raid - the requirements (what each wall says, in reel-card words)

One card per wall. Each is a test (`tests/`), proven RED with a planted defect and then GREEN by `node tools/prove.mjs --prove`
(the log is `reel/capture/C6_prove.jsonl`). Source: FEAS = scout/2026-12-07_remake5_clash/FEASIBILITY.md, DESIGN = DESIGN.md.
Generated from tools/walls.mjs (the one table): edit there, then `node tools/prove.mjs --card`.
Not yet built by this builder (wave 2/3): A1 asset census, C1 clean room, P1 phone weigh, G1 boot signal, G2 TAP TO START, G3 no HUD over HUD.

## W1 - "Same raid, same seed, same ending. Every time."
- Check: `tests/w01_determinism.test.js "W1 ..."`
- Source: FEAS S1 (determinism harness): ours
- Planted defect(s) that must turn it red: Math.random added to the raiders' step

## W2 - "You cannot land a raider on top of a house."
- Check: `tests/w02_landing_margin.test.js "W2 ..."`
- Source: FEAS S2 (no landing inside the margin; the margin is OURS from footage)
- Planted defect(s) that must turn it red: the margin check removed from deploy()

## W3 - "Three minutes. Not 3:01."
- Check: `tests/w03_clock.test.js "W3 ..."`
- Source: FEAS S2 (timer ends at 180.0 s of sim time; the 180 s is OURS from footage)
- Planted defect(s) that must turn it red: the battle clock runs one second long

## W4 - "The percent counts how much was smashed, not how many houses."
- Check: `tests/w04_razed_pct.test.js "W4 ..."`
- Source: FEAS S5 (destruction % HP-weighted over non-wall buildings)
- Planted defect(s) that must turn it red: every building counted equally

## W5 - "The lobber cannot hit what is standing right under it."
- Check: `tests/w05_defense_rules.test.js "W5 ..."`
- Source: FEAS S3 (the mortar-like defense has a 4-tile blind spot, Pocket Gamer + Low End Mac)
- Planted defect(s) that must turn it red: the dead-zone check removed

## W6 - "The harpoon post cannot see a gull. The spire can."
- Check: `tests/w05_defense_rules.test.js "W6 ..."`
- Source: FEAS S3 (cannon-like is ground only, archer-tower-like hits air and ground)
- Planted defect(s) that must turn it red: the air filter removed

## W7 - "A stone pot hurts the two raiders it lands between, not the one three tiles off."
- Check: `tests/w05_defense_rules.test.js "W7 ..."`
- Source: FEAS S3 (splash radius 1.5 tiles)
- Planted defect(s) that must turn it red: splash radius inflated x10

## W8 - "A bulwark walks past houses straight at the guns."
- Check: `tests/w08_bulwark.test.js "W8 ..."`
- Source: FEAS S4 (the tank-like troop prefers defenses)
- Planted defect(s) that must turn it red: the Bulwark takes the nearest building

## W9 - "Raiders use the gap in the fence. They only break a fence that is sealed."
- Check: `tests/w09_pathing.test.js "W9 ..."`
- Source: FEAS S4 + section 1 (gaps let troops march through; walls passable at a cost, A*)
- Planted defect(s) that must turn it red: palisade tiles cost nothing; palisade tiles are impassable to the pathfinder

## W10 - "A breacher goes off once, and a keg does forty times the damage to a fence."
- Check: `tests/w10_breacher.test.js "W10 ..."`
- Source: FEAS S4 + section 1 (the wall-breaker-like troop: x40 vs walls, splash, dies on blast)
- Planted defect(s) that must turn it red: the Breacher survives its blast; the wall multiplier is 1

## W11 - "Star one at exactly half. Star two when the Hearth falls. Star three at everything."
- Check: `tests/w04_razed_pct.test.js "W11 ..."`
- Source: FEAS S5 (stars: sources conflict, OURS is three independent stars)
- Planted defect(s) that must turn it red: star one needs MORE than 50 %; the Hearth star fires on a cottage

## W12 - "One hundred percent means every single building."
- Check: `tests/w04_razed_pct.test.js "W12 ..."`
- Source: FEAS S5 (100 % needs every building down)
- Planted defect(s) that must turn it red: the last building is not required

## B1 - "The inner fence is sealed. The outer fence has one gap, north-east."
- Check: `tests/b1_base.test.js "B1 ..."`
- Source: DESIGN section 8 (the base); ours
- Planted defect(s) that must turn it red: an inner-ring segment removed from base.json; a second gap cut in the outer ring

## E1 - "Paths come from EasyStar, the proven grid pathfinder, in one call."
- Check: `tests/e1_pathfinder.test.js "E1 ..."`
- Source: EasyStar.js 0.4.4 (MIT), vendored; DESIGN section 6
- Planted defect(s) that must turn it red: EasyStar left in asynchronous mode; the vendored licence file spoiled

## R1 - "The planned raid takes three stars. Tapping everywhere takes one or two."
- Check: `tests/r1_replays.test.js "R1 ..."`
- Source: ours, tuned by footage (the tuning target of DESIGN section 7)
- Planted defect(s) that must turn it red: palisade segments made 100x tougher
