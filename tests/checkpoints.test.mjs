// Checkpoint data, and the answers recomputed with the domain code (never hard-coded twice).
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepareFixtures} from '../site/js/domain.js';
import {CHECKPOINTS, checkAnswer} from '../site/js/tryit.js';

const F = prepareFixtures(JSON.parse(readFileSync(new URL('../site/data/fixtures.json', import.meta.url))));
test('checkpoints: 2-4 per film, every question sits at a real cue, is bilingual and has a valid answer', () => {
  for (const [film, list] of Object.entries(CHECKPOINTS)) {
    assert.ok(list.length >= 2 && list.length <= 4, film);
    const script = JSON.parse(readFileSync(new URL(`../site/data/films/${film}.json`, import.meta.url)));
    const ids = script.cues.map(c => c.id);
    const seen = new Set();
    let last = -1;
    for (const c of list) {
      assert.ok(ids.includes(c.after), `${film}.${c.id}: cue ${c.after}`);
      assert.ok(ids.indexOf(c.after) > last, `${film}.${c.id}: in film order`); last = ids.indexOf(c.after);
      assert.ok(ids.indexOf(c.after) < ids.length - 1, `${film}.${c.id}: not after the last cue`);
      assert.ok(!seen.has(c.id)); seen.add(c.id);
      assert.ok(Number.isInteger(c.answer) && c.answer >= 0 && c.answer < c.options.length);
      assert.ok(c.options.length >= 2 && c.options.length <= 4);
      for (const t of [c.q, c.short, c.explain, c.try.title, ...c.options, ...(c.hints ?? []).filter(Boolean)]) assert.ok(t.zh && t.en, `${film}.${c.id}: bilingual`);
      assert.ok(!/teacher|老师|作业|assignment/i.test(JSON.stringify(c)));
    }
  }
});
test('checkpoints: the stated answer is what the model computes', () => {
  for (const [film, list] of Object.entries(CHECKPOINTS)) for (const c of list) assert.equal(checkAnswer(c, F), c.answer, `${film}.${c.id}`);
});
