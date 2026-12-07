# Brief 12 (Sonnet): DUMMY RUN's proof pack, drafted (nothing pushed)

You work for the Opus lead of the creator's reel series "Can I remake this with just 5% of my Claude usage?". Episode: DUMMY RUN (a browser
remake of one portion of Roblox's Realistic Ragdoll Traps), folder [redacted: path] Viewers ask
"show us the prompts" and doubt the 5%: the proof pack answers with files. Ep 2's is the model: read remake5/ep2_snipe/proof/ (README,
PROMPTS, TOOLS, RECEIPTS, REPRODUCE, RESPONSE) and copy its shape and honesty (what the record proves AND what it does not).

Write remake5/ep_ragdoll/proof/{README,PROMPTS,TOOLS,RECEIPTS,REPRODUCE}.md:
- PROMPTS.md Part A COPIED BY SCRIPT, byte for byte, in time order, from this episode's build session transcript
  [redacted: path]: the creator's own typed messages (type=user,
  his words only, not tool results or system text), every Agent tool call's `prompt` and every SendMessage `message` (type=assistant,
  tool_use). The builders' briefs are FILES the prompts point to: include proof/briefs/01-12 in order, verbatim, and DESIGN.md and
  CORRECTIONS.md (the lead's design and round-by-round corrections) as files. Write the extraction script to proof/tools/extract_prompts.py
  and say how it was run. Part B: a short reusable starter for a viewer, marked as NOT an original.
- TOOLS.md: every library and tool with its version and licence (game/vendor/rights.json, game/vendor/importmap.json; Jolt via
  [redacted: path]; Playwright; ffmpeg; yt-dlp for the one credited reference clip; Claude Code: Opus 5.5 orchestrating,
  Sonnet agents building).
- RECEIPTS.md: the usage. The start reading (seven_day 34 at 15:47 EST, PROGRESS.md) and the session's total by
  `python3 [redacted: path] --session [redacted: id]` (run it now; the lead re-runs it at the
  end and updates the number): its whole output, the lead and every agent. the creator's word on the meter (PROGRESS.md 17:10) quoted. The
  walls' --prove output (out/r4/walls_prove.txt, or out/final/ if present). The playtest verdicts if PROGRESS.md has them.
- REPRODUCE.md: run the game locally, run the walls (and what each wall plants), film with tools/film.mjs.
- README.md: the claim, what was built (the portion, the trick: the standard Roblox way swaps each Motor6D for a BallSocketConstraint
  at the hit, and ours builds the Jolt ragdoll from the current pose at the kick), the credits (the original game, the footage), what
  the record proves and what it does not.
Then copy the pack into the public repo's working copy as an episode folder remake5/public/remake-with-5/ep-ragdoll/ (proof files +
the game's source without vendor/ and out/; follow ep2-snipe's layout there) and run its tools/scrub_check.py on it until it passes
(no personal paths, emails, account ids, keys). Do NOT commit or push.

Rules: never invent a number; quote files; efficient. Report in under 200 words: the files, the scrub result, open gaps.
