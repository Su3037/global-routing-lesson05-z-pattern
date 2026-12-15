# Voice

- **Chinese:** Qwen3-TTS-12Hz-1.7B-CustomVoice, speaker `serena`, instruction "像一位温和、清晰的大学老师在讲课，语速适中，自然地停顿。", seed 7. Apache-2.0. Same voice as the author's earlier lessons.
- **English:** VoxCPM2 (openbmb, Apache-2.0), with the reference voice `media-source/voice/ref-en.wav` carried over from the earlier lessons (cfg 2.0, 10 steps, seed 7).
- One whole caption line per take; silence trimmed; EBU R128 loudness −18 LUFS; 48 kHz mono AAC. The film clock is built from the measured take lengths (`scripts/build-films.mjs`), so the picture waits for the voice.
- What was spoken, with a SHA-256 of the text, is in `media-source/voice/spoken.{zh,en}.json`. Re-running `scripts/voice/render-voice.py` only re-synthesises lines whose text changed.
- Rendered on CPU in this project's build container (PyTorch 2.15 CPU). Intelligibility screen: `scripts/voice/asr_check.py` (Whisper small, offline) → `media-source/voice/asr.json`. This is an automatic check, not a listening test.
