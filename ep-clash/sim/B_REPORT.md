# Builder B report: the sim and its walls (7 Dec 2026)

## Done test
- `node --test tests/` : 46 tests, all green.
- `node tools/prove.mjs --prove` : exit 0, 15 walls (W1-W12, B1, E1, R1); every planted defect goes RED by a failing test (never by a crash), every real wall GREEN. Log: reel/capture/C6_prove.jsonl. Cards: REQUIREMENTS.md (`--card`, generated from tools/walls.mjs).

## Files
sim/rules.js (the ONE source of numbers), sim/base.json (made by tools/make_base.mjs), sim/sim.js, sim/replay.js, sim/rng.js, sim/replays/{demo_raid,naive_spread}.json (tools/make_replays.mjs),
vendor/easystarjs/{easystar.mjs, easystar-0.4.4.js, LICENSE, VERSION.txt}, tools/{prove,walls,ascii_replay,run_replay,perf,make_base,make_replays}.mjs, tests/*.

## EasyStar
easystarjs 0.4.4 (MIT), `npm pack`, tarball sha256 756342747cd89f18b51f8526a48ca7cd39f70377034348449abc188ea1036563. No install/postinstall script. Bundles heap 0.2.6 (MIT). easystar.mjs = the unmodified bundle plus 2 export lines. Sync mode: ONE calculate() finishes a search (wall E1).
Goal trick: the target building's tiles are opened as a goal tile type for one search; the path is cut where it enters the footprint.

## API (sim/sim.js)
createSim({base, rules, seed, debug}) -> {deploy(type,x,z,{count}) -> {ok,count}|{ok:false,reason}, step() -> events[], snapshot(), hash(), retreat(), tick, phase, debug?}
Refusals: over | type | army | bounds | water | island (mud) | margin (within 1 tile of a building, or on a palisade tile).
Events (each has `tick`): deploy{id,kind,x,z} retarget{troop|defense,target} path{troop,target,len,pts[[x,z]],wall} shot{src,from,to,kind,travelTicks,target} hit{src,dst,dmg,hp}
 wall_down{id,x,z,w,h,dir,cause} building_down{id,model,x,z,w,h,cause} troop_down{id,kind,x,z,cause} pct{pct,exact} star{n,kind half|hearth|all} phase{phase,reason} end{reason,stars,pct,tick,battleTicks,hash}
 plus blast{troop,x,z,radius} (a keg going off; extra to the list). Deploy events ride the NEXT step()'s list.
snapshot(): {clock{tick,phase,remaining,battleStart}, pct, pctExact, stars[3] (slots half/hearth/all), army{}, armyLeft, buildings[{id,model,x,z,w,h,hp,maxHp,alive,isDefense,target,lastShot,cdTicks}],
 walls[{id,x,z,w,h,len,dir,hp,maxHp,alive}], troops[{id,type,px,pz,x,z,facing,fx,fz,state idle|move|attack|dead,hp,maxHp,target,deadAge}] (a dead raider stays 20 ticks), projectiles[{id,kind,owner,from,to,progress}], end}
Debug (`debug:true`): snapshot troops carry dbg{path,block}; sim.debug.paths() lists every live raider's path + target; sim.debug.kill(id) (used by the pct/star walls only).
Replay: runReplay({base,seed,deploys:[{t,type,x,z,count?}],rules?}) -> {events, refused, sim, end:{stars,pct,ticks,battleTicks,reason,hash}}. t is in TICKS (20/s); a deploy at t runs before the step that makes tick t+1.

## Replays (headless, seed 1)
- demo_raid (24 taps, west landing: 4 bulwarks, 5+2 brute taps, 4+3 slinger taps, 6 breachers at 35 s): 3 stars, 100 %, ended all_down at 2647 ticks (132.4 s); half and Hearth stars at 48 s; breachers blasted the inner ring (41-44 s at x14-15, z19); 41 raiders lost; hash 00315b0d40e768ca. Seeds 1-8 all >= 2 stars and >= 80 % (test R1).
- naive_spread (24 taps dealt round 8 spots, no order): 1 star, 52 %, ran to the clock (3600 ticks); 50 raiders lost; hash ea4fec2b084d4ef0.

## Tuning (OURS, written in rules.js)
DESIGN section 7's first numbers gave a naive spread 3 stars in 36 s. Raiders keep the DESIGN numbers; building hit points x3.75 (hearth 7500, defenses 2250, cottage 1500 ...) and defense damage x1.25 (bolt 30, spire 35, lobber 50); palisade segment stays 900.
Other sweeps (same replays machinery): everything dropped at tick 0 on four sides = 2 stars 83 %; three or two sides = 1 star 52 %; planned = 3 stars in 125-132 s.
Breacher: neighbours of the blasted segment take 50 % (splashWallFactor, OURS) so one keg opens ONE segment; a non-wall building in the blast takes the plain 30. Wall tile path cost 12.
Landing: sand flats only; the mud island and anything within 1 tile of a building is refused.

## Timings (Node 26, 52 raiders kept alive on the spread raid, tools/perf.mjs, 3960 steps)
mean 0.012 ms, p99 0.20 ms, worst 2.06 ms (a tick where many raiders (re)path together; an earlier run showed 8 ms once, JIT warm-up). Target mean < 2 ms: met by two orders of magnitude.

## Not met / notes
- Wall count is 51 (16 inner + 35 outer), the DESIGN said ~40: segments are two tiles long so the rings can close round a Hearth + Lobber and leave a band wide enough for 3x3 buildings.
- Not built here (waves 2/3): A1, C1, P1, G1-G3, anything with rendering.
- The Breacher chooses its keg wall at landing from the nearest building; dropped early on the west flats it blows the OUTSIDE buildings (nearest). The demo lands them last, when the outside is rubble.
