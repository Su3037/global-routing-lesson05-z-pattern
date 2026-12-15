// Checkpoint questions for the four films, and the small Z-route model in the "Try it" panel.
// Every path, middle, bend count and overflow the panel shows comes from domain.js (the same code as the lab).
// The panel works on its own copy of a scene; it never changes the film or the main lab.
import {route, metrics, sceneInput, clone, fmtCell, fmtEdge, edgeCells, edgeKey, usageMap, cellKey} from './domain.js';
import {Board, escapeText as E} from './board.js';

const t2 = (zh, en) => ({zh, en});

// after: the cue whose end is the pause point. answer: index of the correct option (tests/checkpoints.test.mjs
// recomputes every answer with domain.js).
export const CHECKPOINTS = {
  story: [
    {id: 'mid', after: 's05', short: t2('竖段在哪一列？', 'Which column for the vertical piece?'),
      q: t2('a = (0, 0)，b = (3, 1)。中点向下取整：Z 的竖段在第几列？', 'a = (0, 0), b = (3, 1). Rounding the middle down: which column holds the Z\'s vertical piece?'),
      options: [t2('第 1 列', 'Column 1'), t2('第 2 列', 'Column 2'), t2('第 1.5 列', 'Column 1.5'), t2('第 3 列', 'Column 3')], answer: 0, check: {kind: 'mid', scene: 'odd', policy: 'floor', options: [1, 2, 1.5, 3]},
      hints: [null, t2('2 是四舍五入的结果；本课向下取整。', '2 is what rounding gives; this lesson rounds down.'), t2('GCell 的列号是整数。', 'GCell columns are integers.'), t2('第 3 列是 b 自己的列：那就是 L 了。', 'Column 3 is b\'s own column: that would be an L.')],
      explain: t2('mx = ⌊(0 + 3) / 2⌋ = ⌊1.5⌋ = 1。竖段在第 1 列，拐点是 (1, 0) 和 (1, 1)。', 'mx = ⌊(0 + 3) / 2⌋ = ⌊1.5⌋ = 1. The vertical piece is in column 1, with corners (1, 0) and (1, 1).'),
      try: {title: t2('换取整规则、点格子移动 b，看中点列', 'Switch the rounding rule, click to move b, watch the middle'), scene: 'odd', controls: ['policy', 'moveB']}},
    {id: 'least', after: 's08', short: t2('哪种形状最不挤？', 'Which shape is least crowded?'),
      q: t2('拥挤的芯片上，L-HV、HVH、VHV 一样长。对着同一个背景，哪一种总溢出最少？', 'On the crowded chip, L-HV, HVH and VHV are equally long. Against the same background, which has the least total overflow?'),
      options: [t2('L-HV', 'L-HV'), t2('HVH', 'HVH'), t2('VHV', 'VHV'), t2('一样多', 'All the same')], answer: 2, check: {kind: 'least', scene: 'city', options: ['LHV', 'HVH', 'VHV', 'tie']},
      hints: [t2('L-HV 正好穿过最挤的那一排。', 'L-HV runs right through the busiest row.'), t2('HVH 的竖段落在一条已经满了的竖边上。', 'HVH\'s vertical piece lands on a vertical edge that is already full.'), null, t2('长度一样，用的格边不一样。', 'Same length, different edges.')],
      explain: t2('L-HV 溢出 3，HVH 溢出 1，VHV 溢出 0。长度相同，拥挤程度不同。', 'L-HV overflows by 3, HVH by 1, VHV by 0. Same length, different crowding.'),
      try: {title: t2('换模式，比较总溢出', 'Switch pattern and compare total overflow'), scene: 'city', controls: ['pattern']}},
    {id: 'wall', after: 's11', short: t2('有墙时能绕过去吗？', 'Can it get around a wall?'),
      q: t2('第 3 列的 0–3 行被挡住，只在第 4 行留了缺口。四种固定模式里，有哪一种能避开障碍？', 'Column 3 is blocked in rows 0–3 with a gap in row 4. Which of the four fixed patterns avoids the blocked cells?'),
      options: [t2('HVH', 'HVH'), t2('VHV', 'VHV'), t2('L-VH', 'L-VH'), t2('一种也没有', 'None of them')], answer: 3, check: {kind: 'wall', scene: 'wall', options: ['HVH', 'VHV', 'LVH', 'none']},
      hints: [t2('HVH 的中点列正好是第 3 列。', 'HVH\'s middle column is column 3 itself.'), t2('VHV 在第 2 行横穿第 3 列。', 'VHV crosses column 3 in row 2.'), t2('L-VH 在第 3 行横穿第 3 列。', 'L-VH crosses column 3 in row 3.'), null],
      explain: t2('每种模式都在 0–3 行中的某一行横穿第 3 列。固定形状不会自己绕路，需要迷宫搜索。', 'Every pattern crosses column 3 in one of rows 0–3. A fixed shape never detours by itself; that needs maze search.'),
      try: {title: t2('逐个试四种模式，看是否碰到障碍', 'Try all four patterns and check for blocked cells'), scene: 'wall', controls: ['pattern']}},
  ],
  concise: [
    {id: 'mid', after: 'k04', short: t2('向下取整的中点', 'The floor middle'),
      q: t2('a = (0, 0)，b = (3, 1)，HVH，中点向下取整。mx 是多少？', 'a = (0, 0), b = (3, 1), HVH, middle rounded down. What is mx?'),
      options: [t2('1', '1'), t2('2', '2'), t2('1.5', '1.5'), t2('0', '0')], answer: 0, check: {kind: 'mid', scene: 'odd', policy: 'floor', options: [1, 2, 1.5, 0]},
      hints: [null, t2('那是四舍五入（Math.round）的结果。', 'That is the rounded (Math.round) value.'), t2('中点必须是整数列号。', 'The middle must be an integer column.'), t2('(0 + 3) / 2 = 1.5，向下取整是 1。', '(0 + 3) / 2 = 1.5, which rounds down to 1.')],
      explain: t2('mx = ⌊(0 + 3) / 2⌋ = ⌊1.5⌋ = 1。换成四舍五入会得到 2：规则必须写明。', 'mx = ⌊(0 + 3) / 2⌋ = ⌊1.5⌋ = 1. Rounding would give 2: the rule must be stated.'),
      try: {title: t2('切换取整规则，或点格子移动 b', 'Switch the rounding rule, or click to move b'), scene: 'odd', controls: ['policy', 'moveB']}},
    {id: 'diff', after: 'k07', short: t2('和 L 差在哪条边？', 'Which edge differs from the L?'),
      q: t2('同一对端点 (0,0) → (3,1)：HVH 用到、而 L-HV 没有用到的竖边是哪一条？', 'Same pins (0,0) → (3,1): which vertical edge does HVH use that L-HV does not?'),
      options: [t2('(1,0)–(1,1)', '(1,0)–(1,1)'), t2('(3,0)–(3,1)', '(3,0)–(3,1)'), t2('(2,0)–(2,1)', '(2,0)–(2,1)'), t2('没有，两条完全一样', 'None, they are identical')], answer: 0, check: {kind: 'diffEdge', scene: 'odd', options: ['1,0|1,1', '3,0|3,1', '2,0|2,1', 'none']},
      hints: [null, t2('那是 L 的竖边：L 在 b 的列上竖走。', 'That is the L\'s vertical edge: the L goes up in b\'s column.'), t2('那是四舍五入（mx = 2）时的竖边。', 'That is the vertical edge when the middle is rounded (mx = 2).'), t2('长度一样，不代表格边一样。', 'Same length does not mean same edges.')],
      explain: t2('HVH 在 mx = 1 竖走，用 (1,0)–(1,1)；L-HV 在 b 的列竖走，用 (3,0)–(3,1)。两条都是 4 条边。', 'HVH goes up at mx = 1, using (1,0)–(1,1); L-HV goes up in b\'s column, using (3,0)–(3,1). Both have 4 edges.'),
      try: {title: t2('在 HVH 和 L-HV 之间切换，看哪条边变了', 'Switch between HVH and L-HV and see which edge changes'), scene: 'odd', controls: ['pattern'], compareL: true}},
    {id: 'bends', after: 'k10', short: t2('相邻两列有几个弯？', 'How many bends for adjacent columns?'),
      q: t2('a = (0, 0)，b = (1, 2)，HVH，向下取整。展开后的路径有几个弯？', 'a = (0, 0), b = (1, 2), HVH, floor middle. How many bends does the expanded path have?'),
      options: [t2('2 个', '2'), t2('1 个', '1'), t2('0 个', '0'), t2('3 个', '3')], answer: 1, check: {kind: 'bends', scene: 'adj', options: [2, 1, 0, 3]},
      hints: [t2('mx = ⌊0.5⌋ = 0：第一段的长度是多少？', 'mx = ⌊0.5⌋ = 0: how long is piece one?'), null, t2('a 和 b 不在同一行，也不在同一列。', 'a and b share neither a row nor a column.'), t2('三段最多两个弯。', 'Three pieces give at most two bends.')],
      explain: t2('mx = 0，第一段长度 0 被省略：路径 (0,0) (0,1) (0,2) (1,2)，只有 1 个弯。弯要从路径里数。', 'mx = 0, so piece one has length 0 and is omitted: the path (0,0) (0,1) (0,2) (1,2) has only 1 bend. Count bends from the path.'),
      try: {title: t2('点格子移动 b，看弯数何时变成 1', 'Click to move b and see when the bend count drops to 1'), scene: 'adj', controls: ['moveB', 'pattern']}},
    {id: 'must', after: 'k12', short: t2('Z 一定更不挤吗？', 'Is a Z always less crowded?'),
      q: t2('刚才 Z 把溢出从 1 降到 0。换一个背景，Z 还一定不比 L 差吗？', 'The Z just cut overflow from 1 to 0. With another background, is the Z still guaranteed to be no worse than the L?'),
      options: [t2('是，Z 总是更好', 'Yes, a Z is always better'), t2('不一定，要看背景占用', 'Not necessarily; it depends on the background'), t2('只有容量为 1 时才更好', 'Only when capacity is 1')], answer: 1, check: {kind: 'must', scenes: ['helps', 'hurts']},
      hints: [t2('试着把已占用的边换成 (1,0)–(1,1)。', 'Try moving the used edge to (1,0)–(1,1).'), null, t2('两个例子的容量都是 1，结果却相反。', 'Both examples have capacity 1, yet the results are opposite.')],
      explain: t2('把已占用的边换成 (1,0)–(1,1)，Z 溢出 1，L 溢出 0。Z 只是多一个候选，要量。', 'Move the used edge to (1,0)–(1,1) and the Z overflows by 1 while the L does not. A Z is one more candidate: measure it.'),
      try: {title: t2('改两条边的背景占用，比较 L 与 Z', 'Change the background on two edges and compare L with Z'), scene: 'helps', controls: ['usage'], usageEdges: ['1,0|2,0', '1,0|1,1'], compareL: true}},
  ],
  advanced: [
    {id: 'round', after: 'a02', short: t2('浏览器版本在哪一列拐弯？', 'Where does the browser version bend?'),
      q: t2('(0,0) → (3,1)：源 Python 在 x = 1 拐弯。源浏览器用 Math.round，竖段在哪一列？', '(0,0) → (3,1): the source Python bends at x = 1. The source browser uses Math.round. Which column holds its vertical piece?'),
      options: [t2('1', '1'), t2('2', '2'), t2('3', '3')], answer: 1, check: {kind: 'mid', scene: 'odd', policy: 'round', options: [1, 2, 3]},
      hints: [t2('那是向下取整的结果。', 'That is the floor result.'), null, t2('第 3 列是 b 自己的列。', 'Column 3 is b\'s own column.')],
      explain: t2('Math.round(1.5) = 2。两条路径都是 4 条边，但用了不同的竖边。', 'Math.round(1.5) = 2. Both paths have 4 edges but use different vertical edges.'),
      try: {title: t2('在 floor 和 round 之间切换', 'Switch between floor and round'), scene: 'odd', controls: ['policy']}},
    {id: 'tworows', after: 'a04', short: t2('两行网格的 VHV', 'VHV on two rows'),
      q: t2('源芯片只有 2 行。A 在 (0, 0)，D 在 (2, 1)。VHV 的中点行 my 是多少？', 'The source chip has only 2 rows. A is at (0, 0), D at (2, 1). What is VHV\'s middle row my?'),
      options: [t2('0', '0'), t2('1', '1'), t2('0.5', '0.5')], answer: 0, check: {kind: 'mid', scene: 'source', pattern: 'VHV', policy: 'floor', options: [0, 1, 0.5]},
      hints: [null, t2('⌊(0 + 1) / 2⌋ 是多少？', 'What is ⌊(0 + 1) / 2⌋?'), t2('行号是整数。', 'Rows are integers.')],
      explain: t2('my = ⌊0.5⌋ = 0：第一段长度 0，VHV 退化成和 L-HV 一样的路径。', 'my = ⌊0.5⌋ = 0: piece one has length 0, and VHV degenerates into the same path as L-HV.'),
      try: {title: t2('在 HVH、VHV、L-HV 之间切换', 'Switch between HVH, VHV and L-HV'), scene: 'source', controls: ['pattern']}},
    {id: 'wall', after: 'a08', short: t2('有墙时能绕过去吗？', 'Can it get around a wall?'),
      q: t2('第 3 列 0–3 行被挡住。四种固定模式里，有哪一种能避开障碍？', 'Column 3 is blocked in rows 0–3. Which of the four fixed patterns avoids the blocked cells?'),
      options: [t2('HVH', 'HVH'), t2('VHV', 'VHV'), t2('L-HV', 'L-HV'), t2('一种也没有', 'None of them')], answer: 3, check: {kind: 'wall', scene: 'wall', options: ['HVH', 'VHV', 'LHV', 'none']},
      hints: [t2('HVH 的中点列就是第 3 列。', 'HVH\'s middle column is column 3.'), t2('VHV 在第 2 行横穿第 3 列。', 'VHV crosses column 3 in row 2.'), t2('L-HV 在第 1 行横穿第 3 列。', 'L-HV crosses column 3 in row 1.'), null],
      explain: t2('四种都碰到障碍。Z 构造不会绕路；需要绕路时就换迷宫搜索。', 'All four hit a blocked cell. The Z constructor never detours; when a detour is needed, switch to maze search.'),
      try: {title: t2('逐个试四种模式', 'Try all four patterns'), scene: 'wall', controls: ['pattern']}},
  ],
  lab: [
    {id: 'adjb', after: 'w04', short: t2('把 b 移到相邻列', 'Move b to the next column'),
      q: t2('实验台上 a = (1, 1)。把 b 移到 (2, 4)（HVH，向下取整），弯数是多少？', 'In the lab a = (1, 1). Move b to (2, 4) (HVH, floor middle). How many bends?'),
      options: [t2('2', '2'), t2('1', '1'), t2('0', '0')], answer: 1, check: {kind: 'bendsAt', scene: 'play', b: [2, 4], options: [2, 1, 0]},
      hints: [t2('mx = ⌊(1 + 2) / 2⌋ = 1，和 a 同一列。', 'mx = ⌊(1 + 2) / 2⌋ = 1, a\'s own column.'), null, t2('a 和 b 不在同一行或同一列。', 'a and b share no row or column.')],
      explain: t2('mx = 1 = ax，第一段长度 0 被省略，只剩 1 个弯。', 'mx = 1 = ax, so piece one has length 0 and is omitted: 1 bend left.'),
      try: {title: t2('点格子移动 b，看弯数', 'Click to move b and watch the bends'), scene: 'play', controls: ['moveB']}},
    {id: 'frozen', after: 'w06', short: t2('比较时用哪个背景？', 'Which background for comparing?'),
      q: t2('比较 L-HV 和 HVH 两个候选时，应该用哪个背景占用？', 'When comparing the candidates L-HV and HVH, which background usage should be used?'),
      options: [t2('同一个冻结的背景', 'The same frozen background'), t2('先放下 L 之后的背景', 'The background after depositing the L'), t2('各自随便', 'Any, separately')], answer: 0, check: {kind: 'const', value: 0},
      hints: [null, t2('那样 Z 要和 L 自己抢格边。打开下面的开关看看。', 'Then the Z competes with the L itself. Turn on the switch below to see.'), t2('背景不同，数字就不可比。', 'With different backgrounds the numbers are not comparable.')],
      explain: t2('候选必须对着同一个背景和同一个容量来量；先放一条再评价另一条，比较就不公平了。', 'Candidates must be measured on the same background and capacity; depositing one before judging the other makes the comparison unfair.'),
      try: {title: t2('打开“先放下 L”，看 Z 的溢出怎么被扭曲', 'Turn on "deposit the L first" and see how the Z\'s overflow is distorted'), scene: 'helps', controls: ['deposit'], compareL: true}},
  ],
};

