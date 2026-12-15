# Outline · Global Routing Lesson 05 · Z 形模式布线 / Z-shape pattern routing

Audience: a learner who knows what a grid is but nothing about routing. Every term is introduced before use.

1. **Goals** – outcomes; the problem (input, output, out of scope).
2. **Films** (zh and en each; captions, chapters, transcripts; "Try this frame"; 2–4 pause questions each)
   - 科普 story (music, ~3 min): crowded chip → GCells and capacity → an L → a Z → mid column → same length, different edges → Z not always better → one bend → a wall → rounding → the real chip → go to the lab.
   - 精讲 concise (narrated): GCells and edges, L, HVH/VHV, midpoint, unit steps, execution table, compare with L, proof, complexity, degenerate cases, overflow, reversed pins, the source example, summary.
   - 进阶 advanced (silent reading): legacy names, floor vs round, zero-length pieces, two-row grids, reversal and symmetry, custom midpoint (extension), the frozen background, a wall, what it cannot tell you.
   - 实验演示 lab walkthrough (narrated, recorded from the real page): open, pattern and midpoint, stepping, finish, drag a pin, edit usage, compare, snapshot and challenges, Python.
3. **Lesson** 03.1 why a Z · 03.2 terms (GCell, grid edge, usage/capacity/overflow, L, HVH/VHV, length and bends) · 03.3 input/output contract · 03.4 worked example with live execution table · 03.5 algorithm and pseudocode (#algo) · 03.6 proof · 03.7 complexity · 03.8 degenerate cases · 03.9 overflow, helps/hurts · 03.10 source example and the two source codes · 03.11 limits and the wall.
4. **Slides** – 12 pages with notes, PDF and PPTX.
5. **Lab** – scenes, pin dragging, pattern, rule (floor / round / custom extension), capacity, edge usage, stepper with pseudocode highlight, trace table, four-pattern comparison on the same background, why panel, undo/redo/snapshot/export.
6. **Challenges** – c1 predict, c2 compute, c3 diagnose (rounding), c4 degenerate bends, c5 explain (same length, different corridor), c6 repair (multi-solution, locked), c7 obstacle, c8 transfer.
7. **Quiz** – seven items, each aimed at one misconception.
8. **Python** – in-browser and offline; result picture.
9. **Mistakes and limits.**
10. **Sources, licences, reproduction.**
