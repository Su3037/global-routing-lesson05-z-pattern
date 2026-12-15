// The two "upstream" comparison views are independent rewrites. They must reproduce the outputs that small probes of
// the source course's own functions produced (docs/evidence/source-probes.json, executed against yongfu-li/eda-learning
// at 003bcd4). These views are never used for grading.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {legacyPython, legacyBrowser, route} from '../site/js/domain.js';

const P = JSON.parse(readFileSync(new URL('../docs/evidence/source-probes.json', import.meta.url)));
test('source Python z_route probes are reproduced', () => {
  assert.deepEqual(legacyPython([0, 0], [3, 1], 'HZ'), P.z_python['odd-midpoint']);
  assert.deepEqual(legacyPython([0, 0], [1, 2], 'HZ'), P.z_python['adjacent-column']);
  assert.deepEqual(legacyPython([0, 0], [3, 1], 'VH'), P.z_python['vertical-first']);
  assert.deepEqual(legacyPython([1, 1], [1, 1], 'HZ'), P.z_python['same-point']);
});
test('source browser zRoute probe is reproduced (Math.round midpoint)', () => {
  assert.deepEqual(legacyBrowser([0, 0], [3, 1]), P.js.zOdd.map(c => [c.i, c.j]));
});
test('the lesson model agrees with the source Python on floor and differs from the browser where the audit says', () => {
  const g = {nx: 6, ny: 4};
  assert.deepEqual(route({grid: g, a: [0, 0], b: [3, 1], pattern: 'HVH', policy: 'floor'}).path, P.z_python['odd-midpoint']);
  assert.deepEqual(route({grid: g, a: [0, 0], b: [3, 1], pattern: 'HVH', policy: 'round'}).path, P.js.zOdd.map(c => [c.i, c.j]));
  assert.deepEqual(route({grid: g, a: [0, 0], b: [3, 1], pattern: 'VHV'}).path, P.z_python['vertical-first']);
  assert.equal(route({grid: g, a: [0, 0], b: [1, 2], pattern: 'HVH'}).bends, 1);
});