const L = {
  zh: {pattern: '模式', policy: '取整', floor: '向下', round: '四舍五入', mid: '中点', path: '路径', len: '长度', bends: '弯', ov: '总溢出', lref: 'L-HV（同一背景）', hits: '碰到障碍', none: '无', usage: '背景占用', deposit: '先放下 L 再评价（错误做法）', moveB: '点任意格子，把 b 移过去。', diff: '与 L-HV 不同的边'},
  en: {pattern: 'pattern', policy: 'rounding', floor: 'floor', round: 'round', mid: 'middle', path: 'path', len: 'length', bends: 'bends', ov: 'total overflow', lref: 'L-HV (same background)', hits: 'blocked cells hit', none: 'none', usage: 'background usage', deposit: 'deposit the L first, then judge (wrong)', moveB: 'Click any cell to move b there.', diff: 'edges not in L-HV'},
};
const PATS = [['HVH', 'HVH'], ['VHV', 'VHV'], ['LHV', 'L-HV'], ['LVH', 'L-VH']];

/** Mount the Z-route model for one checkpoint into `el`. All numbers come from domain.route / metrics. */
export function createTryMount(fixtures) {
  return function mountTry(el, spec, lang) {
    const l = L[lang];
    const base = fixtures[spec.scene];
    const st = {pattern: base.pattern ?? 'HVH', policy: base.policy ?? 'floor', b: clone(base.b), bg: clone(base.background), deposit: false};
    let alive = true;
    function render() {
      if (!alive) return;
      let bg = st.bg;
      const Lr = route(sceneInput(base, {b: st.b, pattern: 'LHV', policy: 'floor'}));
      if (st.deposit) bg = [...bg, ...Lr.edges.map(k => ({edge: edgeCells(k), usage: 1}))];
      const sc = {...base, b: st.b, background: bg};
      const r = route(sceneInput(sc, {pattern: st.pattern, policy: st.policy}));
      const m = r.ok ? metrics(r.edges, bg, sc.capacity, sc.grid) : null;
      const Lm = Lr.ok ? metrics(Lr.edges, st.bg, sc.capacity, sc.grid) : null;
      const hits = r.ok ? r.path.filter(c => (sc.blocked ?? []).some(b => b[0] === c[0] && b[1] === c[1])) : [];
      const svg = Board({scene: sc, path: r.path, waypoints: r.waypoints, omitted: r.omitted, showMid: r.mid !== null ? {axis: st.pattern === 'VHV' ? 'y' : 'x', value: r.mid} : null,
        compare: spec.compareL && st.pattern !== 'LHV' ? [{path: Lr.path, color: '#86a9e0'}] : [], showUsage: 'all', selEdge: null}, {width: 340, height: 230, lang, compact: true, id: 'try-board', pickable: spec.controls.includes('moveB')});
      const lset = new Set(Lr.edges ?? []);
      el.innerHTML = `
        ${spec.controls.includes('pattern') ? `<div class="try-tabs" role="group" aria-label="${l.pattern}">${PATS.map(([p, n]) => `<button type="button" data-p="${p}" aria-pressed="${p === st.pattern}">${n}</button>`).join('')}</div>` : ''}
        ${spec.controls.includes('policy') ? `<div class="try-tabs" role="group" aria-label="${l.policy}">${['floor', 'round'].map(p => `<button type="button" data-pol="${p}" aria-pressed="${p === st.policy}">${l[p]}</button>`).join('')}</div>` : ''}
        <div class="try-svg-wrap">${svg.replace('<svg ', '<svg class="try-svg" ')}</div>
        ${spec.controls.includes('moveB') ? `<p class="try-sel">${E(l.moveB)}</p>` : ''}
        <div class="try-ctl">
          ${(spec.usageEdges ?? []).map(k => { const u = usageMap(st.bg).get(k) ?? 0; return `<label>${E(fmtEdge(k))} · ${l.usage} <button type="button" class="btn small" data-u="${k}" data-d="-1" aria-label="−">−</button> <b>${u}</b> <button type="button" class="btn small" data-u="${k}" data-d="1" aria-label="+">+</button></label>`; }).join('')}
          ${spec.controls.includes('deposit') ? `<label><input type="checkbox" data-c="deposit"${st.deposit ? ' checked' : ''}> ${E(l.deposit)}</label>` : ''}
        </div>
        <dl class="try-out" aria-live="polite">
          <div><dt>${l.path}</dt><dd>${E(r.ok ? r.path.map(fmtCell).join(' ') : '—')}</dd></div>
          <div><dt>${l.mid}</dt><dd class="big">${r.mid === null || r.mid === undefined ? '—' : `${st.pattern === 'VHV' ? 'my' : 'mx'} = ${r.mid}`}</dd></div>
          <div><dt>${l.len} · ${l.bends}</dt><dd class="big">${r.ok ? `${r.length} · ${r.bends}` : '—'}</dd></div>
          <div><dt>${l.ov}</dt><dd class="${m && m.total > 0 ? 'bad' : 'ok'}">${m ? m.total : '—'}</dd></div>
          ${spec.compareL ? `<div><dt>${l.lref}</dt><dd>${Lm ? `${l.ov} ${Lm.total}` : '—'}</dd></div><div><dt>${l.diff}</dt><dd>${E(r.ok ? r.edges.filter(k => !lset.has(k)).map(fmtEdge).join(', ') || l.none : '—')}</dd></div>` : ''}
          ${(base.blocked ?? []).length ? `<div><dt>${l.hits}</dt><dd class="${hits.length ? 'bad' : 'ok'}">${E(hits.map(fmtCell).join(' ') || l.none)}</dd></div>` : ''}
        </dl>`;
    }
    const onClick = e => {
      const p = e.target.closest('[data-p]'); if (p) { st.pattern = p.dataset.p; render(); return; }
      const q = e.target.closest('[data-pol]'); if (q) { st.policy = q.dataset.pol; render(); return; }
      const u = e.target.closest('[data-u]');
      if (u) { const k = u.dataset.u, cur = usageMap(st.bg).get(k) ?? 0, v = Math.max(0, cur + Number(u.dataset.d)); st.bg = st.bg.filter(x => edgeKey(x.edge[0], x.edge[1]) !== k); if (v > 0) st.bg.push({edge: edgeCells(k), usage: v}); render(); return; }
      const c = e.target.closest('[data-cell]');
      if (c && spec.controls.includes('moveB')) { const cell = c.dataset.cell.split(',').map(Number); if (cellKey(cell) !== cellKey(base.a)) { st.b = cell; render(); } }
    };
    const onChange = e => { if (e.target.dataset.c === 'deposit') { st.deposit = e.target.checked; render(); } };
    el.addEventListener('click', onClick); el.addEventListener('change', onChange);
    render();
    return {destroy() { alive = false; el.removeEventListener('click', onClick); el.removeEventListener('change', onChange); }, state: () => clone(st)};
  };
}

