// HAND OVER FIST: THE LAYOUT (DESIGN section 3). The ONE table the ruin meshes, the Jolt colliders and the navmesh all read.
// Axes: x east, y up, z north, metres. Every entry is a collider box [min,max]. surface: 'grip' | 'slip' | 'mud'; slip 0..1 (1 = ice).
// Deviation from the table, geometry unchanged: the floor is split at the pit (floor z -20..0 + floorN z 3..20, pit between), so no two
// colliders overlap with different surfaces. faceSlip names a face (x-, x+, y-, y+, z-, z+) whose surface differs from the box's.
const B = (id, min, max, surface = 'grip', slip = 0, extra = {}) => ({ id, min, max, surface, slip, ...extra });
const boxes = [
  B('floor',  [-20, -1, -20], [20, 0, 0]),
  B('floorN', [-20, -1, 3],   [20, 0, 20]),
  B('pit',    [-20, -1, 0],   [20, 0, 3], 'mud', 0.5),
  B('rim_s',  [-21, 0, -21],  [21, 7, -20]), B('rim_n', [-21, 0, 20], [21, 7, 21]),
  B('rim_w',  [-21, 0, -20],  [-20, 7, 20]), B('rim_e', [20, 0, -20], [21, 7, 20]),
  B('terrace', [-20, 0, -8],  [20, 3, 0]),                       // WALL A is its z=-8 face
  B('platform', [-20, 0, 3],  [20, 3.6, 13]),
  B('temple', [-8, 0, 13],    [8, 9, 20], 'grip', 0, { faceSlip: { 'z-': { surface: 'slip', slip: 0.92 } } }),
];
// stairs: 9 steps north from y 0 to 3 along x 15..19, z -16..-8 (rise 1/3)
const stairs = { steps: [] };
for (let i = 0; i < 9; i++) stairs.steps.push(B('stair_' + i, [15, 0, -16 + i * 8 / 9], [19, +((i + 1) / 3).toFixed(4), -16 + (i + 1) * 8 / 9]));
// bridge (west end, x -19..-16): a 0.6 m slab over the pit whose top rises 3.0 -> 3.6 northwards, six 0.5 m steps of 0.1
const bridge = { steps: [] };
for (let i = 0; i < 6; i++) { const top = +(3.1 + i * 0.1).toFixed(3); bridge.steps.push(B('bridge_' + i, [-19, +(top - 0.6).toFixed(3), i * 0.5], [-16, top, (i + 1) * 0.5])); }
// pitstairs: from the bridge's east side down into the pit, x -16..-13, tops 3 -> 1/3 in 9 treads of 1/3 m, z 0..3
const pitstairs = { steps: [] };
for (let i = 0; i < 9; i++) pitstairs.steps.push(B('pitstair_' + i, [-16 + i / 3, 0, 0], [-16 + (i + 1) / 3, +(3 - i / 3).toFixed(4), 3]));
export const LAYOUT = {
  boxes: [...boxes, ...stairs.steps, ...bridge.steps, ...pitstairs.steps],
  column: { centre: [0, 6.6, 10], r: 0.7, h: 6.0, y0: 3.6, y1: 9.6, surface: 'grip' },       // centre is the middle of the cylinder
  stairs, bridge, pitstairs,
  spawns: { mo: [0.6, 0.6, -15], idol: [13.5, 0, -18.5] },
  shrine: { min: [-2, 9, 15], max: [2, 9.02, 18] },                                           // the win zone: a gold inlay flush with the temple top
  alcove: { min: [12, 0, -20], max: [15, 3.7, -18], dressingOnly: true },
};
