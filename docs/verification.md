# Verification · 验证记录

Every result below was produced by running the command shown, in the cloud work environment on 2026-12-15
(Node 22.23.5, Playwright 1.63.0 / Chromium headless shell, FFmpeg 6.1.1, Python 3.13.18; voice in a Python 3.12
venv on CPU). Nothing was skipped unless it says so. Reports go to `build/*.json` (not committed; regenerate them
with the commands).

## Summary

| Command | Result |
|---|---|
| `node --test tests/*.test.mjs` | **35 / 35** pass. Domain checks: floor vs round midpoint, the worked example (0,0) → (3,1) by hand, all four quadrants, the degenerate cases (adjacent columns with an omitted piece; VHV equal to L-HV), input validation, canonical undirected edges and bend counting, `checkPath` (diagonal, jump, repeat, wrong ends, out of bounds), overflow against a frozen background, physical → GCell floor-and-clamp, partial construction and trace lines. Grading of all 8 challenges. Checkpoint answers are recomputed from the model. Content parity zh/en, the ten sections, quiz answers, the numbers stated in the prose, and 10–14 slides with notes. JS vs the Python reference on 400 seeded inputs, plus metamorphic checks: length = Manhattan, at most 2 bends, reversal keeps the edge set, and the background stays unchanged. The source course's Python and browser probes are reproduced (`docs/evidence/source-probes.json`). |
| `python3 -m pytest -q tests/` | **7 / 7** pass. The reference passes all 35 cases and the untouched starter is all TODO. A diagonal shortcut, a ceil midpoint and a path that visits a corner twice are each rejected. Also checks that the browser bundle equals the sources, plus the hand goldens. |
| `node tests/browser.mjs` (local server under `/global-routing-lesson05-z-pattern/`) | **20 / 20** pass. zh 1440, en 1024 and zh 390 load with no errors and no horizontal overflow, with ten sections in order. Lab checks: the default scene and its overflow, a pattern switch that explains the edge difference, adjacent columns, usage edit with undo, stepping with the pseudocode line, and the wall reported as blocked. Challenges c6 and c2 are graded from the lab. Film checks: the checkpoint stops, a wrong answer is held and a right answer continues; "Try this frame" hands off to the lab and back. A language switch keeps the lab state. |
| `node tests/browser-python.mjs` | **6 / 6** pass. The starter is all TODO. A ceil midpoint fails and the picture shows the missing edges. The reference passes 35 / 35 and the picture matches. A runtime error shows its traceback. An infinite loop is stopped by the timeout and Python recovers. The draft survives a reload and a language switch. |
| `node scripts/check-media.mjs` | **151 / 151** pass. For each of the 8 films it checks codec, frame count = round(clock × 30), duration, full decode, the render record with source hashes, clock hash and kind, a present and audible soundtrack, every voice take in the mix, and the caption and chapter VTT files. Decoded frames are compared with a fresh `renderAt(t)` (PSNR ≥ 32 dB; measured about 40–42 dB) along with the exact frame map. The slide PDFs are checked for page numbers. |
| `npm run check:frames` | **98 frames, 0 issues**: no overlapping text, no text under 16.5 px, no text outside its board and no panel overflow. |

## Films

| Film | Kind | zh | en | Audio |
|---|---|---|---|---|
| 科普 story | music | 3:09.8 (5695 frames) | 3:09.8 (5695) | "We Never (Remix)", Hi Noise / 秋成 (private file, not committed) |
| 精讲 concise | voice | 5:26.8 (9804) | 5:00.8 (9023) | Qwen3-TTS serena / VoxCPM2 over the ducked original score |
| 进阶 advanced | reading | 3:03.0 (5490) | 3:03.0 (5490) | original score |
| 实验演示 lab | voice | 1:25.4 (2561) | 1:19.3 (2378) | same voices, with screenshots of the real page (`scripts/record-walk.mjs`) |

## Issues found and fixed during verification

- The lab walkthrough screenshots were cut by smooth scrolling. The recorder now forces `scroll-behavior: auto` and
  takes element screenshots.
- Clicking an edge in the lab was blocked by the route polyline drawn on top of it. Route drawing now has
  `pointer-events: none`, with the pins kept clickable.
- The lab's total line used the big-number style and broke the layout in English. It is now a four-column grid.
- `.defs.two` overflowed at 390 px and now uses `minmax(min(420px, 100%), 1fr)`.
- The "edges" term figure highlighted an edge that was not on the route. It now uses (1,1)–(2,1).
- The pseudocode slide wrapped. The code block was widened and the English comment shortened.
- Frame check: in the concise film, the "L-HV" and "round" labels of the two comparison routes overlapped. Labels
  are now spread along their paths and pushed apart if they still collide. In the a = b scene the "a" pin was
  hidden under "b"; one wider pin now reads "a=b". "1 GCells" became "1 GCell". All films and slides were
  re-rendered after this fix.
- Two Chinese voiced films were re-rendered once the English takes were final, because the shared clock metadata
  had changed.

## Not done / not claimed

- Byte-identical MP4 output across machines.
- A human listening review of the narration. An automatic Whisper round trip is provided in
  `scripts/voice/asr_check.py`; see `docs/voice-casting.md`.
- Rebuilding the story soundtrack from the repository alone, because the track is not committed.
- Screen-reader testing with real assistive technology.
- A learner study.

Live-site checks are recorded in `docs/handoff-state.md` after deployment.
