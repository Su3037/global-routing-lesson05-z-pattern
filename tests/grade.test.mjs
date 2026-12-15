// Grading tests: every challenge accepts its stated answer (and every alternative correct answer) and rejects
// common wrong answers.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepareFixtures, clone} from '../site/js/domain.js';
import {CHALLENGES, grade, parseCells} from '../site/js/grade.js';
import {TEXT} from '../site/js/content.js';

const F = prepareFixtures(JSON.parse(readFileSync(new URL('../fixtures/z-fixtures.json', import.meta.url))));
const g = (id, answers, state = null) => grade(id, {fixtures: F, answers, state});
const S = (over = {}) => { const s = F.repair; return {grid: clone(s.grid), a: clone(s.a), b: clone(s.b), pattern: 'LHV', policy: 'floor', capacity: s.capacity, background: clone(s.background), step: null, ...over}; };

test('every challenge has zh and en text, two hints, an answer and labels for its fields', () => {
  assert.equal(CHALLENGES.length, 8);
  assert.deepEqual(CHALLENGES.map(c => c.difficulty), [...CHALLENGES.map(c => c.difficulty)].sort());
  for (const ch of CHALLENGES) for (const L of ['zh', 'en']) {
    const c = TEXT[L].ch[ch.id];
    assert.ok(c.title && c.goal && c.prompt && c.answer && c.explain, `${L} ${ch.id}`);
    assert.equal(c.hints.length, 2);
    for (const f of ch.fields) assert.ok(c.labels[f], `${L} ${ch.id} label ${f}`);
    const radios = Array.isArray(ch.radio) ? ch.radio : Object.values(ch.radio ?? {}).flat();
    for (const v of radios) assert.ok(TEXT[L].opt[v], `${L} opt ${v}`);
  }
});
test('parseCells', () => {
  assert.deepEqual(parseCells('(1,0) (2,0)'), [[1, 0], [2, 0]]);
  assert.deepEqual(parseCells('[[1,0],[2,0]]'), [[1, 0], [2, 0]]);
  assert.deepEqual(parseCells('（1，0）、（2，0）'), [[1, 0], [2, 0]]);
  assert.equal(parseCells('1,0 2'), null);
});
test('c1 predict', () => {
  assert.ok(g('c1', {mx: '2', my: '1', first: 'V'}).pass);
  assert.ok(!g('c1', {mx: '3', my: '1', first: 'V'}).pass);
  assert.ok(!g('c1', {mx: '2', my: '1', first: 'H'}).pass);
});
test('c2 compute: exact path, a diagonal shortcut fails as illegal', () => {
  assert.ok(g('c2', {path: '(1,0) (2,0) (2,1) (2,2) (2,3) (3,3) (4,3)', len: '6', bends: '2'}).pass);
  const d = g('c2', {path: '(1,0) (2,1) (3,2) (4,3)', len: '3', bends: '0'});
  assert.ok(!d.pass); assert.equal(d.checks.find(c => c.key === 'legal').ok, false);
  assert.ok(!g('c2', {path: '(1,0) (2,0) (3,0) (3,1) (3,2) (3,3) (4,3)', len: '6', bends: '2'}).pass);
});
test('c3 diagnose', () => {
  assert.ok(g('c3', {floorMid: '2', roundMid: '3', cause: 'rounding'}).pass);
  assert.ok(!g('c3', {floorMid: '2', roundMid: '3', cause: 'orientation'}).pass);
});
test('c4 degenerate bends', () => {
  assert.ok(g('c4', {p1: 'b1', p2: 'b2', p3: 'b0', p4: 'b0'}).pass);
  assert.ok(!g('c4', {p1: 'b2', p2: 'b2', p3: 'b0', p4: 'b0'}).pass);
});
test('c5 explain', () => {
  assert.ok(g('c5', {lenZ: '4', lenL: '4', colZ: '1', colL: '3'}).pass);
  assert.ok(!g('c5', {lenZ: '4', lenL: '4', colZ: '2', colL: '3'}).pass);
});
test('c6 repair: both clean patterns pass under both rules; locked changes and partial routes fail', () => {
  for (const pattern of ['VHV', 'LVH']) for (const policy of ['floor', 'round']) assert.ok(g('c6', {}, S({pattern, policy})).pass, `${pattern} ${policy}`);
  assert.ok(!g('c6', {}, S()).pass);
  assert.ok(!g('c6', {}, S({pattern: 'HVH'})).pass);
  assert.ok(!g('c6', {}, S({capacity: 2})).pass, 'raising capacity is not a repair');
  assert.ok(!g('c6', {}, S({background: []})).pass, 'deleting background is not a repair');
  assert.ok(!g('c6', {}, S({pattern: 'VHV', step: 3})).pass, 'unfinished construction');
  assert.ok(!g('c6', {}, null).pass, 'must be done in the lab');
});
test('c7 obstacle', () => {
  assert.ok(g('c7', {hvh: '(3,1)', vhv: '(3,2)', any: 'no'}).pass);
  assert.ok(!g('c7', {hvh: '(3,1)', vhv: '(3,2)', any: 'yes'}).pass);
  assert.ok(!g('c7', {hvh: '(3,2)', vhv: '(3,2)', any: 'no'}).pass);
});
test('c8 transfer', () => {
  assert.ok(g('c8', {my: '2', path: '(5,4) (5,3) (5,2) (4,2) (3,2) (2,2) (1,2) (1,1) (1,0)', bends: '2'}).pass);
  assert.ok(!g('c8', {my: '2', path: '(5,4) (4,4) (3,4) (2,4) (1,4) (1,3) (1,2) (1,1) (1,0)', bends: '1'}).pass);
});
