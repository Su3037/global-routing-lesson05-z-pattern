// End-to-end browser checks on the built site (served under the Pages subpath).
//   node tests/browser.mjs
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {mkdirSync, writeFileSync} from 'node:fs';
import {startServer} from '../scripts/serve.mjs';
const require = createRequire(import.meta.url);
const {chromium} = require('playwright');

const bi = process.argv.indexOf('--base');
const srv = bi > 0 ? {url: process.argv[bi + 1], close: async () => {}} : await startServer({prefix: '/global-routing-lesson05-z-pattern/'});
const browser = await chromium.launch();
const results = [];
const check = async (name, fn) => { try { await fn(); results.push(['PASS', name]); } catch (e) { results.push(['FAIL', name, e.message]); } };
try {
  for (const [lang, width] of [['zh', 1440], ['en', 1024], ['zh', 390]]) {
    const page = await browser.newPage({viewport: {width, height: 900}});
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    page.on('response', r => { if (r.status() >= 400 && !/\.mp4$/.test(r.url())) errors.push(`HTTP ${r.status()} ${r.url()}`); });
    await page.goto(`${srv.url}?lang=${lang}`);
    await page.waitForFunction(() => window.appReady || window.appError, null, {timeout: 60000});
    await check(`${lang}@${width}: loads with no errors`, async () => { assert.equal(await page.evaluate(() => window.appError ?? null), null); assert.deepEqual(errors, []); });
    await check(`${lang}@${width}: ten sections in order`, async () => {
      assert.deepEqual(await page.$$eval('main > section', s => s.map(x => x.id)), ['goals', 'films', 'lesson', 'slides', 'lab', 'challenges', 'quiz', 'python', 'mistakes', 'repro']);
    });
    await check(`${lang}@${width}: no horizontal page overflow`, async () => {
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    });
    if (width !== 1440) { await page.close(); continue; }
    await check('lab: default scene routes and reports overflow from the model', async () => {
      const r = await page.evaluate(() => window.zLab.result());
      assert.ok(r.ok); assert.equal(r.length, 8); assert.equal(r.bends, 2); assert.equal(r.metrics.total, 3);
    });
    await check('lab: switching pattern recomputes and explains the edge difference', async () => {
      await page.evaluate(() => window.zLab.setPattern('VHV'));
      const r = await page.evaluate(() => window.zLab.result());
      assert.equal(r.metrics.total, 0);
      assert.ok((await page.textContent('#lab [data-k="why"]')).length > 10);
    });
    await check('lab: adjacent columns give one bend and an omitted piece', async () => {
      await page.evaluate(() => { window.zLab.setPattern('HVH'); window.zLab.setPin('b', [2, 4]); });
      const r = await page.evaluate(() => window.zLab.result());
      assert.equal(r.bends, 1); assert.equal(r.omitted.length, 1);
    });
    await check('lab: editing edge usage changes overflow; undo restores it', async () => {
      await page.evaluate(() => window.zLab.loadScene('helps'));
      assert.equal(await page.evaluate(() => window.zLab.result().metrics.total), 0);
      await page.evaluate(() => window.zLab.setUsage('1,0|1,1', 1));
      assert.equal(await page.evaluate(() => window.zLab.result().metrics.total), 1);
      await page.click('#lab [data-a="undo"]');
      assert.equal(await page.evaluate(() => window.zLab.result().metrics.total), 0);
    });
    await check('lab: stepping shows a partial route and highlights a pseudocode line', async () => {
      await page.evaluate(() => { window.zLab.loadScene('odd'); window.zLab.step(); window.zLab.step(); window.zLab.step(); });
      const r = await page.evaluate(() => window.zLab.result());
      assert.equal(r.partial, true); assert.ok(r.partialPath.length < r.path.length);
      assert.ok(await page.$('#lab [data-k="code"] .hl'));
    });
    await check('lab: the wall is reported as blocked, not detoured', async () => {
      await page.evaluate(() => window.zLab.loadScene('wall'));
      const r = await page.evaluate(() => window.zLab.result());
      assert.ok(r.hits.length > 0); assert.equal(r.length, 8);
    });
    await check('challenge c6: repair graded from the lab state', async () => {
      await page.click('#c6 [data-a="start"]');
      await page.evaluate(() => window.zLab.setPattern('VHV'));
      await page.click('#c6 button[type="submit"]');
      assert.match(await page.textContent('#c6 [data-k="result"]'), /通过|Passed/);
    });
    await check('challenge c2: a diagonal shortcut is rejected', async () => {
      await page.fill('#c2 [name="c2-path"]', '(1,0) (2,1) (3,2) (4,3)'); await page.fill('#c2 [name="c2-len"]', '3'); await page.fill('#c2 [name="c2-bends"]', '0');
      await page.click('#c2 button[type="submit"]');
      assert.match(await page.textContent('#c2 [data-k="result"]'), /✗/);
    });
    await check('film checkpoint: stops at the question, resumes only after a correct answer', async () => {
      const st = await page.evaluate(async () => {
        localStorage.removeItem('zr05-ckpt');
        const P = window.zPlayer; P.checkpoints.reset(); P.checkpoints.setEnabled(true); await P.load('concise', 'zh');
        const clock = await fetch('data/films/concise.clock.zh.json').then(r => r.json());
        const seg = clock.segments.find(s => s.id === 'k05');
        await new Promise(r => { P.video.addEventListener('seeked', r, {once: true}); P.video.currentTime = seg.start + 1; setTimeout(r, 3000); });
        await new Promise(r => setTimeout(r, 400));
        return {active: P.checkpoints.active?.id, paused: P.video.paused};
      });
      assert.deepEqual(st, {active: 'mid', paused: true});
      assert.ok(await page.isVisible('.ckpt-card'));
      assert.ok(await page.isVisible('.try-panel .try-svg'));
      const ans = await page.evaluate(() => window.zPlayer.checkpoints.points().find(p => p.id === 'mid').answer);
      await page.click(`.ckpt [data-opt="${ans === 0 ? 1 : 0}"]`);
      assert.ok(!(await page.isVisible('.ckpt [data-ck-a="go"]')), 'no continue after a wrong answer');
      assert.match(await page.textContent('.ckpt-fb'), /还不对/);
      await page.click(`.ckpt [data-opt="${ans}"]`);
      assert.ok(await page.isVisible('.ckpt [data-ck-a="go"]'));
      await page.click('.ckpt [data-ck-a="go"]');
      await page.waitForTimeout(300);
      assert.equal(await page.evaluate(() => window.zPlayer.checkpoints.active), null);
      // jumping past the next unanswered question returns to it
      const next = await page.evaluate(async () => {
        const P = window.zPlayer; P.video.pause();
        await new Promise(r => { P.video.addEventListener('seeked', r, {once: true}); P.video.currentTime = P.video.duration - 2; setTimeout(r, 3000); });
        await new Promise(r => setTimeout(r, 400));
        return P.checkpoints.active?.id;
      });
      assert.equal(next, 'diff');
      await page.evaluate(() => window.zPlayer.checkpoints.setEnabled(false));
    });
    await check('film: try this frame hands the exact frame to the lab, and back returns', async () => {
      const ok = await page.evaluate(async () => {
        const P = window.zPlayer; await P.load('concise', 'zh');
        const clock = await fetch('data/films/concise.clock.zh.json').then(r => r.json());
        const seg = clock.segments.find(s => s.id === 'k05');
        await new Promise(r => { P.video.addEventListener('seeked', r, {once: true}); P.video.currentTime = seg.start + 1; setTimeout(r, 3000); });
        return P.current().state.cueId;
      });
      assert.equal(ok, 'k05');
      await page.click('#films [data-a="try"]');
      assert.ok(await page.isVisible('#lab [data-k="banner"]'));
      await page.click('#lab [data-a="back"]');
      await page.waitForTimeout(400);
      assert.ok(Math.abs(await page.evaluate(() => window.zPlayer.video.currentTime) - (await page.evaluate(async () => (await fetch('data/films/concise.clock.zh.json').then(r => r.json())).segments.find(s => s.id === 'k05').start + 1))) < 0.2);
    });
    await check('language switch keeps the lab state', async () => {
      await page.evaluate(() => { window.zLab.loadScene('transfer'); window.zLab.setPolicy('round'); });
      await page.click('.lang-switch a');
      await page.waitForFunction(() => window.appReady, null, {timeout: 60000});
      assert.equal(await page.evaluate(() => document.documentElement.lang), 'en');
      const st = await page.evaluate(() => window.zLab.getState());
      assert.equal(st.scene, 'transfer'); assert.equal(st.policy, 'round');
    });
    await page.close();
  }
} finally { await browser.close(); await srv.close(); }
for (const r of results) console.log(r.join('  '));
mkdirSync('build', {recursive: true});
writeFileSync('build/browser-report.json', JSON.stringify({base: srv.url, when: new Date().toISOString(), results: results.map(([status, name, detail]) => ({status, name, detail}))}, null, 1));
if (results.some(r => r[0] === 'FAIL')) process.exit(1);
