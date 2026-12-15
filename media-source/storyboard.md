# Storyboard · 分镜

Four films, each in a Chinese and an English version, 1920×1080, 30 fps. Times come from
`site/data/films/<id>.clock.<lang>.json` (built by `scripts/build-films.mjs`). Every frame is `Scene(stateAt(t))`;
boards are drawn by the same `Board()` as the lab. Caption text: `content/films/<id>.json` (source `tools/films_src.py`).

## 科普 · 换一个形状走线 · Popular science · Route it another shape

cut to “We Never (Remix)（若如初见）”, Hi Noise / 秋成; cues start at fixed times in the track. Duration zh 3:09.8, en 3:09.8.

| Ch | Cue | Scene | zh start | en start | Title | First line (zh) |
|---|---|---|---|---|---|---|
| 00 拥挤的芯片 | s01 | city_story | 0:00.0 | 0:00.0 | 拥挤的芯片 · A crowded chip | 芯片上有成千上万条线要连。 |
| 00 拥挤的芯片 | s02 | grid_story | 0:10.8 | 0:10.8 | 格子与容量 · Cells and capacity | 每个格子叫 GCell；每条格边只放得下几条线。 |
| 01 一 · L 和 Z | s03 | l_story | 0:17.4 | 0:17.4 | 一个 L · An L | 从 a 到 b，最简单的是 L：只拐一次弯。 |
| 01 一 · L 和 Z | s04 | title_story | 0:32.0 | 0:32.0 | Z 形布线 · Z-shape routing |  |
| 01 一 · L 和 Z | s05 | z_story | 0:40.6 | 0:40.6 | 横、竖、横 · Across, up, across | Z：横、竖、横，三段。 |
| 02 二 · 怎么画 Z | s06 | mid_story | 0:49.1 | 0:49.1 | 中点列 · The middle column | mx = ⌊(0 + 3) / 2⌋ = 1 |
| 02 二 · 怎么画 Z | s07 | build_story | 0:53.3 | 0:53.3 | 一步一步 · Step by step | 先横着走到第 1 列， |
| 02 二 · 怎么画 Z | s08 | len_story | 1:03.1 | 1:03.1 | 一样长 · Just as long | Z 和 L 一样长：都是 4 步。 |
| 03 三 · 量一量 | s09 | compare_story | 1:08.2 | 1:08.2 | 换形状，换格边 · New shape, new edges | 同样的长度，用的格边不同。 |
| 03 三 · 量一量 | s10 | hurts_story | 1:20.2 | 1:20.2 | Z 不总是更好 · Z is not always better | 可是 Z 不总是更好。 |
| 04 四 · 例外 | s11 | adj_story | 1:37.2 | 1:37.2 | 只剩一个弯 · Only one bend left | 相邻两列：第一段长 0，只剩一个弯。 |
| 04 四 · 例外 | s12 | wall_story | 1:42.5 | 1:42.5 | 一堵墙 · A wall | 如果中间有一堵墙？ |
| 04 四 · 例外 | s13 | round_story | 1:59.3 | 1:59.3 | 取整也有讲究 · Rounding matters | 中点怎么取整，决定竖线走哪一列。 |
| 05 五 · 下一步 | s14 | chip_story | 2:14.2 | 2:14.2 | 在真实芯片上 · On a real chip | 真实的布线器先试 L 和 Z 这样的快速形状， |
| 05 五 · 下一步 | s15 | end_story | 2:50.6 | 2:50.6 | 去实验台 · To the lab | 去实验台，拖动 b 试试。 |

## 精讲 · Z 形模式布线 · Concise · Z-shape pattern routing

narrated (synthetic: zh Qwen3-TTS serena, en VoxCPM2 designed voice); each cue's clock is set by the measured takes. Duration zh 5:26.8, en 5:00.8.

