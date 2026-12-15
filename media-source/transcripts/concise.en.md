# Concise · Z-shape pattern routing

Narration transcript (matches the voice-over). Times match site/data/films/concise.clock.en.json.

## The problem

### Opening `k01` (00:00:00.000)

- This lesson: Z-shape pattern routing. Given two endpoints, build a global route out of three pieces: across, up, across.
- It is fast and simple. We will see what it computes, why it is correct, and what it does not promise.

### GCells and edges `k02` (00:00:18.400)

- Global routing cuts the chip into a coarse grid. Each cell is a GCell, with a column x and a row y.
- Between two neighbouring GCells is an edge. Each edge has a capacity: how many wires it can carry.
- Input: the grid, endpoints a and b, an orientation and a midpoint rule. Output: a list of adjacent GCells, and the edges it uses.

### First, the L `k03` (00:00:44.350)

- The simplest pattern is the L: across, then up, with one bend. From (0, 0) to (3, 1), the L takes 4 steps.
- A Z adds one bend, and in exchange gets a choice: which column the vertical piece uses.

## Construction

### Two kinds of Z `k04` (00:01:00.950)

- HVH: across, up, across, with the vertical piece in the middle column mx. VHV: up, across, up, with the horizontal piece in the middle row my.
- How is the middle chosen? This lesson's rule: add the two coordinates, divide by 2, and round down.

### Compute the middle `k05` (00:01:22.850)

- Example: a = (0, 0), b = (3, 1). mx = ⌊(0 + 3) / 2⌋ = ⌊1.5⌋ = 1.
- So the two corners are (1, 0) and (1, 1).

### Walk cell by cell `k06` (00:01:33.694)

- Piece one: across from (0, 0) to (1, 0), adding 1 edge.
- Piece two: up to (1, 1), one more edge.
- Piece three: two cells across to b. Every cell we step into records one edge.

### The execution table `k07` (00:01:50.117)

- The path has 5 GCells, 4 edges and 2 bends. The corners are (1, 0) and (1, 1).
- Bends are counted, not assumed: each change of direction is one bend.

### Compared with the L `k08` (00:02:03.406)

- The L and the Z both take 4 steps, but they use different edges.
- The Z uses (1,0)–(1,1); the L uses (3,0)–(3,1): the vertical piece is in a different column.
- If the middle were rounded to 2 instead, the path would change again. The rule must be stated.

## Why it works

### Why it is correct `k09` (00:02:21.272)

- Each piece changes one coordinate, one cell per step, so consecutive cells are always neighbouring GCells.
- The middle lies between the ends, so x only moves one way, and so does y: the step count is exactly the Manhattan distance.
- That makes it shortest. It does not make it uncongested, nor obstacle-free.

### Complexity `k10` (00:02:46.361)

- Computing the middle and the corners takes constant time. Expanding the path into L unit edges takes O(L) time and space.
- Updating usage with a hash map is also O(L); scanning the whole grid for total overflow is a separate O(number of edges).

## Degenerate cases

### Degenerate cases `k11` (00:03:04.761)

- From (0, 0) to (1, 2): mx = ⌊0.5⌋ = 0, so piece one has length 0 and is omitted.
- This path has only 1 bend. So 'a Z always has two bends' is false.
- On the same row or column, go straight; when a equals b, the path is one GCell with 0 edges.

## Overflow

### Usage and overflow `k12` (00:03:26.072)

- After adding the route, each of its edges gains 1 usage. Overflow = max(0, usage − capacity).
- A 4 × 3 grid, capacity 1, with (1,0)–(2,0) already used once. The L uses it again: overflow 1. The Z avoids it: overflow 0.
- Both patterns are compared against the same frozen background, never one after depositing the other.

### The reverse `k13` (00:03:50.161)

- Move the used edge to (1,0)–(1,1): now the Z overflows by 1, and the L by 0.
- A Z is not a universally better shape; it is one more candidate to compare.

### The source example `k14` (00:04:03.450)

- The source course's small chip: 12 × 8, cut into 4 × 2 GCells of 3 × 4, capacity 2.
- Pin coordinates are floor-divided and clamped: A lands in (0, 0), D in (2, 1).
- Against the background left by the other nets, the Z from A to D adds 1 overflow, the L adds 3.

## Summary

### Summary `k15` (00:04:23.761)

- Z-shape routing: compute the middle, walk three pieces, drop zero-length ones, then count edges and bends.
- It is shortest and fast, but it ignores congestion and obstacles. Compare candidates against the same background.
- Go to the lab and build your own Z, step by step.
