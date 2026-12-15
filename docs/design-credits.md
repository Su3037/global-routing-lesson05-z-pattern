# Design credits

This lesson inherits its mechanisms from the author's own previous lessons (see `mechanism-continuity.md`); the ideas
those lessons borrowed from other open EDA lessons are credited there and in their repositories. Ideas only; no file,
asset or character from another repository is copied here. The one MIT source (GateUltra/vlsi-course-director) is
acknowledged in `NOTICE.md`.

| Idea (origin) | Learning problem it solves here | What was built | Check |
|---|---|---|---|
| Predict → measure → diagnose → repair, constraint-based multi-solution grading (xingguangyaoyu, CTS 05 / Buffering 04) | Learners recite "Z has two bends" or "Z is better" | c1 predict, c3 diagnose rounding, c4 count bends, c6 repair with two valid patterns × two rules | `tests/grade.test.mjs` |
| Take over a paused frame, then return to the bookmark (GateUltra, Placement coordinator) | Watching is passive | "Try this frame" hands over pins, rule, background and construction step | `tests/browser.mjs` |
| One domain, one board, random-access rendering (GateUltra, VLSI course director, MIT) | Film, lab and slide numbers must agree | every figure from `board.js` + `domain.js` | `scripts/check-media.mjs` |
| Source-semantics audit; browser Python (FanqinZeng, Congestion 05) | The source has two different midpoints | `docs/source-audit.md`, the live audit table, Pyodide practice | `tests/legacy.test.mjs`, `tests/browser-python.mjs` |
| Visible stages and separate counterexamples (thy031, overlap removal) | Construction is invisible if only the result is shown | stepper with partial routes, omitted-piece markers, the (0,0)→(1,2) counterexample | domain + browser tests |
| Short numbered parts and hand goldens (Capeur, Congestion 06) | Long pages lose beginners | eleven numbered parts with a sticky TOC; hand-checked fixtures in `tools/fixtures_src.py` | `tests/domain.test.mjs` |
