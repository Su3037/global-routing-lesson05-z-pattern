// Style-lock screenshots: baseline (local checkout of Su3037/buffering-lesson03-slew-budget @ bd29731) vs this lesson,
// same viewport, sections hero / lesson / films / lab / python, zh, at 1440, 1024 and 390 px; plus measured tokens.
//   BASELINE=/path/to/buffering-lesson03-slew-budget node scripts/style-lock.mjs  -> docs/style-lock/*.jpg, docs/style-lock/tokens.json
import {createRequire} from 'node:module';
import {mkdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {startServer} from './serve.mjs';
const require = createRequire(import.meta.url);
const {chromium} = require('playwright');
const ROOT = fileURLToPath(new URL('../', import.meta.url));
const OUT = join(ROOT, 'docs/style-lock');
mkdirSync(OUT, {recursive: true});
const base = await startServer({root: join(process.env.BASELINE ?? '/home/user/su3037/buffering-lesson03-slew-budget', 'site') + '/', prefix: '/b/'});
const mine = await startServer({prefix: '/m/'});
const browser = await chromium.launch();
const tokens = {};
const SECS = ['hero', 'lesson', 'films', 'lab', 'python'];
try {
  for (const w of [1440, 1024, 390]) {
    for (const [name, url] of [['baseline', base.url], ['lesson', mine.url]]) {
      const page = await browser.newPage({viewport: {width: w, height: 900}, deviceScaleFactor: 1});
      await page.goto(url);
      await page.waitForFunction(() => window.appReady || window.appError, null, {timeout: 60000});
      await page.addStyleTag({content: 'html{scroll-behavior:auto!important} .topbar,.module-nav{position:static!important}'});
      await page.evaluate(() => document.fonts.ready);
      tokens[`${name}@${w}`] = await page.evaluate(() => {
        const cs = s => { const el = document.querySelector(s); return el ? getComputedStyle(el) : null; };
        return {paper: cs('body')?.backgroundColor, dark: cs('section.dark')?.backgroundColor, h1: cs('h1')?.fontFamily, body: cs('body')?.fontFamily, code: cs('pre.code, .lab-code')?.fontFamily,
          sections: [...document.querySelectorAll('main > section')].map(s => s.id)};
      });
      for (const s of SECS) {
        const sel = s === 'hero' ? '.mod-hero' : `#${s}`;
        await page.locator(sel).first().screenshot({path: join(OUT, `_${name}-${w}-${s}.png`), clip: undefined}).catch(() => {});
      }
      await page.close();
    }
  }
} finally { await browser.close(); await base.close(); await mine.close(); }
writeFileSync(join(OUT, 'tokens.json'), JSON.stringify(tokens, null, 1));
console.log(JSON.stringify(tokens, null, 1));
