# Brief 02 (Sonnet): run the base's demos once and read how they work. JoltPhysics.js Examples/rig + cannon-es ragdoll.

You work for the Opus lead of "Can I remake this with just 5% of my Claude usage?". This episode remakes a dummy tumbling through traps
(Roblox's Realistic Ragdoll Traps) in the browser. the creator's standing rule: start from the closest open-source base, never from scratch.
The chosen base is JoltPhysics.js Examples/rig (MIT, https://github.com/jrouwe/JoltPhysics.js/tree/main/Examples/rig). the creator cleared
downloading the episode's open-source bases on 6 Dec and the lead asked you to run them once. Nothing is built in this step.

Work folder: [redacted: path] (write only under base/, out/base/, research/).

1. Clone shallow: `git clone --depth 1 https://github.com/jrouwe/JoltPhysics.js base/JoltPhysics.js`. SCAN BEFORE RUNNING ANYTHING:
   LICENSE, package.json (scripts, install hooks: do NOT npm install unless the Examples need it, and then --ignore-scripts), what the
   Examples load the engine from (a local dist file, a CDN URL, an import map). Record the commit hash and licence.
2. Serve statically on [redacted: ip] only (python3 -m http.server --bind [redacted: ip] from the right folder). With playwright (Chromium,
   1280x720, WebGL on; a script under research/tools/ is fine), open each Examples/rig/*.html demo (create_rig, load_rig,
   kinematic_rig, powered_rig, and any other ragdoll/rig demo you find) plus the Examples index. Per demo: an 8 s video
   (out/base/<demo>.webm) and 3 stills at 0 s / 3 s / 7 s (out/base/<demo>_t<sec>.png), fps over 5 s (rAF counter), console errors.
   If a demo loads the engine from a CDN, that is fine for this one run; note it (our game must vendor it).
3. Read each demo's source and write research/BASE_DEMOS.md:
   - per demo: what it shows in one line, the still that shows it best, fps, errors;
   - THE RECIPE in ~15 lines of real code names: how the skeleton/rig is defined (RagdollSettings, mSkeleton, parts, shapes), the
     constraint types (SwingTwistConstraintSettings, HingeConstraintSettings ...), the limit numbers per joint, collision groups so
     limbs do not collide with their parents, how it is added to the PhysicsSystem, the step rate;
   - KINEMATIC vs DYNAMIC: how kinematic_rig drives bodies from an animation, how powered_rig drives motors toward a pose
     (DriveToPoseUsingMotors / motor strength), and how a body is switched from animated to limp: the exact calls. This is the trick we
     teach ("stiff animated parts until the hit, then rigid bodies on limited joints"), so be exact;
   - where load_rig's rig data comes from (file, format, licence of that data).
4. Read (read only, raw.githubusercontent.com) pmndrs/cannon-es examples/ragdoll.html: copy its createRagdoll limit numbers (angle,
   angleShoulders, twistAngle for the loose / limited pi/4 / stiff variants, which joints are cone-twist vs hinge) into a table in
   BASE_DEMOS.md, licence MIT, commit/date.
5. Compare with our own port [redacted: path] (Jolt RagdollSettings on a skeleton;
   read it, do not edit): what it already solves (the shared GetBodyID temporary, limits from the rest pose, shove 55-110 N·s), and
   the jolt-physics npm version the Examples use vs our pinned jolt-physics 1.1.1 (wasm-compat, [redacted: path]).
6. Recommend, in 5 lines: which demo is the closest start for "a dummy walks/stands animated, then goes limp at a trap's hit and
   tumbles", and what is missing from it.

Report back in under 350 words with the paths of the 4 best stills and the recipe. The lead will look at the stills at full size.
