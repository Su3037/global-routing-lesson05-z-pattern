# Model specification

Written before implementation. Code: `site/js/domain.js` (JavaScript: page, lab, films, slides, grading) and
`exercises/python/reference/z_reference.py` (Python, written separately: corner list + `range()` expansion instead of a
step trace). Agreement on 400 seeded inputs, including metrics, is checked by `tests/crosslang.test.mjs`.

## Input contract

```
input = { grid: {nx, ny}, a: [x, y], b: [x, y], pattern: 'HVH' | 'VHV' | 'LHV' | 'LVH', policy: 'floor' | 'round' | 'custom', mid? }
background = [{edge: [[x, y], [x, y]], usage}]      capacity = integer (same for every edge)
```

- `nx, ny` positive integers; a, b integer GCells with `0 ≤ x < nx`, `0 ≤ y < ny`. x to the right, y upwards.
- Rejected with an error code and **no path**: grid, not-a-cell, out-of-bounds, unknown pattern (including the legacy
  `HZ`), unknown policy, custom mid outside the grid. `a = b` is valid (one-cell path).
- `policy: 'custom'` (lab only, labelled "extension") lets the learner set mx/my anywhere in the grid; a midpoint
  outside the bounding box produces backtracking and a longer path, which the lab reports.

## Output contract

```
{ ok, errors, path: [[x, y]...], edges: ["x,y|x,y"...], waypoints, segments, omitted: [{index, dir, at}],
  length, bends, mid (null when aligned or a = b), aligned, fallback ('same' | 'aligned' | null), trace }
```

- `path` includes both ends; consecutive cells differ by one unit in one coordinate; each corner appears once.
- `edges` are canonical undirected keys (lexicographically smaller cell first), in path order.
- `bends` is **counted** from the path (direction changes), never assumed to be 2.
- `trace` steps carry the pseudocode line (1 validate, 2 a = b, 3 aligned, 5 midpoint, 6/7/8 segments, 9 zero-length,
  10 done) and the partial path; `partialAt(result, k)` gives the state after step k and is always marked partial.

## Midpoint

`floor`: ⌊(u + v) / 2⌋ (primary; source Python). `round`: JavaScript `Math.round((u + v) / 2)` (source browser;
an exact .5 rounds up). Both are symmetric in u and v, so reversing a and b gives the same edge set.

## Evaluation (overflow)

`metrics(routeEdges, background, capacity, grid)`: usage after adding the route to a **frozen** background;
`overflow(e) = max(0, usage(e) − capacity)` over every grid edge → `total, max, count`, `before` (background alone),
`added = total − before`, `routeHot` (the route's edges that overflow). `comparePatterns` evaluates every candidate on
the same background; nothing is deposited between candidates. Ties are reported as ties.

## Obstacles

Scenes may carry `blocked` cells. A fixed pattern does **not** avoid them; the lab and lesson list the blocked cells hit
and call the route infeasible. No detour is ever produced under the name of a Z route.

## Physical coordinates

`cellToGcell(x, y, g)`: `floor(x / cellW)`, `floor(y / cellH)`, clamped to the grid (as the source `cell_gcell`).
Physical coordinates are drawn only as an overlay; all routing uses GCell indices.

## Upstream views (never graded)

`legacyPython(a, b, prefer)`, `legacyBrowser(a, b)`: independent rewrites of the audited source behaviour,
checked against recorded probes (`tests/legacy.test.mjs`).
