# Style lock · Global Routing Lesson 05

Baselines: **Su3037/buffering-lesson03-slew-budget @ `bd29731`** (screenshot comparison) and
**Su3037/cts-lesson07-tapping-points @ `cf5c06b`** (the tree this project was started from). The page shell, CSS core,
player, checkpoint and Python components were carried over; only the lesson content, the drawing code, the lab and the
Try it panel model were replaced (see `mechanism-continuity.md`).

## Retained tokens, measured on the rendered pages (`docs/style-lock/tokens.json`, zh, 1440 / 1024 / 390 px)

| Token / component | Baseline | This lesson |
|---|---|---|
| Paper background | `rgb(244, 240, 231)` | same at all three widths |
| Dark film / lab sections | `rgb(13, 32, 37)` | same at all three widths |
| Headings | "Newsreader Han" (Newsreader + Noto Serif SC) | same |
| Body | "Noto Sans SC" | same |
| Code / numbers | "JetBrains Mono" | same |
| Ten sections in order `goals … repro` | yes | same (`tests/browser.mjs`) |
| Top bar with brand mark, subtitle and zh/EN switch; numbered module nav; hero with fact box; `03.N` lesson parts with sticky TOC; dark film block with Try it panel; dark lab; challenge cards; Python lab | yes | same components; new brand glyph (a Z path) |
| Films 1920×1080, dark frame, brand line, chapter title, film type, bilingual captions | yes | same scene shell (`site/js/scene.js`, `site/css/film.css`) |

## Screenshot comparisons

Left: baseline (local checkout served with `scripts/serve.mjs`), right: this lesson; sections hero, lesson, films,
lab, Python; zh; produced by `scripts/style-lock.mjs`.

- [1440 px](style-lock/compare-1440.jpg)
- [1024 px](style-lock/compare-1024.jpg)
- [390 px (phone)](style-lock/compare-390.jpg)

## Justified exceptions

- **Fonts re-subset** (`scripts/subset_fonts.py`) for the new text; family names and weights unchanged.
- **Lab readout** uses a four-column grid (label / value × 2) because Z results include corner lists and edge lists
  that do not fit the baseline's single large-number row; values stay in the serif teal of the baseline.
- **Lab pseudocode** shows the ten lines without their trailing comments (the full commented version is in lesson
  03.5 and on slide 5) so that it fits the side panel without wrapping.
- Status colours (overflow rose, usage sage, mid-column gold) are always paired with a text label or a number.
