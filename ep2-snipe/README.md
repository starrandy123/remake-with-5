# Episode 2: Long Shot Ranch, a remake of one portion of Snipe For Animals

Proof pack for episode 2 of "Can I remake this with 5%?" (6 Dec 2026). The prompts, the guide, the tools with their licences, and the usage receipts. The gaps are stated below, not hidden.

## The claim
Reel hook: "I remade this Roblox sniping game with less than 5% of my usage." Caption: "Used Opus 5.5 xhigh leading sonnet agents", every mesh by Forma, the game itself in three.js.

## What was built
"Long Shot Ranch", an original clean-room browser game remaking ONE portion (the sniping loop) of Snipe For Animals (Marde Studios): drag-aim, zoom, shoot, a hit animal becomes a studded voxel capsule that rolls its odds ([1 in 3]), a brick burst, a pet in a pen that pays money. 17-18 Forma meshes, a canyon matched to the original's frame 1, the blast and vortex frames replicated. Playable on Chromium and WebKit, desktop and phone (60-71 fps, 46-51 MB phone).
- Play: https://notesmosaic.com/sim/E5m_TDmc9oGvvPnW
- Reel (Instagram credit): https://www.instagram.com/marcel_.williams/reel/DgmJiBjRsom/

## The measured usage, and how
Build session: **1.72%** of the weekly meter (band 1.69-1.75). Rest of ep 2 (reel cut, chat, animations, scripts, target pick): **1.31%**. Total measured **3.03%**; upper bound about **4.0%** because the orchestrator's own ep 2 turns in the research session cannot be separated. Tool: `session_usage.py`, from the transcripts' API-equivalent cost times a factor from the meter (0.0445 % per dollar). Details and the full table: RECEIPTS.md. "Less than 5%" holds on these numbers. "2.1%" (the early PROGRESS figure) is out of date for the whole episode.

## What the commenters doubt (Instagram, read 6 Dec 2026)
In short: the 5% claim, that the map was made with those tools, that Forma can do it, and "show us prompts".

## What the record proves, and what it does not
Proves, with files: the meshes are Forma output (22 `.forma` sources, hashes in RECEIPTS.md); the game's build agents, briefs and corrections exist in order (PROMPTS.md Part A, copied by script); the game passes its own checks and the platform's playtest on two engines; the usage is under 5% by a tool that reads the transcripts.
Does NOT prove, and the pack says so:
1. **The caption's pasted prompt is not what built the game.** The game came from an orchestrator plus 6 agents over about 20 correction rounds. The one-paragraph starter prompt has not been tested to reproduce it. A user who pastes only that gets a different, probably lesser, game.
2. **No recording of the meter at the start and end of ep 2.** The meter readings in the record are integers (28, 29, 30); the percent comes from a tool, not from a screen capture.
3. **The 2.1% figure** in PROGRESS.md and memory predates the reel work. The measured whole is 3.0-4.0%.
4. **Not counted:** the creator's own filming and phone recording, and the creator's own claude.ai use. Not on the transcripts.
5. **The posted reel's exact hash is not recorded**; the file on disk may be an earlier cut.
6. **The model name in the caption** ("Opus 5.5 xhigh") was not verified in this pass against the transcripts' model field.
7. **A mid-build check was loosened by a documented recalibration** (W2 bar), with its receipt; say so openly.
8. **Single run.** Nobody else has followed REPRODUCE.md. It has not been reproduced.

## Files
README.md (this) · PROMPTS.md (A originals verbatim, B cleaned) · TOOLS.md · RECEIPTS.md · REPRODUCE.md (the framework guide). No reproduction test has been run: the guide mirrors the steps we took, and users run it.

## Research: how credible creators prove "AI built this" (read at source, 6 Dec 2026)
| Example | What they published | Link |
|---|---|---|
| Simon Willison, Raccoon Heist | The full prompt, the repo, a transcript page exported with his claude-code-transcripts tool, the claude.ai/code session link, a build-log notes.md. Cost not stated. | https://simonwillison.net/2026/Aug/5/raccoon-heist/ |
| Anthropic, Claude's C compiler | The source and git history in a public repo; cost stated (nearly 2,000 sessions, ~2B input and 140M output tokens, just under $20,000). The agent prompt file and the custom verifiers were NOT published. | https://www.anthropic.com/engineering/building-c-compiler |
| Lenny Rachitsky, LennyRPG | Play link, full text of the key prompts, screenshots and a progress log, the tools list, times. No repo and no cost. | https://www.lennysnewsletter.com/p/how-i-built-lennyrpg |
| Tom Ashworth, robot-battle | Prompt count (about 98), 18 commits, 77 sub-agents, 647 tests, repo and playable demo. No cost. | https://tgvashworth.substack.com/p/how-i-rebuilt-a-game-from-my-childhood |
| Matt Shumer, Opus FPS test (Decrypt report) | The three-paragraph prompt and the codebase on GitHub; a critic score trail; others reran the prompt. | https://decrypt.co/374560/dumbest-ai-prompt-claude-beat-careful-game-design |
| ccusage | A tool that reads local usage logs of coding-agent CLIs, so a creator can show daily and per-session usage. MIT. | https://github.com/ryoppippi/ccusage |

What the examples have in common: the prompt text and a repo or transcript anyone can open, a play link, and a number. The ones that name a cost (Anthropic) or a count (Ashworth) are the ones that answer "is that real". A search for creators who screen-record the usage meter found only Anthropic's own explanation of /usage and the 5-hour and weekly bars (https://support.claude.com/en/articles/11647753-understanding-usage-limits), no creator example. Also read: a search result said a Dota 2 builder corrected "2,585 prompts" as the agent's tool-call count (a LinkedIn post, not opened). Not verified; an example of why to state what you count.
Applied to ep 2: publish the prompts and the files (done here, with private paths and ids redacted; see PROMPTS.md), state what the 5% counts (done in RECEIPTS.md), keep the claim to what was measured, and make a recording of the meter (still missing).
