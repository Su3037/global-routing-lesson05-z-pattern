// The model: contract, hand-checked fixtures, degenerate cases, validation, metrics and the film/lab hand-off.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepareFixtures, route, sceneInput, midpoint, validateInput, pathToEdges, bendCount, checkPath, metrics, comparePatterns,
  edgeKey, gridEdges, partialAt, cellToGcell, usageMap} from '../site/js/domain.js';

const F = prepareFixtures(JSON.parse(readFileSync(new URL('../fixtures/z-fixtures.json', import.meta.url))));
const R = (id, over) => route(sceneInput(F[id], over));
const G = {nx: 8, ny: 8};

test('midpoint: floor is primary, round reproduces Math.round', () => {
  assert.equal(midpoint(0, 3), 1); assert.equal(midpoint(0, 3, 'round'), 2);
  assert.equal(midpoint(3, 0), 1); assert.equal(midpoint(0, 4), 2); assert.equal(midpoint(0, 4, 'round'), 2);
});
test('worked example (0,0) -> (3,1) HVH floor, by hand', () => {
  const r = R('odd');
  assert.deepEqual(r.path, [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1]]);
  assert.deepEqual(r.waypoints, [[0, 0], [1, 0], [1, 1], [3, 1]]);
  assert.deepEqual(r.edges, ['0,0|1,0', '1,0|1,1', '1,1|2,1', '2,1|3,1']);
  assert.equal(r.length, 4); assert.equal(r.bends, 2); assert.equal(r.mid, 1);
});
test('all four quadrants step with the right sign and keep length = Manhattan', () => {
  for (const [a, b] of [[[1, 1], [5, 4]], [[5, 4], [1, 1]], [[1, 4], [5, 1]], [[5, 1], [1, 4]]]) for (const pattern of ['HVH', 'VHV']) {
    const r = route({grid: G, a, b, pattern});
    assert.ok(checkPath(r.path, {grid: G, a, b}).ok);
    assert.equal(r.length, Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]));
    assert.equal(r.bends, 2);
  }
});
test('degenerate: adjacent columns gives one bend and one omitted piece; VHV on (0,0)->(3,1) equals L-HV', () => {
  const r = R('adj');
  assert.deepEqual(r.path, [[0, 0], [0, 1], [0, 2], [1, 2]]);
  assert.equal(r.bends, 1); assert.equal(r.omitted.length, 1); assert.equal(r.omitted[0].index, 0);
  assert.deepEqual(R('odd', {pattern: 'VHV'}).path, R('oddL').path);
  assert.equal(R('row').bends, 0); assert.equal(R('row').fallback, 'aligned'); assert.equal(R('row').mid, null);
  const s = R('same'); assert.deepEqual(s.path, [[1, 1]]); assert.deepEqual(s.edges, []); assert.equal(s.bends, 0); assert.ok(s.ok);
});
test('validation rejects bad input and never returns a path for it', () => {
  for (const inp of [{grid: G, a: [0, 0], b: [3, 1], pattern: 'HZ'}, {grid: G, a: [0, 0], b: [9, 1], pattern: 'HVH'}, {grid: G, a: [0.5, 0], b: [3, 1], pattern: 'HVH'},
    {grid: {nx: 0, ny: 3}, a: [0, 0], b: [0, 0], pattern: 'HVH'}, {grid: G, a: [0, 0], b: [3, 1], pattern: 'HVH', policy: 'ceil'}, {grid: G, a: [-1, 0], b: [3, 1], pattern: 'HVH'}]) {
    const v = validateInput(inp); assert.equal(v.ok, false, JSON.stringify(inp));
    const r = route(inp); assert.equal(r.ok, false); assert.equal(r.path, null);
  }
});
test('edges are canonical and undirected; bends are counted', () => {
  assert.equal(edgeKey([2, 0], [1, 0]), edgeKey([1, 0], [2, 0]));
  assert.deepEqual(pathToEdges([[1, 0], [0, 0]]), ['0,0|1,0']);
  assert.equal(bendCount([[0, 0], [1, 0], [2, 0]]), 0);
  assert.equal(bendCount([[0, 0], [0, 1], [1, 1], [1, 2]]), 2);
  assert.equal(gridEdges({nx: 3, ny: 2}).length, 3 * 1 + 2 * 2);
});
test('checkPath catches diagonal steps, jumps, repeats, wrong ends, out of bounds', () => {
  const s = {grid: {nx: 4, ny: 4}, a: [0, 0], b: [2, 1]};
  assert.equal(checkPath([[0, 0], [1, 1], [2, 1]], s).problems[0].code, 'diagonal');
  assert.equal(checkPath([[0, 0], [2, 0], [2, 1]], s).problems[0].code, 'jump');
  assert.equal(checkPath([[0, 0], [0, 0], [1, 0], [2, 0], [2, 1]], s).problems[0].code, 'repeat');
  assert.equal(checkPath([[0, 0], [1, 0], [2, 0]], s).problems[0].code, 'end');
  assert.ok(checkPath([[0, 0], [1, 0], [2, 0], [2, 1]], s).ok);
});
test('metrics: overflow per edge against a frozen background; helps and hurts fixtures', () => {
  const s = F.helps;
  const L = metrics(R('helps', {pattern: 'LHV'}).edges, s.background, s.capacity, s.grid);
  assert.equal(L.total, 1); assert.equal(L.added, 1); assert.deepEqual(L.routeHot, ['1,0|2,0']);
  const c = comparePatterns({...sceneInput(F.hurts), background: F.hurts.background, capacity: F.hurts.capacity});
  assert.deepEqual(c.map(r => r.total), [0, 1, 0, 0]);
  // the source example: background already overflows by 3
  const src = metrics([], F.source.background, F.source.capacity, F.source.grid);
  assert.equal(src.before, 3);
  assert.deepEqual(comparePatterns({...sceneInput(F.source), background: F.source.background, capacity: 2}).map(r => r.added), [3, 1, 3, 1]);
  assert.equal(usageMap(F.source.background).get('0,0|1,0'), 3);
});
test('physical -> GCell: floor division then clamp (tiny_gr)', () => {
  const g = F.source.physical.gcell;
  assert.deepEqual(cellToGcell(1, 1, g), [0, 0]); assert.deepEqual(cellToGcell(8, 5, g), [2, 1]);
  assert.deepEqual(cellToGcell(12, 8, g), [3, 1]); assert.deepEqual(cellToGcell(-1, 0, g), [0, 0]);
});
test('partial construction stays partial', () => {
  const r = R('odd');
  const p = partialAt(r, 3);
  assert.equal(p.complete, false); assert.ok(p.path.length < r.path.length);
  assert.ok(partialAt(r, 99).complete);
  assert.deepEqual(partialAt(r, 99).path, r.path);
});
test('trace lines follow the pseudocode', () => {
  assert.deepEqual(R('odd').trace.map(s => s.line), [1, 5, 6, 7, 8, 8, 10]);
  assert.deepEqual(R('adj').trace.map(s => s.line), [1, 5, 9, 7, 7, 8, 10]);
  assert.deepEqual(R('same').trace.map(s => s.line), [1, 2, 10]);
  assert.deepEqual(R('row').trace.map(s => s.line), [1, 3, 3, 3, 3, 10]);
});
