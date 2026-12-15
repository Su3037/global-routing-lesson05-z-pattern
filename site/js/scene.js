// Film scene composition: board + panel + caption for one semantic state. Used by render.html (frame export) and
// by the in-page scene preview. Pure string output from state; no timing logic here. Every number on a panel
// comes from state.report (computed by domain.js in timeline.resolveBoard).
import {Board, escapeText as E} from './board.js';
import {fmtCell, fmtEdge, route, metrics, sceneInput} from './domain.js';
import {PSEUDO} from './pseudo.js';

const TXT = {
  zh: {
    brand: 'Su3037 · Global Routing Lesson 05', titleWords: ['Z', ' 形', '布', '线'], titleSub: '两次拐弯，多一个选择', kicker2: '全局布线 · 第 5 课', formula: 'H → V → H',
    terms: ['GCell：粗网格的一个格子，坐标（列 x，行 y）', '格边：相邻两个 GCell 之间；容量 = 能走几条线', '输入：网格、a、b、方向、中点规则 → 输出：相邻 GCell 序列 + 格边'],
    l: ['L-HV：先横后竖，1 个弯', 'Z：竖段可以放在别的列'],
    orient: {HVH: 'HVH：横 → 竖 → 横，竖段在中点列 mx', VHV: 'VHV：竖 → 横 → 竖，横段在中点行 my', rule: '本课：mx = ⌊(ax + bx) / 2⌋'},
    mid: ['a = (0, 0)，b = (3, 1)', 'mx = ⌊(0 + 3) / 2⌋ = ⌊1.5⌋ = 1', '角点：(1, 0) 与 (1, 1)'],
    th: {k: '步', op: '操作', seg: '段', edge: '新边', cells: '已走格数', pattern: '模式', len: '长度', bends: '弯', ov: '溢出', added: '新增', mid: '中点', path: '路径'},
    ops: {validate: '检查输入', same: 'a = b', aligned: '同行/同列', mid: '算中点', step: '走一格', zero: '零长度段', done: '完成'},
    segName: ['第 1 段', '第 2 段', '第 3 段'],
    summary: (r) => `${r.path.length} 个 GCell · ${r.length} 条边 · ${r.bends} 个弯`,
    vs: {same: '长度相同，格边不同', only: (k) => `只在这条里：${k}`},
    notes: {
      proof: ['每段只改一个坐标、每步一格 → 相邻 GCell', '中点夹在两端之间 → x、y 各自单调', '步数 = |Δx| + |Δy|：曼哈顿距离，最短', '最短 ≠ 不拥挤；也不检查障碍'],
      summary: ['算中点，走三段，跳过零长度段', '弯数和边从展开后的路径里数', '比较候选：同一个冻结背景、同一个容量', 'Z 不保证更好：要量'],
      limits: ['只处理两个引脚', '不拆线重布、不知道轨道和过孔', '不看障碍：失败就该换迷宫搜索', '溢出只是粗网格上的估计'],
    },
    cx: ['中点、角点：O(1)', '展开 L 条单位边：O(L) 时间与空间', '用哈希表更新占用：O(L)', '扫描整个网格求总溢出：O(|E|)，另算', '渲染、排序、日志不算进算法'],
    deg: {adj: '(0,0) → (1,2)：mx = ⌊0.5⌋ = 0', adjR: '第 1 段长度 0 → 省略 · 只有 1 个弯', row: '同一行：直线，0 个弯', same: 'a = b：1 个 GCell，0 条边'},
    ov: {def: '溢出(e) = max(0, 占用(e) − 容量(e))', bg: '背景（冻结）', cap: '容量', helps: 'Z 绕开了已占用的边', hurts: 'Z 正好走上已占用的边', none: '无', tie: '平局'},
    src: ['芯片 12 × 8 · GCell 3 × 4 · 4 × 2 个 · 容量 2', 'i = ⌊x / 3⌋，j = ⌊y / 4⌋，再截断到网格内', 'A (1, 1) → (0, 0) · D (8, 5) → (2, 1)', '背景：其他线网（二引脚 L-HV，四引脚星形 L），标为上下文'],
    names: ['源 Python：prefer = "HZ" → 先横（HVH）', '其他任何字符串 → 先竖（VHV）', 'L 的 "HV" ≠ Z 的 HVH：1 个弯 vs 2 个弯', '本课：拼错的模式名直接报错'],
    rounding: {head: ['实现', '中点', '路径'], py: 'Python  (ax + bx) // 2', js: '浏览器  Math.round', note: '同样 4 条边，占用不同的格边'},
    zero: ['“不同行不同列 ⇒ 三段两弯”？', '(0,0) → (1,2)：mx = 0 → 第 1 段长度 0', '实际只有 1 个弯：要从路径里数'],
    two: ['源芯片只有 2 行：my = ⌊(0 + 1) / 2⌋ = 0', 'A → D 的 VHV 退化成 L-HV', '源例子的二引脚线网都同行或同列：Z = L'],
    rev: ['a、b 对调：⌊(ax + bx)/2⌋ 不变 → 边集合不变', '镜像翻转：floor 变成 ceil → 路径可能变，长度不变'],
    custom: (m) => [`自选中点 mx = ${m}（扩展，不是本课的 Z）`, 'mx 在 [ax, bx] 内：长度 = 曼哈顿距离', 'mx 在外面：折返，路径变长'],
    frozen: ['候选都对着同一个背景比较', '错误做法：先放下 L，再评价 Z', '平局也是合法结果'],
    wall: ['第 3 列 0–3 行被挡住，第 4 行有缺口', '每种固定模式都碰到障碍 → 路径检查失败', 'Z 不会自己绕路 → 交给迷宫搜索'],
    hits: (n) => `碰到障碍的格子：${n}`,
    story: {
      city: ['成千上万条线要连', '全局布线：先在粗网格上规划'],
      grid: ['GCell 与格边 · 每条边有容量'],
      l: ['L：只拐一个弯', '正好穿过最挤的一排', '换个形状？'],
      z: ['Z：横、竖、横', '竖段在中间那一列'],
      build: ['横走到第 1 列', '竖走到 b 的行', '横走到 b'],
      hurts: ['Z 不总是更好', '背景一换，结果反过来', '要量，不能猜'],
      wall: ['一堵墙', '固定形状都绕不过去', '下一课：迷宫布线'],
      round: ['取整决定走哪一列', '本课：向下取整'],
      chip: ['先试 L、Z 这样的快速形状', '难线交给更慢的搜索', '形状固定 → 快', '形状固定 → 不看障碍', '先算路径，再量拥挤', 'Z：多一个选择'],
    },
    end: {lab: '实验台 · 挑战 · 在线 Python', site: 'su3037.github.io/global-routing-lesson05-z-pattern', credit: '音乐：We Never (Remix)（若如初见）· Hi Noise / 秋成 · 不在本课的开放许可内'},
  },
  en: {
    brand: 'Su3037 · Global Routing Lesson 05', titleWords: ['Z', '-shape', ' rout', 'ing'], titleSub: 'Two bends, one more choice', kicker2: 'Global routing · Lesson 5', formula: 'H → V → H',
    terms: ['GCell: one cell of the coarse grid, at (column x, row y)', 'Edge: between neighbouring GCells; capacity = how many wires fit', 'Input: grid, a, b, orientation, midpoint rule → output: adjacent GCells + edges'],
    l: ['L-HV: across then up, 1 bend', 'Z: the vertical piece can move to another column'],
    orient: {HVH: 'HVH: across → up → across, vertical piece in column mx', VHV: 'VHV: up → across → up, horizontal piece in row my', rule: 'This lesson: mx = ⌊(ax + bx) / 2⌋'},
    mid: ['a = (0, 0), b = (3, 1)', 'mx = ⌊(0 + 3) / 2⌋ = ⌊1.5⌋ = 1', 'corners: (1, 0) and (1, 1)'],
    th: {k: 'step', op: 'operation', seg: 'piece', edge: 'new edge', cells: 'cells so far', pattern: 'pattern', len: 'length', bends: 'bends', ov: 'overflow', added: 'added', mid: 'middle', path: 'path'},
    ops: {validate: 'validate', same: 'a = b', aligned: 'same row/column', mid: 'middle', step: 'one cell', zero: 'zero-length piece', done: 'done'},
    segName: ['piece 1', 'piece 2', 'piece 3'],
    summary: (r) => { const pl = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`; return `${pl(r.path.length, "GCell")} · ${pl(r.length, "edge")} · ${pl(r.bends, "bend")}`; },
    vs: {same: 'same length, different edges', only: (k) => `only in this one: ${k}`},
    notes: {
      proof: ['each piece changes one coordinate, one cell per step → neighbours', 'the middle lies between the ends → x and y each monotone', 'steps = |Δx| + |Δy|: Manhattan distance, shortest', 'shortest ≠ uncongested; obstacles are not checked'],
      summary: ['compute the middle, walk three pieces, skip zero-length ones', 'count edges and bends from the expanded path', 'compare candidates on one frozen background and capacity', 'a Z is not guaranteed better: measure'],
      limits: ['two pins only', 'no rip-up and reroute, no tracks or vias', 'ignores obstacles: on failure, switch to maze search', 'overflow is a coarse-grid estimate'],
    },
    cx: ['middle and corners: O(1)', 'expanding L unit edges: O(L) time and space', 'updating usage with a hash map: O(L)', 'scanning the grid for total overflow: O(|E|), separate', 'rendering, sorting and logging are not the algorithm'],
    deg: {adj: '(0,0) → (1,2): mx = ⌊0.5⌋ = 0', adjR: 'piece 1 has length 0 → omitted · only 1 bend', row: 'same row: straight, 0 bends', same: 'a = b: 1 GCell, 0 edges'},
    ov: {def: 'overflow(e) = max(0, usage(e) − capacity(e))', bg: 'background (frozen)', cap: 'capacity', helps: 'the Z avoids the used edge', hurts: 'the Z steps onto the used edge', none: 'none', tie: 'tie'},
    src: ['chip 12 × 8 · GCell 3 × 4 · 4 × 2 of them · capacity 2', 'i = ⌊x / 3⌋, j = ⌊y / 4⌋, then clamped to the grid', 'A (1, 1) → (0, 0) · D (8, 5) → (2, 1)', 'background: the other nets (two-pin L-HV, four-pin star of L), labelled as context'],
    names: ['source Python: prefer = "HZ" → horizontal first (HVH)', 'any other string → vertical first (VHV)', 'the L\'s "HV" ≠ the Z\'s HVH: 1 bend vs 2 bends', 'this lesson: a misspelled mode is an error'],
    rounding: {head: ['implementation', 'middle', 'path'], py: 'Python  (ax + bx) // 2', js: 'browser  Math.round', note: 'both 4 edges, occupying different edges'},
    zero: ['"off row and column ⇒ three pieces, two bends"?', '(0,0) → (1,2): mx = 0 → piece 1 has length 0', 'only 1 bend in fact: count it from the path'],
    two: ['the source chip has 2 rows: my = ⌊(0 + 1) / 2⌋ = 0', 'VHV from A to D degenerates into L-HV', 'every two-pin source net shares a row or column: Z = L'],
    rev: ['swap a and b: ⌊(ax + bx)/2⌋ unchanged → same edge set', 'mirror the grid: floor becomes ceil → path may change, length does not'],
    custom: (m) => [`chosen middle mx = ${m} (extension, not this lesson's Z)`, 'mx inside [ax, bx]: length = Manhattan distance', 'mx outside: the route doubles back and grows'],
    frozen: ['compare every candidate on the same background', 'wrong: deposit the L first, then judge the Z', 'a tie is a legitimate result'],
    wall: ['column 3 blocked in rows 0–3, gap in row 4', 'every fixed pattern hits a blocked cell → check fails', 'a Z never detours by itself → maze search'],
    hits: (n) => `blocked cells hit: ${n}`,
    story: {
      city: ['many thousands of wires', 'global routing: plan on a coarse grid first'],
      grid: ['GCells and edges · each edge has a capacity'],
      l: ['L: a single bend', 'right through the busiest row', 'another shape?'],
      z: ['Z: across, up, across', 'the vertical piece in the middle column'],
      build: ['across to column 1', 'up to b\'s row', 'across to b'],
      hurts: ['a Z is not always better', 'move the old wire, the result flips', 'measure, don\'t guess'],
      wall: ['a wall', 'no fixed shape gets around', 'next lesson: maze routing'],
      round: ['rounding decides the column', 'this lesson: floor'],
      chip: ['try fast shapes like L and Z first', 'hard nets go to slower search', 'fixed shape → fast', 'fixed shape → blind to obstacles', 'build the path, then measure crowding', 'Z: one more option'],
    },
    end: {lab: 'Lab · Challenges · Online Python', site: 'su3037.github.io/global-routing-lesson05-z-pattern', credit: 'Music: We Never (Remix) · Hi Noise / Qiucheng · not covered by this lesson\'s open licence'},
  },
};

const num = v => `<b class="num">${E(v)}</b>`;
const list = (items, reveal, cls = 'notes') => `<ul class="${cls}">${items.map((x, i) => `<li class="${i < reveal ? 'on' : 'off'}">${E(x)}</li>`).join('')}</ul>`;
const cells = p => (p ?? []).map(fmtCell).join(' ');
const PATNAME = {LHV: 'L-HV', LVH: 'L-VH', HVH: 'HVH', VHV: 'VHV', round: 'HVH round', reverse: 'b → a'};

function code(lang, active) {
  return `<pre class="code">${PSEUDO[lang].map((line, i) => `<div class="${active.includes(i + 1) ? 'hl' : ''}"><i>${i + 1}</i>${E(line.split('//')[0].trimEnd())}</div>`).join('')}</pre>`;
}
function traceRow(st, t) {
  if (!st) return '';
  const what = st.op === 'step' ? `${t.segName[st.seg]} · ${fmtEdge(st.edge)}` : st.op === 'mid' ? `${st.axis === 'x' ? 'mx' : 'my'} = ${st.mid}` : st.op === 'zero' ? `${t.segName[st.seg]} · 0` : '';
  return `<div class="eq big">${E(t.ops[st.op] ?? st.op)}${what ? ` · ${E(what)}` : ''}</div>`;
}
function cmpTable(rows, t, hi) {
  return `<table class="tbl"><tr><th>${E(t.th.pattern)}</th><th>${E(t.th.len)}</th><th>${E(t.th.bends)}</th><th>${E(t.th.ov)}</th></tr>${rows.map(r => `<tr class="${r.name === hi ? 'cur' : 'on'}"><td>${E(PATNAME[r.name] ?? r.name)}</td><td>${num(r.length)}</td><td>${num(r.bends)}</td><td>${r.total === null ? '—' : num(r.total)}</td></tr>`).join('')}</table>`;
}

const PANELS = {
  walk: (s) => `<p class="walk-step num">${E(s.lang === 'zh' ? `第 ${Number(s.panel.step.slice(1))} 步，共 9 步` : `Step ${Number(s.panel.step.slice(1))} of 9`)}</p>`,
  title(s, t) {
    const n = s.panel.shown === undefined ? Infinity : s.panel.shown;
    const head = t.titleWords.map((w, i) => `<span class="${i < n ? 'on' : 'off'}">${E(w)}</span>`).join('');
    return `<div class="title-card"><div class="kicker">${E(s.filmTitle)}</div><h1 class="latin">${head}</h1><div class="hpwl" style="opacity:${n > 3 ? 1 : 0}">${E(t.formula)}</div><p style="opacity:${n > 4 ? 1 : 0}">${E(t.kicker2)} · ${E(t.titleSub)}</p></div>`;
  },
  story: (s, t) => list(t.story[s.panel.set], s.panel.reveal, 'story'),
  end: (s, t) => `<div class="end-card"><div class="kicker">${E(s.filmTitle)}</div><h1>${E(t.end.lab)}</h1><p class="site">${E(t.end.site)}</p><p class="credit ${s.panel.credit ? 'on' : 'off'}">${E(t.end.credit)}</p></div>`,
  notes: (s, t) => list(t.notes[s.panel.set], s.panel.reveal),
  terms: (s, t) => list(t.terms, s.panel.reveal),
  lshape(s, t) { const r = s.report; return list(t.l, s.panel.step + 1) + `<div class="eq big">L-HV: ${E(cells(r.path))}</div><div class="eq">${E(t.summary(r))}</div>`; },
  orient(s, t) { return list([t.orient.HVH, t.orient.VHV], 2) + `<div class="eq big ${s.panel.step >= 1 ? 'on' : 'off'}">${E(t.orient.rule)}</div><div class="eq">${E(s.panel.pat)} · ${E(t.th.mid)} = ${num(s.report.mid)} · ${E(t.summary(s.report))}</div>`; },
  mid(s, t) { return list(t.mid, s.panel.step + 2, 'notes') + (s.report.waypoints ? `<div class="eq big">${E(cells(s.report.waypoints))}</div>` : ''); },
  code(s, t) {
    const r = s.report, st = r.trace[r.k];
    return code(s.lang, st ? [st.line] : []) + traceRow(st, t) + `<div class="eq">${E(t.th.cells)}: ${num(r.partialPath.length)} · ${E(t.th.edge)}: ${num(r.partialPath.length - 1)}</div>`;
  },
  exec(s, t) {
    const r = s.report;
    const rows = r.trace.filter(x => x.op !== 'validate').map((x, i) => `<tr><td>${i + 1}</td><td>${E(t.ops[x.op])}</td><td>${x.op === 'step' || x.op === 'zero' ? E(t.segName[x.seg]) : x.op === 'mid' ? `mx = ${x.mid}` : ''}</td><td>${x.edge ? E(fmtEdge(x.edge)) : ''}</td><td>${x.path ? x.path.length : ''}</td></tr>`).join('');
    return `<table class="tbl"><tr><th>${E(t.th.k)}</th><th>${E(t.th.op)}</th><th>${E(t.th.seg)}</th><th>${E(t.th.edge)}</th><th>${E(t.th.cells)}</th></tr>${rows}</table><div class="eq big">${E(t.summary(r))}</div>${s.panel.bends ? `<div class="eq">◇ ${E(cells(r.waypoints))}</div>` : ''}`;
  },
  vs(s, t) {
    const r = s.report;
    const rows = [{name: s.report.input.pattern, length: r.length, bends: r.bends, total: null, path: r.path}, ...r.compare.map(c => ({...c, total: null}))];
    const only = r.compare.map(c => { const A = new Set(r.edges), Bs = new Set(c.edges); return `<div class="eq">${E(PATNAME[c.name])}: ${E(c.edges.filter(k => !A.has(k)).map(fmtEdge).join(', ') || '—')} · HVH: ${E(r.edges.filter(k => !Bs.has(k)).map(fmtEdge).join(', ') || '—')}</div>`; });
    return `<table class="tbl"><tr><th>${E(t.th.pattern)}</th><th>${E(t.th.len)}</th><th>${E(t.th.bends)}</th><th>${E(t.th.path)}</th></tr>${rows.map(x => `<tr class="on"><td>${E(PATNAME[x.name] ?? x.name)}</td><td>${num(x.length)}</td><td>${num(x.bends)}</td><td class="small">${E(cells(x.path))}</td></tr>`).join('')}</table>
      <div class="eq big">${E(t.vs.same)}</div>${s.panel.step >= 1 || s.panel.story ? only.join('') : ''}`;
  },
  complexity: (s, t) => list(t.cx, s.panel.reveal + 3),
  degenerate(s, t) {
    const r = s.report, sc = s.panel.scene;
    const lines = sc === 'adj' ? [t.deg.adj, t.deg.adjR] : sc === 'row' ? [t.deg.row] : [t.deg.same];
    return list(lines, 9) + `<div class="eq big">${E(cells(r.path))}</div><div class="eq">${E(t.summary(r))}</div>`;
  },
  overflow(s, t) {
    const r = s.report, m = r.metrics, L = r.compare[0];
    const rows = [L ? {name: 'LHV', length: L.length, bends: L.bends, total: L.total} : null, {name: 'HVH', length: r.length, bends: r.bends, total: m.total}].filter(Boolean);
    return `<div class="eq big">${E(t.ov.def)}</div><div class="eq">${E(t.ov.cap)} = ${num(s.board.scene.capacity)} · ${E(t.ov.bg)}: ${E(s.board.scene.background.map(u => `${fmtCell(u.edge[0])}–${fmtCell(u.edge[1])} = ${u.usage}`).join(', '))}</div>${s.panel.step >= 1 ? cmpTable(rows, t, 'HVH') : ''}${s.panel.step >= 1 ? `<div class="note">${E(s.panel.scene === 'helps' ? t.ov.helps : t.ov.hurts)}</div>` : ''}`;
  },
  source(s, t) {
    const r = s.report;
    let out = list(t.src, s.panel.step + 2);
    if (s.panel.step >= 2) out += cmpTable([{name: 'LHV', length: r.compare[0].length, bends: r.compare[0].bends, total: r.compare[0].added}, {name: 'HVH', length: r.length, bends: r.bends, total: r.metrics.added}], {...t, th: {...t.th, ov: t.th.added}}, 'HVH');
    return out;
  },
  names: (s, t) => list(t.names, s.panel.step + 2) + `<div class="eq">${E(PATNAME[s.report.input.pattern])}: ${E(t.summary(s.report))}</div>`,
  rounding(s, t) {
    const r = s.report, R = r.compare.find(c => c.name === 'round');
    return `<table class="tbl"><tr>${t.rounding.head.map(h => `<th>${E(h)}</th>`).join('')}</tr><tr class="on"><td>${E(t.rounding.py)}</td><td>${num(r.mid)}</td><td class="small">${E(cells(r.path))}</td></tr>${s.panel.step >= 1 && R ? `<tr class="on"><td>${E(t.rounding.js)}</td><td>${num(2)}</td><td class="small">${E(cells(R.path))}</td></tr>` : ''}</table>${s.panel.step >= 2 ? `<div class="note">${E(t.rounding.note)}</div>` : ''}`;
  },
  zero: (s, t) => list(t.zero, s.panel.step + 1) + `<div class="eq big">${E(cells(s.report.path))}</div><div class="eq">${E(t.summary(s.report))}</div>`,
  twoRows: (s, t) => list(t.two, s.panel.step + 1) + `<div class="eq">${E(PATNAME[s.report.input.pattern])}: ${E(cells(s.report.path))}</div>`,
  reverse: (s, t) => list(t.rev, s.panel.step + 1) + `<div class="eq">${E(cells(s.report.path))}</div>`,
  custom: (s, t) => list(t.custom(s.panel.mid), 3) + `<div class="eq big">${E(t.th.len)} = ${num(s.report.length)} · ${E(t.th.bends)} = ${num(s.report.bends)}</div>`,
  frozen(s, t) {
    const r = s.report, L = r.compare[0];
    return list(t.frozen, s.panel.step + 1) + cmpTable([{name: 'LHV', length: L.length, bends: L.bends, total: L.total}, {name: 'HVH', length: r.length, bends: r.bends, total: r.metrics.total}], t, 'HVH');
  },
  wall(s, t) { return list(t.wall, s.panel.step + 1) + (s.panel.step >= 1 ? `<div class="warn">${E(PATNAME[s.panel.pat])} · ${E(t.hits(s.report.blockedHits.map(fmtCell).join(' ')))}</div>` : ''); },
  cmp(s, t) {
    const sc = s.fixtures[s.panel.scene];
    const rows = ['LHV', 'HVH', 'VHV'].map(p => { const r = route(sceneInput(sc, {pattern: p})); return {name: p, length: r.length, bends: r.bends, total: metrics(r.edges, sc.background, sc.capacity, sc.grid).total}; });
    return cmpTable(rows.slice(0, s.panel.reveal === 0 ? 1 : 3), t, s.panel.hi) + list(t.story.l.slice(0, 0), 0);
  },
};

export function Scene(state, script, {lang = 'zh', captions = true, fixtures = null} = {}) {
  const t = TXT[lang];
  const cue = script.cues[state.cueIndex];
  const chapter = script.chapters[state.chapter][lang];
  const s = {...state, lang, filmTitle: script.title[lang], fixtures};
  let boards = '';
  if (state.panel.kind === 'walk') boards = walkStage(state, lang);
  else if (state.board && state.layout === 'wide') boards = `<div class="boards wide">${Board(state.board, {width: 1110, height: 776, id: 'film-board', lang, font: 22})}</div>`;
  else if (state.board) boards = `<div class="boards one ${state.layout === 'title' ? 'faded' : ''}">${Board(state.board, {width: 1060, height: 706, id: 'film-board', lang, font: 22})}</div>`;
  const panel = PANELS[state.panel.kind](s, t);
  const cap = captions && state.caption ? `<div class="caption"><div class="shade"></div><p class="main">${E(state.caption[lang])}</p>${lang === 'zh' && state.caption.en ? `<p class="second">${E(state.caption.en)}</p>` : ''}</div>` : '';
  const pcls = state.panel.kind === 'walk' ? ' walk' : !state.board ? ' full' : state.layout === 'wide' ? ' narrow' : '';
  return `<section class="film-frame layout-${state.layout}" data-cue="${state.cueId}" lang="${lang === 'zh' ? 'zh-CN' : 'en'}"><header><span class="brand">${E(t.brand)}</span><span class="chap">${E(chapter)}</span><span class="film">${E(script.title[lang].split(' · ')[0])}</span></header>${boards}<div class="panel${pcls}"><h2>${E(cue.title[lang])}</h2>${panel}</div>${cap}</section>`;
}

const WALK = {zh: {missing: '（实验台截图尚未录制：运行 scripts/record-walk.mjs）'}, en: {missing: '(Lab screenshots not recorded yet: run scripts/record-walk.mjs)'}};
const CURSOR = '<path d="M0 0 L0 30 L8 23 L13.5 35 L18.5 33 L13 21.5 L23 21.5 Z" fill="#fffdf8" stroke="#0b1b1f" stroke-width="2" stroke-linejoin="round"/>';
function walkStage(state, lang) {
  const w = state.walk;
  if (!w) return `<div class="walk-stage"><div class="walk-missing">${E(WALK[lang].missing)}</div></div>`;
  const W = 1380, H = Math.round(W * w.viewport.h / w.viewport.w);
  const [fx, fy, fw] = w.focus ?? [0, 0, w.viewport.w, w.viewport.h];
  const k = W / fw;
  const [cx0, cy0] = w.cursor ?? [w.viewport.w / 2, w.viewport.h / 2];
  const cx = (cx0 - fx) * k, cy = (cy0 - fy) * k;
  const ring = w.click == null ? '' : `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(12 + 40 * w.click).toFixed(1)}" fill="none" stroke="#ddbd78" stroke-width="4" opacity="${(1 - w.click).toFixed(3)}"/>`;
  return `<div class="walk-stage"><div class="walk-chrome"><i></i><i></i><i></i><span>su3037.github.io/global-routing-lesson05-z-pattern/${lang === 'en' ? '?lang=en' : ''}</span></div>
    <div class="walk-shot" style="width:${W}px;height:${H}px"><img src="${E(w.img)}" style="left:${(-fx * k).toFixed(1)}px;top:${(-fy * k).toFixed(1)}px;width:${(w.viewport.w * k).toFixed(1)}px;height:${(w.viewport.h * k).toFixed(1)}px" alt="">
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${ring}<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(1.25)">${CURSOR}</g></svg></div></div>`;
}

export {TXT as SCENE_TEXT};
