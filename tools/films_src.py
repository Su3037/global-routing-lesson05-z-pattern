"""Source of content/films/*.json (kept as Python for readable bilingual lines). Run: python3 tools/films_src.py

Global Routing Lesson 05 - Z-shape pattern routing. Four films:
  story     popular-science film cut to the author's music (cue times are the track's phrase starts)
  concise   narrated core algorithm: contract, worked example, pseudocode, proof, complexity, degeneracies, overflow
  advanced  silent reading film over the original score: conventions, source discrepancies, counterexamples, limits
  lab       narrated walkthrough of the real page (recorded screenshots)
Every number spoken or shown is recomputed by site/js/domain.js when the frame is drawn; tests/films.test.mjs
checks that the numbers written in these lines agree with the model.
"""
import json
from pathlib import Path


def L(zh, en, hold=None, sz=None, se=None):
    d = {"zh": zh, "en": en}
    if hold is not None: d["hold"] = hold
    if sz: d["speak_zh"] = sz
    if se: d["speak_en"] = se
    return d


def C(id, scene, chapter, layout, tzh, ten, lines, at=None):
    d = {"id": id, "scene": scene, "chapter": chapter, "layout": layout, "title": {"zh": tzh, "en": ten}, "lines": lines}
    if at is not None: d["at"] = at
    return d


