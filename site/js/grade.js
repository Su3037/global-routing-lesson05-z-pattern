// Challenge definitions and grading. Grading recomputes everything with domain.js: paths are checked for adjacency,
// endpoints and bounds; lab challenges read the actual lab state (not click counts or display text).
import {route, sceneInput, checkPath, metrics, cellKey, usageMap} from './domain.js';

/** kind: 'answer' (fields only) or 'state' (set up with "Start in the lab", graded from the lab state). */
export const CHALLENGES = [
  {id: 'c1', category: 'predict', difficulty: 1, kind: 'answer', fields: ['mx', 'my', 'first'], radio: {first: ['H', 'V']}},
  {id: 'c2', category: 'compute', difficulty: 1, kind: 'answer', fields: ['path', 'len', 'bends']},
  {id: 'c3', category: 'diagnose', difficulty: 2, kind: 'answer', fields: ['floorMid', 'roundMid', 'cause'], radio: {cause: ['rounding', 'orientation', 'capacity']}},
  {id: 'c4', category: 'degenerate', difficulty: 2, kind: 'answer', fields: ['p1', 'p2', 'p3', 'p4'], radio: ['b2', 'b1', 'b0']},
  {id: 'c5', category: 'explain', difficulty: 2, kind: 'answer', fields: ['lenZ', 'lenL', 'colZ', 'colL']},
  {id: 'c6', category: 'repair', difficulty: 3, kind: 'state', fields: [], lab: {scene: 'repair', lock: ['pins', 'capacity', 'usage']}},
  {id: 'c7', category: 'obstacle', difficulty: 3, kind: 'answer', fields: ['hvh', 'vhv', 'any'], radio: {any: ['no', 'yes']}},
  {id: 'c8', category: 'transfer', difficulty: 3, kind: 'answer', fields: ['my', 'path', 'bends']},
];

export const parseNum = s => { const v = Number(String(s ?? '').trim()); return String(s ?? '').trim() !== '' && Number.isFinite(v) ? v : null; };
/** "(1,0) (2,0) …" or "1,0 2,0" or "[[1,0],[2,0]]" -> [[1,0],[2,0]]; null if unparsable. */
export function parseCells(s) {
  const nums = String(s ?? '').replace(/[，、；;]/g, ',').match(/-?\d+(\.\d+)?/g);
  if (!nums || nums.length % 2) return null;
  const out = [];
  for (let i = 0; i < nums.length; i += 2) out.push([Number(nums[i]), Number(nums[i + 1])]);
  return out;
}
const samePath = (p, q) => Array.isArray(p) && Array.isArray(q) && p.length === q.length && p.every((c, i) => cellKey(c) === cellKey(q[i]));

export function grade(id, {state = null, answers = {}, fixtures}) {
  const A = answers, checks = [];
  const add = (key, ok, got) => checks.push({key, ok: Boolean(ok), got});
  const R = (sc, over = {}) => route(sceneInput(fixtures[sc], over));
  if (id === 'c1') {
    add('mx', parseNum(A.mx) === R('diag', {pattern: 'HVH'}).mid, A.mx);
    add('my', parseNum(A.my) === R('diag', {pattern: 'VHV'}).mid, A.my);
    const v = R('diag', {pattern: 'VHV'}).path;
    add('first', A.first === (v[0][0] !== v[1][0] ? 'H' : 'V'));
  } else if (id === 'c2') {
    const s = fixtures.diag, ref = R('diag');
    const p = parseCells(A.path);
    const c = p ? checkPath(p, s) : {ok: false};
    add('legal', c.ok);
    add('path', c.ok && samePath(p, ref.path));
    add('len', parseNum(A.len) === ref.length, A.len);
    add('bends', parseNum(A.bends) === ref.bends, A.bends);
  } else if (id === 'c3') {
    add('floorMid', parseNum(A.floorMid) === R('diag').mid, A.floorMid);
    add('roundMid', parseNum(A.roundMid) === R('diag', {policy: 'round'}).mid, A.roundMid);
    add('cause', A.cause === 'rounding');
  } else if (id === 'c4') {
    const g = {nx: 8, ny: 8};
    const pairs = {p1: [[0, 0], [1, 2]], p2: [[0, 0], [3, 1]], p3: [[2, 1], [2, 4]], p4: [[3, 3], [3, 3]]};
    for (const [k, [a, b]] of Object.entries(pairs)) add(k, A[k] === `b${route({grid: g, a, b, pattern: 'HVH', policy: 'floor'}).bends}`);
  } else if (id === 'c5') {
    const z = R('odd', {pattern: 'HVH'}), l = R('odd', {pattern: 'LHV'});
    const vcol = p => { for (let i = 0; i + 1 < p.length; i++) if (p[i][0] === p[i + 1][0]) return p[i][0]; return null; };
    add('lenZ', parseNum(A.lenZ) === z.length, A.lenZ); add('lenL', parseNum(A.lenL) === l.length, A.lenL);
    add('colZ', parseNum(A.colZ) === vcol(z.path), A.colZ); add('colL', parseNum(A.colL) === vcol(l.path), A.colL);
  } else if (id === 'c6') {
    // fixed pins, capacity and background; any admissible pattern / rule whose total overflow is 0 passes
    const base = fixtures.repair;
    if (!state?.grid) { add('lab', false); return {pass: false, checks}; }
    const sameBg = JSON.stringify([...usageMap(state.background)].sort()) === JSON.stringify([...usageMap(base.background)].sort());
    add('pins', cellKey(state.a) === cellKey(base.a) && cellKey(state.b) === cellKey(base.b));
    add('capacity', state.capacity === base.capacity);
    add('background', sameBg);
    add('rule', state.policy !== 'custom');
    const r = route({grid: state.grid, a: state.a, b: state.b, pattern: state.pattern, policy: state.policy});
    const legal = r.ok && checkPath(r.path, {grid: state.grid, a: base.a, b: base.b}).ok;
    add('legal', legal);
    add('overflow', legal && metrics(r.edges, base.background, base.capacity, base.grid).total === 0, legal ? metrics(r.edges, base.background, base.capacity, base.grid).total : null);
    add('complete', state.step === null);
  } else if (id === 'c7') {
    const s = fixtures.wall;
    const first = p => p.find(c => s.blocked.some(b => b[0] === c[0] && b[1] === c[1])) ?? null;
    const h = parseCells(A.hvh), v = parseCells(A.vhv);
    add('hvh', h?.length === 1 && cellKey(h[0]) === cellKey(first(R('wall', {pattern: 'HVH'}).path)));
    add('vhv', v?.length === 1 && cellKey(v[0]) === cellKey(first(R('wall', {pattern: 'VHV'}).path)));
    const any = ['HVH', 'VHV', 'LHV', 'LVH'].some(p => !first(R('wall', {pattern: p}).path));
    add('any', A.any === (any ? 'yes' : 'no'));
  } else if (id === 'c8') {
    const s = fixtures.transfer, ref = R('transfer');
    const p = parseCells(A.path);
    const c = p ? checkPath(p, s) : {ok: false};
    add('my', parseNum(A.my) === ref.mid, A.my);
    add('legal', c.ok);
    add('path', c.ok && samePath(p, ref.path));
    add('bends', parseNum(A.bends) === ref.bends, A.bends);
  }
  return {pass: checks.length > 0 && checks.every(c => c.ok), checks};
}
