// node tools/prove.mjs --prove : for EACH wall, copy sim/ vendor/ tests/ to a temp dir, apply the wall's PLANTED DEFECT as a real source edit on
// the copy, run the wall against the copy (must go RED, by a failing test, not by a crash), then against the real tree (must be GREEN).
// One JSON line per wall into reel/capture/C6_prove.jsonl. Exit 1 if any plant stays green or any real wall is not green.
// node tools/prove.mjs --card : regenerate REQUIREMENTS.md from the same table.
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, writeFileSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { WALLS } from './walls.mjs';

const EP = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(EP, 'reel', 'capture', 'C6_prove.jsonl');

function runWall(root, w) {
  const r = spawnSync(process.execPath, ['--test', `--test-name-pattern=${w.pattern}`, join(root, w.file)], { cwd: root, encoding: 'utf8', timeout: 120000 });
  const out = (r.stdout || '') + (r.stderr || '');
  const num = (k) => Number((out.match(new RegExp(`ℹ ${k} (\\d+)`)) || [0, 0])[1]);
  const pass = num('pass'), fail = num('fail');
  let msg = '';
  const i = out.indexOf('failing tests:');
  if (i >= 0) msg = out.slice(i + 14).split('\n').map((s) => s.trim()).filter((s) => s && !/^at /.test(s) && !/^test at /.test(s)).slice(0, 3).join(' | ');
  return { exit: r.status, pass, fail, msg: msg.slice(0, 320), crashed: /SyntaxError|Cannot find module|ERR_MODULE_NOT_FOUND/.test(out) };
}

function plantedCopy(plant) {
  const tmp = mkdtempSync(join(tmpdir(), 'ep_clash_prove_'));
  for (const d of ['sim', 'vendor', 'tests']) cpSync(join(EP, d), join(tmp, d), { recursive: true });
  const f = join(tmp, plant.file);
  const src = readFileSync(f, 'utf8');
  const n = src.split(plant.find).length - 1;
  if (n !== 1) { rmSync(tmp, { recursive: true, force: true }); throw new Error(`plant anchor for "${plant.desc}" matches ${n} times in ${plant.file} (must be exactly 1)`); }
  writeFileSync(f, src.replace(plant.find, () => plant.replace));
  return tmp;
}

function prove() {
  mkdirSync(dirname(OUT), { recursive: true });
  const lines = [];
  let bad = 0;
  for (const w of WALLS) {
    const reds = [];
    for (const p of w.plants) {
      const tmp = plantedCopy(p);
      const red = runWall(tmp, w);
      rmSync(tmp, { recursive: true, force: true });
      const isRed = red.fail >= 1 && red.exit !== 0 && !red.crashed;
      reds.push({ plant: `${p.desc} (${p.file})`, red: { pass: !isRed ? true : false, msg: red.msg, failed: red.fail, passedTests: red.pass }, wentRed: isRed });
      if (!isRed) { bad++; console.error(`${w.wall}: PLANT "${p.desc}" DID NOT GO RED (fail=${red.fail} crashed=${red.crashed})`); }
    }
    const g = runWall(EP, w);
    const isGreen = g.exit === 0 && g.fail === 0 && g.pass >= 1;
    if (!isGreen) { bad++; console.error(`${w.wall}: REAL WALL NOT GREEN: ${g.msg}`); }
    const line = { wall: w.wall, words: w.words, plant: reds[0].plant, red: { pass: false, msg: reds[0].red.msg }, green: { pass: isGreen, tests: g.pass },
      extra_plants: reds.slice(1).map((r) => ({ plant: r.plant, red: { pass: false, msg: r.red.msg }, wentRed: r.wentRed })), all_plants_red: reds.every((r) => r.wentRed), ts: new Date().toISOString() };
    if (!reds[0].wentRed) line.red.pass = true;
    lines.push(JSON.stringify(line));
    console.log(`${w.wall.padEnd(4)} red:${reds.map((r) => (r.wentRed ? 'FAIL(ok)' : 'STAYED GREEN')).join(',')}  green:${isGreen ? 'PASS' : 'FAIL'} (${g.pass} tests)  plant: ${reds[0].plant}`);
  }
  writeFileSync(OUT, lines.join('\n') + '\n');
  console.log(bad ? `PROVE FAILED: ${bad} problem(s)` : `PROVE OK: ${WALLS.length} walls, every plant red, every real wall green -> ${OUT}`);
  process.exit(bad ? 1 : 0);
}

function card() {
  const head = `# Stiltwater Raid - the requirements (what each wall says, in reel-card words)

One card per wall. Each is a test (\`tests/\`), proven RED with a planted defect and then GREEN by \`node tools/prove.mjs --prove\`
(the log is \`reel/capture/C6_prove.jsonl\`). Source: FEAS = scout/2026-12-07_remake5_clash/FEASIBILITY.md, DESIGN = DESIGN.md.
Generated from tools/walls.mjs (the one table): edit there, then \`node tools/prove.mjs --card\`.
Not yet built by this builder (wave 2/3): A1 asset census, C1 clean room, P1 phone weigh, G1 boot signal, G2 TAP TO START, G3 no HUD over HUD.

`;
  const body = WALLS.map((w) => `## ${w.wall} - "${w.words}"
- Check: \`${w.check}\`
- Source: ${w.source}
- Planted defect(s) that must turn it red: ${w.plants.map((p) => p.desc).join('; ')}
`).join('\n');
  writeFileSync(join(EP, 'REQUIREMENTS.md'), head + body);
  console.log('REQUIREMENTS.md written');
}

if (process.argv.includes('--card')) card();
else if (process.argv.includes('--prove')) prove();
else { console.error('usage: prove.mjs --prove | --card'); process.exit(2); }