story = {"id": "story", "kind": "music", "music": "wenever",
 "title": {"zh": "科普 · 换一个形状走线", "en": "Popular science · Route it another shape"},
 "chapters": {"00": {"zh": "拥挤的芯片", "en": "A crowded chip"}, "01": {"zh": "一 · L 和 Z", "en": "I · L and Z"}, "02": {"zh": "二 · 怎么画 Z", "en": "II · Drawing a Z"},
              "03": {"zh": "三 · 量一量", "en": "III · Measure"}, "04": {"zh": "四 · 例外", "en": "IV · Exceptions"}, "05": {"zh": "五 · 下一步", "en": "V · Next"}},
 "cues": [
  C("s01", "city_story", "00", "wide", "拥挤的芯片", "A crowded chip", [L("芯片上有成千上万条线要连。", "A chip has many thousands of wires to connect.", 3.5), L("全局布线先在粗网格上规划走向。", "Global routing first plans them on a coarse grid.", 3.5)], 0.0),
  C("s02", "grid_story", "00", "wide", "格子与容量", "Cells and capacity", [L("每个格子叫 GCell；每条格边只放得下几条线。", "Each cell is a GCell; each cell edge holds only a few wires.", 4.5)], 10.75),
  C("s03", "l_story", "01", "board", "一个 L", "An L", [L("从 a 到 b，最简单的是 L：只拐一次弯。", "From a to b, the simplest is an L: one bend.", 3.5), L("可这个 L 正好穿过最挤的一排。", "But this L runs right through the most crowded row.", 3.5), L("能不能换个形状？", "Could another shape do better?", 3)], 17.41),
  C("s04", "title_story", "01", "title", "Z 形布线", "Z-shape routing", [L("", "", 6.0)], 32.03),
  C("s05", "z_story", "01", "board", "横、竖、横", "Across, up, across", [L("Z：横、竖、横，三段。", "A Z: across, up, across. Three pieces.", 3), L("竖的那一段，在中间那一列。", "The vertical piece sits in the middle column.", 3.5)], 40.6),
  C("s06", "mid_story", "02", "board", "中点列", "The middle column", [L("mx = ⌊(0 + 3) / 2⌋ = 1", "mx = ⌊(0 + 3) / 2⌋ = 1", 3.5)], 49.06),
  C("s07", "build_story", "02", "board", "一步一步", "Step by step", [L("先横着走到第 1 列，", "First across to column 1,", 3), L("再竖着走到 b 的那一行，", "then up to b's row,", 3), L("最后横着走到 b。", "and finally across to b.", 3)], 53.3),
  C("s08", "len_story", "02", "board", "一样长", "Just as long", [L("Z 和 L 一样长：都是 4 步。", "The Z is as short as the L: 4 steps each.", 4)], 63.15),
  C("s09", "compare_story", "03", "board", "换形状，换格边", "New shape, new edges", [L("同样的长度，用的格边不同。", "Same length, different cell edges.", 3), L("溢出：L-HV 是 3，HVH 是 1，VHV 是 0。", "Overflow: L-HV 3, HVH 1, VHV 0.", 3.3), L("一样长，不一样挤。", "Equal length, unequal crowding.", 2.8)], 68.2),
  C("s10", "hurts_story", "03", "board", "Z 不总是更好", "Z is not always better", [L("可是 Z 不总是更好。", "But a Z is not always better.", 3), L("背景换一处，结果就反过来。", "Move the old wire, and the result flips.", 3.5), L("所以要量，不能猜。", "So measure; don't guess.", 3.5)], 80.16),
  C("s11", "adj_story", "04", "board", "只剩一个弯", "Only one bend left", [L("相邻两列：第一段长 0，只剩一个弯。", "Adjacent columns: piece one is empty; one bend left.", 4)], 97.19),
  C("s12", "wall_story", "04", "board", "一堵墙", "A wall", [L("如果中间有一堵墙？", "What if a wall stands in the middle?", 3), L("固定的形状，一个也绕不过去。", "No fixed shape can get around it.", 4), L("那就要靠下一课：迷宫布线。", "That needs the next lesson: maze routing.", 4)], 102.5),
  C("s13", "round_story", "04", "board", "取整也有讲究", "Rounding matters", [L("中点怎么取整，决定竖线走哪一列。", "How the middle is rounded decides which column the vertical piece uses.", 4.5), L("本课：向下取整。", "This lesson: round down.", 3)], 119.27),
  C("s14", "chip_story", "05", "wide", "在真实芯片上", "On a real chip", [L("真实的布线器先试 L 和 Z 这样的快速形状，", "Real routers first try fast shapes like L and Z,", 3.5), L("再把剩下的难线交给更慢的搜索。", "then hand the hard nets to slower searches.", 3.5), L("形状固定，所以很快。", "The shapes are fixed, so they are fast.", 3), L("也因为固定，它们不看障碍。", "Because they are fixed, they ignore obstacles.", 3.5), L("先算路径，再量拥挤。", "Build the path, then measure the crowding.", 3.5), L("Z 形布线：多一个选择。", "Z-shape routing: one more option.", 4)], 134.16),
  C("s15", "end_story", "05", "title", "去实验台", "To the lab", [L("去实验台，拖动 b 试试。", "Go to the lab and drag b yourself.", 3.5), L("音乐：We Never (Remix)（若如初见）· Hi Noise / 秋成", "Music: We Never (Remix) · Hi Noise / Qiucheng", 4)], 170.6),
 ]}

