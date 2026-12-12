# SOURCES: what each system follows (NEST HEIST, 11 Dec 2026)

The series rule: do not reinvent the wheel. Every system below is built on a Roblox creator-docs page. The prose of creator-docs is CC-BY-4.0; its
code samples are MIT (github.com/Roblox/creator-docs, `LICENSE-CODE`, reachable 11 Dec). The docs pages were read on the web on 11 Dec 2026 by the
research notes (ProximityPrompt, Pathfinding, the coding harness, the Studio MCP); the class pages for the others
answered HTTP 200 on 11 Dec (a few answered 502 once and are named below as "recorded read"). No sample code was pasted: the classes and their
documented properties were used. No Creator Store model, no DevForum code, no download, no plugin.

| System (file) | Page followed | Licence |
|---|---|---|
| Steal / Grab / Hatch holds (`Egg.luau`, `Hatch.luau`) | ProximityPrompt: create.roblox.com/docs/reference/engine/classes/ProximityPrompt (HoldDuration, ActionText, ObjectText, MaxActivationDistance, RequiresLineOfSight, Triggered) - recorded read, PROVEN_BASES section 2 | MIT samples |
| Rival chase (`Scrambles.luau`) | Pathfinding: create.roblox.com/docs/characters/pathfinding (CreatePath, ComputeAsync in pcall, GetWaypoints, status check). The page walks a player to a fixed point, so ComputeAsync is re-run every 0.3 s as the target moves (PROVEN_BASES section 2 says the page does not show that) | MIT samples |
| Carry (`Egg.luau`) | WeldConstraint (docs/reference/engine/classes/WeldConstraint); Motor6D C0 for the raised arms (docs/reference/engine/classes/Motor6D) | MIT samples |
| Pops, tags, timers, cards (`Util.luau`, `Egg.luau`, `Hatch.luau`, `Hootie.luau`) | BillboardGui (docs/reference/engine/classes/BillboardGui) + TweenService (docs/reference/engine/classes/TweenService) | MIT samples |
| Treadmill screen (`Treadmill.luau`) | SurfaceGui (docs/reference/engine/classes/SurfaceGui) + TweenService | MIT samples |
| Pet follow (`Hatch.luau`) | AlignPosition and AlignOrientation (docs/reference/engine/classes/AlignPosition, AlignOrientation), two-attachment mode | MIT samples |
| Pan swing, drop (`Client Hud`, `Pan.luau`) | RemoteEvent (docs/reference/engine/classes/RemoteEvent): client Tool.Activated fires, the server validates and swings | MIT samples |
| Flop (`Flop.luau`) | Humanoid.PlatformStand + AssemblyLinearVelocity (DESIGN section 7); BasePart:SetNetworkOwner so the server throws the body | Humanoid class page: recorded read only (502 on recheck) |
| Scrambles' rig (`Scrambles.luau`) | Players:CreateHumanoidModelFromDescription with a blank HumanoidDescription (Roblox API). His idle/walk/run use Roblox's own default R15 animation ids (507766666, 507777826, 507767714) that its stock Animate script plays: UNVERIFIED here, a wall (no_tpose) proves they play | Roblox default assets |
| Hootie, eggs, pets, world | Our own parts (Art.luau): no source needed | ours |
| Structure of the build (src/server, client, shared, tests, one tested phase at a time) | Roblox coding harness: create.roblox.com/docs/ai/coding-harness; and ThalorRoblox's own Rojo layout and Probe BindableFunction pattern (ours) | docs prose CC-BY-4.0; ours |
| Rojo 7.7.1, selene 0.32.0, stylua, lune 0.11.1 | installed tools, used only to build, lint, format and run pure tests | their own licences (MPL-2.0 / MPL-2.0 / MPL-2.0 / MPL-2.0) |

Not used: Sleitnick RbxUtil (nothing needed it), SimplePath (Roblox's own pathfinding page was enough), Roblox NPC Kit, WaveSurvival starter (licence not stated).
Nothing of Steal An Egg's names, models, UI art or sounds is in this tree; the reel credits the original.

## Round 3 (11 Dec): sounds, and decisions
Sounds, all free Creator Store audio found with search_asset (none by Roblox: the store returns community uploads; nothing downloaded to disk, played by asset id through AudioPlayer -> AudioEmitter -> Wire, client AudioListener -> AudioDeviceOutput). Each loads (IsReady) in Studio.
| Cue | Asset id | Name | Creator |
|---|---|---|---|
| steal pop | 140323850218372 | Pop Sound Effect | Siegegeddon |
| RUN alarm | 114715152654808 | Alarm Siren | yay2t |
| bonk | 3765689841 | Cartoon Bonk | Phantomazing |
| hatch chime | 79679432766240 | W18_Quest_Complete_Chime | Iampopo1701 |
| cash tick | 135483737426662 | Coin Collect | G00byBBQSauce |
These five are community-uploaded audio (not Roblox-made), played by asset id; no audio file is in this repo. Licence terms were not read per asset (the store lists them free): confirm each before reuse.
Decided 11 Dec, kept because the speed walls and the 22-stud gate are numbers on it: Humanoid.WalkSpeed (not the Character Controller Library).
Decided 11 Dec, kept because the character-controller library has no flop ability and the flop is the verb: Humanoid.PlatformStand + ChangeState flop.
Decided 11 Dec, kept because it is used to throw a body from the server, not for anti-cheat, so Server Authority does not replace it: BasePart:SetNetworkOwner.
Touch: UserInputService.PreferredInput (Roblox's practice that replaces TouchEnabled checks) moves cash/speed clear of the thumbstick.

## Unofficial remake
NEST HEIST is an unofficial, mechanics-only remake of the idea of the Roblox game Steal An Egg. It is not affiliated with or endorsed by that game's makers or by Roblox. No assets, names, UI art or sounds of the original are used.
