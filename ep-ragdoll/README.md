# Proof pack: DUMMY RUN ("Can I remake this with 5%?")

Drafted 6 Dec 2026 for the creator's word. Nothing here is posted or pushed.

## The claim
The series asks whether one portion of a viral Roblox game can be remade, as an original playable browser game, inside 5% of one week's Claude usage meter. This episode: **Realistic Ragdoll Traps** (Complex Fun Studios), the portion where a dummy goes through a trap machine.

## What was built
"DUMMY RUN", a clean-room browser game (three.js 0.187.0 and Jolt Physics 1.1.1) of ONE machine, **THE LONG WAY DOWN**: a launch plate, 11 giant steps, a sweeper, a hammer and a pop pad, with a crash-test dummy (DR-01) on a bone skeleton, a body chart, speech bubbles and a big red button (DESIGN.md).

**The trick.** In Roblox, a character is held together by Motor6D joints; the usual way to ragdoll it is to swap each Motor6D for a BallSocketConstraint at the hit (the Roblox DevForum's common method: disable each Motor6D, add a BallSocketConstraint at its C0/C1; e.g. https://devforum.roblox.com/t/2823315 and https://devforum.roblox.com/t/2622110. Realistic Ragdoll Traps' own code is not public, so this is the standard way, not a claim about that game). Ours does the same thing with Jolt: before the press the dummy is a three.js bone skeleton animated in code, with no physics bodies; at the kick `new Ragdoll(...)` builds the Jolt ragdoll (11 bodies, 10 constraints, with swing and twist limits) from the dummy's CURRENT pose and hands it the kick velocity, and the bones then follow the bodies (DESIGN.md section on the trick; wall W1 measures it: 0 bodies before, 11 dynamic bodies after, planted `?plant=stiff` turns it red).

## The measured usage
This session (the Opus 5.5 lead and its 12 Sonnet 5.5 agents): **1.89%** of the weekly meter: 1.85% for the build session (band 1.84 to 1.87) by `session_usage.py`, $40.76 API-equivalent, plus about 0.04% for the publish. The start reading was `seven_day` 34 at 15:47 EST. Full output and what it leaves out: RECEIPTS.md.

## Credits
Original game: Realistic Ragdoll Traps by Complex Fun Studios on Roblox. Footage: Bonko, YouTube `t4LFPhESE-0`, 2:45 to 3:03, one credited window, shown only in the reel's comparison, on screen with credit. No asset, code, sound or text of the original is in the game. Libraries and licences: TOOLS.md.

## What the record proves, and what it does not
Proves, with files: the briefs, corrections and design exist in order (PROMPTS.md Part A, copied by script from the lead's transcript with `tools/extract_prompts.py`); the walls pass clean and go red when their defect is planted, in Chromium and WebKit (`out/r4/walls_prove.txt` quoted in RECEIPTS.md); the session's usage was 1.89% by a tool that reads the transcripts.

Does NOT prove, and the pack says so:
1. **The meter was never screen-recorded.** Only an integer start reading (34) from the status line, and the transcript sum. the creator chose this; see RECEIPTS.md.
2. **1.89% is the build session plus the publish, not the whole episode.** The pick of the game, the handoff, the reel cut and the creator's own filming are in other sessions or off this Mac and are not in the number.
3. **The Part B starter prompt is untested.** The game came from a lead, 12 agents and four building rounds; pasting one paragraph will give a different, probably lesser game.
4. **Bars moved once:** W7's bar went from 0.45 to 0.35 after its run, between the planted 0.50 and the clean 0.22 (PROGRESS.md).
5. **The "Roblox way"** is the DevForum's common ragdoll method (sources in the trick paragraph), not a reading of Realistic Ragdoll Traps' own code, which is not public.
6. **No playtest or certify verdict is recorded yet**, and no file hash of the shipped bundle or the posted reel.
7. **Single run on one Mac.** Nobody has reproduced it from REPRODUCE.md.
8. **PROMPTS.md Part A is verbatim in the working copy, and redacted in the public copy** (paths, ids and names replaced inline by `[redacted: kind]`). the creator's first message is a long handoff paste written by another Claude session, not words he typed himself.

## Files
README.md (this) · PROMPTS.md · TOOLS.md · RECEIPTS.md · REPRODUCE.md · DESIGN.md (the lead's design) · CORRECTIONS.md (round by round) · briefs/ (01 to 12, verbatim) · tools/extract_prompts.py · the game's source (`game/`, in the public episode folder, without the vendored library code, the font and `out/`).

## How PROMPTS.md Part A was made
`python3 tools/extract_prompts.py <session transcript .jsonl> <this folder>` writes it byte for byte; adding `--public` also replaces local paths, ids and names inline. The transcript is `[redacted: id].jsonl` from the Claude Code projects folder. It takes the creator's typed messages (user entries without an `origin`, text only), every `Agent` prompt and every `SendMessage` message, sorts by timestamp, then appends briefs 01 to 12 verbatim.

## The public copy (what differs from the working copy)
Published as `remake5/public/remake-with-5/ep-ragdoll/`, checked by `tools/scrub_check.py` of that repo. Differences, all mechanical: PROMPTS.md and every other text file have local paths, ids, the creator's name and the loopback address replaced inline by `[redacted: kind]` or "the creator"; the game's source has its environment lookup written with brackets, the loopback address built from pieces, the word for the hazard band on each step written "band", two hard-coded private folder paths replaced by `PROVEN_STACK` / the file's own folder, and the walls tool and film tools now require `PROVEN_STACK` to be set; the libraries' code, the font file, the lock files (hashes) and `out/` are not included.