| Ch | Cue | Scene | zh start | en start | Title | First line (zh) |
|---|---|---|---|---|---|---|
| 01 问题 | k01 | title | 0:00.0 | 0:00.0 | 开场 · Opening | 这一讲：Z 形模式布线。给定两个端点，用横、竖、横三段，构造一条全局布线路径。 |
| 01 问题 | k02 | problem | 0:21.1 | 0:18.4 | GCell 与格边 · GCells and edges | 全局布线把芯片切成粗网格，每个格子叫 GCell，坐标是列 x、行 y。 |
| 01 问题 | k03 | lshape | 0:50.6 | 0:44.4 | 先看 L · First, the L | 最简单的模式是 L：先横后竖，只拐一个弯。从 (0, 0) 到 (3, 1)，L 走 4 步。 |
| 02 构造 | k04 | orient | 1:12.8 | 1:01.0 | 两种 Z · Two kinds of Z | HVH：横、竖、横，竖段在中点列 mx。VHV：竖、横、竖，横段在中点行 my。 |
| 02 构造 | k05 | mid | 1:36.0 | 1:22.8 | 算中点 · Compute the middle | 例子：a = (0, 0)，b = (3, 1)。mx = ⌊(0 + 3) / 2⌋ = ⌊1.5⌋ = 1。 |
| 02 构造 | k06 | build | 1:55.5 | 1:37.5 | 逐格走 · Walk cell by cell | 第一段：横着从 (0, 0) 走到 (1, 0)，加 1 条边。 |
| 02 构造 | k07 | table | 2:17.7 | 1:56.0 | 执行表 · The execution table | 路径一共 5 个 GCell、4 条边、2 个弯。拐点在 (1, 0) 和 (1, 1)。 |
| 02 构造 | k08 | vsl | 2:30.4 | 2:09.8 | 和 L 比 · Compared with the L | L 和 Z 都走 4 步，可用到的格边不同。 |
| 03 为什么对 | k09 | proof | 2:48.4 | 2:31.1 | 为什么对 · Why it is correct | 每一段只改一个坐标，每一步只走一格，所以路径上相邻两格总是相邻的 GCell。 |
| 03 为什么对 | k10 | complexity | 3:16.8 | 2:52.7 | 复杂度 · Complexity | 算中点和角点是常数时间。把路径展开成 L 条单位边，需要 O(L) 的时间和空间。 |
| 04 退化情况 | k11 | degenerate | 3:35.3 | 3:10.6 | 退化情况 · Degenerate cases | 从 (0, 0) 到 (1, 2)：mx = ⌊0.5⌋ = 0，第一段长度为 0，被省略。 |
| 05 溢出 | k12 | overflow | 4:00.1 | 3:33.7 | 占用与溢出 · Usage and overflow | 路线加进去之后，每条边的占用加 1。溢出 = max(0, 占用 − 容量)。 |
| 05 溢出 | k13 | hurts | 4:26.1 | 4:01.3 | 反过来 · The reverse | 把已占用的边换成 (1,0)–(1,1)：现在 Z 溢出 1，L 溢出 0。 |
| 05 溢出 | k14 | source | 4:40.9 | 4:14.4 | 源课程的例子 · The source example | 源课程的小芯片：12 × 8，切成 4 × 2 个 GCell，每格 3 × 4，容量 2。 |
| 06 小结 | k15 | takeaway | 5:05.9 | 4:38.4 | 小结 · Summary | Z 形布线：算中点，走三段，省掉零长度段，再数边和弯。 |

## 进阶 · 约定、反例与边界 · Advanced · Conventions, counterexamples, limits

silent reading film with the original score; captions timed by reading speed. Duration zh 3:03.0, en 3:03.0.

