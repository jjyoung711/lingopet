# Handoff — trial/maltese-hd-anim (written 2026-12-22, before moving to the cloud)

## Where things stand
- The served candidate is `d701e885` (version 12.77.18, SW `kt-12.77.18-202612221800-…-hd1`). Later commits only touch `source/art-gen/capture` tools.
- Review loop: private repo `jjyoung711/ai-review-workspace`.
  - Rollout work: `lingopet/rollout/round-02/care-stageN/`.
  - Coordination files: `lingopet/maltese/COORDINATION.md` and `STATUS.md`.
  - Dot merges and deploys. Never touch `main`, and never make a `[deploy]` commit.

## Latest Dot reviews
- **Stage12 REVIEW (31c8dbd):** baby evidence accepted.
- **Stage13 REVIEW (9db96e7): REVISE_CACHED_BASELINE — not done yet.** It asks for one A→B test that requires:
  - phase A: the old SW is controlling (`ctrl:true`), activated, and holds the old `kt-12.77.16-…` cache, with a fresh nonzero save;
  - then: switch to the exact served `d701e885` tree and do a normal reload;
  - record: the new controller and cache, the old cache removed, identical save values, and 0 local misses.
- **Published baseline identity: verified on 12/22.** The live https://mykoreantamagochi.netlify.app `index.html` blob `7711effd…` equals `71e4b459` (the last `[deploy]`), not `c491c2d8`. `sw.js` and `version.txt` are identical in both. So **test against the `71e4b459` tree** (`git archive 71e4b459 -- . ':(exclude)source'`).
- Tool to start from: `source/art-gen/capture/upd_check2.py`.
  - Phase A must loop until ctrl, activated and the 12.77.16 cache are all true before switching.
  - Drop the smoke part.
  - Write a new file; don't overwrite.
- After that, report the residual visual limits honestly:
  - head-tilt turns, not true body rotation;
  - 3 safe plain flips (baby greyhound, baby yorkie, young djungarian);
  - no HD gain;
  - the young lop's lifted bowl has no paw support.
- Upload `care-stage14` (REPORT, then READY last).

## Rules (owner)
- Local GPU / ComfyUI only.
  - No paid APIs.
  - No new model downloads without asking.
- Don't overwrite existing files.
- No towel, outfit or accessory work.
- No production deploy before Dot's PASS_FINAL.
- Deadline: 12/24 01:00 ET.
- The 10-minute review poll was a local cron in the desktop session and does not exist in the cloud.
