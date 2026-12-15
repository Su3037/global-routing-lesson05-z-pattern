# Storyboard · 分镜

Four films, each in a Chinese and an English version, 1920×1080, 30 fps. Times come from
`site/data/films/<id>.clock.<lang>.json` (built by `scripts/build-films.mjs`). Every frame is `Scene(stateAt(t))`;
boards are drawn by the same `Board()` as the lab. Caption text: `content/films/<id>.json` (source `tools/films_src.py`).

## 科普 · 时钟在哪里分开 · Popular science · Where does the clock split?

cut to “We Never (Remix)（若如初见）”, Hi Noise / 秋成; cues start at fixed times in the track. Duration zh 3:09.8, en 3:09.8.

| Ch | Cue | Scene | zh start | en start | Title | First line (zh) |
|---|---|---|---|---|---|---|
| 00 节拍 | s01 | beat | 0:00.0 | 0:00.0 | 节拍 · The beat | 芯片里每个寄存器，都要在同一拍收到时钟。 |
| 00 节拍 | s02 | beat_tree | 0:10.8 | 0:10.8 | 一张网 · A network | 这些导线连成一棵树。 |
| 01 一 · 看起来像 | s03 | three_looks | 0:17.4 | 0:17.4 | 三个“交点” · Three 'junctions' | 问题来了：时钟在哪里分开？ |
| 01 一 · 看起来像 | s04 | title_story | 0:32.0 | 0:32.0 | 分支点 · Branch points |  |
| 01 一 · 看起来像 | s05 | reveal_story | 0:40.6 | 0:40.6 | 看连接 · Look at the connections | 别看线条，看连接。 |
| 01 一 · 看起来像 | s06 | crossing_story | 0:49.1 | 0:49.1 | 交叉 · The crossing | 交叉：两条线没有相连。 |
| 02 二 · 数一数 | s07 | tee_story | 0:53.3 | 0:53.3 | T 形 · The T | T 形：三条边连到同一个点。 |
| 02 二 · 数一数 | s08 | rule_story | 1:03.1 | 1:03.1 | 规则 · The rule | 度至少为 3，时钟就在这里分开。 |
| 02 二 · 数一数 | s09 | scan_story | 1:08.2 | 1:08.2 | 扫一遍 · One pass | 每条边，给两端各加 1。 |
| 03 三 · 一棵树 | s10 | mmm_story | 1:20.2 | 1:20.2 | 示例芯片 · The example chip | 示例芯片：一个源，六个 sink。 |
| 03 三 · 一棵树 | s11 | mmm_hold | 1:37.2 | 1:37.2 | 五个分支点 · Five branch points | 它们就是分支点。 |
| 04 四 · 规则 | s12 | fork_story | 1:42.5 | 1:42.5 | 源点也分叉？ · A forking source? | 如果源点自己就分成三路？ |
| 04 四 · 规则 | s13 | dup_story | 1:59.3 | 1:59.3 | 重复的边 · A repeated edge | 同一条边画两遍，不会多出一个分叉。 |
| 05 五 · 在芯片上 | s14 | chip_wide | 2:14.2 | 2:14.2 | 在真实芯片上 · On a real chip | 真实的时钟树有成千上万个节点。 |
| 05 五 · 在芯片上 | s15 | end_story | 2:50.6 | 2:50.6 | 去实验台 · To the lab | 去实验台，亲手加一条边试试。 |

## 精讲 · 分支点提取 · Concise · Branch-point extraction

narrated (synthetic: zh Qwen3-TTS serena, en VoxCPM2 designed voice); each cue's clock is set by the measured takes. Duration zh 2:55.2, en 2:38.9.

| Ch | Cue | Scene | zh start | en start | Title | First line (zh) |
|---|---|---|---|---|---|---|
| 01 问题 | k01 | title | 0:00.0 | 0:00.0 | 开场 · Opening | 这一讲：在时钟树里，找出时钟分开的地方，也就是分支点。 |
| 01 问题 | k02 | looks | 0:16.5 | 0:11.7 | 看起来都像 · They all look alike | 看这三处：一个拐角，一个交叉，一个 T 形。 |
| 02 图与度 | k03 | terms | 0:39.5 | 0:26.9 | 节点、边、度 · Nodes, edges, degree | 把时钟网络写成图：点叫节点，导线叫边，每条边连两个节点。 |
| 02 图与度 | k04 | classes | 0:59.5 | 0:43.7 | 按度分类 · Classify by degree | 度为 1：叶子，时钟走到这里就结束。 |
| 03 一个例子 | k05 | tee | 1:19.2 | 1:03.5 | T 形例子 · The T example | T 形例子：节点 S、J、A、B，三条边。 |
| 04 算法 | k06 | scan | 1:39.2 | 1:22.4 | 扫一遍边 · One pass over the edges | 算法只需扫一遍边：每条边，给它两个端点的度各加 1。 |
| 04 算法 | k07 | fork | 1:58.7 | 1:42.9 | 源点算不算 · Does the source count? | 如果源点自己就分成三路，它算不算分支点？ |
| 05 示例的树 | k08 | mmm | 2:15.4 | 2:02.6 | 示例芯片 · The example chip | 回到示例芯片：12 乘 8，源点在 6、4，六个 sink。 |
| 06 小结 | k09 | takeaway | 2:33.1 | 2:20.6 | 小结 · Summary | 第一，数连接，不数线条的交叉。 |

