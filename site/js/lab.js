// Live Z-route lab. Draws with the shared Board() and recomputes with domain.js after every edit.
// State = one routing input (grid, a, b, pattern, midpoint rule) + a frozen background usage map + capacity + a
// construction step (null = complete). Every number shown is computed from that state; nothing is typed in.
import {Board, cellAt, escapeText as E, legendHtml} from './board.js';
import {route, partialAt, metrics, comparePatterns, clone, edgeDiff, fmtCell, fmtEdge, edgeCells, edgeKey, usageMap, cellKey} from './domain.js';
import {PSEUDO} from './pseudo.js';

const W = 900, H = 640;
export const LAB_SCENES = ['play', 'odd', 'even', 'adj', 'row', 'same', 'helps', 'hurts', 'source', 'city', 'wall', 'repair', 'diag', 'transfer'];
const PATS = ['HVH', 'VHV', 'LHV', 'LVH'];
const PATNAME = {HVH: 'HVH (Z)', VHV: 'VHV (Z)', LHV: 'L-HV', LVH: 'L-VH'};

const LT = {
  zh: {scene: '场景', pattern: '模式', policy: '中点规则', floor: '向下取整（本课）', round: '四舍五入（源浏览器）', custom: '自选（扩展）', mid: '中点', move: '拖动/方向键移动', pinA: '端点 a', pinB: '端点 b',
    cap: '容量（所有格边）', edge: '选中的格边', usage: '背景占用', step: '单步', all: '走完', restart: '从头', undo: '撤销', redo: '重做', reset: '重置场景', snap: '存快照', export: '导出 JSON', phys: '显示物理坐标',
    out: {len: '长度（边）', bends: '弯（数出来的）', mid: '中点', corners: '角点', omitted: '省略的段', total: '总溢出', added: '本条新增溢出', max: '最大溢出', count: '溢出边数', hot: '溢出的本条边', blocked: '碰到的障碍', manh: '曼哈顿距离'},
    none: '无', partial: (k, n) => `部分构造：第 ${k} / ${n} 步。指标要等走完才算。`, invalid: '输入无效：', err: {grid: '网格尺寸', 'not-a-cell': '端点不是整数 GCell', 'out-of-bounds': '端点在网格外', pattern: '模式名不认识', policy: '中点规则不认识', mid: '自选中点不在网格内'},
    cmpTitle: '四种模式，对着同一个冻结背景', cmpHead: ['模式', '长度', '弯', '总溢出', '新增', '障碍'], cur: '当前', roundRow: 'HVH · round',
    traceHead: ['#', '行', '操作', '内容'], ops: {validate: '检查输入', same: 'a = b', aligned: '同行/同列，走直线', mid: '算中点', step: '走一格', zero: '零长度段，跳过', done: '完成'},
    why: {start: '改一个输入，这里会说明指标为什么变了。', pin: (n, f, t) => `${n} 从 ${f} 移到 ${t}。`, pat: (f, t) => `模式从 ${f} 改成 ${t}。`, pol: (f, t) => `中点规则从 ${f} 改成 ${t}（这是约定的改变，不是算法的改进）。`, cap: (f, t) => `容量从 ${f} 改成 ${t}：这是改了限制，不是路径变好了。`, use: (k, f, t) => `格边 ${k} 的背景占用从 ${f} 改成 ${t}。`,
      delta: (b, a) => `总溢出 ${b} → ${a}。`, edges: (add, rem) => `新路径多用了 ${add || '无'}，不再用 ${rem || '无'}。`, same: '路径用到的格边没有变。', mid: (f, t) => `中点 ${f} → ${t}。`, len: (f, t) => `长度 ${f} → ${t}。`, bends: (f, t) => `弯数 ${f} → ${t}。`},
    snapTitle: '快照对比（之前 → 现在）', snapNone: '还没有快照。按“存快照”记住当前状态，再改输入。', fromFilm: (cue, t, partial) => `来自影片 ${cue}（${t}）的画面${partial ? '，构造到一半，保持部分状态' : ''}。`, back: '回到影片', challenge: t => `挑战：${t}。`, locked: '这个挑战不允许改这一项。',
    keys: '提示：点格子把选中的端点移过去；点格边查看并修改它的背景占用。方向键移动有焦点的端点。', undone: '已撤销。', resetDone: '已重置。', snapSaved: '已保存快照。', extNote: '自选中点是扩展：选在 a、b 之外会折返，长度大于曼哈顿距离。'},
  en: {scene: 'Scene', pattern: 'Pattern', policy: 'Midpoint rule', floor: 'floor (this lesson)', round: 'round (source browser)', custom: 'chosen (extension)', mid: 'middle', move: 'drag / arrow keys', pinA: 'endpoint a', pinB: 'endpoint b',
    cap: 'Capacity (every edge)', edge: 'Selected edge', usage: 'background usage', step: 'Step', all: 'Finish', restart: 'Restart', undo: 'Undo', redo: 'Redo', reset: 'Reset scene', snap: 'Snapshot', export: 'Export JSON', phys: 'Show physical coordinates',
    out: {len: 'length (edges)', bends: 'bends (counted)', mid: 'middle', corners: 'corners', omitted: 'omitted pieces', total: 'total overflow', added: 'overflow added by this route', max: 'max overflow', count: 'overflowing edges', hot: 'route edges over capacity', blocked: 'blocked cells hit', manh: 'Manhattan distance'},
    none: 'none', partial: (k, n) => `Partial construction: step ${k} of ${n}. Metrics wait until it is complete.`, invalid: 'Invalid input: ', err: {grid: 'grid size', 'not-a-cell': 'an endpoint is not an integer GCell', 'out-of-bounds': 'an endpoint is outside the grid', pattern: 'unknown pattern', policy: 'unknown midpoint rule', mid: 'chosen middle outside the grid'},
    cmpTitle: 'Four patterns against the same frozen background', cmpHead: ['pattern', 'length', 'bends', 'total overflow', 'added', 'blocked'], cur: 'current', roundRow: 'HVH · round',
    traceHead: ['#', 'line', 'operation', 'detail'], ops: {validate: 'validate', same: 'a = b', aligned: 'same row/column: straight', mid: 'compute middle', step: 'one cell', zero: 'zero-length piece, skipped', done: 'done'},
    why: {start: 'Change an input and this note explains why the metrics changed.', pin: (n, f, t) => `${n} moved from ${f} to ${t}.`, pat: (f, t) => `Pattern changed from ${f} to ${t}.`, pol: (f, t) => `Midpoint rule changed from ${f} to ${t} (a convention change, not an algorithmic improvement).`, cap: (f, t) => `Capacity changed from ${f} to ${t}: the limit changed, the route did not get better.`, use: (k, f, t) => `Background usage of ${k} changed from ${f} to ${t}.`,
      delta: (b, a) => `Total overflow ${b} → ${a}.`, edges: (add, rem) => `The new path also uses ${add || 'nothing new'} and no longer uses ${rem || 'nothing'}.`, same: 'The route uses the same edges.', mid: (f, t) => `Middle ${f} → ${t}.`, len: (f, t) => `Length ${f} → ${t}.`, bends: (f, t) => `Bends ${f} → ${t}.`},
    snapTitle: 'Snapshot comparison (before → now)', snapNone: 'No snapshot yet. Press Snapshot to remember this state, then change an input.', fromFilm: (cue, t, partial) => `Frame from film cue ${cue} (${t})${partial ? ', half-built: kept as a partial state' : ''}.`, back: 'Back to the film', challenge: t => `Challenge: ${t}.`, locked: 'This challenge does not allow changing that.',
    keys: 'Tip: click a cell to move the selected endpoint there; click an edge to see and change its background usage. Arrow keys move a focused endpoint.', undone: 'Undone.', resetDone: 'Reset.', snapSaved: 'Snapshot saved.', extNote: 'A chosen middle is an extension: outside a and b the route doubles back and is longer than the Manhattan distance.'},
};

