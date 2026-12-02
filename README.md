# LingoPet

Korean and Japanese study app with a virtual pet. This folder is the ready-to-serve website (no build step).

## Voice files (WaveNet) — keep `tts/` and `.github/`
- `.github/workflows/tts.yml` makes Google WaveNet mp3s for every sentence/word the app reads (reading, daily news, conjugation) into `tts/<lang>/<2>/<id>.mp3` + `tts/<lang>/index.txt`, using the repository secret `GOOGLE_TTS_KEY`. It runs on content pushes and daily at 22:40 UTC, and only makes files that are missing (free tier: 4M chars/month).
- `en/journal.json` (Daily Journal, written each morning by a scheduled task — see `news/GUIDE.md`) is not part of the site build either: after copying a new build, restore it with `git checkout HEAD -- en/news.json en/journal.json news`.
- When replacing the site files with a new build, **do not delete `tts/` or `.github/`** (e.g. `find . -mindepth 1 -maxdepth 1 ! -name .git ! -name netlify.toml ! -name README.md ! -name news ! -name .github ! -name tts -exec rm -rf {} +`).
- File id = cyrb53(lang + "\n" + text) mod 2^40 as 10 hex chars (same in `audio_hub.js` and `.github/tts/gen.py`).
