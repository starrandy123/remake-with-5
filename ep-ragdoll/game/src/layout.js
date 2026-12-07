// DUMMY RUN layout: ONE file of numbers, read by both builders. Y up, metres, the stairs descend along +Z. (DESIGN section 6)
// Changes from DESIGN (each with its reason): see the CHANGED block at the bottom.
const Q = (k, d) => { const m = new RegExp('[?&]' + k + '=([-0-9.]+)').exec(typeof location !== 'undefined' ? location.search : ''); return m ? +m[1] : d; };   // ?name=value overrides, for tuning runs only
export const DECK = { x0: -3, x1: 3, z0: -5, z1: 0, top: 12 };
// the launch plate: hinged at its FRONT edge (z = hingeZ), the back edge swings up. top is 2 cm proud of the deck so the two never z-fight.
export const PLATE = { size: 1.6, cx: 0, cz: -1.6, top: 12.02, thick: 0.2, hingeZ: -0.8, upDeg: 60, upTime: 0.1, hold: 0.5, downTime: 1.0 };
export const BUTTON_POST = { x: 2.3, y: 12, z: -0.6 };
export const STEPS = { count: 11, run: 1.8, x0: -3, x1: 3, topOf: (i) => 11 - i, z0: (i) => 1.8 * i, z1: (i) => 1.8 * (i + 1) };
export const GROUND = { y: 0, plazaZ0: 19.8, plazaZ1: 30, half: 80 };
export const RAIL = { x: 3.2, h: 1.1, thick: 0.3, friction: Q('rf', 0.05) };
// the sweeper turns in a plane PARALLEL TO THE STAIRS (tilted atan(1/1.8) = 29 deg), lift above the mean tread plane: a flat bar cannot follow a 0.556 slope, a tilted one sweeps the same
// height above the treads everywhere. post = where its axis meets the mean tread plane (y = 11.17 - z / 1.8); parked along the stairs until the press, then spun up.
export const SWEEPER = { post: { x: 0, y: Q('spy', 11.17 - Q('sz', 8.6) / 1.8), z: Q('sz', 8.6) }, tiltDeg: Math.atan(1 / 1.8) * 180 / Math.PI, lift: Q('sl', 0.5), armLen: 5.6, armH: Q('sh', 0.6), armD: Q('sdp', 0.5), degPerSec: Q('sd', 170), parkDeg: Q('sp', 165), spinUp: Q('su', 0.6), spinFor: Q('sf', 3.0), stopDeg: 90 };   // spins from the press for spinFor s, then slows to a stop along the stairs (stopDeg), out of the body's way
// the hammer is a roller PARALLEL TO THE STAIRS like the sweeper: its pendulum hangs along the stairs' plane normal and swings across the stairs, so the drum keeps one height (hc) above the mean tread plane
// at z = hz (the drum's low point); pivot = that point + n * (hc + arm). Released when the pelvis, at its measured speed, is a quarter period from the low point (stage.js).
const _SL = Math.atan(1 / 1.8), _hz = Q('hz', 13.5), _arm = Q('hl', 5.0), _hc = Q('hc', 1.2), _by = 11.17 - _hz / 1.8;
export const HAMMER = { pivot: { x: 0, y: _by + Math.cos(_SL) * (_hc + _arm), z: _hz + Math.sin(_SL) * (_hc + _arm) }, hitZ: _hz + Math.sin(_SL) * _hc, tiltDeg: _SL * 180 / Math.PI, arm: _arm, headDia: Q('hd', 2.2), headLen: Q('hl2', 2.6), ampDeg: Q('ha', 50), period: Q('hp', 2.4), winch: 2.4, swings: 1.25, lead: Q('hlead', 0.15) };
export const POP = { cx: 0, cy: 0, cz: Q('pz', 22.4), size: Q('ps', 5.4), thick: 0.3, rise: 1.0, riseTime: 0.1 };
export const DUMMY_START = { x: 0, y: PLATE.top, z: -1.6, yaw: Math.PI - 0.42 };   // yaw: faces the deck's -z (the camera), 0.42 rad toward the button (+x): about 3/4 to the camera; the throw stays +z, so it goes over backwards
export const TIMING = { flinch: 0.35, hintAfter: 4 };
export const PHYS = { hz: 60, subSteps: 5 };
// CHANGED: SWEEPER moved from step 3 (0,8,6.3) to step 5 (0,6,9.9), armY 0.4 above the tread: the launched dummy flies over step 3 and lands on step 4-5, so the bar has to be where it lands; POP.cz 23 -> 21.8 and rise 0.6 -> 1.0 (the dummy comes to rest before 21.5 on the plaza; a 0.6 m rise gave no sky launch); RAIL.h 0.5 -> 1.1: the bar flung it over a 0.5 m rail onto the grass.
export const TREAD = { friction: Q('tf', 0.4), tiltDeg: Q('tilt', 24) };   // hidden tread colliders: friction >= 0.4 (a body skating on ice reads fake), tilted forward so a body still makes progress
