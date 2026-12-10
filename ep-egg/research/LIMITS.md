# Throw an egg into space: honest limits (10 Dec 2026)

Against our record. Done WELL: Hand Over Fist (Monkey), Brawl, Snipe (31.4K), Clash: a small arena, simple bodies, one verb, a reveal. Fell SHORT: Crumple Road (soft-body car damage that never looked right; open: no reverse, stretch, soft-body step skipped) and Rob Run (a city of cars, police and a character's full-body walk: "the robber walking out of the building is the worst one"; T-poses, ragdoll bugs, tone too grey and pale vs the original's vibrant frames). The lesson: we fall short on (a) deformation, (b) many animated bodies, (c) matching a vivid look, and do well on (d) one clean verb with a reveal.

## Piece by piece: within about 5% of the original's fidelity?
| piece | verdict | why |
|---|---|---|
| The meter and the tap (PERFECT!) | YES | A UI bar and a timed input, no animation. Wall: tap in the zone = PERFECT, outside = lower; FRAME PERFECT window. |
| The throw (altitude from meter x Strength) | YES | A designed curve; the original's own is not physical. Formula unknown, so our numbers are DESIGNED and said so. |
| The flight (tracking cam, trail, speed lines, counter) | YES | Fixed egg, moving layers; the Snipe/Ragdoll shader work covers the trail. |
| Zones into space (nine) | PARTIAL | Four to five zones can be done well (Skyline, Cloud, Edge of Space, Moon, one weird zone); each is a painted layered backdrop. All nine with the original's psychedelic ones are not 5%. RISKIEST (see below). |
| The character's throw animation | RISK, AVOID | A full-body wind-up and release is exactly Rob Run's weakness, and I did not even see the original's animation clearly (0.5 s frames show the avatar holding the egg, then a cut). Portion: a held egg and a cut, no body throw. |
| Egg hatch + rarity roulette | YES | We built it already in Snipe (reveal.js). Restyle. |
| Pets (a handful, 8-12) and the pen | PARTIAL | Voxel animals exist; 111 pets and mutations/sizes do not fit. A pen with ~6 pets and cash/s fits. |
| Upgrades (strength via curl bars, trails) | PARTIAL | One upgrade path (a lift pad) and one trail multiplier fit. The 6 bars, trails and 111 index do not. |
| Rebirth | N/A | The original has none that I could find. |
| Leaderboards, multiplayer, trading, codes, events | NO | Server-side; skip (NotesMosaic has multiplayer plugs but 5% will not carry it). Show a faked local board only if marked as such: better to leave out. |
| Tutorial / first-time flow | YES | The original has none beyond the prompts; ours the same. |
| Sound | UNKNOWN | Not captured; build our own and call it ours. |
| The look (Roblox-style saturated bricks) | PARTIAL / RISK | The saturated bright green studded ground and blue towers are easy; the vividness failed us twice (Rob Run grey). Needs a tone wall against the original's frames from the start (TONE-1's lesson). |

## The riskiest piece
**The zone ladder: the sky itself.** Nine distinct painted worlds with their own voxel props (Earth, satellite, Moon, lightning, cell pattern, glitch checker) changing every ~1.5 s at speed, plus the counter's exponent notation. It is art volume, not code, and it is where "fidelity" would be judged in the first seconds. Second risk: the throw's body animation (Rob Run's weakness). Third: the vivid look.

## THE PORTION
**"One throw, up to the Moon and the Sun, hatch a pet, carry it to the pen."**
- ONE verb: the tap-timed throw (meter -> PERFECT!), with a Strength number that a lift pad raises (one upgrade).
- FIVE zones: Skyline (blue towers), Clouds, Edge of Space (black + stars), the Moon (voxel Earth behind), and one weird zone (a glitch/purple storm layer); the counter climbs M -> km -> light years in 10 s with a zone banner and I/II/III pills.
- The hatch roulette (rolling odds and silhouette -> colour) with ~8 pets in rarities, one gold mutation, and a pen that shows $/s.
- NOT in: character throw animation (held egg then cut), the other four zones, 111 pets, trails shop, leaderboards, multiplayer, rebirth, codes, events.
Reads as the game in one second because the first second IS the original's: the rainbow vertical meter, TAP! and PERFECT!, then the egg rocketing up with the distance line, a zone banner and the luck number.

## Why the first second does not look like Snipe for Animals
Snipe: a flat ground map, a gun/shot, animals running, a capsule drops. Ours: the first frame is a vertical rainbow meter beside a character hugging a big egg, then a purely vertical climb on a tall portrait frame with the egg centred, a hot magenta-cyan trail, radial speed lines, a giant counter changing units and a world swapping behind it every second. No ground, no animals, no aiming; the egg is the only body and it never touches anything until the crack. The hatch at the end is the only shared beat with Snipe and it is the same code, said plainly.
Honest flag: Snipe 2 is still how a viewer may read the hatch/pen half. Mitigation: end on the zone ladder, not the pen; open on the meter, not the pet.