concise = {"id": "concise", "kind": "voice",
 "title": {"zh": "精讲 · Z 形模式布线", "en": "Concise · Z-shape pattern routing"},
 "chapters": {"01": {"zh": "问题", "en": "The problem"}, "02": {"zh": "构造", "en": "Construction"}, "03": {"zh": "为什么对", "en": "Why it works"},
              "04": {"zh": "退化情况", "en": "Degenerate cases"}, "05": {"zh": "溢出", "en": "Overflow"}, "06": {"zh": "小结", "en": "Summary"}},
 "cues": [
  C("k01", "title", "01", "title", "开场", "Opening", [
    L("这一讲：Z 形模式布线。给定两个端点，用横、竖、横三段，构造一条全局布线路径。", "This lesson: Z-shape pattern routing. Given two endpoints, build a global route out of three pieces: across, up, across.", 3),
    L("它很快，也很简单；我们要看清它算什么、为什么对，以及它不保证什么。", "It is fast and simple. We will see what it computes, why it is correct, and what it does not promise.", 3)]),
  C("k02", "problem", "01", "board", "GCell 与格边", "GCells and edges", [
    L("全局布线把芯片切成粗网格，每个格子叫 GCell，坐标是列 x、行 y。", "Global routing cuts the chip into a coarse grid. Each cell is a GCell, with a column x and a row y.", 3, "全局布线把芯片切成粗网格，每个格子叫 G cell，坐标是列 x、行 y。", "Global routing cuts the chip into a coarse grid. Each cell is a G-cell, with a column x and a row y."),
    L("相邻两个 GCell 之间是一条格边。每条格边有容量：最多能走几条线。", "Between two neighbouring GCells is an edge. Each edge has a capacity: how many wires it can carry.", 3, "相邻两个 G cell 之间是一条格边。每条格边有容量：最多能走几条线。", "Between two neighbouring G-cells is an edge. Each edge has a capacity: how many wires it can carry."),
    L("输入：网格、两个端点 a 和 b、方向和中点规则。输出：一串相邻的 GCell，以及它用到的格边。", "Input: the grid, endpoints a and b, an orientation and a midpoint rule. Output: a list of adjacent GCells, and the edges it uses.", 3, "输入：网格、两个端点 a 和 b、方向和中点规则。输出：一串相邻的 G cell，以及它用到的格边。", "Input: the grid, endpoints a and b, an orientation and a midpoint rule. Output: a list of adjacent G-cells, and the edges it uses.")]),
  C("k03", "lshape", "01", "board", "先看 L", "First, the L", [
    L("最简单的模式是 L：先横后竖，只拐一个弯。从 (0, 0) 到 (3, 1)，L 走 4 步。", "The simplest pattern is the L: across, then up, with one bend. From (0, 0) to (3, 1), the L takes 4 steps.", 3, "最简单的模式是 L：先横后竖，只拐一个弯。从零零到三一，L 走四步。", "The simplest pattern is the L: across, then up, with one bend. From zero zero to three one, the L takes four steps."),
    L("Z 多一个弯，换来一个选择：竖的那一段放在哪一列。", "A Z adds one bend, and in exchange gets a choice: which column the vertical piece uses.", 3)]),
  C("k04", "orient", "02", "board", "两种 Z", "Two kinds of Z", [
    L("HVH：横、竖、横，竖段在中点列 mx。VHV：竖、横、竖，横段在中点行 my。", "HVH: across, up, across, with the vertical piece in the middle column mx. VHV: up, across, up, with the horizontal piece in the middle row my.", 3, "H V H：横、竖、横，竖段在中点列 m x。V H V：竖、横、竖，横段在中点行 m y。", "H V H: across, up, across, with the vertical piece in the middle column m x. V H V: up, across, up, with the horizontal piece in the middle row m y."),
    L("中点怎么取？本课的规则：两端坐标相加，除以 2，向下取整。", "How is the middle chosen? This lesson's rule: add the two coordinates, divide by 2, and round down.", 3, None, "How is the middle chosen? This lesson's rule: add the two coordinates, divide by two, and round down.")]),
  C("k05", "mid", "02", "board", "算中点", "Compute the middle", [
    L("例子：a = (0, 0)，b = (3, 1)。mx = ⌊(0 + 3) / 2⌋ = ⌊1.5⌋ = 1。", "Example: a = (0, 0), b = (3, 1). mx = ⌊(0 + 3) / 2⌋ = ⌊1.5⌋ = 1.", 3, "例子：a 是零零，b 是三一。m x 等于零加三除以二，一点五，向下取整，得一。", "Example: a is zero zero, b is three one. m x is zero plus three, over two: one point five, rounded down to one."),
    L("于是两个角点是：(1, 0) 和 (1, 1)。", "So the two corners are (1, 0) and (1, 1).", 3, "于是两个角点是：一零，和一一。", "So the two corners are one zero, and one one.")]),
  C("k06", "build", "02", "board", "逐格走", "Walk cell by cell", [
    L("第一段：横着从 (0, 0) 走到 (1, 0)，加 1 条边。", "Piece one: across from (0, 0) to (1, 0), adding 1 edge.", 3, "第一段：横着从零零走到一零，加一条边。", "Piece one: across from zero zero to one zero, adding one edge."),
    L("第二段：竖着走到 (1, 1)，再加 1 条。", "Piece two: up to (1, 1), one more edge.", 3, "第二段：竖着走到一一，再加一条。", "Piece two: up to one one, one more edge."),
    L("第三段：横着走 2 格到 b。每走一格，就记下一条格边。", "Piece three: two cells across to b. Every cell we step into records one edge.", 3, "第三段：横着走两格到 b。每走一格，就记下一条格边。", "Piece three: two cells across to b. Every cell we step into records one edge.")]),
  C("k07", "table", "02", "board", "执行表", "The execution table", [
    L("路径一共 5 个 GCell、4 条边、2 个弯。拐点在 (1, 0) 和 (1, 1)。", "The path has 5 GCells, 4 edges and 2 bends. The corners are (1, 0) and (1, 1).", 3, "路径一共五个 G cell、四条边、两个弯。拐点在一零和一一。", "The path has five G-cells, four edges and two bends. The corners are one zero and one one."),
    L("弯的个数是数出来的：方向改变一次，就算一个弯。", "Bends are counted, not assumed: each change of direction is one bend.", 3)]),
  C("k08", "vsl", "02", "board", "和 L 比", "Compared with the L", [
    L("L 和 Z 都走 4 步，可用到的格边不同。", "The L and the Z both take 4 steps, but they use different edges.", 3, "L 和 Z 都走四步，可用到的格边不同。", "The L and the Z both take four steps, but they use different edges."),
    L("Z 用了 (1,0)–(1,1)，L 用了 (3,0)–(3,1)：竖线在不同的列。", "The Z uses (1,0)–(1,1); the L uses (3,0)–(3,1): the vertical piece is in a different column.", 3, "Z 用了一零到一一这条边，L 用了三零到三一：竖线在不同的列。", "The Z uses the edge from one zero to one one; the L uses three zero to three one: the vertical piece is in a different column."),
    L("如果中点四舍五入成 2，路径又不一样。规则必须写明。", "If the middle were rounded to 2 instead, the path would change again. The rule must be stated.", 3, "如果中点四舍五入成二，路径又不一样。规则必须写明。", "If the middle were rounded to two instead, the path would change again. The rule must be stated.")]),
  C("k09", "proof", "03", "board", "为什么对", "Why it is correct", [
    L("每一段只改一个坐标，每一步只走一格，所以路径上相邻两格总是相邻的 GCell。", "Each piece changes one coordinate, one cell per step, so consecutive cells are always neighbouring GCells.", 3, "每一段只改一个坐标，每一步只走一格，所以路径上相邻两格总是相邻的 G cell。", "Each piece changes one coordinate, one cell per step, so consecutive cells are always neighbouring G-cells."),
    L("中点夹在两端之间，所以 x 只朝一个方向走，y 也一样：总步数正好是曼哈顿距离。", "The middle lies between the ends, so x only moves one way, and so does y: the step count is exactly the Manhattan distance.", 3),
    L("这说明它最短，可不说明它不拥挤，也不说明它避开了障碍。", "That makes it shortest. It does not make it uncongested, nor obstacle-free.", 3)]),
  C("k10", "complexity", "03", "board", "复杂度", "Complexity", [
    L("算中点和角点是常数时间。把路径展开成 L 条单位边，需要 O(L) 的时间和空间。", "Computing the middle and the corners takes constant time. Expanding the path into L unit edges takes O(L) time and space.", 3, "算中点和角点是常数时间。把路径展开成 L 条单位边，需要 O L 的时间和空间。", "Computing the middle and the corners takes constant time. Expanding the path into L unit edges takes O of L time and space."),
    L("用哈希表更新每条边的占用也是 O(L)；扫描整张网格求总溢出，是另外的 O(格边数)。", "Updating usage with a hash map is also O(L); scanning the whole grid for total overflow is a separate O(number of edges).", 3, "用哈希表更新每条边的占用也是 O L；扫描整张网格求总溢出，是另外的，格边数的线性时间。", "Updating usage with a hash map is also O of L; scanning the whole grid for total overflow is a separate cost, linear in the number of edges.")]),
  C("k11", "degenerate", "04", "board", "退化情况", "Degenerate cases", [
    L("从 (0, 0) 到 (1, 2)：mx = ⌊0.5⌋ = 0，第一段长度为 0，被省略。", "From (0, 0) to (1, 2): mx = ⌊0.5⌋ = 0, so piece one has length 0 and is omitted.", 3, "从零零到一二：m x 等于零点五向下取整，是零，第一段长度为零，被省略。", "From zero zero to one two: m x is zero point five rounded down, which is zero, so piece one has length zero and is omitted."),
    L("这条路径只有 1 个弯。所以“Z 总有两个弯”是错的。", "This path has only 1 bend. So 'a Z always has two bends' is false.", 3, "这条路径只有一个弯。所以，Z 总有两个弯，这句话是错的。", "This path has only one bend. So the claim that a Z always has two bends is false."),
    L("同一行或同一列时，直接走直线；a 等于 b 时，路径只有一个 GCell，0 条边。", "On the same row or column, go straight; when a equals b, the path is one GCell with 0 edges.", 3, "同一行或同一列时，直接走直线；a 等于 b 时，路径只有一个 G cell，零条边。", "On the same row or column, go straight; when a equals b, the path is one G-cell with zero edges.")]),
  C("k12", "overflow", "05", "board", "占用与溢出", "Usage and overflow", [
    L("路线加进去之后，每条边的占用加 1。溢出 = max(0, 占用 − 容量)。", "After adding the route, each of its edges gains 1 usage. Overflow = max(0, usage − capacity).", 3, "路线加进去之后，每条边的占用加一。溢出等于占用减容量，小于零时记为零。", "After adding the route, each of its edges gains one usage. Overflow is usage minus capacity, or zero if that is negative."),
    L("4 × 3 网格，容量 1，(1,0)–(2,0) 已经占用 1。L 再走它，溢出 1；Z 绕开了，溢出 0。", "A 4 × 3 grid, capacity 1, with (1,0)–(2,0) already used once. The L uses it again: overflow 1. The Z avoids it: overflow 0.", 3, "四乘三的网格，容量一，一零到二零这条边已经占用一。L 再走它，溢出一；Z 绕开了，溢出零。", "A four by three grid, capacity one, with the edge from one zero to two zero already used once. The L uses it again: overflow one. The Z avoids it: overflow zero."),
    L("两种模式都对着同一个冻结的背景来比较，不能先放一条再比另一条。", "Both patterns are compared against the same frozen background, never one after depositing the other.", 3)]),
  C("k13", "hurts", "05", "board", "反过来", "The reverse", [
    L("把已占用的边换成 (1,0)–(1,1)：现在 Z 溢出 1，L 溢出 0。", "Move the used edge to (1,0)–(1,1): now the Z overflows by 1, and the L by 0.", 3, "把已占用的边换成一零到一一：现在 Z 溢出一，L 溢出零。", "Move the used edge to one zero to one one: now the Z overflows by one, and the L by zero."),
    L("Z 不是普遍更好的形状，它只是多一个可以比较的候选。", "A Z is not a universally better shape; it is one more candidate to compare.", 3)]),
  C("k14", "source", "05", "board", "源课程的例子", "The source example", [
    L("源课程的小芯片：12 × 8，切成 4 × 2 个 GCell，每格 3 × 4，容量 2。", "The source course's small chip: 12 × 8, cut into 4 × 2 GCells of 3 × 4, capacity 2.", 3, "源课程的小芯片：十二乘八，切成四乘二个 G cell，每格三乘四，容量二。", "The source course's small chip: twelve by eight, cut into four by two G-cells of three by four, capacity two."),
    L("引脚坐标先向下整除再截断，A 落在 (0, 0)，D 落在 (2, 1)。", "Pin coordinates are floor-divided and clamped: A lands in (0, 0), D in (2, 1).", 3, "引脚坐标先向下整除再截断，A 落在零零，D 落在二一。", "Pin coordinates are floor-divided and clamped: A lands in zero zero, D in two one."),
    L("对着其他线网留下的背景，A 到 D 的 Z 新增溢出 1，L 新增 3。", "Against the background left by the other nets, the Z from A to D adds 1 overflow, the L adds 3.", 3, "对着其他线网留下的背景，A 到 D 的 Z 新增溢出一，L 新增三。", "Against the background left by the other nets, the Z from A to D adds one overflow, the L adds three.")]),
  C("k15", "takeaway", "06", "board", "小结", "Summary", [
    L("Z 形布线：算中点，走三段，省掉零长度段，再数边和弯。", "Z-shape routing: compute the middle, walk three pieces, drop zero-length ones, then count edges and bends.", 3),
    L("它最短、很快，但不看拥挤也不看障碍；比较时要对着同一个背景去量。", "It is shortest and fast, but it ignores congestion and obstacles. Compare candidates against the same background.", 3),
    L("去实验台，一步一步构造你自己的 Z。", "Go to the lab and build your own Z, step by step.", 3)]),
 ]}

