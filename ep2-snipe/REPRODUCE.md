# THE FRAMEWORK GUIDE: remake one portion of a viral game, the way ep 2 did

The creator, 6 Dec: "We don't want to remake the whole experience as that will yield more usage so we just need to make sure they get the correct framework and guide to do this well and it mimics the steps we took and all." This guide is the steps we took, in our order. Prompts are CLEANED versions (PROMPTS.md Part B; originals in Part A). Usage figures are what each step cost us; yours will differ.

## What you need
- Claude Code (terminal) on a paid Claude plan; Node 18+; Python 3; Chromium via Playwright. Forma needs Claude Code or a shell; the claude.ai chat alone cannot run it.
- The NotesMosaic connector for the playtest and publish steps: `claude mcp add --transport http --scope user notesmosaic https://notesmosaic.com/mcp` (or notesmosaic.com/welcome in the Claude app).
- A usage meter you can read: `/usage` in Claude Code, or Settings > Usage; optionally ccusage (MIT). Write the weekly percent down before step 1 and after each step. Our own measurement used a script over the transcripts; a user without it should use the screen readings and accept +-1%.
- A budget rule: stop at +5% of the weekly meter and film what exists. (Ours: the build had a 5-point claim and the creator cleared extra on the way.)

## Steps (our order, with what each cost us)
Percent figures are from RECEIPTS.md (build session, factor 0.0445 %/$).

### 1. Research the target (about 0.12%)
Prompt: B1. Cost: the reference study agent $1.54 = 0.07%, the target pick $0.46 = 0.02%.
You should see: REFERENCE_READ.md with a timed beat-by-beat loop, 25-49 frames in `research/frames/`, a list of clips with views and the best clip named.
Pitfall: we wrote "the sniping loop... floating money" from a text description first; the footage showed a capsule reveal instead. Always watch the footage before designing.

### 2. Choose the tools and the sources that get close
Our picks: Forma for every mesh (a code-driven modeller; the point of the episode), three.js for the game, Playwright for filming and proof. Rule we followed: use an open tool that exists, record its licence, ship only its output if it is GPL.
You should see: TOOLS.md with a licence per tool.
Pitfall: install pinned, `--ignore-scripts`, only inside one folder. Do not `npx -y` an unpinned package.

### 3. Prove the modeller on one hard asset (about 0.04%)
Prompt: B3 first paragraph (we used a rifle). You should see: FORMA_NOTES.md and one watertight .glb that looks right in three.js.
Pitfall: Forma has no vertex colours or textures (one flat PBR material per part) and its meshes bake world-space vertices, so legs need a hip Group in three.js to swing. Comments on `//` fail; use `#`.

### 4. Write the design before any builder starts (orchestrator's turns, share of the 0.62% own cost)
Prompt: B2. You should see: DESIGN.md with the journey, the art numbers, the mesh contract and the checks. This step is the difference between a safe generic game and the remake.
Pitfall: a brief of rules alone makes builders pick the safest thing. Name the concept.

### 5. Build the meshes (Forma), accept by eye at full size (about 0.08%)
Prompt: B3. You should see: a LINEUP.png with every asset, all watertight.
Pitfall: our first capsule was smooth rings and read as a beehive; the reference is a voxel egg. One correction (voxel brick + shell map) fixed it. Compare with the reference frame, not with a spec.

### 6. Build the world and the game in rounds (about 1.0%)
Prompt: B4, then corrections. You should see: after each round a side-by-side PNG (reference above, ours below) that converges. We used about 20 correction messages; builders B and C were the bulk of the cost ($9.13 and $9.78).
Pitfall: the first frame read as a corridor, not a valley; walls were horizontal stripes. Say what the reference shows (a tall brick cliff with a jagged cap).

### 7. Checks that fail loudly (included in step 6's cost)
Prompt: B6. You should see: each wall red when its defect is planted, green on the clean build.
Pitfall: our frame-match bar (0.55) was picked by hand and failed the ORIGINAL against its own frame 0.75 s earlier. Calibrate a bar on the original against itself first, then record the change. Do not lower a bar to pass.

### 8. Playtest, certify, publish on NotesMosaic (about 0.07%)
Prompt: B5. Cost: $0.94 + $0.90 for the chat upload and the filming = 0.08%.
You should see: a passing chromium and webkit verdict from get_playtest, then the game playing inside the claude.ai panel. A thumbnail from a real frame.
Pitfall: do not say it works before the verdict. If the panel refuses fetch() of your .glb files, inline them. Ship licences and a rights.json (clean room; credit the original by name only).

### 9. The side-by-side film (reel work; not game work)
Original clip on top, ours below, both to the last frame, aligned at the shot. We did this with ffmpeg and Playwright frame stepping: a local `compose_compare.sh` script (not in this repo; any ffmpeg stack-two-videos recipe does the same). Credit the clip on screen. You should see the two panels land the same beat in the same frame. Pitfall: align after the original's black cut, and keep your cut-out area clear.

### 10. Measure the usage at the end
Write the weekly percent, subtract the start. If you have the transcripts, sum them with a script (ours: `session_usage.py`). Write both and say which you used. Include the reel and chat work if you want an honest total: ours was 1.72% for the game and about 3.0% for everything measured.
Pitfall: the integer meter rounds by +-0.5; only a sum over transcripts resolves a 1-2% job.

## Expected result and cost on your meter
A playable single-portion remake of the same quality needs the same number of rounds; we do not know if a first-time user lands inside 5%. Our own sums: game 1.72%, all measured 3.0-4.0%. No one else has followed this guide yet. Treat the first run as a test and report your own numbers.

## Known pitfalls, one line each
Watching only text about the game; one prompt instead of design plus rounds; unpinned installs; Forma legs not pivoted; smooth shapes where the reference is blocky; hand-picked check bars; claiming a figure before measuring the whole episode; forgetting credits and rights.json.