export function createLab(root, {fixtures, text, lang, onChange = () => {}}) {
  const T = LT[lang];
  const fromScene = id => { const s = fixtures[id]; return {scene: id, grid: clone(s.grid), a: clone(s.a), b: clone(s.b), pattern: s.pattern ?? 'HVH', policy: s.policy ?? 'floor', mid: s.mid ?? null, capacity: s.capacity, background: clone(s.background), blocked: clone(s.blocked ?? []), step: null}; };
  let st = fromScene('play');
  let ui = {pin: 'b', selEdge: null, message: '', banner: '', snapshot: null, challenge: null, returnTo: null, physical: false};
  const undo = [], redo = [];
  let spec = null; // active challenge spec

  root.innerHTML = `
  <div class="lab-controls">
    <label>${E(T.scene)} <select data-k="scene">${LAB_SCENES.map(id => `<option value="${id}">${E(fixtures[id].title[lang])}</option>`).join('')}</select></label>
    <fieldset class="mode"><legend>${E(T.pattern)}</legend>${PATS.map(p => `<label><input type="radio" name="lab-pat" value="${p}"> ${E(PATNAME[p])}</label>`).join('')}</fieldset>
    <label>${E(T.policy)} <select data-k="policy"><option value="floor">${E(T.floor)}</option><option value="round">${E(T.round)}</option><option value="custom">${E(T.custom)}</option></select></label>
    <label data-k="midwrap">${E(T.mid)} <input data-k="mid" type="number" step="1" min="0" inputmode="numeric" style="width:4.5em"></label>
    <label><input type="checkbox" data-k="phys"> ${E(T.phys)}</label>
  </div>
  <div class="lab-banner" data-k="banner" hidden></div>
  <div class="lab-main">
    <div class="lab-board"><div data-k="board" class="zboard"></div>${legendHtml(lang)}<p class="small muted">${E(T.keys)}</p></div>
    <div class="lab-side">
      <div class="lab-total" data-k="total"></div>
      <div class="lab-row pins"><fieldset class="mode"><legend>${E(T.move)}</legend><label><input type="radio" name="lab-pin" value="a"> ${E(T.pinA)}</label><label><input type="radio" name="lab-pin" value="b"> ${E(T.pinB)}</label></fieldset>
        <label>a <input data-k="ax" type="number" step="1" style="width:3.6em"><input data-k="ay" type="number" step="1" style="width:3.6em"></label>
        <label>b <input data-k="bx" type="number" step="1" style="width:3.6em"><input data-k="by" type="number" step="1" style="width:3.6em"></label></div>
      <div class="lab-row"><button type="button" data-a="step">${E(T.step)}</button><button type="button" data-a="all">${E(T.all)}</button><button type="button" data-a="restart">${E(T.restart)}</button><span data-k="steplog" class="scanlog"></span></div>
      <pre class="code lab-code" data-k="code"></pre>
      <div class="table-wrap"><table class="contrib trace" data-k="trace"></table></div>
      <div class="lab-row"><label>${E(T.cap)} <input data-k="cap" type="number" step="1" min="0" style="width:4em"></label>
        <span data-k="edgeinfo"></span></div>
      <div class="lab-row"><button type="button" data-a="undo">${E(T.undo)}</button><button type="button" data-a="redo">${E(T.redo)}</button><button type="button" data-a="reset">${E(T.reset)}</button>
        <button type="button" data-a="snap">${E(T.snap)}</button><button type="button" data-a="export">${E(T.export)}</button></div>
      <p class="lab-status" data-k="status" aria-live="polite"></p>
      <div class="lab-why" data-k="why"></div>
      <h4>${E(T.cmpTitle)}</h4>
      <div class="table-wrap"><table class="contrib" data-k="cmp"></table></div>
      <div class="lab-snap" data-k="snapout"></div>
    </div>
  </div>`;
  const $ = k => root.querySelector(`[data-k="${k}"]`);
  const boardEl = $('board');

  const input = s => ({grid: s.grid, a: s.a, b: s.b, pattern: s.pattern, policy: s.policy, ...(s.policy === 'custom' ? {mid: s.mid} : {})});
  const scene = s => ({...fixtures[s.scene], grid: s.grid, a: s.a, b: s.b, capacity: s.capacity, background: s.background, blocked: s.blocked});
  function compute(s) {
    const r = route(input(s));
    if (!r.ok) return {r, part: null, m: null};
    const part = partialAt(r, s.step === null ? Infinity : s.step);
    const m = metrics(r.edges, s.background, s.capacity, s.grid);
    const hits = r.path.filter(c => s.blocked.some(b => b[0] === c[0] && b[1] === c[1]));
    return {r, part, m, hits};
  }
  function explain(before, after, lead) {
    const b = compute(before), a = compute(after);
    const out = [lead];
    if (!a.r.ok) return out.join(' ');
    if (b.r.ok) {
      const d = edgeDiff(a.r.edges, b.r.edges);
      out.push(d.onlyFirst.length || d.onlySecond.length ? T.why.edges(d.onlyFirst.map(fmtEdge).join(', '), d.onlySecond.map(fmtEdge).join(', ')) : T.why.same);
      if (b.r.mid !== a.r.mid) out.push(T.why.mid(b.r.mid ?? '—', a.r.mid ?? '—'));
      if (b.r.length !== a.r.length) out.push(T.why.len(b.r.length, a.r.length));
      if (b.r.bends !== a.r.bends) out.push(T.why.bends(b.r.bends, a.r.bends));
      out.push(T.why.delta(b.m.total, a.m.total));
    }
    return out.join(' ');
  }
  function commit(next, message = '') {
    undo.push(clone(st)); if (undo.length > 200) undo.shift();
    redo.length = 0;
    st = next; ui.message = message;
    render();
  }
  const locked = what => spec?.lock?.includes(what);

  function render() {
    const {r, part, m, hits} = compute(st);
    const sc = scene(st);
    const view = {scene: sc, path: part?.path ?? null, waypoints: part?.complete ? r.waypoints : [], omitted: part?.complete ? r.omitted : [],
      showMid: r.ok && r.mid !== null ? {axis: st.pattern === 'VHV' ? 'y' : 'x', value: r.mid} : null, showUsage: 'all', physical: ui.physical, selEdge: ui.selEdge,
      partial: part && !part.complete ? {k: part.path.length - 1, n: r.length} : null, curCell: part && !part.complete ? part.path[part.path.length - 1] : null, invalid: !r.ok};
    const had = document.activeElement && boardEl.contains(document.activeElement) ? document.activeElement.dataset?.pin : null;
    boardEl.innerHTML = Board(view, {width: W, height: H, id: 'lab-board-svg', lang, pickable: true});
    if (had) boardEl.querySelector(`[data-pin="${had}"]`)?.focus({preventScroll: true});
    $('scene').value = st.scene;
    root.querySelectorAll('input[name="lab-pat"]').forEach(x => { x.checked = x.value === st.pattern; });
    root.querySelectorAll('input[name="lab-pin"]').forEach(x => { x.checked = x.value === ui.pin; });
    $('policy').value = st.policy; $('midwrap').hidden = st.policy !== 'custom'; if (document.activeElement !== $('mid')) $('mid').value = st.mid ?? '';
    $('phys').checked = ui.physical; $('phys').disabled = !fixtures[st.scene].physical;
    for (const [k, v] of [['ax', st.a[0]], ['ay', st.a[1]], ['bx', st.b[0]], ['by', st.b[1]]]) if (document.activeElement !== $(k)) $(k).value = v;
    if (document.activeElement !== $('cap')) $('cap').value = st.capacity;
    // summary
    if (!r.ok) {
      $('total').innerHTML = `<span>${E(T.invalid)}</span><b class="bad">${E(r.errors.map(e => T.err[e.code] ?? e.code).join(' · '))}</b>`;
    } else if (!part.complete) {
      $('total').innerHTML = `<span>${E(T.out.len)}</span><b>${part.path.length - 1} / ${r.length}*</b><span>${E(T.out.mid)}</span><b>${r.mid ?? '—'}</b><span>${E(T.out.total)}</span><b class="muted">—</b>`;
    } else {
      const manh = Math.abs(st.a[0] - st.b[0]) + Math.abs(st.a[1] - st.b[1]);
      $('total').innerHTML = `<span>${E(T.out.len)}</span><b>${r.length}${r.length !== manh ? ` <small>(${E(T.out.manh)} ${manh})</small>` : ''}</b>
        <span>${E(T.out.bends)}</span><b>${r.bends}</b>
        <span>${E(T.out.mid)}</span><b>${r.mid === null ? '—' : `${st.pattern === 'VHV' ? 'my' : 'mx'} = ${r.mid}`}</b>
        <span>${E(T.out.corners)}</span><b class="small">${E(r.waypoints.map(fmtCell).join(' '))}</b>
        <span>${E(T.out.omitted)}</span><b class="small">${r.omitted.length ? E(r.omitted.map(o => `#${o.index + 1} @ ${fmtCell(o.at)}`).join(', ')) : E(T.none)}</b>
        <span>${E(T.out.total)}</span><b class="${m.total > 0 ? 'bad' : 'ok'}">${m.total}</b>
        <span>${E(T.out.added)}</span><b>${m.added}</b>
        <span>${E(T.out.max)} · ${E(T.out.count)}</span><b>${m.max} · ${m.count}</b>
        <span>${E(T.out.hot)}</span><b class="small">${E(m.routeHot.map(fmtEdge).join(', ') || T.none)}</b>
        ${st.blocked.length ? `<span>${E(T.out.blocked)}</span><b class="${hits.length ? 'bad' : 'ok'}">${E(hits.map(fmtCell).join(' ') || T.none)}</b>` : ''}`;
    }
    // stepper + pseudocode + trace
    const stepNow = r.ok ? (part.complete ? r.trace[r.trace.length - 1] : part.step) : null;
    $('steplog').textContent = r.ok ? (part.complete ? '' : T.partial(part.path.length - 1, r.length)) : '';
    $('code').innerHTML = PSEUDO[lang].map((line, i) => `<div class="${stepNow?.line === i + 1 ? 'hl' : ''}"><i>${i + 1}</i>${E(line.replace(/\s+\/\/.*$/, ""))}</div>`).join('');
    if (r.ok) {
      const upto = part.complete ? r.trace.length : part.k + 1;
      $('trace').innerHTML = `<thead><tr>${T.traceHead.map(h => `<th scope="col">${E(h)}</th>`).join('')}</tr></thead><tbody>${r.trace.slice(0, upto).map((s, i) => `<tr class="${i === upto - 1 ? 'sel' : ''}"><td>${i}</td><td>${s.line}</td><td>${E(T.ops[s.op])}</td><td>${E(s.op === 'step' ? `#${s.seg + 1} ${fmtEdge(s.edge)}` : s.op === 'mid' ? `${s.axis === 'x' ? 'mx' : 'my'} = ${s.mid}` : s.op === 'zero' ? `#${s.seg + 1} @ ${fmtCell(s.at)}` : s.op === 'done' ? `${s.length} / ${s.bends}` : '')}</td></tr>`).join('')}</tbody>`;
    } else $('trace').innerHTML = '';
    // selected edge
    if (ui.selEdge) {
      const u = usageMap(st.background).get(ui.selEdge) ?? 0;
      $('edgeinfo').innerHTML = `${E(T.edge)} <b>${E(fmtEdge(ui.selEdge))}</b> · ${E(T.usage)} <button type="button" class="btn small" data-a="u-">−</button> <b data-k="usageval">${u}</b> <button type="button" class="btn small" data-a="u+">+</button>`;
    } else $('edgeinfo').textContent = '';
    // comparison table (same frozen background, never sequential)
    const rows = comparePatterns({grid: st.grid, a: st.a, b: st.b, background: st.background, capacity: st.capacity, policy: st.policy === 'custom' ? 'floor' : st.policy, patterns: PATS});
    const rr = route({...input(st), pattern: 'HVH', policy: 'round'});
    const rrm = rr.ok ? metrics(rr.edges, st.background, st.capacity, st.grid) : null;
    const hitN = p => (p ?? []).filter(c => st.blocked.some(b => b[0] === c[0] && b[1] === c[1])).length;
    $('cmp').innerHTML = `<thead><tr>${T.cmpHead.map(h => `<th scope="col">${E(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(c => c.ok ? `<tr class="${c.pattern === st.pattern ? 'sel' : ''}"><th scope="row">${E(PATNAME[c.pattern])}${c.pattern === st.pattern ? ` · ${E(T.cur)}` : ''}</th><td>${c.length}</td><td>${c.bends}</td><td>${c.total}</td><td>${c.added}</td><td>${hitN(c.path)}</td></tr>` : `<tr><th>${E(PATNAME[c.pattern])}</th><td colspan="5">—</td></tr>`).join('')}
      ${rrm ? `<tr class="muted"><th scope="row">${E(T.roundRow)}</th><td>${rr.length}</td><td>${rr.bends}</td><td>${rrm.total}</td><td>${rrm.added}</td><td>${hitN(rr.path)}</td></tr>` : ''}</tbody>`;
    // why, snapshot, banner
    $('status').textContent = ui.message;
    $('why').innerHTML = `<p>${E(ui.why ?? T.why.start)}</p>${st.policy === 'custom' ? `<p class="small">${E(T.extNote)}</p>` : ''}`;
    if (ui.snapshot) {
      const b = compute(ui.snapshot), a = {r, m};
      const row = (k, f) => `<tr><th scope="row">${E(k)}</th><td>${E(f(b))}</td><td>${E(f(a))}</td></tr>`;
      $('snapout').innerHTML = `<h4>${E(T.snapTitle)}</h4><table class="contrib"><tbody>${row(T.pattern, x => `${ui.snapshot === x ? '' : ''}${x === a ? st.pattern : ui.snapshot.pattern} · ${x === a ? st.policy : ui.snapshot.policy}`)}
        ${row('a → b', x => x === a ? `${fmtCell(st.a)} → ${fmtCell(st.b)}` : `${fmtCell(ui.snapshot.a)} → ${fmtCell(ui.snapshot.b)}`)}
        ${row(T.out.len, x => x.r.ok ? x.r.length : '—')}${row(T.out.bends, x => x.r.ok ? x.r.bends : '—')}${row(T.out.total, x => x.m ? x.m.total : '—')}${row(T.cap, x => x === a ? st.capacity : ui.snapshot.capacity)}</tbody></table>`;
    } else $('snapout').innerHTML = `<p class="small muted">${E(T.snapNone)}</p>`;
    $('banner').hidden = !ui.banner; $('banner').innerHTML = ui.banner;
    onChange(api);
  }

  const setPin = (which, c, lead = true) => {
    if (locked('pins')) { ui.message = T.locked; render(); return; }
    const before = clone(st), next = {...st, [which]: [c[0], c[1]], step: null};
    ui.why = explain(before, next, T.why.pin(which, fmtCell(st[which]), fmtCell(c)));
    commit(next, lead ? '' : '');
  };
  // pointer: drag a pin, or click a cell / an edge
  let drag = null;
  const toLocal = ev => { const svg = boardEl.querySelector('svg'); const b = svg.getBoundingClientRect(); return [(ev.clientX - b.left) * W / b.width, (ev.clientY - b.top) * H / b.height]; };
  boardEl.addEventListener('pointerdown', ev => { const p = ev.target.closest('[data-pin]'); if (p) { drag = p.dataset.pin; ui.pin = drag; boardEl.setPointerCapture?.(ev.pointerId); ev.preventDefault(); } });
  boardEl.addEventListener('pointermove', ev => {
    if (!drag) return;
    const c = cellAt({scene: scene(st)}, {width: W, height: H}, ...toLocal(ev));
    if (c && cellKey(c) !== cellKey(st[drag])) { st = {...st, [drag]: c, step: null}; boardEl.innerHTML = Board({scene: scene(st), path: route(input(st)).path, showUsage: 'all'}, {width: W, height: H, id: 'lab-board-svg', lang, pickable: true}); }
  });
  const endDrag = () => {
    if (!drag) return;
    const which = drag; drag = null;
    const target = st[which];
    st = {...st, [which]: clone(lastCommitted[which])};
    if (cellKey(target) !== cellKey(st[which])) setPin(which, target); else render();
  };
  let lastCommitted = clone(st);
  boardEl.addEventListener('pointerup', endDrag); boardEl.addEventListener('pointercancel', endDrag);
  boardEl.addEventListener('click', ev => {
    const e = ev.target.closest('[data-edge]');
    if (e) { ui.selEdge = e.dataset.edge; render(); return; }
    const c = ev.target.closest('[data-cell]');
    if (c) { const cell = c.dataset.cell.split(',').map(Number); if (cellKey(cell) !== cellKey(st[ui.pin])) setPin(ui.pin, cell); }
  });
  boardEl.addEventListener('keydown', ev => {
    const p = ev.target.closest('[data-pin]');
    if (!p) return;
    const d = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1]}[ev.key];
    if (!d) return;
    ev.preventDefault();
    const w = p.dataset.pin, c = [st[w][0] + d[0], st[w][1] + d[1]];
    if (c[0] < 0 || c[1] < 0 || c[0] >= st.grid.nx || c[1] >= st.grid.ny) return;
    ui.pin = w; setPin(w, c);
  });

  function setUsage(k, v) {
    if (locked('usage')) { ui.message = T.locked; render(); return; }
    const old = usageMap(st.background).get(k) ?? 0;
    const bg = st.background.filter(u => edgeKey(u.edge[0], u.edge[1]) !== k);
    if (v > 0) bg.push({edge: edgeCells(k), usage: v});
    const next = {...st, background: bg};
    ui.why = explain(st, next, T.why.use(fmtEdge(k), old, v));
    commit(next);
  }

  root.addEventListener('click', ev => {
    const a = ev.target.closest('[data-a]')?.dataset.a;
    if (!a) return;
    const {r} = compute(st);
    if (a === 'step' && r.ok) { const n = r.trace.length - 1; const k = st.step === null ? 0 : Math.min(n, st.step + 1); commit({...st, step: k >= n ? null : k}); }
    if (a === 'all') commit({...st, step: null});
    if (a === 'restart') commit({...st, step: 0});
    if (a === 'undo' && undo.length) { redo.push(clone(st)); st = undo.pop(); ui.message = T.undone; render(); }
    if (a === 'redo' && redo.length) { undo.push(clone(st)); st = redo.pop(); render(); }
    if (a === 'reset') { ui.why = null; commit(fromScene(spec?.scene ?? st.scene), T.resetDone); if (ui.challenge) ui.challenge.ops = {}; }
    if (a === 'u+' || a === 'u-') { const u = usageMap(st.background).get(ui.selEdge) ?? 0; const v = Math.max(0, u + (a === 'u+' ? 1 : -1)); if (v !== u) setUsage(ui.selEdge, v); }
    if (a === 'snap') { ui.snapshot = clone(st); ui.message = T.snapSaved; render(); }
    if (a === 'export') {
      const c = compute(st);
      const blob = new Blob([JSON.stringify({input: input(st), capacity: st.capacity, background: st.background, blocked: st.blocked, path: c.r.path, edges: c.r.edges, length: c.r.length, bends: c.r.bends, metrics: c.m && {total: c.m.total, max: c.m.max, count: c.m.count, added: c.m.added}}, null, 1)], {type: 'application/json'});
      const u = URL.createObjectURL(blob), l = document.createElement('a'); l.href = u; l.download = 'z-route-lab.json'; l.click(); setTimeout(() => URL.revokeObjectURL(u), 1000);
    }
    if (a === 'back' && ui.returnTo) { const fn = ui.returnTo; ui.returnTo = null; ui.banner = ''; render(); fn(); }
  });
  root.addEventListener('change', ev => {
    const k = ev.target.dataset.k;
    if (ev.target.name === 'lab-pat') {
      if (locked('pattern')) { ui.message = T.locked; render(); return; }
      const next = {...st, pattern: ev.target.value, step: null};
      ui.why = explain(st, next, T.why.pat(st.pattern, next.pattern)); commit(next); return;
    }
    if (ev.target.name === 'lab-pin') { ui.pin = ev.target.value; render(); return; }
    if (k === 'scene') { spec = null; ui.challenge = null; ui.banner = ''; ui.selEdge = null; ui.why = null; ui.physical = false; commit(fromScene(ev.target.value)); }
    if (k === 'policy') {
      if (locked('policy')) { ui.message = T.locked; render(); return; }
      const r0 = route(input(st));
      const next = {...st, policy: ev.target.value, mid: ev.target.value === 'custom' ? (r0.mid ?? 0) : st.mid, step: null};
      ui.why = explain(st, next, T.why.pol(st.policy, next.policy)); commit(next);
    }
    if (k === 'mid') { const v = Number(ev.target.value); const next = {...st, mid: Number.isInteger(v) ? v : st.mid, step: null}; ui.why = explain(st, next, T.why.mid(st.mid, next.mid)); commit(next); }
    if (k === 'cap') {
      if (locked('capacity')) { ev.target.value = st.capacity; ui.message = T.locked; render(); return; }
      const v = Number(ev.target.value); if (!Number.isInteger(v) || v < 0) { render(); return; }
      const next = {...st, capacity: v}; ui.why = explain(st, next, T.why.cap(st.capacity, v)); commit(next);
    }
    if (['ax', 'ay', 'bx', 'by'].includes(k)) {
      const w = k[0], i = k[1] === 'x' ? 0 : 1, v = Number(ev.target.value);
      if (!Number.isInteger(v)) { render(); return; }
      const c = clone(st[w]); c[i] = v; setPin(w, c); // out-of-grid values are accepted into the state and reported as invalid
    }
    if (k === 'phys') { ui.physical = ev.target.checked; render(); }
  });

  const api = {
    getState: () => clone(st),
    result: () => { const c = compute(st); return {ok: c.r.ok, errors: c.r.errors, path: c.r.path, edges: c.r.edges, length: c.r.length, bends: c.r.bends, mid: c.r.mid, omitted: c.r.omitted, partial: c.part ? !c.part.complete : null, partialPath: c.part?.path ?? null, metrics: c.m && {total: c.m.total, added: c.m.added, max: c.m.max, count: c.m.count}, hits: c.hits ?? []}; },
    snapshot: () => ui.snapshot && clone(ui.snapshot),
    ops: () => clone(ui.challenge?.ops ?? {}),
    activeChallenge: () => ui.challenge?.id ?? null,
    why: () => ui.why,
    /** Take over a film frame: the exact scene, endpoints, rule and construction step on screen (not a chapter preset). */
    load(h, {returnTo = null} = {}) {
      if (!h) return;
      spec = null; ui.challenge = null; ui.returnTo = returnTo; ui.why = null;
      const mm = Math.floor(h.time / 60), ss = String(Math.floor(h.time % 60)).padStart(2, '0');
      ui.banner = `${E(T.fromFilm(h.cueId, `${mm}:${ss}`, h.step !== null))}${returnTo ? ` <button type="button" class="btn small" data-a="back">${E(T.back)}</button>` : ''}`;
      const base = fromScene(LAB_SCENES.includes(h.scene) ? h.scene : 'play');
      commit({...base, scene: h.scene, grid: clone(h.input.grid), a: clone(h.input.a), b: clone(h.input.b), pattern: h.input.pattern, policy: h.input.policy, mid: h.input.mid ?? null, background: clone(h.background), capacity: h.capacity, step: h.step});
    },
    setup(ch) {
      spec = ch.lab; ui.challenge = {id: ch.id, ops: {}}; ui.why = null;
      ui.banner = E(T.challenge(text.ch[ch.id].title));
      commit(fromScene(ch.lab.scene), text.ch[ch.id].goal);
    },
    setPin: (w, c) => setPin(w, c),
    setPattern(p) { const el = root.querySelector(`input[name="lab-pat"][value="${p}"]`); el.checked = true; el.dispatchEvent(new Event('change', {bubbles: true})); },
    setPolicy(p) { const el = $('policy'); el.value = p; el.dispatchEvent(new Event('change', {bubbles: true})); },
    setCapacity(v) { const el = $('cap'); el.value = v; el.dispatchEvent(new Event('change', {bubbles: true})); },
    setUsage: (k, v) => setUsage(k, v),
    selectEdge(k) { ui.selEdge = k; render(); },
    step() { root.querySelector('[data-a="step"]').click(); },
    loadScene(id) { const el = $('scene'); el.value = id; el.dispatchEvent(new Event('change', {bubbles: true})); },
    message: () => ui.message,
    save: () => ({st: clone(st), pin: ui.pin, snapshot: ui.snapshot && clone(ui.snapshot), physical: ui.physical}),
    restore(saved) {
      if (!saved?.st?.grid || !LAB_SCENES.includes(saved.st.scene) && !fixtures[saved.st.scene]) return;
      ui.pin = saved.pin ?? 'b'; ui.snapshot = saved.snapshot ?? null; ui.physical = Boolean(saved.physical);
      commit(clone(saved.st), '');
    },
  };
  const _render = render;
  render = function () { _render(); lastCommitted = clone(st); };
  render();
  return api;
}
