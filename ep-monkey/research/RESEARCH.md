# RESEARCH: THE MONKEY (R2, base read; sections 1-4)

Sources read at source on 7 Dec 2026. GorillaLocomotion commit `bc42e959cf3e69178f9147d89bd3ffeab1c432c4` (shallow clone in `ep_monkey/base/GorillaLocomotion`). JoltPhysics.js tag `1.1.1` (the pinned build). Licences: all MIT (Zlib for Recast's C++).

P = https://github.com/Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/Player.cs
S = https://github.com/Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/Surface.cs

## 1. How GorillaLocomotion works

**Clearing.** Files: `Player.cs`, `Surface.cs`, `LICENSE`, `README.md`, `GorillaLocomotion.unitypackage` (a gzip tar, 12 KB; unpacked in a scratch dir, read-only: it holds the same two scripts, a prefab "Gorilla Rig", two scenes, folder metas). Everything is C# for Unity (`UnityEngine` only). Grep for network, process, file-system, reflection and eval calls found nothing; the package has no DLLs or native code. Nothing was run.

README (whole): "locomotion system used in Gorilla Tag. This project is licensed under the terms of the MIT license."

### 1.1 Public fields and defaults
Defaults written in code ([P#L26-L52](https://github.com/Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/Player.cs#L26-L52)):
| field | code default | line |
|---|---|---|
| `velocityHistorySize` (int) | none (0), set in prefab | L26 |
| `maxArmLength` | 1.5 | L27 |
| `unStickDistance` | 1 | L28 |
| `velocityLimit` | none, prefab | L30 |
| `maxJumpSpeed` | none, prefab | L31 |
| `jumpMultiplier` | none, prefab | L32 |
| `minimumRaycastDistance` | 0.05 (the hand sphere's radius) | L33 |
| `defaultSlideFactor` | 0.03 | L34 |
| `defaultPrecision` | 0.995 | L35 |
| `rightHandOffset`, `leftHandOffset` | zero vectors | L44-L45 |
| `locomotionEnabledLayers` (LayerMask) | prefab | L47 |
| `wasLeftHandTouching`, `wasRightHandTouching` | false | L49-L50 |
| `disableMovement` | false | L52 |
Also public: `headCollider` (SphereCollider), `bodyCollider` (CapsuleCollider), `leftHandFollower`/`rightHandFollower` (the hand's physical position, an output), `leftHandTransform`/`rightHandTransform` (the tracked controllers, the input) (L11-L18).

Values the shipped prefab sets (from the .unitypackage, `Assets/Resources/GorillaPrefabs/Gorilla Rig.prefab` lines 439-452; the unitypackage is in the repo at the sha, the prefab inside it has no permalink): `velocityHistorySize 8`, `maxArmLength 1.5`, `unStickDistance 1`, `velocityLimit 0.4`, `maxJumpSpeed 6.5`, `jumpMultiplier 1.1`, `minimumRaycastDistance 0.05`, `defaultSlideFactor 0.03`, `defaultPrecision 0.995`, hand offsets 0. The rig's Rigidbody: mass 1, drag 0, gravity ON (lines 468-471); two colliders of radius 0.15 (head sphere, body capsule radius 0.15 height 0.5).

### 1.2 The per-frame algorithm (`Update`, [P#L107-L256](https://github.com/Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/Player.cs#L107-L256)); runs in `Update`, not fixed step, uses `Time.deltaTime`
Notation: head H = `headCollider` position; hand target T = tracked hand + offset, clamped; last = `lastHandPosition`.
0. **Body yaw** follows the head's yaw: `bodyCollider.eulerAngles = (0, head.yaw, 0)` ([L117](https://github.com/Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/Player.cs#L117)).
1. **Hand target**: `T = hand.position + hand.rotation * offset` ([L102-L105](https://github.com/Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/Player.cs#L102-L105)); if `|T - H| >= maxArmLength` then `T = H + (T-H).normalized * maxArmLength` ([L78-L100](https://github.com/Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/Player.cs#L78-L100)). The arm is a leash on the head.
2. **First pass, each hand** ([L121-L157](https://github.com/Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/Player.cs#L121-L157)): `move = T - last + down * 2 * 9.8 * dt * dt` (a small constant downward pull so a resting hand keeps pressing into the surface, [L121](https://github.com/Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/Player.cs#L121), [L141](https://github.com/Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/Player.cs#L141)). Run `IterativeCollisionSphereCast(last, 0.05, move, 0.995, out finalPos, singleHand=true)`. If it hits: the hand's "firstIteration" body offset is `last - T` when the hand was already touching last frame (the hand stays pinned where it first touched), else `finalPos - T` ([L126-L133](https://github.com/Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/Player.cs#L126-L133)); and `rigidbody.velocity = 0` ([L134](https://github.com/Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/Player.cs#L134), [L154](https://github.com/Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/Player.cs#L154)); hand marked colliding.
3. **Combine hands** ([L161-L169](https://github.com/Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/Player.cs#L161-L169)): if both hands are (or were) touching, body movement = average of the two offsets (a two-hand grab does not double the move); else the sum (one is zero).
4. **Head must not enter geometry** ([L173-L181](https://github.com/Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/Player.cs#L173-L181)): sphere-cast the head from its last position by `H + movement - lastHead` with the head's radius; if it hits, clip the move to the hit; then one extra raycast ("won't phase through geometry") and if it hits, cancel the move (`movement = lastHead - H`).
5. **Move the rig**: `transform.position += movement` ([L183-L186](https://github.com/Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/Player.cs#L183-L186)); `lastHeadPosition = H` ([L188](https://github.com/Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/Player.cs#L188)). The hands are children of the rig in VR, so this is how the body moves: the body moves opposite to the pulled hand, and the planted hand stays still in the world.
6. **Final hand position** ([L190-L216](https://github.com/Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/Player.cs#L190-L216)): cast again `T - last` (no gravity term, `singleHand` false only when both hands hold) and set `last = finalPos` if it hit (colliding true) else `last = T`.
7. **Velocity history** (`StoreVelocities`, [L366-L374](https://github.com/Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/Player.cs#L366-L374)): ring buffer of size `velocityHistorySize`; each frame `currentVelocity = (rig.position - lastPosition)/dt` and the running average is updated incrementally: `avg += (current - oldest) / size`.
8. **Push-off** ([L220-L233](https://github.com/Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/Player.cs#L220-L233)): every frame that ANY hand is colliding (and movement not disabled): if `|avg| > velocityLimit (0.4)`: if `|avg| * jumpMultiplier (1.1) > maxJumpSpeed (6.5)` then `velocity = avg.normalized * 6.5` else `velocity = 1.1 * avg`. There is no separate "release" event: velocity is zeroed (step 2) and rewritten each frame of contact; when the last hand lets go, the last written velocity stays on the Rigidbody and Unity's gravity does the flight. That is the slingshot.
9. **Unstick** ([L235-L249](https://github.com/Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/Player.cs#L235-L249)): a colliding hand lets go when `|T - last| > unStickDistance (1)` AND a sphere cast from the head toward T (radius `0.05 * 0.995`, length `|T-H| - 0.05`) hits nothing: `last = T`, colliding false. (If the arm is stretched past 1 m from where it is stuck and the straight line to the real hand is clear, the hand is torn free.)
10. **Outputs**: `follower.position = last` ([L251-L252](https://github.com/Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/Player.cs#L251-L252)); `wasTouching = colliding` ([L254-L255](https://github.com/Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/Player.cs#L254-L255)).

### 1.3 The collision helpers
- `CollisionsSphereCast` ([L304-L342](https://github.com/Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/Player.cs#L304-L342)): `SphereCast(start, r*precision, move, length |move| + r*(1-precision))`. On hit, `final = hit.point + hit.normal * r`; then a second cast of radius `r*precision^2` from start to `final`; if that hits, `final = start + dir * max(0, hitDistance - r*(1-precision^2))`; else a raycast guard, and if that hits `final = start`. If the sphere cast misses, a plain raycast of `|move| + r*precision*0.999` is a "no clipping through geometry" check (hit -> `final = start`). Returns hit or not.
- `IterativeCollisionSphereCast` ([L258-L302](https://github.com/Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/Player.cs#L258-L302)): cast 1 start -> target. On hit, remember `firstPosition`; read the hit collider's `Surface`; `slip = Surface ? Surface.slipPercentage : (singleHand ? 0.001 : defaultSlideFactor)` ([L271-L272](https://github.com/Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/Player.cs#L271-L272)) (the code reads `!singleHand ? defaultSlideFactor : 0.001f`); `slide = ProjectOnPlane(start + move - firstPosition, hit.normal) * slip` ([L273](https://github.com/Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/Player.cs#L273)); cast 2 from firstPosition along `slide` (precision^2); if it hits, return that point; else cast 3 from `firstPosition + slide` toward the true target (precision^3); if it hits return that; else back off to `firstPosition` ([L274-L291](https://github.com/Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/Player.cs#L274-L291)). If cast 1 missed, a smaller sphere (r*precision*0.66) lengthened by `0.34 r` is tried to catch hands that start already touching; if it hits, `end = start` and return true ([L292-L301](https://github.com/Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/Player.cs#L292-L301)).
- `Turn(degrees)` rotates the rig about the head and rotates the velocity history with it ([L356-L364](https://github.com/Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/Player.cs#L356-L364)).

### 1.4 The surface slip
`Surface : MonoBehaviour` has ONE field: `public float slipPercentage;` ([S#L5-L8](https://github.com/Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/Surface.cs#L5-L8)). Read from the hit collider in `IterativeCollisionSphereCast` ([P#L271-L273](https://github.com/Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/Player.cs#L271-L273)). It multiplies the part of the intended hand motion that lies along the surface plane, which the hand is allowed to slide: 0 = glued (sticky wall), larger = the hand slides along that surface and the body moves less. Without a Surface component a single hand slides 0.1% (0.001), a two-hand grab 3% (0.03). So "ice" and "velcro" surfaces are one number on the collider.

### 1.5 VR-specific versus what carries over
VR-specific: the tracked controllers are the input (`leftHandTransform`/`rightHandTransform`), the head collider is the anchor, hands are children of the rig, `Turn` for snap-turn, body yaw copied from head yaw. Carries over unchanged: the arm-length leash, hand pinned in the world while touching (`last - T` trick), averaging two hands, the tiny constant downward pull on the hand, the slip per surface, the 8-frame velocity average that is written to the body while in contact and kept on release, the speed cap and multiplier, the unstick rule. For a mouse/touch ape: the "controller" is a reach target (a pointer ray mapped to a point within `maxArmLength` of the shoulder); "pull" is the target moving back toward the body; the body moves by `-(delta of the planted hand)`.

### 1.6 Licence for our notice (exact)
```
MIT License

Copyright (c) 2021 Another-Axiom

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
(https://github.com/Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/LICENSE)

## 2. JoltPhysics.js calls the port needs

Pinned (proven-stack `examples/painted-ronin/vendor/*/STACK.lock.json`, and `node tools/stack.mjs list`): **three 0.187.0 · jolt-physics 1.1.1 (wasm-compat build) · Recast: @recast-navigation/core, generators, three, wasm all 0.44.0 · three.quarks 0.17.1 (+ quarks.core 0.17.1) · zzfx 1.4.0** (also howler 2.2.4, postprocessing 6.39.6, fastnoise-lite 1.1.1, n8ao 2.0.1). IDL line refs below are `JoltJS.idl` at tag 1.1.1: https://github.com/jrouwe/JoltPhysics.js/blob/1.1.1/JoltJS.idl . Every snippet was RUN against the pinned `jolt-physics.wasm-compat.js` by `research/jolt_calls_probe.mjs` (output quoted).

Setup the snippets share (the painted-ronin `src/physics.js` L9-L37 does the same: `ObjectLayerPairFilterTable`, `BroadPhaseLayerInterfaceTable`, `JoltInterface`):
```js
const nq = system.GetNarrowPhaseQuery();            // IDL L2664 PhysicsSystem; GetNarrowPhaseQuery
const bpf = new Jolt.DefaultBroadPhaseLayerFilter(jolt.GetObjectVsBroadPhaseLayerFilter(), LAYER_MOVING);
const olf = new Jolt.DefaultObjectLayerFilter(jolt.GetObjectLayerPairFilter(), LAYER_MOVING);
const bf = new Jolt.BodyFilter(), sf = new Jolt.ShapeFilter();   // make these ONCE, reuse
```
**(a) Sphere cast A to B, first hit** (IDL `NarrowPhaseQuery.CastShape` L2618, `RShapeCast` L739, `ShapeCastSettings` L2516, `CastShapeClosestHitCollisionCollector` L2577, `ShapeCastResult` L2528 implements `CollideShapeResult` L2120):
```js
const m = Jolt.RMat44.prototype.sTranslation(new Jolt.RVec3(A.x,A.y,A.z));            // L596
const cast = new Jolt.RShapeCast(sphere, new Jolt.Vec3(1,1,1), m, new Jolt.Vec3(B.x-A.x, B.y-A.y, B.z-A.z)); // direction = full displacement
const col = new Jolt.CastShapeClosestHitCollisionCollector(), st = new Jolt.ShapeCastSettings();
nq.CastShape(cast, st, new Jolt.RVec3(0,0,0), col, bpf, olf, bf, sf);   // baseOffset 0 => points are world space
if (col.HadHit()) { const h = col.mHit;  // h.mFraction (0..1 along A->B, sphere CENTRE), h.mContactPointOn2 (hit point on the wall),
  // h.mPenetrationAxis, h.mBodyID2, h.mSubShapeID2 }
```
Probe: sphere r 0.15 from x=0 to 5 vs a box face at x=2.5 gave `mFraction 0.47` (centre stops at 2.35), `mContactPointOn2 = (2.5,0,0)`. SURPRISE: `mPenetrationAxis` came back (0.15,0,0): NOT unit length, and it points INTO the wall. The surface normal is `-normalize(mPenetrationAxis)`, or ask `body.GetWorldSpaceSurfaceNormal(h.mSubShapeID2, h.mContactPointOn2)` (L1919) which returned the true (-1,0,0). The final hand position GorillaLocomotion wants (`point + normal * r`) = `A + (B-A)*mFraction`, i.e. `cast.GetPointOnRay(h.mFraction)` (RShapeCast L744-L745). The collector must be `Reset()` before reuse or make a new one.
**(b) Sphere overlap at a point** (IDL `NarrowPhaseQuery.CollideShape` L2616, `CollideShapeSettings` L2450, `CollideShapeAnyHitCollisionCollector` L2508, `CollideShapeClosestHit...` L2500):
```js
const c = new Jolt.CollideShapeAnyHitCollisionCollector(), cs = new Jolt.CollideShapeSettings();
nq.CollideShape(sphere, new Jolt.Vec3(1,1,1), Jolt.RMat44.prototype.sTranslation(new Jolt.RVec3(x,y,z)), cs, new Jolt.RVec3(0,0,0), c, bpf, olf, bf, sf);
c.HadHit(); c.mHit.mPenetrationDepth;   // probe: sphere r .15 at 2.6 vs face at 2.5 -> true, depth 0.25 (centre-to-face 0.1 inside + r)
```
**(c) Ray cast** (IDL `RRayCast` L695, `CastRayClosestHitCollisionCollector` L2363, `NarrowPhaseQuery.CastRay` L2614; the repo example `Examples/ray_cast.html` L97-L101 does exactly this):
```js
const ray = new Jolt.RRayCast(new Jolt.RVec3(ox,oy,oz), new Jolt.Vec3(dx,dy,dz));   // direction = length of the ray
const rc = new Jolt.CastRayClosestHitCollisionCollector();
nq.CastRay(ray, new Jolt.RayCastSettings(), rc, bpf, olf, bf, sf);
if (rc.HadHit()) { rc.mHit.mFraction; rc.mHit.mBodyID; ray.GetPointOnRay(rc.mHit.mFraction) }  // probe: 0.25 of a 10 m ray
```
**(d) Velocity, position, upright capsule** (IDL `BodyInterface.SetLinearVelocity` L1971, `SetPosition` L1963, `SetPositionRotationAndVelocity` L1978, `BodyCreationSettings.mAllowedDOFs` L2732, enum `EAllowedDOFs` L137):
```js
const cs = new Jolt.BodyCreationSettings(new Jolt.CapsuleShape(0.5, 0.4), new Jolt.RVec3(0,5,0), Jolt.Quat.prototype.sIdentity(), Jolt.EMotionType_Dynamic, LAYER_MOVING);
cs.mAllowedDOFs = Jolt.EAllowedDOFs_TranslationX | Jolt.EAllowedDOFs_TranslationY | Jolt.EAllowedDOFs_TranslationZ;  // no rotation at all
const body = bodies.CreateBody(cs); Jolt.destroy(cs); bodies.AddBody(body.GetID(), Jolt.EActivation_Activate);
bodies.SetLinearVelocity(body.GetID(), new Jolt.Vec3(vx,vy,vz));
bodies.SetPosition(body.GetID(), new Jolt.RVec3(x,y,z), Jolt.EActivation_Activate);
```
Probe: after SetAngularVelocity(3,3,3) and 30 steps the rotation was still exactly identity (0,0,0,1), dynamic, gravity applied (vy -4.84), `GetAllowedDOFs()` = 7. GOTCHA (measured): adding `cs.mOverrideMassProperties = EOverrideMassProperties_CalculateInertia` with locked DOFs made the body's position NaN; leave it at the default. A `CharacterVirtual` (painted-ronin `createCharacter`) is the other option but it walks; the ape's flight and hang want a plain dynamic body.
**(e) Per-body tag / slip** (IDL `BodyCreationSettings.mUserData` L2728, `mFriction` L2741; `Body.GetUserData/SetUserData` L1920-L1921, `Body.GetFriction/SetFriction` L1880-L1881, `BodyInterface.GetUserData` L2018):
```js
cs.mUserData = 7; cs.mFriction = 0.2;                          // at creation; user data is an unsigned 32-bit number, not an object
const b = system.GetBodyLockInterfaceNoLock().TryGetBody(h.mBodyID2);   // as ray_cast.html L100
b.GetUserData(); b.GetFriction();                              // probe: 7 and 0.2
```
Use `mUserData` as an index into our own table `SURFACE[id] = {slip, name}` (the Surface.cs analogue); Jolt friction (default combine sqrt(f1*f2)) stays for the body's own contacts. For per-triangle materials, `MeshShape` takes a `PhysicsMaterialList` and `TransformedShape/Body.GetMaterial(subShapeID)` (L781, L2020), heavier than needed.
**Memory gotchas** (README "Memory Management", https://github.com/jrouwe/JoltPhysics.js/blob/1.1.1/README.md#memory-management): everything made with `new Jolt.X` is leaked unless `Jolt.destroy(x)`; so create query temporaries (Vec3, RVec3, RMat44, collectors, filters) once and reuse with `.Set()`/`Reset()`; destroy `BodyCreationSettings` right after `CreateBody` (the body took the shape reference); a body is removed with `bodies.DestroyBody(id)`, never `Jolt.destroy`; ref-counted classes start at 0 (Shape, ShapeSettings, Ragdoll...). A returned by-value struct is ONE shared temporary: painted-ronin `src/ragdoll.js` L104-L105 (`Ragdoll.GetBodyID(i)` "returns GetBodyID(i) in ONE shared temporary ... keep a copy of each, never the returned object") and SKILL.md L71; the same applies to `col.mHit`, `GetPosition()` and `GetLinearVelocity()`: read the numbers out at once. Callbacks (`...JS` classes) receive raw pointers: `Jolt.wrapPointer(p, Jolt.Body)` as in ray_cast.html L56-L63.

## 3. Recast & Detour as the proven-stack vendors it (recast-navigation-js 0.44.0)

Files (read only): `~/Documents/proven-stack/examples/painted-ronin/src/navigation.js` (bake: `createNavigation`, L10-L26), `src/enemies.js` (crowd: `addAgent` L34, `crowd.update` L135, `requestMoveTarget` L161/L171, `findClosestPoint` L33, `teleport` L149), vendored libs in `vendor/recast/{core,generators,three,wasm}`. The recipe is ported from recast-navigation-js's own `example-crowd-fixed-stepping-with-interpolation.ts` (header of navigation.js).

Units: in the generator config `cs` and `ch` are metres per voxel, but `walkableHeight`, `walkableClimb`, `walkableRadius` are in VOXELS (painted-ronin divides: `walkableHeight: ceil(1.8/0.2)`, `walkableClimb: ceil(0.5/0.2)`, `walkableRadius: ceil(0.4/0.4)`). Defaults: `cs 0.2, ch 0.2, walkableSlopeAngle 60, walkableHeight 2, walkableClimb 2, walkableRadius 0.5, maxEdgeLen 12, maxSimplificationError 1.3, minRegionArea 8, mergeRegionArea 20, maxVertsPerPoly 6, detailSampleDist 6, detailSampleMaxError 1` (`vendor/recast/core/index.mjs` L2444-L2460).

**Minimal recipe, 40 m arena, one chaser (radius 0.9, height 2.6, step 0.4, slope 40 deg, no wall climbing):**
```js
import { init, NavMeshQuery, Crowd } from '@recast-navigation/core';
import { threeToSoloNavMesh, NavMeshHelper, CrowdHelper } from '@recast-navigation/three';
await init();                                                    // 1. wasm init, once
const cs = 0.3, ch = 0.2;
const { success, navMesh } = threeToSoloNavMesh(levelMeshes, {   // 2. bake from the level's own three.js meshes (world transforms applied)
  cs, ch,
  walkableSlopeAngle: 40,                       // steeper triangles (wall faces, box sides) are NOT walkable => nothing climbs walls
  walkableRadius: Math.ceil(0.9 / cs),          // 3 voxels: the mesh is eroded by the body radius
  walkableHeight: Math.ceil(2.6 / ch),          // 13
  walkableClimb:  Math.floor(0.4 / ch),         // 2 => steps up to 0.4 m (make stair risers 0.35 for margin)
});
if (!success) throw new Error('navmesh');
const query = new NavMeshQuery(navMesh);
const crowd = new Crowd(navMesh, { maxAgents: 2, maxAgentRadius: 0.9 });          // 3. one crowd
const p = query.findClosestPoint({ x, y, z }).point;
const agent = crowd.addAgent(p, { radius: 0.9, height: 2.6, maxSpeed: 5, maxAcceleration: 18,   // 4.
  collisionQueryRange: 2.7, pathOptimizationRange: 0, separationWeight: 0 });                   // defaults: radius .5 height 1 maxAccel 20 maxSpeed 6 range 2.5
agent.requestMoveTarget(query.findClosestPoint(player).point);                    // 5. re-issue every ~0.15-0.3 s (enemies.js L171 uses 0.15)
crowd.update(1/60, dtSeconds);               // each frame: fixed 1/60 steps with an accumulator (max 10); read agent.interpolatedPosition
```
Notes: the config goes through `generateSoloNavMesh` (`vendor/recast/generators/index.mjs` L277); painted-ronin uses `threeToTiledNavMesh` with `tileSize 48` for open terrain; a 40 m arena is small enough for solo. If the ape hangs on a wall out of reach, `findClosestPoint` snaps its position to the nearest walkable floor, which is the chaser's goal (a design call for the lead). Agents read: `agent.position()`, `.velocity()`, `.state()`, `.target()`, `.corners()` (the local path corridor's corner points, `core/index.mjs` L1562), `.teleport(p)` (knock-back), `.resetMoveTarget()`.

**Debug view** (`vendor/recast/three/index.mjs` L226 `CrowdHelper`, L290 `NavMeshHelper`):
```js
const navHelper = new NavMeshHelper(navMesh);        // orange transparent mesh of the walkable polygons; call .update() after rebuilding
const crowdHelper = new CrowdHelper(crowd);          // a red cylinder per agent (agent radius/height); call .update() each frame
scene.add(navHelper, crowdHelper);
// the corridor: not drawn by CrowdHelper; draw agent.corners() ourselves
const pts = [agent.position(), ...agent.corners()];  // plain {x,y,z} objects
line.geometry.setFromPoints(pts.map(q => new THREE.Vector3(q.x, q.y + 0.1, q.z)));
```
`DebugDrawer` (same file L10) draws Recast's intermediate stages (heightfield, contours, poly mesh) if `keepIntermediates` is true at bake; not needed for the clip.

## 4. Forma (mesh as code), as used in ep2_snipe

Read from `ep2_snipe/forma/FORMA_NOTES.md` (read only; tested 5 Dec 2026). Package `forma-3d@0.4.5`, no install hooks (`npm view forma-3d@0.4.5 scripts` = only `test` and `build:wasm`; `dependencies = {}`), installed with `--ignore-scripts`; its `package.json` pins `"forma-3d": "0.4.5"` and runs as WASM on Node 18+.
Our copy:
```bash
mkdir -p ~/Documents/Marketing/ContentFunnel/remake5/ep_monkey/forma/{assets,out} && cd ~/Documents/Marketing/ContentFunnel/remake5/ep_monkey/forma
npm init -y >/dev/null && npm install forma-3d@0.4.5 --save-exact --ignore-scripts
printf '#!/bin/zsh\nexec node "$(dirname $0)/node_modules/forma-3d/bin/forma.mjs" "$@"\n' > forma.sh && chmod +x forma.sh   # same wrapper as ep2_snipe/forma/forma.sh
./forma.sh spec                                   # the language, ~485 tokens; topics: --topic deform|curves|uv|remesh|scene, --gbnf
./forma.sh eval --strict --critique --scene --out out/ape.glb --render out/ape_forma_preview.png assets/ape.forma
```
Rules that bit last time (full list in FORMA_NOTES.md): `--help` is not a flag; always pass `--scene` (else only the last part exports); comments are `#` only; Z-up metres; `--scene` writes ONE FLAT list of nodes with vertices baked in world coordinates (a limb's node origin is 0,0,0), so re-pivot each limb in three.js (wrap in a Group at the joint, offset the mesh by -joint) before rotating; per-part flat colour only (no vertex colours, no textures); `extrude2d` polygons must be counter-clockwise; avoid `shell` and chained booleans; `--strict` rolls back non-watertight statements; its own render is a utilitarian 4-view, the real look is our three.js viewer; keep scripts inside the forma folder (issue #95: eval can read any path).
