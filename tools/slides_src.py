"""Generate content/slides.json (Global Routing Lesson 05 deck, zh + en). Figures are board specs drawn by
site/js/board.js from fixtures/z-fixtures.json with routes computed by site/js/domain.js; none is hand-drawn."""
import json
from pathlib import Path

S = [
  ('title', None,
   ('Z 形模式布线', ['全局布线 · 第 5 课 · module02-03', '多拐一个弯，换一条走廊', '构造、退化、溢出比较'], '这一课讲两端线网的 Z 形模式布线：它怎样构造，什么时候退化，对拥塞有没有帮助。'),
   ('Z-shape pattern routing', ['Global Routing · Lesson 5 · module02-03', 'One more bend, another corridor', 'Construction, degenerate cases, overflow'], 'This lesson is about Z-shape pattern routing for two-pin nets: how it is built, when it degenerates, and whether it helps congestion.')),
  ('grid', {'scene': 'helps', 'pattern': 'LHV', 'usage': 'all'},
   ('GCell、格边、溢出', ['芯片切成 GCell，整数坐标 (x, y)', '相邻格之间是一条无向格边', '占用 u，容量 c', '溢出 = max(0, u − c)'], '全局布线先把芯片切成粗网格。每走一步就占用一条格边；格边上的线超过容量，超出的部分就是溢出。'),
   ('GCells, grid edges, overflow', ['The chip is cut into GCells, integer (x, y)', 'Neighbouring cells share an undirected edge', 'Usage u, capacity c', 'Overflow = max(0, u − c)'], 'Global routing first cuts the chip into a coarse grid. Each step uses one grid edge; whatever exceeds the capacity on an edge is overflow.')),
  ('patterns', {'scene': 'even', 'pattern': 'HVH', 'compare': ['VHV', 'LHV'], 'usage': 'none'},
   ('L 与 Z', ['L：一个拐点，L-HV 或 L-VH', 'HVH：横 → 竖（在 mx）→ 横', 'VHV：竖 → 横（在 my）→ 竖', '源 Python 的 HZ 就是 HVH'], 'L 形只拐一次。Z 形多一段，把转弯挪到中间一列或一行。'),
   ('L and Z', ['L: one corner, L-HV or L-VH', 'HVH: horizontal → vertical at mx → horizontal', 'VHV: vertical → horizontal at my → vertical', "The source Python's HZ means HVH"], 'An L turns once. A Z adds a middle segment and moves the turn to a middle column or row.')),
  ('worked', {'scene': 'odd', 'compare': ['round'], 'usage': 'none'},
   ('一个完整的例子', ['a = (0, 0)，b = (3, 1)', 'mx = ⌊(0 + 3) / 2⌋ = 1', '路径 (0,0) (1,0) (1,1) (2,1) (3,1)', '长度 4，2 个弯；round 时 mx = 2'], '中点向下取整得 1。四步走完，两个弯。如果用 Math.round，竖段挪到第 2 列，长度不变，格边不同。'),
   ('One complete example', ['a = (0, 0), b = (3, 1)', 'mx = ⌊(0 + 3) / 2⌋ = 1', 'Path (0,0) (1,0) (1,1) (2,1) (3,1)', 'Length 4, 2 bends; with round, mx = 2'], 'The floor midpoint is 1. Four steps, two bends. With Math.round the vertical run moves to column 2: the same length, different edges.')),
  ('pseudo', 'code',
   ('伪代码', ['先检查输入，a = b 返回单格', '同行同列走直线', '算中点，展开三段，跳过零长度段', '拐点只记一次'], '先检查，再处理两种特殊情况，最后算中点并逐格展开三段。'),
   ('Pseudocode', ['Validate; a = b returns one cell', 'Same row or column: straight', 'Midpoint, expand three segments, skip zero-length ones', 'Each corner stored once'], 'Validate, handle the two special cases, then compute the midpoint and expand the three segments cell by cell.')),
  ('proof', {'scene': 'diag', 'usage': 'none'},
   ('为什么最短', ['mx 在 ax 与 bx 之间', '两个横段同向：合起来 |bx − ax|', '竖段 |by − ay|', '长度 = 曼哈顿距离，且不出包围盒'], '中点在两端之间，所以横向两段方向相同，总长正好等于曼哈顿距离，这是下界，所以最短。'),
   ('Why it is shortest', ['mx lies between ax and bx', 'Both horizontal runs point the same way: |bx − ax|', 'The vertical run: |by − ay|', 'Length = Manhattan distance, inside the bounding box'], 'The midpoint lies between the ends, so the two horizontal runs point the same way and the total equals the Manhattan distance, a lower bound: it is shortest.')),
  ('complexity', 'complexity',
   ('复杂度', ['拐点：O(1)', '逐格路径与格边：O(L)，L = |dx| + |dy|', '本条线的溢出（哈希表）：O(L)', '全图溢出扫描：O(|E|)'], '拐点是常数时间；展开路径与路径长度成正比；扫描全图溢出要看所有格边。'),
   ('Complexity', ['Waypoints: O(1)', 'Cell path and edges: O(L), L = |dx| + |dy|', "This route's overflow (hash map): O(L)", 'Whole-grid overflow scan: O(|E|)'], 'Waypoints take constant time; expanding the path is proportional to its length; a whole-grid overflow scan looks at every edge.')),
  ('degenerate', {'scene': 'adj', 'usage': 'none'},
   ('退化：不总是两个弯', ['(0,0) → (1,2)：mx = 0 = ax', '第一段长度 0，省略', '只剩 1 个弯', '同行同列：0 个弯；a = b：单格'], '相邻两列时中点落在端点上，第一段消失，只剩一个弯。弯要沿路径数出来。'),
   ('Degenerate: not always two bends', ['(0,0) → (1,2): mx = 0 = ax', 'The first segment has length 0: omitted', 'One bend is left', 'Same row/column: 0 bends; a = b: one cell'], 'For adjacent columns the midpoint lands on an end, the first segment vanishes and only one bend is left. Count bends along the path.')),
  ('overflow', {'scene': 'hurts', 'pattern': 'HVH', 'compare': ['LHV'], 'usage': 'all'},
   ('Z 不一定更好', ['所有候选对着同一个冻结背景', 'helps：L 溢出 1，HVH 溢出 0', 'hurts：L 溢出 0，HVH 溢出 1', 'Z 是另一个候选，打平也正常'], '比较时背景不能先放进任何一个候选。换一条格边已占用，Z 就从更好变成更糟。'),
   ('Z is not always better', ['Every candidate against the same frozen background', 'helps: L overflows by 1, HVH by 0', 'hurts: L by 0, HVH by 1', 'A Z is another candidate; ties are normal'], 'No candidate is deposited before the comparison. Move the busy edge and the Z goes from better to worse.')),
  ('source', {'scene': 'source', 'usage': 'all', 'physical': True},
   ('源课程的例子', ['tiny_gr：12 × 8 芯片，4 × 2 GCell，容量 2', '物理坐标：向下整除再夹紧', '两端线网都对齐：Z = L', 'A → D：L-HV 新增 3，HVH 新增 1'], '源例子的两端线网都在同一行或同一列。本课单独连 A 和 D，看到 Z 比 L-HV 少新增两个溢出。'),
   ('The source example', ['tiny_gr: 12 × 8 chip, 4 × 2 GCells, capacity 2', 'Physical → GCell: floor division, then clamp', 'Two-pin nets are aligned: Z = L', 'A → D: L-HV adds 3, HVH adds 1'], 'Every two-pin net of the source example is aligned. Connecting A and D on its own shows the Z adding two less overflow than L-HV.')),
  ('audit', {'scene': 'odd', 'pattern': 'HVH', 'compare': ['round'], 'usage': 'none'},
   ('两份源代码不一样', ['Python z_route：(ax + bx) // 2', '浏览器 zRoute：Math.round，只有 HVH', '(0,0) → (3,1)：第 1 列 vs 第 2 列', '本课：向下取整为主，round 只作对照'], '源课程的 Python 和浏览器代码取整不同。长度一样，格边不同，所以不能互相验证。'),
   ('The two source codes differ', ['Python z_route: (ax + bx) // 2', 'Browser zRoute: Math.round, HVH only', '(0,0) → (3,1): column 1 vs column 2', 'This lesson: floor primary, round for comparison'], "The source course's Python and browser codes round differently. Same length, different edges: neither can confirm the other.")),
  ('next', {'scene': 'wall', 'pattern': 'HVH', 'usage': 'none'},
   ('局限与练习', ['固定模式不绕障碍、不看拥塞', '绕路要靠迷宫布线（另一课）', '实验台、八个挑战、Python 练习', 'midpoint · z_route · route_metrics · compare_patterns'], '固定模式碰到墙不会绕开。最后到实验台、挑战和 Python 练习里自己做一遍。'),
   ('Limits and practice', ['A fixed pattern ignores obstacles and congestion', 'Detours need maze routing (another lesson)', 'Lab, eight challenges, Python practice', 'midpoint · z_route · route_metrics · compare_patterns'], 'A fixed pattern does not go around a wall. Finally, work it yourself in the lab, the challenges and the Python practice.')),
]
out = {'note': 'Slide source, generated by tools/slides_src.py. Figures are board specs drawn by site/js/board.js from fixtures/z-fixtures.json; no figure is hand-drawn.', 'slides': []}
for sid, fig, zh, en in S:
    d = {'id': sid, 'fig': None if fig in (None, 'code', 'complexity') else fig}
    if fig in ('code', 'complexity'):
        d['code'] = fig
    for k, (title, bullets, notes) in (('zh', zh), ('en', en)):
        d[k] = {'title': title, 'bullets': bullets, 'notes': notes}
    out['slides'].append(d)
Path(__file__).resolve().parents[1].joinpath('content/slides.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n')
print(len(out['slides']), 'slides')
