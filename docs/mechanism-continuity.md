# Mechanism continuity

Baselines: **Su3037/cts-lesson07-tapping-points @ `cf5c06b`** (the project was started from a copy of this tree) and
**Su3037/buffering-lesson03-slew-budget @ `bd29731`** (the commit that introduced in-film checkpoints and the Try it
panel). `site/js/checkpoints.js`, `site/js/player.js` and `site/python-lab/python-lab.js` are byte-identical to the
buffering baseline; the shared CSS core is the same, with topic additions at the end of `site/css/site.css`.

| Mechanism | Where it lives here | Topic adaptation | Check |
|---|---|---|---|
| Paper/ink/teal page, dark film and lab sections, Newsreader + Noto Sans SC + JetBrains Mono, ten sections `01 … 10`, deep links `#algo #lab #challenges #python` | `site/index.html`, `site/css/site.css`, `site/js/app.js` | new brand glyph (a Z path), Z-route lesson parts 03.1–03.11 | `tests/browser.mjs` "ten sections in order"; `docs/style-lock.md` |
| Code-drawn films: domain → board → timeline `stateAt(t)` → scene → `renderAt(t)` → Playwright + FFmpeg, frame i at i/30 | `site/js/{domain,board,timeline,scene}.js`, `site/render.html`, `scripts/render.mjs` | Z boards (GCells, edge usage bars, mid column band, omitted pieces, blocked cells) | `scripts/check-media.mjs` (decoded frame vs `renderAt`) |
| Film clocks: reading / music / voice; captions, chapters, transcripts | `scripts/build-films.mjs`, `tools/films_src.py` | four new scripts (story 15 cues on the music, concise 15, advanced 10, lab 9) | clock validation in player and renderer |
| In-film checkpoints: pause at cue end, wrong-answer hint, Continue only after a correct answer, seek gating, persisted opt-out toggle, solved list | `site/js/checkpoints.js` (unchanged) | 12 questions in `site/js/tryit.js`, each answer recomputed from the model | `tests/checkpoints.test.mjs`, `tests/browser.mjs` film checkpoint |
| Try it panel beside the video (below on mobile) with the real model | `site/js/tryit.js` `createTryMount` | mini Z board: pattern/rounding tabs, click to move b, ± edge usage, "deposit L first (wrong)" toggle, L comparison | browser test (panel visible with SVG) |
| Exact frame → lab takeover and return to the bookmark | `timeline.labHandoff`, `lab.load`, player "Try this frame", lab "Back to the film" | hands over pins, pattern, rule, custom mid, background, capacity and construction step | `tests/browser.mjs` handoff + return |
| State-dependent explanations, undo/redo, snapshots, export | `site/js/lab.js` | "why" panel names the edges that differ and the overflow change; capacity/background edits are called out as changing the problem | browser lab tests |
| Real Python (Pyodide in a Worker) with Run / Test / Stop, timeout, draft persistence; result-driven diagram | `site/python-lab/*`, `scripts/build-python-lab.py`, `app.js pyViz` | functions `midpoint, z_route, path_to_edges, route_metrics, compare_patterns`; the learner's returned paths are drawn and diffed edge by edge | `tests/browser-python.mjs`, `tests/test_python.py` |
| Bilingual zh/en with state kept across a language switch (lab, challenge drafts, Python draft, film position) | `app.js` store key `zr05-*` | same | browser "language switch keeps the lab state" |
| Challenges: categories, difficulty, two-level hints, show answer, studied vs independent badge, constrained multi-solution repair, transfer | `site/js/grade.js` | c6 repair accepts VHV or L-VH under floor or round with locked pins/capacity/background; c8 new quadrant + orientation | `tests/grade.test.mjs` |
| Slides PDF + editable PPTX + web viewer with notes | `scripts/build-slides.mjs`, `scripts/build_pptx.py` | 12 slides | `tests/content.test.mjs` |
