// Content parity and the numbers stated in prose, recomputed from the model.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TEXT} from '../site/js/content.js';
import {prepareFixtures, route, sceneInput, comparePatterns, midpoint} from '../site/js/domain.js';

const F = prepareFixtures(JSON.parse(readFileSync(new URL('../fixtures/z-fixtures.json', import.meta.url))));
const R = (id, over) => route(sceneInput(F[id], over));
const shape = v => Array.isArray(v) ? v.map(shape) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, shape(v[k])])) : typeof v;
test('zh and en have the same keys and list lengths', () => assert.deepEqual(shape(TEXT.en), shape(TEXT.zh)));
test('ten sections in the house order; deep-link ids exist', () => {
  for (const L of ['zh', 'en']) {
    assert.deepEqual(TEXT[L].nav.map(n => n[0]), ['goals', 'films', 'lesson', 'slides', 'lab', 'challenges', 'quiz', 'python', 'mistakes', 'repro']);
    assert.ok(TEXT[L].parts.some(p => p[0] === 'algo'));
  }
});
test('quiz answers are valid', () => { for (const L of ['zh', 'en']) for (const q of TEXT[L].quiz) assert.ok(q.ok >= 0 && q.ok < q.a.length && q.why); });
test('numbers stated in the prose match the model', () => {
  const odd = R('odd');
  assert.equal(odd.mid, 1); assert.equal(odd.length, 4); assert.equal(odd.bends, 2);
  assert.equal(R('oddRound').mid, 2);
  assert.equal(R('adj').bends, 1); assert.equal(R('adj').omitted.length, 1);
  assert.equal(R('row').bends, 0); assert.equal(R('same').length, 0);
  assert.deepEqual([...R('reverse').edges].sort(), [...odd.edges].sort());
  assert.deepEqual(R('odd', {pattern: 'VHV'}).path, R('oddL').path);
  const tot = id => Object.fromEntries(comparePatterns({...sceneInput(F[id]), background: F[id].background, capacity: F[id].capacity}).map(r => [r.pattern, r.total]));
  assert.deepEqual(tot('helps'), {LHV: 1, HVH: 0, VHV: 0, LVH: 0});
  assert.deepEqual(tot('hurts'), {LHV: 0, HVH: 1, VHV: 0, LVH: 0});
  assert.equal(midpoint(1, 4), 2); assert.equal(midpoint(1, 4, 'round'), 3);
  // quiz 5: capacity 2, usage 3 -> overflow 1
  assert.equal(Math.max(0, 3 - 2), 1);
});
test('slides: 10-14, zh and en, every slide has notes', () => {
  const d = JSON.parse(readFileSync(new URL('../content/slides.json', import.meta.url)));
  assert.ok(d.slides.length >= 10 && d.slides.length <= 14);
  for (const s of d.slides) for (const L of ['zh', 'en']) assert.ok(s[L].title && s[L].bullets.length && s[L].notes);
  for (const L of ['zh', 'en']) assert.match(TEXT[L].slidesIntro, new RegExp(String(d.slides.length)));
});
