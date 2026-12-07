# DUMMY RUN: the lead's corrections, round by round (judged at full size against DESIGN and the reference frames)

## Round 1, builder B (look kit), read 16:42 on out/r1/B_frame1_1900x2136.png and B_compare.png
Right: the register (saturated sky, green, clean hazard yellow), the low-poly trees and fence, the compact HUD card, the red button with
PRESS IT, the bubble's style, Lilita One.
Wrong, in order of how much it costs the frame:
1. THE CAMERA LOOKS AT THE STAIRS' FLANK. Half the frame is a blank tiled concrete wall and the steps read as battlements. DESIGN 3 asks
   for the stairs falling away. Frame 1 = behind and above the dummy's left shoulder, looking DOWN the stairs (+Z): the dummy big in the
   foreground (head-to-boots about 28% of the frame's height), the treads descending away, the sweeper and the hammer on them, the pop pad
   at the bottom, the sun top right in frame.
2. THE DUMMY IS ABOUT 10% OF THE FRAME HEIGHT: unreadable at the reel's 950 px column (bar 9.6).
3. THE STAIRS ARE A SOLID BLOCK. They must read as a built machine: thin tread slabs, navy steel stringers down both sides, columns to
   the ground, open underneath (colliders may stay thick boxes, hidden). The step nose is a FLUSH band band on the tread's front edge,
   never a raised block.
4. THE TRAPS DON'T READ: the hammer is a gallows with a stick; the sweeper is a red wedge. DESIGN 5: a padded yellow drum head on a steel
   arm; a padded red bar on a yellow post.
5. NO SUN IN FRAME, and the Preetham Sky was swapped for a gradient dome (said; accepted if the dome has a hot sun disc that blooms like
   the original's, placed top right from the frame-1 camera).
6. The sign is cut at the left edge; the bubble floats a head above the head; the chart reads CRITICAL in frame 1 (it must read STABLE,
   all green, until the first hit).

## Round 1, builder A (body and machine), read 16:55 on out/r1/A_run_sheet.png, A_joints.png, walls_prove.txt
Right: the run plays end to end (idle, press, flinch, kick, stairs, sweeper, pop, rest); W1-W4 each RED by its plant and GREEN clean in
Chromium and WebKit; the dummy READS as a crash-test dummy (rounded parts, graphite joints, quadrant targets on head and hip, DR-01);
the switch is built from the current pose; JOINT VIEW draws the cones at the true limits; jolt 1.1.1 holds every call (no bump).
Wrong:
1. TREAD FRICTION 0: a body skating down ice is the one thing that reads fake in a ragdoll reel. Friction >= 0.4; make progress by
   geometry (hidden tread colliders tilted forward a few degrees, or a steeper rise/run), measured. New wall W7 TUMBLES, NOT SKATES,
   calibrated on the planted case (friction 0) against the fix, the bar between, both numbers written.
2. THE HAMMER RARELY CONNECTS: make it a triggered trap: held up, released when the pelvis passes a sensor line, timed to swing through
   the stairs' centre as the dummy reaches it, then winched back up. W3 tightened: the sweeper AND the hammer each hit >= 2 of 3 runs.
3. THE KICK'S VELOCITY IS HANDED OVER (accepted), but the plate must visibly throw it: back edge up 60 deg in 0.1 s, held 0.5 s, down 1 s.
4. THE MACHINE IS BOXES (and B's frame showed the deck tower and the stairs as one solid wall): visual meshes become a built machine,
   colliders unchanged and hidden: thin tread slabs with a FLUSH hazard nose, sawtooth steel stringers, columns to the ground, openwork
   rails (posts, top bar, mid bar) over a hidden 1.1 m collider, a steel-framed deck tower (corner columns, braces, a ladder), the hammer
   a big banded drum on a twin-bar arm under a portal gantry, the sweeper a padded red bar with white end caps on a yellow post.
5. JOINT VIEW is too thin for a 950 px reel column: filled translucent cones, thick lines, cubes twice the size, a LOCKED -> LOOSE tag.
6. B's HUD, fx and camera are not wired, no reset, no film mode, W5 and W6 not written.

## Round 2, read 18:10 on out/r2/F1_still.png, F2_sheet.png, F2 at 2.2 s, A_joints.png, walls_prove.txt, research/clip/BEATS.md
Right: the machine reads at last (tilted treads with flush noses, openwork rails, the padded red sweeper with white caps, the banded
drum on a twin-bar arm under a portal, the pop pad, the sign whole); the dummy 28% of frame 1; STABLE all green; the bubbles; the
mid-air "NOT THE STAIRS!" frame over the whole machine is a reel frame; joint view legible (filled cones, LOOSE tag); W1-W7 RED planted,
GREEN clean in both browsers; W6 59.9 fps.
Wrong:
1. THE STEEL IS BLACK, the design says navy #233047: lift it so it reads navy in full sun (B).
2. FRAME 1 SHOWS THE DUMMY'S BACK and 40% of the frame is bare deck. The dummy turns to face the camera at 3/4 (it is talking to the
   player), glancing back at the stairs; the throw stays down the stairs, so it goes over backwards (A). The camera comes lower and
   toward the stairs' lip so the bare deck is under 15% and the stairs drop away below the dummy (B).
3. THE TRAPS HIT TOO RARELY TO PLAY: sweeper ~50%, hammer ~25% of runs. A player's press must usually get both. Target over seeds 1-20:
   sweeper >= 14, hammer >= 12, both >= 9 (A; W3 becomes this rate).
4. REST JITTER: some runs shiver 14 s at the foot before resting. Rest within 3 s of the last landing, 20 of 20 seeds (A).
5. THE FOLLOW CAMERA LOSES THE DUMMY (10% of the frame) on the stairs, the money shot. Chase it close (>= 18%) down the stairs and
   through both traps; pull out only at the pop (B).
6. NO SUN: the original's own flight shot is the dummy as a speck against a blown-out sun (BEATS.md 7-13 s). Our pop's flight tilts up
   to OUR sun, a hot disc with bloom, the dummy small against it, then follows the fall to the landing: our side of the side by side
   rhymes with theirs (B).
7. The hit ring covers the dummy in joint view: no fx.hit while joint view is on (A).

## Round 3, read 19:20 on out/r3/F_sheets.png and F1 0.5 s / F2 3.0 s / F2 4.3 s scaled to the reel's 950 px column
Right: the dummy faces us and talks to us (frame 1 is a reel frame: DR-01, "Is this the fun test?", the button, the sign); navy steel;
the flight against OUR sun with the dummy a small figure (rhymes with the original's 7-13 s); "...can we do that again?" on the pad;
traps 17/15/13 of 20; LOCKED -> LOOSE tag; F5 drives the real buttons.
Wrong:
1. FRAME 1 HAS NO STAIRS: from a deck-height camera the lip hides the whole descent; the traps seem to stand on the plaza. THE LONG WAY
   DOWN must be seen in the first frame: the camera >= 3.5 m above the deck in front of the dummy, pitched down past the lip, so the
   treads step down behind it with the traps on them; the dummy still >= 28%.
2. THE STEPS READ AS A TILED SLOPE at 950 px: each tread's flush hazard nose (yellow/black, ~25 cm) must read on every step.
3. THE HAMMER READS AS A GIANT PAINT TIN: white flat faces, and the camera passes so close it fills the frame. Padded yellow faces with a
   navy hub and dark bands; the camera never nearer than 3.5 m to it.
4. THE HIT RING reads as a glass bubble over the dummy: a quick small impact burst (<= 0.2 s) and a short camera shake instead.
5. STALE BUBBLE: "WHO PUT A BAR THERE?!" still shows at the hammer. Each event its own line; a line ends with its event (<= 1.2 s).
6. F3, THE TRICK SHOT, IS TOO FAR: the cones are a yellow blob at 15%. Close and side-on at the kick, the dummy >= 40% of the frame.
7. F5: after RESET the camera stays on the stairs, the fresh dummy drops off screen. The camera goes home on reset.
8. THE LANDING IS SMALL: after the flight the camera ends low and close on the resting dummy (>= 20%).

## Round 4, read 20:05 on out/r4/F_sheets.png and frame1_950.png (the reel's column)
Right, and accepted as the film set: frame 1 now SELLS it (the dummy faces us on the plate, the stairs step down behind it with the
sweeper across them, the hammer's gantry, the pop pad and the plaza below, the button on its hazard post); the drum reads as a padded
hammer; "Is that a hammer?! IS THAT-" at the hammer; the flight against the sun; "...can we do that again?" close on the pad; F3's
LOOSE frames are the trick shot (the body big in the sky, every ball socket's cone readable); F5 resets in view. The bar's six items hold.
Last nits (one small job, no new round): the sign reads "DOWN" cut at frame 1's left edge (the game's name belongs in the opening
frame: move the SIGN prop into frame, not the camera); F5's drum fills half the frame at its hit.
