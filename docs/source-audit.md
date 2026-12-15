# Source audit · Global Routing Lesson 05 (Z-shape pattern routing)

Source course: [yongfu-li/eda-learning](https://github.com/yongfu-li/eda-learning) at pinned commit
`003bcd49e3794e6cfd2680181cdbd347d673ad07` (CC BY 4.0, `courses/learn_global_routing/LICENSE`). The platform
catalog (`platform/assets/catalog.json`) lists `learn_global_routing` lesson **05** as `pattern-z-route`, i.e. module
`module02-03-pattern-z-route`. Files were read as untrusted reference material; small probes of the pure source
functions were executed in the research pack (`docs/evidence/source-probes.json`), not in this project.

| File | What it contributes |
|---|---|
| [`module02-03-pattern-z-route/README.md`, `EXAMPLES.md`, `CHECKLIST.md`, `slides.md`, `quiz.json`, `outline.yaml`, `assets/STEPS.md`](https://github.com/yongfu-li/eda-learning/blob/003bcd49e3794e6cfd2680181cdbd347d673ad07/courses/learn_global_routing/module02-03-pattern-z-route/EXAMPLES.md) | The written algorithm ("HZ: horizontal to mid column, vertical, horizontal to b"), the aligned fallback, the golden "(0,0)→(3,1) Z uses ≥ 3 edges, ≠ L path", the quiz |
| [`common/solvers.py`](https://github.com/yongfu-li/eda-learning/blob/003bcd49e3794e6cfd2680181cdbd347d673ad07/courses/learn_global_routing/common/solvers.py) (`z_route` l. 55–71, `l_route`, `_walk_h/_walk_v`, `path_to_edges`, `edge_overflow`) | The Python reference: floor midpoint `(ai + bi) // 2`, `prefer.upper() == "HZ"` → horizontal-first, every other string → vertical-first |
| [`common/grutil.py`](https://github.com/yongfu-li/eda-learning/blob/003bcd49e3794e6cfd2680181cdbd347d673ad07/courses/learn_global_routing/common/grutil.py) (`cell_gcell`, `terminals`, `edge_key`) | Physical → GCell mapping: floor division, then clamp; canonical sorted edges |
| [`common/tiny_gr.json`](https://github.com/yongfu-li/eda-learning/blob/003bcd49e3794e6cfd2680181cdbd347d673ad07/courses/learn_global_routing/common/tiny_gr.json) | 12 × 8 chip, 4 × 2 GCells of 3 × 4, edge capacity 2, cells A–F, six nets |
| [`common/test_solvers.py`](https://github.com/yongfu-li/eda-learning/blob/003bcd49e3794e6cfd2680181cdbd347d673ad07/courses/learn_global_routing/common/test_solvers.py) | `test_z_route`: end at (3, 1) and at least 3 edges (a weak golden) |
| [`platform/assets/global-routing-core.js`](https://github.com/yongfu-li/eda-learning/blob/003bcd49e3794e6cfd2680181cdbd347d673ad07/platform/assets/global-routing-core.js) (`zRoute` l. 175–184) | The browser helper: `Math.round((a.i + b.i) / 2)`, horizontal-first only |

## Findings and how the lesson resolves them

| # | Finding (verified) | Resolution in this lesson |
|---|---|---|
| 1 | **Two midpoint rules.** Python floors; the browser uses `Math.round`. On (0,0)→(3,1) Python bends at x = 1, the browser at x = 2. Same 4 edges count, different edges (probe: `z_python.odd-midpoint` vs `js.zOdd`). | Floor is primary (matches the written Track A algorithm and Python). Round is a labelled compatibility row in the lab, the lesson's audit table, film a02 and challenge c3; never graded as "the" answer. |
| 2 | **Orientation names.** `prefer.upper() == "HZ"` → HVH; *any* other string (`"VH"`, `"VZ"`, a typo) → VHV. The browser has no vertical-first variant. | The lesson's API takes only `HVH` / `VHV`; anything else is rejected (`validateInput`, Python `ValueError`, test "rejects the legacy name 'HZ'"). The legacy mapping is stated in the lesson, film a02 and the slides. |
| 3 | **Not always three segments.** (0,0)→(1,2) with floor HVH gives [(0,0),(0,1),(0,2),(1,2)]: one bend (probe `adjacent-column`). VHV on (0,0)→(3,1) degenerates to the L-HV path (probe `vertical-first`). The source quiz q1 ("three segments when off-axis") and EXAMPLES' "Output: 3-segment Z path when off-axis" overstate this. | Bends are counted along the path; zero-length segments are reported as "omitted". Lesson 03.8, checkpoint concise/bends, challenge c4, quiz item 2 and Python cases test it. |
| 4 | **Weak golden.** `test_z_route` only asserts the end point and ≥ 3 edges; a diagonal or wrong-midpoint path could pass. | Paths are checked against the contract (`checkPath`, Python `path_problem`): unit steps, correct ends, in bounds; exact goldens by hand. |
| 5 | **Aligned pins.** Both sources fall back to L (a straight run when aligned). | Same behaviour, reported as `fallback: 'aligned'` with `mid = null`. |
| 6 | **Overflow.** `edge_overflow` iterates the usage map's keys; unused edges have overflow 0, so it equals a whole-grid scan. | `metrics()` scans all grid edges (O(|E|)) and separately reports the route's own hot edges (O(L)). Comparisons always use one frozen background. |
| 7 | **tiny_gr two-pin nets are all aligned** (A–B, C–D, A–C, B–D, E–F map to the same row or column), so Z = L on every two-pin net of the source example; A,B,C,D is a four-pin net routed by the wrappers as a star. | The lesson uses A → D (two pins of the four-pin net) as a single-net example, with the other nets as background routed by the source wrapper rules; it is labelled "not an original source result". |
| 8 | Physical → GCell mapping is floor division then clamp (`cell_gcell`). | Same (`cellToGcell`), introduced separately in lesson 03.10 and the physical overlay. |

## What is reused, what is new

Reused (CC BY 4.0, attributed in `LICENSE-CONTENT.md` and on the page): the module topic and structure, the worked
pair (0,0)→(3,1), the HZ/VH idea, the tiny_gr instance. New: everything else, including all code (no file copied), the
contract, fixtures, films, slides, challenges and text. The legacy views `legacyPython` / `legacyBrowser` in
`site/js/domain.js` are independent rewrites of the audited behaviour and are checked against the probes in
`tests/legacy.test.mjs`; they are comparison views only.