## 进阶 · 约定与陷阱 · Advanced · Conventions and traps

silent reading film with the original score; captions timed by reading speed. Duration zh 2:42.1, en 2:42.1.

| Ch | Cue | Scene | zh start | en start | Title | First line (zh) |
|---|---|---|---|---|---|---|
| 01 几何不是连接 | a01 | title | 0:00.0 | 0:00.0 | 进阶：约定与陷阱 · Advanced: conventions and traps | 精讲片给出了算法。这一片问：哪些地方容易数错？ |
| 01 几何不是连接 | a02 | crossing | 0:12.3 | 0:12.3 | 交叉不是交点 · A crossing is not a junction | 两条线段在 (0, 0) 相交，可没有共同的节点。 |
| 01 几何不是连接 | a03 | move | 0:31.8 | 0:31.8 | 移动不改变度 · Moving does not change degree | 把 J 拖到别处：线条全变了，可边还是那三条。 |
| 02 数据的陷阱 | a04 | duplicate | 0:44.3 | 0:44.3 | 重复的边 · Duplicate edges | 链 S–J–A 里，把 J–A 再写一遍：直接计数，J 的度变成 3。 |
| 02 数据的陷阱 | a05 | metadata | 1:02.9 | 1:02.9 | 只有标签的 tap · A tap that is only a label | 数据里声明了一个 tap 在 (9, 9)，可没有任何边连到它。 |
| 03 三份源码 | a06 | sources | 1:17.3 | 1:17.3 | 三份源码，三种答案 · Three sources, three answers | 原始开源课程里，分支点有三种写法。 |
| 03 三份源码 | a07 | sources_table | 1:37.0 | 1:37.0 | 同一组例子 · The same examples | 链：只有 Python 帮手返回 J。源点分叉：只有浏览器代码返回 S。 |
| 04 边界 | a08 | cycle | 1:52.8 | 1:52.8 | 不是树的图 · Graphs that are not trees | 在 T 形里加一条 A–B：出现一个环，边数不再等于节点数减 1。 |
| 04 边界 | a09 | limits | 2:07.6 | 2:07.6 | 它不能告诉你什么 · What it cannot tell you | 分支点只说明时钟在哪里分开。 |
| 04 边界 | a10 | takeaway | 2:24.3 | 2:24.3 | 小结 · Summary | 数连接，不数几何；先校验、去重，再计数。 |

## 实验演示 · 分支点实验台 · Lab walkthrough · The branch-point lab

narrated (synthetic: zh Qwen3-TTS serena, en VoxCPM2 designed voice); each cue's clock is set by the measured takes. Duration zh 1:22.5, en 1:11.3.

| Ch | Cue | Scene | zh start | en start | Title | First line (zh) |
|---|---|---|---|---|---|---|
| 01 实验台 | w01 | walk | 0:00.0 | 0:00.0 | 打开实验台 · Open the lab | 这是实验台。左边是示例芯片上的时钟树，右边是每个节点的度数表。 |
| 01 实验台 | w02 | walk | 0:08.9 | 0:08.7 | 选一个节点 · Select a node | 点一个节点，连到它的边会亮起来，表里写出它的度和理由。 |
| 02 扫描 | w03 | walk | 0:16.7 | 0:14.7 | 单步扫描 · Step the scan | 按“单步”，每处理一条边，它的两个端点各加 1；没扫完时，表上标着部分计数。 |
| 02 扫描 | w04 | walk | 0:29.9 | 0:22.4 | 扫完 · Finish the scan | 扫完所有边，度至少为 3 的节点被标成分支点，度数之和等于边数的两倍。 |
| 03 改图 | w05 | walk | 0:39.1 | 0:30.3 | 移动节点 · Move a node | 在“移动”模式下拖动一个节点：图形变了，度数和分支点都不变。 |
| 03 改图 | w06 | walk | 0:47.8 | 0:37.5 | 改连接 · Edit connections | 切到“改连接”，选两个节点加一条边：表格立刻重算，并说明是哪条边改变了谁的度。 |
| 03 改图 | w07 | walk | 0:56.8 | 0:47.2 | 树检查 · Tree check | 多了一条边就出现了环，树检查变成不通过；按撤销即可恢复。 |
| 04 规则与挑战 | w08 | walk | 1:03.5 | 0:53.2 | 源点与对照 · Source rule and comparison | 打开“包含源点”，或对照上游 Python 帮手：它们单独显示，不改变严格答案。 |
| 04 规则与挑战 | w09 | walk | 1:11.8 | 1:01.5 | 挑战与 Python · Challenges and Python | 最后去挑战区和在线 Python：你写的函数算出的度数，会直接画到下面的小图上。 |
