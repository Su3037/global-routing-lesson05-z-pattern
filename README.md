# Global Routing Lesson 05 · Z 形模式布线 · Z-shape pattern routing

**Live site:** <https://su3037.github.io/global-routing-lesson05-z-pattern/> · English: <https://su3037.github.io/global-routing-lesson05-z-pattern/?lang=en> · Algorithm: <https://su3037.github.io/global-routing-lesson05-z-pattern/#algo> · Lab: <https://su3037.github.io/global-routing-lesson05-z-pattern/#lab> · Challenges: <https://su3037.github.io/global-routing-lesson05-z-pattern/#challenges> · Python: <https://su3037.github.io/global-routing-lesson05-z-pattern/#python>

A self-contained teaching module for **Z-shape pattern routing** of two-pin nets on a global-routing GCell grid:
module `module02-03-pattern-z-route` (Global Routing lesson 05) of the open course
[yongfu-li/eda-learning](https://github.com/yongfu-li/eda-learning), rebuilt as a standalone lesson in the author's
course house style. When two pins share neither a row nor a column, an L bends once; a Z adds a middle segment and
takes another corridor. This lesson shows exactly how it is built, when it degenerates and whether it helps congestion.

一个关于**全局布线 Z 形模式布线**的完整教学模块，沿用作者课程的统一风格。同一套 JS 模型和同一个 SVG 绘图代码，同时画出网页讲义、实验台、四部影片的每一帧和课件的每一张图。

## What is in it · 内容

| Part | Where |
|---|---|
| Lesson page (Chinese first, full English edition), ten numbered sections: goals, films, lesson, slides, lab, challenges, quiz, Python, mistakes, sources | `site/index.html`, text in `site/js/content.js` |
| Four code-drawn films, each in zh and en: 科普 (cut to the author's music), 精讲 (narrated), 进阶 (silent reading film), 实验演示 (narrated walkthrough of the real page); captions, chapters, transcripts; 12 in-film questions with a Try it panel; "Try this frame in the lab" and "Back to the film" | `site/media/`, `site/js/player.js`, `site/js/tryit.js` |
| Lab: scenes, drag pins, HVH / VHV / L-HV / L-VH, floor / round / custom (extension) midpoint, capacity and per-edge background usage, stepper with highlighted pseudocode and trace table, four-pattern comparison on one frozen background, why-panel, undo/redo/snapshot/export | `site/js/lab.js` |
| 8 graded challenges (predict, compute, diagnose rounding, degenerate bends, explain, multi-solution repair, obstacle, transfer) and a 7-question quiz | `site/js/grade.js` |
| Slides: 12 pages, PDF + editable PPTX with notes, zh and en | `site/slides/` |
| Online Python (self-hosted Pyodide): `midpoint`, `z_route`, `path_to_edges`, `route_metrics`, `compare_patterns`; 35 cases; the paths your code returns are checked, drawn and diffed edge by edge | `exercises/python/`, `site/python-lab/` |

The rule taught: HVH goes a → (mx, ay) → (mx, by) → b with **mx = ⌊(ax + bx) / 2⌋** (VHV swaps x and y); aligned
pins go straight; zero-length pieces are omitted, so bends are **counted** (≤ 2, e.g. (0,0) → (1,2) has one). On a free
grid length = Manhattan distance. Overflow per grid edge = max(0, usage − capacity), every candidate measured on the
same frozen background: Z sometimes helps and sometimes hurts. The source course's Python floors the midpoint and its
browser code uses Math.round (`docs/source-audit.md`); this lesson uses floor and shows round as a labelled comparison.

## Quick start

```bash
npm ci
npm test                              # unit tests: JS + Python (pytest)
node scripts/serve.mjs 8800           # http://localhost:8800/global-routing-lesson05-z-pattern/
node tests/browser.mjs                # end-to-end page tests
node tests/browser-python.mjs         # real in-browser Python
```

Full rebuild (data, clocks, captions, slides, Python bundle) and film rendering: `docs/REPRODUCIBILITY.md`.

## Architecture

`domain.js` (validate, route, trace, metrics, compare) → `board.js` (one SVG drawing) → `timeline.js` + `scene.js`
(film state at time t) → `render.html` (`renderAt(t)`, frame i at t = i / 30) → `scripts/render.mjs` (Playwright +
FFmpeg). The lab, the lesson figures and the slide figures call the same `Board()`; the films hand the exact frame
state to the lab through `labHandoff`.

## Documentation

`docs/assignment.md` · `docs/source-audit.md` · `docs/model-spec.md` · `docs/algorithm.md` · `docs/outline.md` ·
`docs/style-lock.md` · `docs/mechanism-continuity.md` · `docs/design-credits.md` · `docs/REPRODUCIBILITY.md` ·
`docs/verification.md` · `docs/handoff-state.md` · `docs/submission-draft.md` · `docs/presentation-zh.md` · `docs/voice-casting.md`

## Licence and credits

Code: MIT (`LICENSE`). Lesson content (text, captions, films, slides, figures): CC BY 4.0 (`LICENSE-CONTENT.md`).
Adapted from yongfu-li/eda-learning by Yongfu Li and contributors (CC BY 4.0, commit `003bcd4`) with the modifications
listed in `docs/source-audit.md`. Fonts SIL OFL 1.1; Pyodide MPL-2.0; narration Qwen3-TTS and VoxCPM2 (Apache-2.0).
The story film's music, "We Never (Remix)" by Hi Noise / 秋成, is used with permission, credited, not covered by CC BY
and not in the repository. Third-party details: `THIRD_PARTY_NOTICES.md`, `NOTICE.md`.