/** Recompute the answer of a checkpoint from the model (used by tests; never by the page to show answers early). */
export function checkAnswer(ck, fixtures) {
  const c = ck.check;
  const R = (id, over = {}) => route(sceneInput(fixtures[id], over));
  if (c.kind === 'mid') return c.options.indexOf(R(c.scene, {policy: c.policy, ...(c.pattern ? {pattern: c.pattern} : {})}).mid);
  if (c.kind === 'least') {
    const s = fixtures[c.scene];
    const tot = ['LHV', 'HVH', 'VHV'].map(p => metrics(R(c.scene, {pattern: p}).edges, s.background, s.capacity, s.grid).total);
    const min = Math.min(...tot);
    return tot.filter(v => v === min).length > 1 ? 3 : tot.indexOf(min);
  }
  if (c.kind === 'wall') {
    const s = fixtures[c.scene];
    const ok = c.options.slice(0, 3).map(p => !R(c.scene, {pattern: p}).path.some(q => s.blocked.some(b => b[0] === q[0] && b[1] === q[1])));
    const any = ['HVH', 'VHV', 'LHV', 'LVH'].some(p => !R(c.scene, {pattern: p}).path.some(q => s.blocked.some(b => b[0] === q[0] && b[1] === q[1])));
    return ok.indexOf(true) >= 0 ? ok.indexOf(true) : any ? -1 : 3;
  }
  if (c.kind === 'diffEdge') {
    const z = R(c.scene, {pattern: 'HVH'}), l = R(c.scene, {pattern: 'LHV'});
    const only = z.edges.filter(k => !l.edges.includes(k)).filter(k => { const [p, q] = edgeCells(k); return p[0] === q[0]; });
    return only.length ? c.options.indexOf(only[0]) : 3;
  }
  if (c.kind === 'bends') return c.options.indexOf(R(c.scene).bends);
  if (c.kind === 'bendsAt') return c.options.indexOf(R(c.scene, {b: c.b}).bends);
  if (c.kind === 'must') {
    const v = c.scenes.map(id => { const s = fixtures[id]; return ['LHV', 'HVH'].map(p => metrics(R(id, {pattern: p}).edges, s.background, s.capacity, s.grid).total); });
    return v.some(([lt, zt]) => zt > lt) ? 1 : 0;
  }
  if (c.kind === 'const') return c.value;
  return -1;
}
