// Seeded cross-language and metamorphic checks. The JS model (domain.js) and the Python reference
// (exercises/python/reference/z_reference.py) were written separately; they must agree on 400 random inputs.
// Metamorphic: reversing a and b keeps the edge set (floor and round are symmetric in u + v); mirroring the grid
// keeps length and bends; length always equals the Manhattan distance; bends <= 2.
import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {route, metrics, edgeCells, usageMap} from '../site/js/domain.js';

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32); }
const r = rng(20261215);
const R = n => Math.floor(r() * n);
const PATS = ['HVH', 'VHV', 'LHV', 'LVH'];
const cases = Array.from({length: 400}, (_, i) => {
  const nx = 1 + R(12), ny = 1 + R(10);
  const a = [R(nx), R(ny)], b = i % 9 === 0 ? [...a] : [R(nx), R(ny)];
  const background = [];
  for (let k = 0; k < R(12); k++) {
    const x = R(nx), y = R(ny), h = r() < 0.5;
    const q = h ? [x + 1, y] : [x, y + 1];
    if (q[0] < nx && q[1] < ny) background.push({edge: [[x, y], q], usage: 1 + R(3)});
  }
  return {grid: {nx, ny}, a, b, pattern: PATS[i % 4], policy: i % 3 === 0 ? 'round' : 'floor', capacity: 1 + R(2), background};
});

test('JS model and Python reference agree on 400 seeded inputs (paths and metrics)', () => {
  const py = `
import json, sys
sys.path.insert(0, 'exercises/python/reference')
import z_reference as m
out = []
for c in json.load(sys.stdin):
    a, b = tuple(c['a']), tuple(c['b'])
    p = m.z_route(a, b, c['pattern'], c['policy']) if c['pattern'] in ('HVH', 'VHV') else m.l_route(a, b, c['pattern'][1:])
    bg = {}
    for u in c['background']:
        k = m.edge_key(tuple(u['edge'][0]), tuple(u['edge'][1]))
        bg[k] = bg.get(k, 0) + u['usage']
    out.append({'path': [list(q) for q in p], 'm': m.route_metrics(p, bg, c['capacity'], (c['grid']['nx'], c['grid']['ny']))})
print(json.dumps(out))`;
  const res = spawnSync('python3', ['-c', py], {input: JSON.stringify(cases), encoding: 'utf8', maxBuffer: 1 << 26});
  assert.equal(res.status, 0, res.stderr);
  const P = JSON.parse(res.stdout);
  cases.forEach((c, i) => {
    const j = route(c);
    assert.ok(j.ok, `valid ${i}`);
    assert.deepEqual(P[i].path, j.path, `path ${i} ${JSON.stringify(c)}`);
    const m = metrics(j.edges, c.background, c.capacity, c.grid);
    assert.deepEqual(P[i].m, {length: j.length, bends: j.bends, total: m.total, max: m.max, count: m.count}, `metrics ${i}`);
  });
});

test('metamorphic: length = Manhattan, bends <= 2, unit steps, path stays in the bounding box', () => {
  for (const c of cases) {
    const j = route(c);
    assert.equal(j.length, Math.abs(c.a[0] - c.b[0]) + Math.abs(c.a[1] - c.b[1]));
    assert.ok(j.bends <= 2);
    assert.equal(j.path.length, j.length + 1);
    for (const [x, y] of j.path) {
      assert.ok(x >= Math.min(c.a[0], c.b[0]) && x <= Math.max(c.a[0], c.b[0]));
      assert.ok(y >= Math.min(c.a[1], c.b[1]) && y <= Math.max(c.a[1], c.b[1]));
    }
  }
});

test('metamorphic: reversing a and b keeps the edge set (Z patterns, both rules)', () => {
  for (const c of cases.filter(c => c.pattern === 'HVH' || c.pattern === 'VHV')) {
    const f = route(c), g = route({...c, a: c.b, b: c.a});
    assert.deepEqual([...f.edges].sort(), [...g.edges].sort(), JSON.stringify(c));
  }
});

test('metamorphic: the frozen background is not changed by evaluating a route', () => {
  for (const c of cases.slice(0, 50)) {
    const before = JSON.stringify([...usageMap(c.background)]);
    metrics(route(c).edges, c.background, c.capacity, c.grid);
    assert.equal(JSON.stringify([...usageMap(c.background)]), before);
    for (const k of route(c).edges) assert.equal(edgeCells(k).length, 2);
  }
});
