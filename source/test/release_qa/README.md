# LingoPet release regression checks

This suite exercises the actual browser UI against a **local** static copy of the repository. Each virtual guest has a fresh browser context and synthetic save. No production account, real student data, network login, paid model, or human participant is involved.

Install Python dependencies once: `python -m pip install playwright pillow`, then `python -m playwright install chromium`. Start a static server at the repository root: `python -m http.server 8765 --bind 127.0.0.1`.

From the repository root:

- All 22 breeds × 2 stages × food/water: `python source/test/release_qa/matrix.py 0 1 8765 baseline qa-output/phone`
- Fixed crowded furniture layouts: `python source/test/release_qa/matrix.py 0 1 8765 obstacle qa-output/obstacles`
- 100 reproducible varied furniture layouts: `python source/test/release_qa/matrix.py 0 1 8765 random qa-output/random`
- 100 independent virtual guest sessions (care, shop, study, album, inventory, persistence): `python source/test/release_qa/virtual_guests.py 8765 qa-output/virtual 0 1`

For a specific case append a filter, e.g. `hamster@young@food,djungarian@baby@water`. `QA_DEVICE` controls viewport and pixel density (default worker0: `390,844,3`; common `768,1024,2`, `1440,900,1`, `320,568,2`). `LP_TEST_CHROMIUM` optionally points at a local Chromium binary. To partition tests use workers `0 2` and `1 2` with the same output path; do not overload a low-memory computer. `QA_LIMIT` can shorten the virtual guest run for a smoke test.

The JSONL log records actual displayed frames, exact contact landmarks, gauge/inventory/coin changes, JS errors, collision samples, and screenshots. A blocked bowl can be a correct `SAFE_REFUSAL` if the pet's gauge and item stock remain unchanged. A hamster lifts a seed then nibbles in place; distance from the bowl during held-seed chewing is intentional. Inspect any `REVIEW` result or visual flag before release; do not treat a stale test selector as an app defect. These browser scenarios supplement, not replace, actual iOS/Android devices, human testers, and authenticated multiplayer tests.

배포 전에는 전체 동물과 두 성장 단계를 실제 화면에서 돌리고, 화면에 사라짐·겹침·가구 관통·허공을 마시는 장면이 없는지 확인합니다. 원본 색·표정·비율 유지, 아이템 1개 차감, 저장 데이터 보존도 같이 검증합니다. 가상 테스트와 실제 사람의 베타 테스트는 별개입니다.

Known regression repro (pet starts just inside clearance padding outside a house; it must walk around the solid footprint): `python source/test/release_qa/matrix.py 0 1 8765 random-202612237 qa-output/padding-repro golden@young@food`. The expected outcome is a real feeding completion with zero unintended foot collisions, not a straight path through the house.

- All 22 breeds × 2 ages, exact home art and whole-body swim/bath: `python source/test/release_qa/bath_identity.py 8765 qa-output/bath 0 1 390,844,3`. Partition with worker 0–3 and workers 4, or append breed:stage filters. Actual mobile touch events, exact home source/crop, one canvas and one pet draw per frame, identical scale, one shampoo, full cleanliness, automatic return. The HD room artwork is used where the actual normal room renderer uses it. Separately verify installed/PWA updates using an older active service worker; a new renderer filename must not be intercepted by stale content hashes.
