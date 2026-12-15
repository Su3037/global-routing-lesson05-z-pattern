# Algorithm · Z-shape pattern routing

## Pseudocode (the same ten lines the page, lab, films and slides show; `site/js/pseudo.js`)

```text
 1  validate(grid, a, b, orientation, rule)     // bad bounds / cells / mode: error
 2  if a == b: return [a]                       // one GCell, 0 edges
 3  if ax == bx or ay == by: straight a → b     // same row or column
 4  if orientation == HVH:                      // VHV: swap the roles of x and y
 5      mx ← ⌊(ax + bx) / 2⌋                    // middle column (this lesson: floor)
 6      walk across a → (mx, ay), one unit edge per step
 7      walk up/down (mx, ay) → (mx, by)
 8      walk across (mx, by) → b
 9  skip zero-length pieces (corner cells appear once)
10  edges ← adjacent pairs; bends ← direction changes; return
```

## Worked example (lesson 03.4, film concise k04–k06)

6 × 4 grid, a = (0, 0), b = (3, 1), HVH, floor: mx = ⌊1.5⌋ = 1. Segments (0,0)→(1,0), (1,0)→(1,1), (1,1)→(3,1).
Path (0,0) (1,0) (1,1) (2,1) (3,1); edges (0,0)–(1,0), (1,0)–(1,1), (1,1)–(2,1), (2,1)–(3,1); length 4, bends 2.
Trace lines: 1, 5, 6, 7, 8, 8, 10 (`tests/domain.test.mjs`). With `round`, mx = 2: path (0,0) (1,0) (2,0) (2,1) (3,1).

## Correctness

**Claim.** On a grid without obstacles, if min(ax, bx) ≤ mx ≤ max(ax, bx), the HVH path has length
|bx − ax| + |by − ay|, every step is a unit step and the path stays in the bounding box of a and b.

**Proof.** The horizontal runs cover |mx − ax| and |bx − mx|; since mx lies between ax and bx they have the same sign
and sum to |bx − ax|. The vertical run covers |by − ay|. Every Manhattan path needs at least |dx| + |dy| unit steps, so
the route is shortest. Each waypoint coordinate is one of ax, bx, ay, by or mx, all within the bounding box, which is
inside the grid. Unit steps hold because each segment changes one coordinate by ±1 per step. VHV is symmetric. ∎

The floor and round midpoints both lie between the ends, so the claim covers both. A custom midpoint outside the box
breaks the premise; the lab shows the longer, backtracking path.

**Bends.** With k non-zero segments of alternating direction, bends = k − 1 ≤ 2. A segment is zero-length exactly when
mx ∈ {ax, bx} (HVH) or my ∈ {ay, by} (VHV); e.g. (0,0)→(1,2) HVH floor has mx = 0 = ax, k = 2, one bend.

## Complexity

| step | time | extra space |
|---|---|---|
| waypoints | O(1) | O(1) |
| cell path / edges | O(L), L = \|dx\| + \|dy\| | O(L) |
| this route's overflow, hash-map background | O(L) | O(L) |
| whole-grid overflow scan (total, max, count) | O(\|E\|), \|E\| = nx(ny − 1) + ny(nx − 1) | O(\|E\|) for the usage map |

Comparing the four candidates: 4 · O(L) for the routes plus one O(|E|) scan per candidate in this teaching code
(`metrics` scans the grid so that totals are exact; a production router would update totals incrementally in O(L)).

## Degenerate and special cases (all tested)

a = b → [a]; aligned → straight, 0 bends, mid null; adjacent columns/rows → zero-length piece, 1 bend; reversed pins →
same edge set; negative steps in every quadrant; VHV on (0,0)→(3,1) = L-HV; invalid input → no path.

## Source context

In `tiny_gr` every two-pin net is aligned, so Z = L there. A → D = (0,0) → (2,1) against the other nets' usage
(capacity 2, background overflow 3): L-HV adds 3, HVH adds 1, VHV (my = 0, degenerates to L-HV) adds 3, L-VH adds 1.
