# Builder C report (STILTWATER RAID models, Forma 0.4.5) - DONE 7 Dec
All 27 models: `forma eval --strict --critique --scene` OK, every part WT=ok NM=0 (no exception needed). Tris: see forma/out/pivots.json and CREDITS.md.
- Buildings (<=1500): hearth 1426, bolt_post 782, watch_spire 1176, lobber 962, smokehouse 810, stilt_cottage 692, net_loft 1440, boat_shed 568, cistern 1344, salt_pan 268
- Palisade (<=120): wall_segment 120, wall_post 70, wall_broken 120; rubble_2/3/4: 96/156/204
- Raiders (<=600): brute 500, slinger 598, bulwark 600, breacher 586 (round parts: helmet 14 segs, keg 14, mallet head 12, heads 12)
- Projectiles: harpoon 118, dart 56, stone_pot 252, sling_stone 60. Props: rowboat 300, crate 58, lantern 244
- Looks: forma/LINEUP.png, LINEUP_troops.png, LINEUP_troops_front.png, LINEUP_projectiles.png, SILHOUETTES_64.png (+ _x4 to read), forma/shots/<name>_{front,side,top}.png
- pivots.json (with build order, bbox, tris per part): forma/out/pivots.json. C2: reel/capture/C2/NOTES.md. A1: tools/a1_census.mjs, proof tools/a1_prove.mjs (line appended to reel/capture/C6_prove.jsonl).
- Sources: forma/src/*.forma + _header.forma -> forma/assets/*.forma (what Forma evaluates); rebuild: python3 tools/build_forma.py; python3 tools/make_pivots.py; python3 tools/make_credits.py.
