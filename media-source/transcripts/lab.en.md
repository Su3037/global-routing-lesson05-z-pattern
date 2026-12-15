# Lab walkthrough · The Z-routing lab

Narration transcript (matches the voice-over). Times match site/data/films/lab.clock.en.json.

## The lab

### Open the lab `w01` (00:00:00.000)

- This is the lab. On the left, an 8 by 6 GCell grid; the numbers on the edges are existing usage and capacity.

### Pattern and midpoint `w02` (00:00:10.250)

- Choose HVH and round down: the middle column mx is marked with a dashed line, and the pseudocode on the right is highlighted in step.

## Step-by-step

### Step the construction `w03` (00:00:19.900)

- Press Step: each step adds one unit edge, and the table records the piece, the new edge and the cells so far.

### Finish `w04` (00:00:29.050)

- At the end, length, bends and overflow are recomputed from the path, not inferred from the pattern name.

## Changing inputs

### Drag an endpoint `w05` (00:00:37.600)

- Drag b next to a's column: piece one becomes zero-length and is omitted, and the bend count drops to 1.

### Change background usage `w06` (00:00:45.450)

- Click an edge and change its existing usage. The note says which edge made the overflow change.

## Compare and practise

### Compare patterns `w07` (00:00:52.400)

- The comparison table lists length, bends and overflow of all four patterns against the same frozen background.

### Snapshot and challenges `w08` (00:01:00.650)

- Save a snapshot, change things, and compare before and after; the challenges grade the actual path and metrics.

### Online Python `w09` (00:01:09.300)

- Finally, online Python: the path your function returns is checked, drawn and compared edge by edge with the reference.
