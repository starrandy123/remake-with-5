# Forma 0.4.5 notes (read from the package's own SKILL.md, llms.txt, `forma spec`, docs/reference/cli.md; tested 5 Dec 2026)

## Invocation (WASM, Node 18+, pinned, run only inside EP/forma/)
bin entries: `forma`, `forma-3d`, `forma-mcp`, `forma-3d-mcp` -> bin/forma.mjs / bin/forma-mcp.mjs. Not on PATH; we use the wrapper:
  `./forma.sh eval --strict --critique --scene --out out/x.glb --render out/x_forma_preview.png assets/x.forma`
  (forma.sh = `node node_modules/forma-3d/bin/forma.mjs "$@"`). `forma spec [--topic deform|curves|uv|remesh|scene] [--gbnf]` prints the language (~485 tokens).
Other flags: `--unit mm`, `--view quad|front|back|right|left|top|iso`, `--size 512`, `--draw blueprint.svg`. `--help` is NOT a flag (errors).
Cold eval of the 25-part rifle: ~50 ms. Output: `OK [ms] parts=N` then one line per part: `V F WT NM B g vol bbox size`, `tags:`.
Install: `npm view forma-3d@0.4.5 scripts` = only `test` and `build:wasm` (no install hooks), dependencies = {}; installed with --ignore-scripts.

## Syntax gotchas found by running it
- Comments are `#` only. `//` fails ("unexpected character"). Non-ASCII in comments can fail. Z-up, metres by default.
- Statement: `name = expr | op | op`. `_name` is a local helper, not exported. `def f(a, b=1) = expr`. `[expr for i in range(n)]`.
- Parts export under their variable name (node names = part names). Last-assigned part only exports WITHOUT `--scene`; always pass `--scene`.

## Primitives (spec): at=(x,y,z) | [list], z0=Z, rot=(rx,ry,rz)
box(sx,sy,sz) cyl(r,h,segs=32,axis=x|y|z) cone(r0,r1,h,segs,axis) sphere(r,segs) torus(R,r,segs) pipe(ro,ri,h)
revolve([(r,z)..],segs) extrude2d([(x,y)..],z0,z1,holes=) loft([(z,[(x,y)..])..],segs) sheet(...) gear(..) arc_tube(..) tube([(x,y,z)..],r=) thread(..) text3d("T",height,depth) sweep(profile,path) load("f.glb")
## Ops
add/cut(b, at=) intersect(b) mirror(axis) array(n,step) radial(n,r=,axis) shell(t,open_top) subsurf(levels,crease) bevel(edges,w,segs) extrude/inset(faces,..)
move(x,y,z) rot(rx,ry,rz) scale(sx,sy,sz) align on(base) align_z0 | smooth(angle) flat() unwrap() decimate(ratio) remesh(voxel_size) | deform("bend"|"twist"|"taper"|"curve"|"lattice") bezier/nurbs | group("a/b") inst(proto, at=[..], rot=[..])
Selectors: bevel edges `vertical|top_rim|bottom_rim|outer_rim|sharp|all`; faces `top|bottom|sides|all`.
Doc quote: "never guess integer edge indices".

## Materials
`mat("name", color=(r,g,b[,a]), metallic=, roughness=, alpha=, emissive=(r,g,b), emissive_strength=, transmission=, ior=, double_sided=)`.
Verified in the glb: one glTF material per distinct mat name (rifle: 7 for 25 parts), pbrMetallicRoughness baseColorFactor (sRGB input converted to linear), metallicFactor, roughnessFactor.
alpha<1 -> alphaMode BLEND (lens glass worked in three.js). Per-part flat colour only: no vertex colours (issue #65), no textures; `unwrap()` gives UVs.

## Scene export (`--scene`)
Verified: glb has ONE FLAT ROOT LIST of nodes, one node per part, `{mesh, name}` with NO transform: vertices are baked in world coordinates, so a leg's node origin is (0,0,0), not the hip. Names = variable names (three.js `getObjectByName('leg_fl')` works).
`group("body/legs")` is documented to make nested parent/child nodes (not tested; issue #68 says hierarchy was requested, spec says it exists).
For a walk cycle in three.js: re-pivot at load (wrap each leg in a Group positioned at the hip, offset the mesh by -hip), then rotate the group. Part names we use: leg_fl leg_fr leg_bl leg_br.

## --strict, --critique, render
--strict: rolls back any statement that is not watertight (`WT=ok NM=0`); printed as `ERR: line N: invariant violation on 'x': non-manifold result ... (auto-rolled back)`. --critique: appends lint + contact graph (printed nothing for our clean scenes). Render: `--render f.png` = Forma's own 4-view (F, R, T, ISO) 512px software render: utilitarian, flat, no real lighting. Real look = our three.js viewer.

## Real bugs and limits we hit
- `extrude2d` polygon must be COUNTER-CLOCKWISE or the result is non-manifold (my clockwise stock failed with WT=false).
- `bevel(sharp|all, w)` on a concave/notched extruded profile -> non-manifold, rolled back. Works: `bevel(vertical, w)` on the extrusion BEFORE rotating it (rounds the silhouette), and on boxes (`all`, `sharp`).
- `bevel(..., segs=2)` only smooth on "prism/rim edges"; else WARN and falls back to a 1-segment chamfer. A bevel width over the edge's room is silently clamped (WARN).
- `cut` slots through a cylinder works (brake) but the part becomes genus 3 (still watertight).
- `rot(90,0,0)` turns an (x,y)-profile into the (x,z) plane, so side profiles are extruded across y then rotated.
- sphere/cylinder tessellation is round (smooth-shaded), faceted toy look needs low `segs` (6-8) or loft with 8-gons.
- Boolean/shell bugs from TOOL.md (issues: self-intersecting patterns, batch cut non-manifold, shell dropping walls, bevel(all) order) NOT hit because we avoided shell and chained booleans; strict would roll back anyway.
- No animation, rigging, skinning, vertex colours, textures-from-image. Issue #95: eval can read any path -> keep scripts in this folder.