advanced = {"id": "advanced", "kind": "reading",
 "title": {"zh": "进阶 · 约定、反例与边界", "en": "Advanced · Conventions, counterexamples, limits"},
 "chapters": {"01": {"zh": "命名与取整", "en": "Names and rounding"}, "02": {"zh": "退化", "en": "Degeneracy"}, "03": {"zh": "比较的公平", "en": "Fair comparison"}, "04": {"zh": "边界", "en": "Limits"}},
 "cues": [
  C("a01", "title", "01", "title", "进阶：约定与反例", "Advanced: conventions and counterexamples", [L("精讲片给出了算法。这一片问：哪些说法经不起一个小反例？", "The concise film gave the algorithm. This one asks: which claims fail on one small counterexample?", 3), L("每一节都用能手算的小例子回答。", "Each section answers with a small example you can check by hand.", 3)]),
  C("a02", "names", "01", "board", "名字的对应", "Matching the names", [L("源课程的 Python 里，prefer = \"HZ\" 表示先横；其他任何字符串都走先竖的分支。", "In the source Python, prefer = \"HZ\" means horizontal first; any other string takes the vertical-first branch.", 4.5), L("本课统一叫 HVH 和 VHV，拼错的模式名直接报错，不会悄悄换成另一种。", "This lesson says HVH and VHV, and a misspelled mode is rejected instead of silently becoming the other one.", 4.5), L("L 的 \"HV\" 是一个弯；Z 的 HVH 是两个弯。名字像，形状不同。", "The L's \"HV\" has one bend; the Z's HVH has two. Similar names, different shapes.", 4)]),
  C("a03", "rounding", "01", "board", "floor 还是 round", "Floor or round", [L("源课程有两份实现：Python 用 (ax + bx) // 2，浏览器用 Math.round。", "The source course has two implementations: Python uses (ax + bx) // 2, the browser uses Math.round.", 4.5), L("(0,0) → (3,1)：Python 在 x = 1 拐弯，浏览器在 x = 2 拐弯。", "(0,0) → (3,1): Python bends at x = 1, the browser at x = 2.", 4), L("两条都是 4 条边，可占用的格边不同。所以它们不能互相当答案。", "Both have 4 edges, but they occupy different edges. So neither can serve as the other's answer key.", 4.5)]),
  C("a04", "zero", "02", "board", "零长度段", "Zero-length pieces", [L("“不在同一行同一列，就一定有三段、两个弯”？", "'Off the same row and column, so always three pieces and two bends'?", 3.5), L("(0,0) → (1,2)：mx = 0，第一段长度 0，只有 1 个弯。", "(0,0) → (1,2): mx = 0, piece one has length 0, only 1 bend.", 4), L("弯的个数要从展开后的路径里数，不能从模式名推出来。", "Count bends from the expanded path; do not infer them from the pattern name.", 4)]),
  C("a05", "twoRows", "02", "board", "只有两行的网格", "A grid with two rows", [L("源课程的小芯片只有 2 行。VHV 的中点行 my = ⌊(0 + 1) / 2⌋ = 0。", "The source chip has only 2 rows. VHV's middle row is my = ⌊(0 + 1) / 2⌋ = 0.", 4.5), L("于是 A → D 的 VHV 退化成和 L-HV 一模一样的路径。", "So VHV from A to D degenerates into exactly the L-HV path.", 4), L("而且源例子里的二引脚线网全都同行或同列：在那里 Z 和 L 完全相同。", "And every two-pin net in the source example shares a row or column: there, Z and L are identical.", 4.5)]),
  C("a06", "reverse", "02", "board", "反向与对称", "Reversal and symmetry", [L("把 a 和 b 对调：floor((ax + bx) / 2) 不变，所以用到的边集合不变，只是顺序反了。", "Swap a and b: floor((ax + bx) / 2) is unchanged, so the edge set is the same, only reversed.", 5), L("可镜像翻转之后，向下取整会变成向上取整：精确路径可能变，长度不变。", "Mirror the grid, though, and rounding down becomes rounding up: the exact path may change, its length does not.", 5)]),
  C("a07", "custom", "02", "board", "自选中点（扩展）", "A chosen middle (extension)", [L("让学习者自己选中点列，是一个扩展，不是本课的 Z 构造。", "Letting the learner choose the middle column is an extension, not this lesson's Z constructor.", 4), L("选在 a、b 之间，长度仍是曼哈顿距离；选到外面，就要折返，路径变长。", "Inside the span, length stays Manhattan; outside, the route doubles back and gets longer.", 4.5)]),
  C("a08", "frozen", "03", "board", "冻结的背景", "A frozen background", [L("比较两种模式，要用同一个背景占用和同一个容量。", "To compare two patterns, use the same background usage and the same capacity.", 4), L("如果先把 L 放进去再评价 Z，Z 就要和 L 自己抢格边：比较就不公平了。", "If the L is deposited first and the Z evaluated afterwards, the Z competes with the L itself: the comparison is unfair.", 5), L("平局也是合法的结果。", "A tie is a legitimate result.", 3)]),
  C("a09", "wall", "03", "board", "一堵墙", "A wall", [L("第 3 列的 0–3 行被挡住，只在第 4 行留了缺口。", "Column 3 is blocked in rows 0–3; only row 4 is open.", 4), L("HVH、VHV、L-HV、L-VH 都会穿过被挡住的格子：路径检查失败。", "HVH, VHV, L-HV and L-VH all pass through a blocked cell: the path check fails.", 4.5), L("Z 构造不会自己绕路。需要绕路时，就该换成迷宫搜索。", "The Z constructor never detours by itself. When a detour is needed, switch to maze search.", 4.5)]),
  C("a10", "limits", "04", "board", "它不能告诉你什么", "What it cannot tell you", [L("只处理两个引脚；多引脚线网要先拆分或用别的方法。", "It handles two pins only; multi-pin nets must be split first or handled otherwise.", 4), L("不做拆线重布，不知道轨道和过孔，也不是详细布线。", "No rip-up and reroute, no tracks or vias: this is not detailed routing.", 4), L("溢出只是在粗网格上的估计。", "Overflow is an estimate on a coarse grid.", 3)]),
 ]}


