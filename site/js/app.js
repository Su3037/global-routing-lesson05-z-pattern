import {createPythonLab} from '../python-lab/python-lab.js';
// Page bootstrap: language, sections, live lesson figures and tables, lab, film player, challenges, quiz, slides,
// Python practice with a result picture. Every number on the page is computed by domain.js at load time.
import {prepareFixtures, route, sceneInput, comparePatterns, checkPath, edgeDiff, fmtCell, fmtEdge, cellKey, edgeKey, legacyPython, legacyBrowser} from './domain.js';
import {Board, sceneBoard, escapeText as E, ROUTE_COLOR, legendHtml} from './board.js';
import {TEXT, REPO, SOURCE_URL} from './content.js';
import {PSEUDO} from './pseudo.js';
import {createLab} from './lab.js';
import {createPlayer} from './player.js';
import {CHECKPOINTS, createTryMount} from './tryit.js';
import {CHALLENGES, grade} from './grade.js';

const params = new URLSearchParams(location.search);
const lang = params.get('lang') === 'en' ? 'en' : 'zh';
const T = TEXT[lang];
document.documentElement.lang = T.lang;
document.title = `${T.title} · Global Routing 05`;

async function data(path) { const r = await fetch(path); if (!r.ok) throw new Error(`${path} (HTTP ${r.status})`); return r.json(); }
const KEY = 'zr05';
const store = {
  get(k, d = {}) { try { return JSON.parse(localStorage.getItem(`${KEY}-${k}`) || 'null') ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(`${KEY}-${k}`, JSON.stringify(v)); } catch { /* storage unavailable: state is per page view */ } },
};
const links = html => html.replace('href="REPO"', `href="${REPO}"`).replace('href="SOURCE_URL"', `href="${SOURCE_URL}"`);
const zh = lang === 'zh';
const PATNAME = {HVH: 'HVH (Z)', VHV: 'VHV (Z)', LHV: 'L-HV', LVH: 'L-VH'};
const pathStr = p => (p ? p.map(fmtCell).join(' ') : '—');

// ---------- lesson figures ----------
let figN = 0;
const FIG = {width: 520, height: 380, lang, compact: true};
function fig(F, kind) {
  const id = `fig-${kind}-${++figN}`;
  const R = (sc, over) => route(sceneInput(F[sc], over));
  if (kind === 'grid') return Board({scene: F.odd, waypoints: []}, {...FIG, id});
  if (kind === 'edges') { const r = R('odd'); return Board({scene: F.odd, path: r.path, hiEdge: edgeKey([1, 1], [2, 1]), showUsage: 'none'}, {...FIG, id}); }
  if (kind === 'usage') { const r = R('helps', {pattern: 'LHV'}); return Board({scene: F.helps, path: r.path, showUsage: 'all'}, {...FIG, id}); }
  if (kind === 'lshape') { const r = R('oddL'); const v = R('odd', {pattern: 'LVH'}); return Board({scene: F.oddL, path: r.path, waypoints: r.waypoints, compare: [{path: v.path, label: 'L-VH'}], showUsage: 'none'}, {...FIG, id}); }
  if (kind === 'zshape') { const v = R('evenV'); return sceneBoard(F.even, {...FIG, id}, {compare: [{path: v.path, label: 'VHV'}], showUsage: 'none'}); }
  if (kind === 'bends') return sceneBoard(F.adj, {...FIG, id}, {showUsage: 'none'});
  const sc = F[kind];
  return sceneBoard(sc, {...FIG, id}, {showUsage: sc.background?.length ? 'all' : 'none'});
}

