# Popular science · Route it another shape

Caption transcript of the music-cut film (no narration). Times match site/data/films/story.clock.en.json.

## A crowded chip

### A crowded chip `s01` (00:00:00.000)

- A chip has many thousands of wires to connect.
- Global routing first plans them on a coarse grid.

### Cells and capacity `s02` (00:00:10.750)

- Each cell is a GCell; each cell edge holds only a few wires.

## I · L and Z

### An L `s03` (00:00:17.410)

- From a to b, the simplest is an L: one bend.
- But this L runs right through the most crowded row.
- Could another shape do better?

### Z-shape routing `s04` (00:00:32.030)


### Across, up, across `s05` (00:00:40.600)

- A Z: across, up, across. Three pieces.
- The vertical piece sits in the middle column.

## II · Drawing a Z

### The middle column `s06` (00:00:49.060)

- mx = ⌊(0 + 3) / 2⌋ = 1

### Step by step `s07` (00:00:53.300)

- First across to column 1,
- then up to b's row,
- and finally across to b.

### Just as long `s08` (00:01:03.150)

- The Z is as short as the L: 4 steps each.

## III · Measure

### New shape, new edges `s09` (00:01:08.200)

- Same length, different cell edges.
- Overflow: L-HV 3, HVH 1, VHV 0.
- Equal length, unequal crowding.

### Z is not always better `s10` (00:01:20.160)

- But a Z is not always better.
- Move the old wire, and the result flips.
- So measure; don't guess.

## IV · Exceptions

### Only one bend left `s11` (00:01:37.190)

- Adjacent columns: piece one is empty; one bend left.

### A wall `s12` (00:01:42.500)

- What if a wall stands in the middle?
- No fixed shape can get around it.
- That needs the next lesson: maze routing.

### Rounding matters `s13` (00:01:59.270)

- How the middle is rounded decides which column the vertical piece uses.
- This lesson: round down.

## V · Next

### On a real chip `s14` (00:02:14.160)

- Real routers first try fast shapes like L and Z,
- then hand the hard nets to slower searches.
- The shapes are fixed, so they are fast.
- Because they are fixed, they ignore obstacles.
- Build the path, then measure the crowding.
- Z-shape routing: one more option.

### To the lab `s15` (00:02:50.600)

- Go to the lab and drag b yourself.
- Music: We Never (Remix) · Hi Noise / Qiucheng
