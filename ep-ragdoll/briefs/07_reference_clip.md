# Brief 07 (Sonnet): the original's clip for the side by side (the creator's yes, 6 Dec: "Bro go for recommended steps")

You work for the Opus lead of the creator's reel "Can I remake this with just 5% of my Claude usage?", ep 3: our browser game DUMMY RUN beside
the Roblox game Realistic Ragdoll Traps. The reel ends on the two one above the other, both playing (PATTERNS 75). The lead recommended,
and the creator said go: download ONE credited clip of the original, 8-25 s, from Bonko's YouTube videos. Nothing else is downloaded.

Read first: [redacted: path] and DESIGN.md sections 3, 4 and 10 (what
our run does: a dummy on a plate, a red button, a kick, a tumble down giant stairs, two trap hits, a pop into the sky, a landing).
Work folder: research/clip/ (write only there).

1. Find the best matching moment by LOOKING first (a headless Chromium on the YouTube page, screenshots; the earlier scout drove its own
   playwright script). Videos: https://www.youtube.com/watch?v=aj790dznM3c (Bonko, 441,808 views, chapters include trap hazards) and
   https://www.youtube.com/watch?v=t4LFPhESE-0 (Bonko, 821,876 views). In order of preference: (a) a dummy tumbling down the GIANT STAIRS
   machine; (b) a dummy placed on a "drop here" plate, the red button pressed, the machine throwing or launching it; (c) the dummy
   launched into the sky (t4LFPhESE-0 about 2:50-3:00). The window must start BEFORE the press or the drop and run until it lands.
2. Download ONLY that window with yt-dlp (`--download-sections "*m:ss-m:ss"`, best <= 1080p mp4, `--force-keyframes-at-cuts`), into
   research/clip/orig_<videoid>_<start>_<end>.mp4. Write research/clip/CREDIT.txt: "Realistic Ragdoll Traps by Complex Fun Studios ·
   footage: Bonko (YouTube <id>, m:ss-m:ss)", the URL, the date read, views. Also add the line to ../../CREDITS.md (create it if absent).
3. Make the comparison half: research/clip/orig_16x9_1900x1068.mp4 (scaled/cropped to 1900x1068, the game's UI may stay; keep its audio
   in a separate orig_audio.m4a) and a still sheet research/clip/orig_sheet.png (a still every 0.5 s, 4 columns, time stamped).
4. Write research/clip/BEATS.md: the clip's beats in clip seconds (the drop/placement, the press, the first throw or hit, each later hit,
   airborne, the landing, the rest), the camera (where it is, does it follow), and how big the dummy is in the frame (head to toe as a %
   of the frame height at three moments). Our film F4 will be timed and framed to these beats.

Report back in under 200 words: the clip's path, its window and why it is the best match, the beats in one line each.
