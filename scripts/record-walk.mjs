// Record the lab walkthrough: drive the real page with Playwright and save one screenshot per step, with the
// pointer position at that moment. The film (scene "walk" in site/js/timeline.js) draws these screenshots, a
// cursor gliding between the recorded positions, and a click ring, so the walkthrough shows the actual site.
//   node scripts/record-walk.mjs            -> site/data/walk/<lang>.json + site/data/walk/<lang>-wNN-K.jpg
// Shots record only what the page really showed; nothing is painted in afterwards.
import {createRequire} from 'node:module';
import {mkdirSync, writeFileSync, readdirSync, rmSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {startServer} from './serve.mjs';

const require = createRequire(import.meta.url);
const {chromium} = require('playwright');
const ROOT = fileURLToPath(new URL('../', import.meta.url));
const OUT = join(ROOT, 'site/data/walk');
const VIEW = {w: 1440, h: 810};
const FOCUS_MIN = 760;
const REF_PY = readFileSync(join(ROOT, 'exercises/python/reference/' + readdirSync(join(ROOT, 'exercises/python/reference')).find(f => f.endsWith('.py'))), 'utf8');

async function record(browser, url, lang) {
  const ctx = await browser.newContext({viewport: {width: VIEW.w, height: VIEW.h}, deviceScaleFactor: 2, reducedMotion: 'reduce', locale: lang === 'zh' ? 'zh-CN' : 'en-US'});
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(`${url}?lang=${lang}`);
  await page.waitForFunction(() => window.appReady === true || window.appError, null, {timeout: 30000});
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({content: '*{caret-color:transparent!important} .skip{display:none} html{scroll-behavior:auto!important}'});
  const shots = {};
  let cursor = [VIEW.w / 2, VIEW.h / 2];
  const center = async sel => {
    let b = await page.locator(sel).first().boundingBox();
    if (b && (b.y + b.height > VIEW.h - 10 || b.y < 120)) { await page.evaluate(s => window.scrollBy(0, document.querySelector(s).getBoundingClientRect().top - 420), sel); await page.waitForTimeout(120); b = await page.locator(sel).first().boundingBox(); }
    if (!b) throw new Error(`no box for ${sel}`);
    const c = [b.x + b.width / 2, b.y + b.height / 2];
    if (c[0] < 0 || c[1] < 0 || c[0] > VIEW.w || c[1] > VIEW.h) throw new Error(`${sel} is off screen at ${c}`);
    return c;
  };
  const top = async (sel, offset = 132) => { await page.evaluate(([s, o]) => { const el = document.querySelector(s); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - o); }, [sel, offset]); await page.waitForTimeout(120); };
  // focus: the part of the page the film zooms into (union of the named elements and the pointer, 16:9, at least
  // FOCUS_MIN wide so the zoom stays below about 1.9x). The screenshot itself is always the whole viewport.
  const focusOf = async sels => {
    const boxes = [];
    for (const sel of sels) { const b = await page.locator(sel).first().boundingBox().catch(() => null); if (b) boxes.push(b); }
    boxes.push({x: cursor[0] - 40, y: cursor[1] - 40, width: 80, height: 80});
    const x0 = Math.max(0, Math.min(...boxes.map(b => b.x)) - 28), y0 = Math.max(0, Math.min(...boxes.map(b => b.y)) - 28);
    const x1 = Math.min(VIEW.w, Math.max(...boxes.map(b => b.x + b.width)) + 28), y1 = Math.min(VIEW.h, Math.max(...boxes.map(b => b.y + b.height)) + 28);
    const w = Math.min(VIEW.w, Math.max(FOCUS_MIN, x1 - x0, (y1 - y0) * VIEW.w / VIEW.h)), h = w * VIEW.h / VIEW.w;
    const fx = Math.min(VIEW.w - w, Math.max(0, (x0 + x1) / 2 - w / 2)), fy = Math.min(VIEW.h - h, Math.max(0, (y0 + y1) / 2 - h / 2));
    return [fx, fy, w, h].map(v => Math.round(v));
  };
  const shot = async (cue, at, {click = false, focus = []} = {}) => {
    await page.waitForTimeout(150);
    (shots[cue] ??= []);
    const k = shots[cue].length;
    const name = `${lang}-${cue}-${k}.jpg`;
    await page.screenshot({path: join(OUT, name), type: 'jpeg', quality: 84});
    shots[cue].push({img: `data/walk/${name}`, at, cursor: cursor.map(v => Math.round(v)), click, focus: await focusOf(focus)});
  };
  const point = async (sel, {clickIt = true} = {}) => { cursor = await center(sel); await page.mouse.move(...cursor); if (clickIt) await page.mouse.click(...cursor); };
  const side = async () => top('#lab .lab-controls', 126);
  const board = ['#lab .lab-board'];

  // w01: the lab opens on the 8 x 6 scene with background usage / capacity on the edges
  await side();
  cursor = await center('#lab .lab-total'); await page.mouse.move(...cursor);
  await shot('w01', 0, {focus: ['#lab .lab-board', '#lab .lab-total']});
  // w02: pattern HVH and the floor rule; the middle column is marked
  await point('#lab input[name="lab-pat"][value="VHV"]'); await shot('w02', 0.08, {click: true, focus: ['#lab .lab-controls', ...board]});
  await point('#lab input[name="lab-pat"][value="HVH"]'); await shot('w02', 0.4, {click: true, focus: ['#lab .lab-controls', ...board]});
  cursor = await center('#lab [data-k="policy"]'); await page.mouse.move(...cursor); await page.selectOption('#lab [data-k="policy"]', 'floor');
  await shot('w02', 0.7, {focus: ['#lab .lab-controls', ...board]});
  // w03: restart and step: one unit edge per step, the pseudocode line is highlighted
  await point('#lab [data-a="restart"]'); await shot('w03', 0.05, {click: true, focus: ['#lab .lab-code', '#lab [data-a="restart"]']});
  for (let i = 0; i < 3; i++) { await point('#lab [data-a="step"]'); await shot('w03', 0.25 + i * 0.22, {click: true, focus: ['#lab .lab-code', '#lab [data-a="step"]', '#lab .trace']}); }
  // w04: finish; metrics recomputed from the path
  await point('#lab [data-a="all"]'); await shot('w04', 0.1, {click: true, focus: ['#lab .lab-code', '#lab [data-a="all"]']});
  cursor = await center('#lab .lab-total'); await page.mouse.move(...cursor); await shot('w04', 0.55, {focus: ['#lab .lab-total', ...board]});
  // w05: drag b to the column next to a: piece one becomes zero-length, one bend
  const from = await center('#lab [data-pin="b"]'), to = await center('#lab [data-cell="2,4"]');
  cursor = from; await page.mouse.move(...cursor); await shot('w05', 0.06, {focus: board});
  await page.mouse.down();
  for (let i = 1; i <= 12; i++) { const q = [from[0] + (to[0] - from[0]) * i / 12, from[1] + (to[1] - from[1]) * i / 12]; await page.mouse.move(...q, {steps: 2}); if (i === 6) { cursor = q; await shot('w05', 0.3, {focus: board}); } }
  cursor = to; await page.mouse.up(); await page.waitForTimeout(150); await shot('w05', 0.6, {focus: ['#lab .lab-board', '#lab .lab-total']});
  // w06: pick an edge on the route and raise its background usage: overflow appears, the why panel names the edge
  await point('#lab [data-edge="1,2|1,3"]'); await shot('w06', 0.06, {click: true, focus: board});
  await point('#lab [data-a="u+"]'); await shot('w06', 0.4, {click: true, focus: ['#lab [data-k="edgeinfo"]', '#lab .lab-total']});
  cursor = await center('#lab [data-k="why"]'); await page.mouse.move(...cursor); await shot('w06', 0.7, {focus: ['#lab [data-k="why"]', '#lab .lab-total']});
  // w07: the comparison table, same frozen background for every pattern
  await top('#lab [data-k="cmp"]', 300);
  cursor = await center('#lab [data-k="cmp"]'); await page.mouse.move(...cursor); await shot('w07', 0.1, {focus: ['#lab [data-k="cmp"]']});
  // w08: snapshot, a change, the before/after note; then the challenges
  await side();
  await point('#lab [data-a="snap"]'); await shot('w08', 0.05, {click: true, focus: ['#lab [data-a="snap"]', '#lab [data-k="status"]']});
  await point('#lab input[name="lab-pat"][value="VHV"]'); await shot('w08', 0.3, {click: true, focus: ['#lab .lab-controls', ...board]});
  await top('#challenges', 140);
  cursor = await center('#c1 h3'); await page.mouse.move(...cursor); await shot('w08', 0.65, {focus: ['#c1']});
  await page.evaluate(() => window.zLab.loadScene('play'));
  // w09: the Python practice and its result picture
  // a finished solution is typed in (the reference, as a correct learner answer would be), tested, and drawn
  await top('#python', 140);
  await page.fill('#python [data-py="editor"]', REF_PY);
  cursor = await center('#python [data-py="test"]'); await page.mouse.move(...cursor);
  await shot('w09', 0.1, {focus: ['#python [data-py="editor"]', '#python [data-py="test"]']});
  await page.evaluate(() => { document.querySelector('.python-lab').dataset.state = 'pending'; });
  await page.mouse.click(...cursor);
  await page.waitForFunction(() => ['pass', 'fail', 'incomplete', 'error'].includes(document.querySelector('.python-lab').dataset.state), null, {timeout: 180000});
  await shot('w09', 0.45, {click: true, focus: ['#python [data-py="test"]', '#python .python-summary']});
  await top('#python [data-k="pyviz"]', 200);
  cursor = await center('#python [data-k="pyviz"] svg'); await page.mouse.move(...cursor); await shot('w09', 0.66, {focus: ['#python [data-k="pyviz"]']});
  if (errors.length) throw new Error(`page errors while recording ${lang}: ${errors.join(' | ')}`);
  await ctx.close();
  return {viewport: VIEW, lang, shots};
}

mkdirSync(OUT, {recursive: true});
for (const f of readdirSync(OUT)) rmSync(join(OUT, f));
const srv = await startServer({prefix: '/global-routing-lesson05-z-pattern/'});
const browser = await chromium.launch({args: ['--hide-scrollbars', '--font-render-hinting=none']});
try {
  for (const lang of ['zh', 'en']) {
    const data = await record(browser, srv.url, lang);
    writeFileSync(join(OUT, `${lang}.json`), JSON.stringify(data, null, 1));
    console.log(`${lang}: ${Object.values(data.shots).flat().length} shots`);
  }
} finally { await browser.close(); await srv.close(); }