function traceTable(r) {
  const rows = r.trace.map((s, i) => {
    const what = s.op === 'mid' ? `${s.axis === 'x' ? 'mx' : 'my'} = ${s.mid}` : s.op === 'step' ? fmtEdge(s.edge) : s.op === 'zero' ? fmtCell(s.at) : s.op === 'done' ? `${T.th.len} ${s.length ?? 0} · ${T.th.bends} ${s.bends ?? 0}` : '';
    return `<tr><td>${i}</td><td>${s.line}</td><td>${E(T.traceOps[s.op] ?? s.op)}${what ? ` <small>${E(what)}</small>` : ''}</td><td>${s.path ? `<code>${E(pathStr(s.path))}</code>` : ''}</td></tr>`;
  }).join('');
  return `<div class="table-wrap"><table class="contrib trace"><thead><tr>${T.traceHead.map(h => `<th>${E(h)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
}

function cmpTable(sc, {roundRow = false} = {}) {
  const base = {grid: sc.grid, a: sc.a, b: sc.b, background: sc.background, capacity: sc.capacity};
  const rows = comparePatterns(base);
  if (roundRow) rows.splice(2, 0, {...comparePatterns({...base, policy: 'round', patterns: ['HVH']})[0], label: 'HVH · round'});
  const best = Math.min(...rows.map(r => r.total));
  return `<div class="table-wrap"><table class="contrib"><thead><tr>${T.cmpHead.map(h => `<th>${E(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r =>
    `<tr${r.total === best ? ' class="best"' : ''}><td><b>${E(r.label ?? PATNAME[r.pattern])}</b></td><td>${r.length}</td><td>${r.bends}</td><td>${r.added}</td><td><b>${r.total}</b></td><td>${r.max}</td><td>${r.count}</td></tr>`).join('')}</tbody></table></div>`;
}

function cmpFigure(sc, kind) {
  const L = route(sceneInput(sc, {pattern: 'LHV'})), Z = route(sceneInput(sc, {pattern: 'HVH'}));
  return Board({scene: sc, path: Z.path, waypoints: Z.waypoints, compare: [{path: L.path, label: 'L-HV'}], showUsage: 'all'}, {...FIG, id: `fig-cmp-${kind}-${++figN}`});
}

function complexityTable() {
  return `<div class="table-wrap"><table class="contrib"><thead><tr>${T.complexityHead.map(h => `<th>${E(h)}</th>`).join('')}</tr></thead><tbody>${T.complexityRows.map(r => `<tr>${r.map(c => `<td>${E(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

function auditTable() {
  const pairs = [[[0, 0], [3, 1]], [[1, 0], [4, 3]], [[0, 0], [4, 4]], [[0, 0], [1, 2]], [[3, 1], [0, 0]]];
  const rows = pairs.map(([a, b]) => {
    const grid = {nx: Math.max(a[0], b[0]) + 1, ny: Math.max(a[1], b[1]) + 1};
    const mine = route({grid, a, b, pattern: 'HVH', policy: 'floor'}).path;
    const py = legacyPython(a, b, 'HZ'), br = legacyBrowser(a, b);
    const same = p => p.map(cellKey).join() === mine.map(cellKey).join();
    const cell = p => `<code class="${same(p) ? '' : 'diff'}">${E(pathStr(p))}</code>${same(p) ? '' : ` <small class="badc">${zh ? '不同' : 'differs'}</small>`}`;
    return `<tr><td>${E(fmtCell(a))} → ${E(fmtCell(b))}</td><td><code>${E(pathStr(mine))}</code></td><td>${cell(py)}</td><td>${cell(br)}</td></tr>`;
  }).join('');
  return `<ul>${T.auditRules.map(([a, b]) => `<li><b>${E(a)}</b>: ${E(b)}</li>`).join('')}</ul>
  <div class="table-wrap"><table class="contrib"><thead><tr>${T.auditHead.map(h => `<th>${E(h)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
}

function wallFigure(F) {
  const sc = F.wall;
  const blocked = new Set(sc.blocked.map(cellKey));
  const rows = ['LHV', 'HVH', 'VHV', 'LVH'].map(p => { const r = route(sceneInput(sc, {pattern: p})); const hits = r.path.filter(c => blocked.has(cellKey(c))); return `<tr><td><b>${PATNAME[p]}</b></td><td>${r.length}</td><td class="badc">${E(hits.map(fmtCell).join(' '))}</td></tr>`; }).join('');
  const H = route(sceneInput(sc, {pattern: 'HVH'})), V = route(sceneInput(sc, {pattern: 'VHV'}));
  return `<div class="fig-row"><div class="fig">${Board({scene: sc, path: H.path, compare: [{path: V.path, label: 'VHV'}], showUsage: 'none'}, {...FIG, id: 'fig-wall'})}</div>
    <div class="table-wrap"><table class="contrib"><thead><tr><th>${T.th.pattern}</th><th>${T.th.len}</th><th>${T.th.blocked}</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
}

function partBody(id, F) {
  const P = arr => arr.map(p => `<p>${p}</p>`).join('');
  if (id === 'why') return `${P(T.why)}<div class="fig wide-fig">${cmpFigure(F.city, 'city')}</div>${legendHtml(lang)}`;
  if (id === 'terms') return `<div class="defs">${T.terms.map(d => `<article class="def"><div class="fig">${fig(F, d.fig)}</div><h4>${d.term}</h4><p>${d.text}</p></article>`).join('')}</div>`;
  if (id === 'contract') return P(T.contractText);
  if (id === 'worked') {
    const r = route(sceneInput(F.odd));
    const rr = route(sceneInput(F.oddRound));
    return `<p>${T.workedIntro}</p><div class="fig-row"><div class="fig">${sceneBoard(F.odd, {...FIG, id: 'fig-worked'}, {showUsage: 'none', compare: [{path: rr.path, label: 'round'}]})}</div>${traceTable(r)}</div><p class="callout">${T.workedNote}</p>`;
  }
  if (id === 'algo') return `<p>${T.algoIntro}</p><pre class="code">${E(PSEUDO[lang].map((l, i) => `${String(i + 1).padStart(2)}  ${l}`).join('\n'))}</pre><ul>${T.pseudoNotes.map(n => `<li>${n}</li>`).join('')}</ul>`;
  if (id === 'proof') return P(T.proofText);
  if (id === 'complexity') return `${P(T.complexityText)}${complexityTable()}`;
  if (id === 'degenerate') return `<p>${T.degenerateIntro}</p><div class="defs">${T.degenerate.map(([fx, h, t]) => { const r = route(sceneInput(F[fx])); return `<article class="def"><div class="fig">${fig(F, fx)}</div><h4>${h}</h4><p>${t}</p><p class="small muted">${T.th.len} ${r.length} · ${T.th.bends} ${r.bends} · <code>${E(pathStr(r.path))}</code></p></article>`; }).join('')}</div><p class="callout">${T.degenerateNote}</p>`;
  if (id === 'overflow') return `<p>${T.overflowIntro}</p><div class="defs two">${T.overflowCases.map(([fx, h, t]) => `<article class="def"><div class="fig">${cmpFigure(F[fx], fx)}</div><h4>${h}</h4><p>${t}</p>${cmpTable(F[fx])}</article>`).join('')}</div><p class="callout">${T.overflowNote}</p>`;
  if (id === 'source') {
    const sc = F.source;
    return `<p>${T.sourceIntro}</p><div class="fig-row"><div class="fig">${sceneBoard(sc, {...FIG, id: 'fig-source'}, {physical: true, showUsage: 'all'})}</div>
      <div>${cmpTable(sc, {roundRow: true})}<p class="small muted">${T.sourceAfter}</p></div></div><p>${T.sourceNote}</p><h4>${zh ? '两份源代码' : 'Two source codes'}</h4><p>${T.auditIntro}</p>${auditTable()}<p class="callout">${T.auditNote}</p>`;
  }
  if (id === 'limits') return `${P(T.limitsText)}<p>${T.wallText}</p>${wallFigure(F)}`;
  return '';
}

// ---------- challenges ----------
function challengeCard(ch) {
  const c = T.ch[ch.id], ui = T.chUi;
  const opts = k => Array.isArray(ch.radio) ? ch.radio : ch.radio?.[k];
  const field = k => {
    const o = opts(k);
    if (o) return `<fieldset><legend>${E(c.labels[k])}</legend>${o.map(v => `<label><input type="radio" name="${ch.id}-${k}" value="${v}"> ${E(T.opt[v])}</label>`).join('')}</fieldset>`;
    return `<label class="numfield">${E(c.labels[k])} <input type="text" name="${ch.id}-${k}" autocomplete="off" spellcheck="false"></label>`;
  };
  return `<article class="challenge" id="${ch.id}" data-id="${ch.id}">
    <header><h3>${E(c.title)}</h3><span class="tag cat">${E(T.cat[ch.category])}</span><span class="tag diff d${ch.difficulty}">${E(T.diff[ch.difficulty])}</span><span class="tag progress" data-k="progress"></span></header>
    <p class="goal"><b>${ui.goal}:</b> ${E(c.goal)}</p><p>${E(c.prompt)}</p>
    <form>${ch.fields.map(field).join('')}
      <div class="ch-actions">${ch.kind === 'state' ? `<button type="button" data-a="start">${ui.start}</button>` : ''}<button type="submit" class="primary">${ui.check}</button><button type="button" data-a="hint">${ui.hint1}</button><button type="button" data-a="answer">${ui.showAnswer}</button><button type="reset">${ui.retry}</button></div>
    </form>
    <div class="ch-hints" data-k="hints"></div><div class="ch-result" data-k="result" aria-live="polite"></div></article>`;
}

function wireChallenges(root, fixtures, lab) {
  const progress = store.get('progress');
  const drafts = store.get('drafts');
  const paint = () => root.querySelectorAll('.challenge').forEach(el => {
    const p = progress[el.dataset.id];
    const badge = el.querySelector('[data-k="progress"]');
    badge.textContent = p?.done ? (p.studied ? T.chUi.studied : T.chUi.independent) : T.chUi.notYet;
    badge.className = `tag progress ${p?.done ? (p.studied ? 'studied' : 'indep') : ''}`;
  });
  root.querySelectorAll('.challenge').forEach(el => {
    const ch = CHALLENGES.find(c => c.id === el.dataset.id), c = T.ch[ch.id];
    let hintLevel = 0;
    const form = el.querySelector('form');
    const answers = () => {
      const out = {};
      for (const k of ch.fields) {
        const inputs = [...form.querySelectorAll(`[name="${ch.id}-${k}"]`)];
        out[k] = inputs[0]?.type === 'radio' ? (inputs.find(i => i.checked)?.value ?? null) : (inputs[0]?.value ?? '');
      }
      return out;
    };
    // restore drafts (survive a language switch or reload)
    for (const [k, v] of Object.entries(drafts[ch.id] ?? {})) {
      const inputs = [...form.querySelectorAll(`[name="${ch.id}-${k}"]`)];
      if (inputs[0]?.type === 'radio') inputs.forEach(i => { i.checked = i.value === v; });
      else if (inputs[0]) inputs[0].value = v ?? '';
    }
    form.addEventListener('input', () => { drafts[ch.id] = answers(); store.set('drafts', drafts); });
    form.addEventListener('change', () => { drafts[ch.id] = answers(); store.set('drafts', drafts); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const isState = ch.kind === 'state';
      const active = isState && lab.activeChallenge() === ch.id;
      const g = grade(ch.id, {state: active ? lab.getState() : null, answers: answers(), fixtures, ops: active ? lab.ops() : {}});
      const names = {lab: zh ? '先点“在实验台中开始”，在实验台里完成' : 'press “Start in the lab” and do it there', ...(c.labels ?? {}), ...(c.check ?? {})};
      const res = el.querySelector('[data-k="result"]');
      if (g.pass) {
        progress[ch.id] = {...(progress[ch.id] ?? {}), done: true, studied: Boolean(progress[ch.id]?.sawAnswer)};
        store.set('progress', progress);
        res.className = 'ch-result ok';
        res.innerHTML = `<b>${T.chUi.pass}</b> ${E(c.explain)}`;
      } else {
        res.className = 'ch-result bad';
        res.innerHTML = `<b>${T.chUi.fail}</b> ${g.checks.map(x => `<span class="${x.ok ? 'okc' : 'badc'}">${x.ok ? '✓' : '✗'} ${E(names[x.key] ?? x.key)}${x.got !== undefined && x.got !== null && !x.ok ? ` (${E(x.got)})` : ''}</span>`).join(' ')}`;
      }
      paint();
    });
    form.addEventListener('reset', () => {
      el.querySelector('[data-k="result"]').textContent = ''; hintLevel = 0; el.querySelector('[data-k="hints"]').innerHTML = '';
      const hb = el.querySelector('[data-a="hint"]'); hb.textContent = T.chUi.hint1; hb.disabled = false;
      delete drafts[ch.id]; store.set('drafts', drafts);
      if (ch.kind === 'state' && lab.activeChallenge() === ch.id) lab.setup(ch);
    });
    el.addEventListener('click', e => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'start') { lab.setup(ch); document.getElementById('lab').scrollIntoView(); }
      if (a === 'hint' && hintLevel < 2) {
        el.querySelector('[data-k="hints"]').innerHTML += `<p class="hint">${hintLevel === 0 ? T.chUi.hint1 : T.chUi.hint2}: ${E(c.hints[hintLevel])}</p>`;
        hintLevel++;
        e.target.textContent = T.chUi.hint2;
        e.target.disabled = hintLevel >= 2;
      }
      if (a === 'answer') {
        progress[ch.id] = {...(progress[ch.id] ?? {}), sawAnswer: true}; store.set('progress', progress);
        el.querySelector('[data-k="hints"]').innerHTML += `<p class="answer">${E(c.answer)}</p>`;
        paint();
      }
    });
  });
  paint();
}

function wireQuiz(root) {
  root.querySelectorAll('.quiz-item').forEach((el, i) => el.addEventListener('change', e => {
    const q = T.quiz[i], pick = Number(e.target.value);
    const fb = el.querySelector('.fb');
    fb.className = `fb ${pick === q.ok ? 'ok' : 'bad'}`;
    fb.textContent = `${pick === q.ok ? '✓' : '✗'} ${q.why}`;
  }));
}

function wireSlides(root, manifest) {
  const slides = manifest?.[lang] ?? manifest?.zh;
  if (!slides?.length) { root.querySelector('.slide-view').textContent = '—'; return; }
  let i = 0;
  const show = () => {
    const s = slides[i];
    root.querySelector('.slide-img').src = s.img; root.querySelector('.slide-img').alt = s.title;
    root.querySelector('.slide-notes-text').textContent = s.notes;
    root.querySelector('.slide-page').textContent = T.page(i + 1, slides.length);
  };
  root.querySelector('[data-a="prev"]').addEventListener('click', () => { i = Math.max(0, i - 1); show(); });
  root.querySelector('[data-a="next"]').addEventListener('click', () => { i = Math.min(slides.length - 1, i + 1); show(); });
  show();
}

// ---------- Python result picture: what the learner's z_route returned, drawn and checked against the contract ----------
function pyViz(root, fixtures) {
  const V = T.pyViz;
  const draw = (result, stale = false) => {
    const viz = result?.viz;
    if (!viz) { root.innerHTML = `<h4>${E(V.title)}</h4><p class="muted">${E(result ? V.bad : V.none)}</p>`; return; }
    const cards = Object.entries(viz).map(([sid, v]) => {
      const sc = fixtures[sid];
      if (!sc) return '';
      const ref = route(sceneInput(sc));
      if (!v || !Array.isArray(v.path)) return `<div class="pyviz-card bad"><h5>${E(sc.title[lang])}</h5><p class="bad">${E(V.bad)}${v?.error ? `: ${E(v.error)}` : ''}</p></div>`;
      const path = v.path.map(c => (Array.isArray(c) ? c.map(Number) : c));
      const chk = checkPath(path, sc);
      const d = chk.ok ? edgeDiff(chk.edges, ref.edges) : null;
      const match = chk.ok && path.map(cellKey).join() === ref.path.map(cellKey).join();
      const drawable = path.filter(c => Array.isArray(c) && c.length === 2 && c.every(Number.isFinite));
      const svg = Board({scene: sc, path: drawable, routeColor: ROUTE_COLOR.student, compare: [{path: ref.path, color: ROUTE_COLOR.ref, label: zh ? '参考' : 'reference'}], showUsage: 'none'}, {width: 440, height: 330, lang, compact: true, id: `pyviz-${sid}`});
      const probs = chk.ok ? '' : ` · ${E(V.illegal)}: ${E(chk.problems.slice(0, 3).map(p => p.code + (p.at !== undefined ? `@${p.at}` : '')).join(', '))}`;
      return `<div class="pyviz-card ${match ? 'ok' : 'bad'}"><h5>${E(sc.title[lang])} · ${E(sc.pattern)}</h5>${svg}
        <p><b>${E(V.yours)}:</b> <code>${E(pathStr(drawable))}</code></p><p><b>${E(V.ref)}:</b> <code>${E(pathStr(ref.path))}</code> · ${E(V.len)} ${ref.length} · ${E(V.bends)} ${ref.bends}</p>
        <p class="${match ? 'okc' : 'badc'}">${match ? '✓ ' + E(V.match) : `✗ ${E(V.mismatch)}${probs}${d?.onlySecond.length ? ` · ${E(V.missing)} ${E(d.onlySecond.map(fmtEdge).join(', '))}` : ''}${d?.onlyFirst.length ? ` · ${E(V.extra)} ${E(d.onlyFirst.map(fmtEdge).join(', '))}` : ''}`}</p></div>`;
    }).join('');
    root.innerHTML = `<h4>${E(V.title)}</h4>${stale ? `<p class="python-stale">${E(V.stale)}</p>` : ''}<div class="pyviz-grid">${cards}</div>`;
  };
  draw(null);
  let last = null;
  return {result(r) { last = r; draw(r); }, stale() { if (last) draw(last, true); }};
}

const sec = (id, no, title, intro, body, cls = '') => `<section id="${id}" class="section ${cls}"><div class="wrap">
  <div class="section-head"><div><p class="eyebrow">${no} / ${E(T.nav.find(n => n[0] === id)?.[1] ?? '')}</p><h2>${title}</h2></div>${intro ? `<p>${intro}</p>` : ''}</div>${body}</div></section>`;
const BRAND = '<svg viewBox="0 0 26 26" aria-hidden="true"><path d="M5 20H12V6H21" fill="none" stroke="#0f6b5c" stroke-width="1.8" stroke-linejoin="round"/><rect x="2.5" y="17.5" width="5" height="5" fill="#946a17"/><rect x="18.5" y="3.5" width="5" height="5" fill="#946a17"/></svg>';

function wireNav() {
  const navLinks = [...document.querySelectorAll('.module-nav a')];
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) navLinks.forEach(a => a.classList.toggle('active', a.hash === `#${en.target.id}`));
  }), {rootMargin: '-45% 0px -50% 0px'});
  navLinks.forEach(a => { const el = document.querySelector(a.hash); if (el) io.observe(el); });
}

async function main() {
  const app = document.getElementById('app');
  app.textContent = T.loading;
  const [fx, films] = await Promise.all([data('data/fixtures.json'), data('data/films/index.json')]);
  const slidesManifest = await data('slides/manifest.json').catch(() => null);
  const fixtures = prepareFixtures(fx);
  const other = zh ? 'en' : 'zh';
  app.innerHTML = `
  <a class="skip" href="#main">${zh ? '跳到正文' : 'Skip to content'}</a>
  <header class="topbar"><div class="wrap"><a class="brand" href="./${lang === 'en' ? '?lang=en' : ''}">${BRAND}<span class="brand-name">Global Routing 05</span><span class="brand-sub">${E(T.title)}</span></a>
    <nav class="topnav" aria-label="${zh ? '页面' : 'Page'}"><a href="#films">${E(T.nav[1][1])}</a><a href="#lab">${E(T.nav[4][1])}</a><a href="#challenges">${E(T.nav[5][1])}</a><a href="${REPO}">GitHub</a></nav>
    <div class="lang-switch" role="group" aria-label="Language">${zh ? '<span aria-current="true" lang="zh-CN">中文</span><a href="?lang=en" lang="en" data-lang-switch>EN</a>' : '<a href="?lang=zh" lang="zh-CN" data-lang-switch>中文</a><span aria-current="true" lang="en">EN</span>'}</div></div></header>
  <nav class="module-nav" aria-label="${zh ? '本课各部分' : 'Sections'}"><div class="wrap">${T.nav.map(([id, l, n]) => `<a href="#${id}"><span>${n}</span>${E(l)}</a>`).join('')}</div></nav>
  <main id="main">
  <header class="mod-hero"><div class="wrap"><div><p class="eyebrow">${E(T.eyebrow)}</p><h1>${E(T.title)}</h1><p class="sub">${E(T.heroSub)}</p><p class="byline">${E(T.meta)}</p></div>
    <aside class="factbox"><dl>${T.facts.map(([k, v]) => `<dt>${E(k)}</dt><dd>${E(v)}</dd>`).join('')}</dl></aside></div></header>
  ${sec('goals', '01', T.outcomesTitle, '', `<div class="grid-2"><div><ol class="objectives">${T.outcomes.map(o => `<li>${o}</li>`).join('')}</ol></div>
    <div><h3>${T.problemTitle}</h3><div class="problem">${T.problem.map(([k, v]) => `<div><b>${E(k)}</b><p>${E(v)}</p></div>`).join('')}</div></div></div>`)}
  ${sec('films', '02', T.filmsTitle, T.filmsIntro, '<div data-k="player"></div>', 'dark')}
  ${sec('lesson', '03', T.lessonTitle, '', `<div class="lesson-layout"><nav class="lesson-toc">${T.parts.map(([id, t], i) => `<a href="#${id}"><span>03.${i + 1}</span>${E(t)}</a>`).join('')}</nav>
    <div class="prose wide">${T.parts.map(([id, t], i) => `<div class="lesson-part" id="${id}"><span class="part-no">03.${i + 1}</span><h3>${t}</h3>${partBody(id, fixtures)}</div>`).join('')}</div></div>`)}
  ${sec('slides', '04', T.slidesTitle, `${T.slidesIntro} <a href="slides/z-route-slides.${lang}.pdf">${T.slidesPdf}</a> · <a href="slides/z-route-slides.${lang}.pptx">${T.slidesPptx}</a>`,
    `<div class="slides slide-view"><div class="slide-bar"><button type="button" class="btn small" data-a="prev">${T.prev}</button><span class="pageno slide-page"></span><button type="button" class="btn small" data-a="next">${T.next}</button></div>
     <div class="slide-stage"><img class="slide-img" alt="" width="1600" height="900"></div><div class="slide-notes"><h4>${zh ? '讲稿' : 'Notes'}</h4><p class="slide-notes-text"></p></div></div>`)}
  ${sec('lab', '05', T.labTitle, T.labIntro, '<div data-k="lab" class="lab"></div>', 'dark')}
  ${sec('challenges', '06', T.challengesTitle, T.challengesIntro, `<div class="challenges">${CHALLENGES.map(challengeCard).join('')}</div>`)}
  ${sec('quiz', '07', T.quizTitle, '', T.quiz.map((q, i) => `<fieldset class="quiz-item"><legend><span>${String(i + 1).padStart(2, '0')}</span> ${E(q.q)}</legend>${q.a.map((a, j) => `<label><input type="radio" name="quiz-${i}" value="${j}"> ${E(a)}</label>`).join('')}<p class="fb" aria-live="polite"></p></fieldset>`).join(''))}
  ${sec('python', '08', T.pythonTitle, T.pythonIntro, `<div data-python-lab></div><div class="pyviz" data-k="pyviz" aria-live="polite"></div><details class="offline-practice"><summary>${zh ? '离线练习与下载（可选）' : 'Offline practice and download (optional)'}</summary><ol class="objectives">${T.pythonSteps.map(s => `<li>${s}</li>`).join('')}</ol><p class="btn-row"><a class="btn" href="downloads/z-route-python.zip" download>${T.pythonDownload}</a></p><p class="small muted">${T.pythonNote}</p></details>`)}
  ${sec('mistakes', '09', T.mistakesTitle, '', `<div class="mistakes">${T.mistakes.map(([a, b]) => `<div class="mistake"><h4>${a}</h4><p>${b}</p></div>`).join('')}</div>
    <div class="limits"><h3>${T.limitsTitle}</h3><ul class="prose">${T.limits.map(l => `<li>${l}</li>`).join('')}</ul></div>`)}
  ${sec('repro', '10', T.reproTitle, '', `<div class="grid-2"><div class="prose">${T.repro.map(p => `<p>${links(p)}</p>`).join('')}</div><div><h3>${T.sourcesTitle}</h3><ul class="credits-list">${T.sources.map(s => `<li>${links(s)}</li>`).join('')}</ul></div></div>`)}
  </main>
  <footer class="footer"><div class="wrap"><p>${T.footer}</p><p><a href="${REPO}">GitHub</a> · <a href="?lang=${other}" data-lang-switch>${T.switchTo}</a></p></div></footer>`;
  const savedLab = store.get('lab', null);
  const lab = createLab(app.querySelector('[data-k="lab"]'), {fixtures, text: T, lang, onChange: l => store.set('lab', l.save?.() ?? null)});
  if (savedLab) lab.restore(savedLab);
  window.zLab = lab; // exposed for the browser tests
  window.zPlayer = createPlayer(app.querySelector('[data-k="player"]'), {fixtures, films, text: T, lang, lab, checkpoints: {defs: CHECKPOINTS, mountTry: createTryMount(fixtures), storeKey: KEY}});
  wireChallenges(app.querySelector('#challenges'), fixtures, lab);
  wireQuiz(app.querySelector('#quiz'));
  wireSlides(app.querySelector('#slides'), slidesManifest);
  wireNav();
  // Keep the reader's place when switching language.
  app.querySelectorAll('[data-lang-switch]').forEach(a => a.addEventListener('click', () => {
    store.set('lab', lab.save());
    const c = window.zPlayer.current();
    if (c) store.set('film', {film: c.film, vlang: c.vlang, t: c.t, cue: c.state.cueId});
    const nearest = [...document.querySelectorAll('section.section')].find(s => s.getBoundingClientRect().bottom > 80);
    if (nearest) a.href = `${a.getAttribute('href').split('#')[0]}#${nearest.id}`;
  }));
  const viz = pyViz(app.querySelector('[data-k="pyviz"]'), fixtures);
  window.zPyViz = viz;
  await createPythonLab(app.querySelector('[data-python-lab]'), {lang, onResult: r => viz.result(r), onEdit: () => viz.stale()});
  await window.zPlayer.ready.catch(e => console.error(e));
  // Resume the film where the reader was before a language switch (same film, same cue, same time).
  const savedFilm = store.get('film', null);
  if (savedFilm?.film) {
    store.set('film', null);
    await window.zPlayer.load(savedFilm.film, savedFilm.vlang).catch(() => {});
    const v = window.zPlayer.video;
    const seek = () => { v.currentTime = savedFilm.t + 0.001; };
    if (v.readyState >= 1) seek(); else v.addEventListener('loadedmetadata', seek, {once: true});
  }
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
  window.appReady = true;
}

main().catch(e => {
  document.getElementById('app').innerHTML = `<p class="fatal">${E(T.loadError)}${E(String(e.message ?? e))}</p>`;
  window.appError = String(e);
  console.error(e);
});