| Ch | Cue | Scene | zh start | en start | Title | First line (zh) |
|---|---|---|---|---|---|---|
| 01 命名与取整 | a01 | title | 0:00.0 | 0:00.0 | 进阶：约定与反例 · Advanced: conventions and counterexamples | 精讲片给出了算法。这一片问：哪些说法经不起一个小反例？ |
| 01 命名与取整 | a02 | names | 0:12.5 | 0:12.5 | 名字的对应 · Matching the names | 源课程的 Python 里，prefer = "HZ" 表示先横；其他任何字符串都走先竖的分支。 |
| 01 命名与取整 | a03 | rounding | 0:36.0 | 0:36.0 | floor 还是 round · Floor or round | 源课程有两份实现：Python 用 (ax + bx) // 2，浏览器用 Math.round。 |
| 02 退化 | a04 | zero | 0:57.2 | 0:57.2 | 零长度段 · Zero-length pieces | “不在同一行同一列，就一定有三段、两个弯”？ |
| 02 退化 | a05 | twoRows | 1:15.6 | 1:15.6 | 只有两行的网格 · A grid with two rows | 源课程的小芯片只有 2 行。VHV 的中点行 my = ⌊(0 + 1) / 2⌋ = 0。 |
| 02 退化 | a06 | reverse | 1:35.4 | 1:35.4 | 反向与对称 · Reversal and symmetry | 把 a 和 b 对调：floor((ax + bx) / 2) 不变，所以用到的边集合不变，只是顺序反了。 |
| 02 退化 | a07 | custom | 1:53.0 | 1:53.0 | 自选中点（扩展） · A chosen middle (extension) | 让学习者自己选中点列，是一个扩展，不是本课的 Z 构造。 |
| 03 比较的公平 | a08 | frozen | 2:08.1 | 2:08.1 | 冻结的背景 · A frozen background | 比较两种模式，要用同一个背景占用和同一个容量。 |
| 03 比较的公平 | a09 | wall | 2:25.3 | 2:25.3 | 一堵墙 · A wall | 第 3 列的 0–3 行被挡住，只在第 4 行留了缺口。 |
| 04 边界 | a10 | limits | 2:44.5 | 2:44.5 | 它不能告诉你什么 · What it cannot tell you | 只处理两个引脚；多引脚线网要先拆分或用别的方法。 |

## 实验演示 · Z 形布线实验台 · Lab walkthrough · The Z-routing lab

narrated (synthetic: zh Qwen3-TTS serena, en VoxCPM2 designed voice); each cue's clock is set by the measured takes. Duration zh 1:25.3, en 1:19.2.

| Ch | Cue | Scene | zh start | en start | Title | First line (zh) |
|---|---|---|---|---|---|---|
| 01 实验台 | w01 | walk | 0:00.0 | 0:00.0 | 打开实验台 · Open the lab | 这是实验台。左边是 8 乘 6 的 GCell 网格，格边上的数字是已有占用和容量。 |
| 01 实验台 | w02 | walk | 0:09.4 | 0:10.2 | 模式与中点 · Pattern and midpoint | 选择 HVH 和向下取整：中点列 mx 用虚线标出，右边的伪代码同步高亮。 |
| 02 单步构造 | w03 | walk | 0:19.8 | 0:19.9 | 单步构造 · Step the construction | 按“单步”：每一步只加一条单位边，执行表记下当前段、新的边和走过的格子。 |
| 02 单步构造 | w04 | walk | 0:28.9 | 0:29.1 | 走完 · Finish | 走完以后，长度、弯数和溢出都按路径重新计算，不是从模式名推出来的。 |
| 03 改输入 | w05 | walk | 0:37.7 | 0:37.6 | 拖动端点 · Drag an endpoint | 把 b 拖到相邻的一列：第一段变成零长度，被省略，弯数变成 1。 |
| 03 改输入 | w06 | walk | 0:49.5 | 0:45.5 | 改背景占用 · Change background usage | 点一条格边，改它的已有占用。说明栏写出：溢出变了，是因为哪条边。 |
| 04 比较与练习 | w07 | walk | 0:57.5 | 0:52.4 | 比较模式 · Compare patterns | 比较表对着同一个冻结背景，列出四种模式的长度、弯数和溢出。 |
| 04 比较与练习 | w08 | walk | 1:06.2 | 1:00.6 | 快照与挑战 · Snapshot and challenges | 存一个快照，改完再对比前后差别；挑战区按真实路径和指标判分。 |
| 04 比较与练习 | w09 | walk | 1:13.7 | 1:09.3 | 在线 Python · Online Python | 最后是在线 Python：你的函数返回的路径会被检查、画出来，并和参考答案逐边比较。 |
