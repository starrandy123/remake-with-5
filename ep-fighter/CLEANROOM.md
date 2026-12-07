# CLEANROOM (ep3 fighter: a platform fighter with the FEEL of Brawlhalla, wholly original)

Written 6 Dec 2026 before any game code, after the audit (AUDIT.md). The rule it records is steal-like-an-artist section 0
(the "steal like an artist" clean-room method). the creator's standing rule: start from an open base, never from scratch,
no slop; no AI-generated art ships; no asset without a licence.

## What may go in
- Brawlhalla's public mechanics and timings from its public wiki (brawlhalla.wiki.gg), its published patch notes, and community guides
  that state frame data (for example ludo.guide), each number logged below with its link and a "kind" from the skill's table.
- Footage watched for mechanics and timing only: frame counts, how far a jump carries, when a hit lands. Counting frames is allowed.
  Tracing, copying or reusing one frame, pose, model or sound is not. A frame-stepped number is logged with the clip and timestamp.
- The base z-brenner/ultimatecrashout (MIT code, CC0 originals; fork of blancmathis/Super_Bash_Folds, MIT) at commit
  08b8d819a025fa5c49d6eec038323d299a43ec29, and the CC0 third-party packs it credits, each in CREDITS.md with its source and licence.
- Permissive libraries pinned with their licence (MIT, Apache-2.0, ISC, BSD, zlib, CC0, CC-BY with credit). Never NC or research-only.
- Real-world and physics facts, our own design choices (logged as kind `own` with what they were measured against).

## What never goes in
- Brawlhalla's legends (names, looks, signature moves), art, animations, sounds, music, logo, title, stage and map names, weapon art,
  UI, voice lines. Our fighters, weapons, stage, palette, UI and game title are our own names and our own drawings.
- Anything decompiled, disassembled, datamined, extracted, leaked or taken from the game's files, for any purpose (not even to check
  a number). The Fandom wiki and any page that quotes game files stay out; official wiki pages and patch notes are in.
- An unlicensed repository as more than a reading of its README (Brawl Arena, PlatformFighterGodot: README only; Melee Light,
  Platform Fighter Engine: out).
- Any AI-generated image, icon, sprite, texture, audio or video in the shipped game. The base's 20 item icons and 2 cursors were made
  with GPT-5.6-Sol (public/assets/open/PROVENANCE.md): they are REPLACED, not kept. Code written by Claude is not an asset.
- Nintendo-derived content in the base: its mechanics sit on a Melee-style knockback equation (named in its own code). The numbers
  are public facts, but our knockback is OURS (tuned to the brief's rule: no KO at 0%, KO from centre at 150%+) and is not a copy.
- Any secret. The reel may name Brawlhalla as the credited comparison; the game and its files never do.

## Entries (6 Dec 2026)
| # | What | Value / fact | Kind | Source |
|---|---|---|---|---|
| 1 | Base repo | z-brenner/ultimatecrashout, commit 08b8d819a025fa5c49d6eec038323d299a43ec29, MIT code | published (licence) | https://github.com/z-brenner/ultimatecrashout/blob/main/LICENSE |
| 2 | Base originals | CC0-1.0 per ASSET_POLICY.md; third-party packs per THIRD_PARTY_ASSETS.md | published | repo files, in CREDITS.md |
| 3 | Base's hashes | every SHA256SUMS file in the clone verifies (0 mismatches) | measured | audit run, 6 Dec |
| 4 | Brawlhalla mechanics list | the table in FEASIBILITY.md section 1 (2 air jumps, dodge invulnerability 16/20/12 f, cooldowns 60/163 f, gravity cancel 18/3 f, 4 f landing, pickup 30 s with 2.5 s flash, 11 f re-pick, damage colours 50/100/150, 3 stocks, 8:00) | published | wiki pages and patch notes linked in FEASIBILITY.md section 1 |
| 5 | Knockback and run speed, gravity, blast zone | not published; ours, tuned by frame-stepping footage | own / measured from footage | to be logged in SPECS.md with clip and timestamp |
| 6 | Study-only references | SLOPArena (MIT), NetplayJS (ISC), Jumpy, p2pg | published (the idea) | repos named in HANDOFF_BRIEF.md |
| 7 | Excluded | Melee Light, Platform Fighter Engine, PlatformFighterGodot, Brawl Arena code, GGRS | n/a | FEASIBILITY.md section 2a |