def W(id, ch, tzh, ten, zh, en, hold, sz=None, se=None):
    return {"id": id, "chapter": ch, "title": {"zh": tzh, "en": ten}, "lines": [L(zh, en, hold, sz, se)], "scene": "walk"}


lab = {"id": "lab", "kind": "voice",
 "title": {"zh": "实验演示 · Z 形布线实验台", "en": "Lab walkthrough · The Z-routing lab"},
 "chapters": {"01": {"zh": "实验台", "en": "The lab"}, "02": {"zh": "单步构造", "en": "Step-by-step"}, "03": {"zh": "改输入", "en": "Changing inputs"}, "04": {"zh": "比较与练习", "en": "Compare and practise"}},
 "cues": [
  W("w01", "01", "打开实验台", "Open the lab", "这是实验台。左边是 8 乘 6 的 GCell 网格，格边上的数字是已有占用和容量。", "This is the lab. On the left, an 8 by 6 GCell grid; the numbers on the edges are existing usage and capacity.", 3, "这是实验台。左边是八乘六的 G cell 网格，格边上的数字是已有占用和容量。", "This is the lab. On the left, an eight by six G-cell grid; the numbers on the edges are existing usage and capacity."),
  W("w02", "01", "模式与中点", "Pattern and midpoint", "选择 HVH 和向下取整：中点列 mx 用虚线标出，右边的伪代码同步高亮。", "Choose HVH and round down: the middle column mx is marked with a dashed line, and the pseudocode on the right is highlighted in step.", 3, "选择 H V H 和向下取整：中点列 m x 用虚线标出，右边的伪代码同步高亮。", "Choose H V H and round down: the middle column m x is marked with a dashed line, and the pseudocode on the right is highlighted in step."),
  W("w03", "02", "单步构造", "Step the construction", "按“单步”：每一步只加一条单位边，执行表记下当前段、新的边和走过的格子。", "Press Step: each step adds one unit edge, and the table records the piece, the new edge and the cells so far.", 3.5),
  W("w04", "02", "走完", "Finish", "走完以后，长度、弯数和溢出都按路径重新计算，不是从模式名推出来的。", "At the end, length, bends and overflow are recomputed from the path, not inferred from the pattern name.", 3.5),
  W("w05", "03", "拖动端点", "Drag an endpoint", "把 b 拖到相邻的一列：第一段变成零长度，被省略，弯数变成 1。", "Drag b next to a's column: piece one becomes zero-length and is omitted, and the bend count drops to 1.", 4, "把 b 拖到相邻的一列：第一段变成零长度，被省略，弯数变成一。", "Drag b next to a's column: piece one becomes zero-length and is omitted, and the bend count drops to one."),
  W("w06", "03", "改背景占用", "Change background usage", "点一条格边，改它的已有占用。说明栏写出：溢出变了，是因为哪条边。", "Click an edge and change its existing usage. The note says which edge made the overflow change.", 4),
  W("w07", "04", "比较模式", "Compare patterns", "比较表对着同一个冻结背景，列出四种模式的长度、弯数和溢出。", "The comparison table lists length, bends and overflow of all four patterns against the same frozen background.", 3.5),
  W("w08", "04", "快照与挑战", "Snapshot and challenges", "存一个快照，改完再对比前后差别；挑战区按真实路径和指标判分。", "Save a snapshot, change things, and compare before and after; the challenges grade the actual path and metrics.", 3.5),
  W("w09", "04", "在线 Python", "Online Python", "最后是在线 Python：你的函数返回的路径会被检查、画出来，并和参考答案逐边比较。", "Finally, online Python: the path your function returns is checked, drawn and compared edge by edge with the reference.", 4),
 ]}

out = Path(__file__).resolve().parents[1] / "content" / "films"
out.mkdir(parents=True, exist_ok=True)
for f in (story, concise, advanced, lab):
    (out / f"{f['id']}.json").write_text(json.dumps(f, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print("wrote", [f["id"] for f in (story, concise, advanced, lab)])
