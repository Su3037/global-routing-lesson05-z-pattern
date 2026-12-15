# Advanced · Conventions, counterexamples, limits

Caption transcript of the silent film. Times match site/data/films/advanced.clock.en.json.

## Names and rounding

### Advanced: conventions and counterexamples `a01` (00:00:00.000)

- The concise film gave the algorithm. This one asks: which claims fail on one small counterexample?
- Each section answers with a small example you can check by hand.

### Matching the names `a02` (00:00:12.533)

- In the source Python, prefer = "HZ" means horizontal first; any other string takes the vertical-first branch.
- This lesson says HVH and VHV, and a misspelled mode is rejected instead of silently becoming the other one.
- The L's "HV" has one bend; the Z's HVH has two. Similar names, different shapes.

### Floor or round `a03` (00:00:35.956)

- The source course has two implementations: Python uses (ax + bx) // 2, the browser uses Math.round.
- (0,0) → (3,1): Python bends at x = 1, the browser at x = 2.
- Both have 4 edges, but they occupy different edges. So neither can serve as the other's answer key.

## Degeneracy

### Zero-length pieces `a04` (00:00:57.156)

- 'Off the same row and column, so always three pieces and two bends'?
- (0,0) → (1,2): mx = 0, piece one has length 0, only 1 bend.
- Count bends from the expanded path; do not infer them from the pattern name.

### A grid with two rows `a05` (00:01:15.578)

- The source chip has only 2 rows. VHV's middle row is my = ⌊(0 + 1) / 2⌋ = 0.
- So VHV from A to D degenerates into exactly the L-HV path.
- And every two-pin net in the source example shares a row or column: there, Z and L are identical.

### Reversal and symmetry `a06` (00:01:35.444)

- Swap a and b: floor((ax + bx) / 2) is unchanged, so the edge set is the same, only reversed.
- Mirror the grid, though, and rounding down becomes rounding up: the exact path may change, its length does not.

### A chosen middle (extension) `a07` (00:01:52.956)

- Letting the learner choose the middle column is an extension, not this lesson's Z constructor.
- Inside the span, length stays Manhattan; outside, the route doubles back and gets longer.

## Fair comparison

### A frozen background `a08` (00:02:08.133)

- To compare two patterns, use the same background usage and the same capacity.
- If the L is deposited first and the Z evaluated afterwards, the Z competes with the L itself: the comparison is unfair.
- A tie is a legitimate result.

### A wall `a09` (00:02:25.333)

- Column 3 is blocked in rows 0–3; only row 4 is open.
- HVH, VHV, L-HV and L-VH all pass through a blocked cell: the path check fails.
- The Z constructor never detours by itself. When a detour is needed, switch to maze search.

## Limits

### What it cannot tell you `a10` (00:02:44.533)

- It handles two pins only; multi-pin nets must be split first or handled otherwise.
- No rip-up and reroute, no tracks or vias: this is not detailed routing.
- Overflow is an estimate on a coarse grid.
