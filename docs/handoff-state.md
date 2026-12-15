# Handoff state

Status of the project for whoever continues it. Updated at the end of each work session.

## Done

- Model (`site/js/domain.js`), fixtures (`tools/fixtures_src.py` → `fixtures/z-fixtures.json`, 18 scenes, hand asserts),
  board, timeline, scenes, lab, Try it panel (12 checkpoints), 8 challenges, quiz, bilingual page text.
- Python practice: starter, checker, 35 cases, reference, in-browser bundle, zip; browser Python test passes.
- Slides: 12 pages, zh + en, PDF + PPTX.
- Docs: assignment, source audit (with executed probes in `docs/evidence/`), model spec, algorithm, outline,
  style lock (+ screenshots and tokens), mechanism continuity, design credits, reproducibility, voice, presentation
  script, submission draft.
- Films: all 8 (story, concise, advanced, lab × zh, en) rendered and checked; see `docs/verification.md`.
- Deployed with GitHub Pages (Source: GitHub Actions) at https://su3037.github.io/global-routing-lesson05-z-pattern/ ;
  the `pages` workflow runs the browser and Pyodide tests against the live URL after each deploy.

## Not done / open

- See "Not done / not claimed" at the end of `docs/verification.md`.
- The submission comment in `docs/submission-draft.md` has **not** been posted; post it only when the owner decides to
  submit.

## How to resume

`docs/REPRODUCIBILITY.md` lists every command. Voice takes resume where they stopped
(`scripts/voice/render-voice.py` only renders missing lines); then `node scripts/build-films.mjs`, render the films,
`node scripts/check-media.mjs`, and run the tests.

## Live-site check (2026-12-15)

Against https://su3037.github.io/global-routing-lesson05-z-pattern/ after the deploy of `06b4e31`:
`node tests/browser.mjs --base <url>` 20 / 20 pass; `SITE_URL=<url> node tests/browser-python.mjs` 6 / 6 pass;
films, slides (PDF, PPTX) and the Python zip are served (HTTP 200). The `pages` workflow's own live verify job passed.
