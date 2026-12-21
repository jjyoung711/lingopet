# Maltese pilot — round 05 report

Test copy only (`lingopet-trial-maltese`, branch `trial/maltese-hd-anim`). Original repo, main and deploy untouched. Maltese only.
Local GPU (local ComfyUI) only, no new models, no paid API.

## User decision 12/21 09:58 ET — wearable outfits removed, accessories kept
- Outfits are hidden for all pets: no outfit display, no outfit shop, no outfit selection.
  - Code: `HIDE_OUTFITS=true` in the wardrobe app and the existing `outfit→outfitHidden` move in core.
  - The outfit buy function is now refused: `Pet.outfitBuy` returns `{ok:false,err:'off'}` (flag `OUTFITS_OFF`).
  - All of it can be undone with one flag; the save data is kept.
- Synthetic legacy save test (`legacy_save_reload.jpg`, `test_results.json → legacy_save`). The save is made-up test data, not a user's save.
  - The save starts with: wearing `royal`, owning `royal` and `princess`, top hat and bandana worn, 500 coins.
  - On load:
    - outfit `null`, `outfitHidden='royal'`, owned outfits kept;
    - no outfit drawn;
    - hat and bandana shown.
  - Calling `outfitBuy('princess')` directly:
    - result `{ok:false,err:'off'}`;
    - coins stay 500;
    - no new purchase record.
  - Buying and wearing an accessory (velvet necklace) still works: coins 500 → 425.
  - Reload ×2: the state is the same each time.
- No new outfit art and no outfit tests. Round-03/04 outfit results stay in the test copy and are not for deploy.

## Round-04 review items

### 1. Shower order (`shower_young.mp4`, `shower_baby.mp4`, `shower_*_dpr3.jpg`)
- Order:
  1. bare body (`idle` frame);
  2. foam layer grows with scrub progress;
  3. rinse removes the foam and water drops build up (separate layer, up to 30);
  4. dryer blows the drops off in the wind direction where it points;
  5. short towel finish (separate layer, 0.25 s fade, about 1.7 s);
  6. normal.
- Hand pat during the towel finish; no dryer and no dryer sound while the towel is on.
- Body size stays the same: the pet image width is the same through every shower phase.
- At the end, foam 0 and drops 0. Accessories are hidden in the shower and are back in the room after "뒤로" (all 8 runs).
- 8 runs (4 young, 4 baby): 0 errors in every run, the same phase sequence in every run.

### 2. Real high-resolution bath art (`sharpness_sheet_pixels.jpg`, `dpr3_real_pixel_crops.jpg`)
- New sheets `maltese-young@hd.webp` and `maltese-baby@hd.webp` (768 px cells). Made with local SDXL:
  - img2img at denoise 0.62;
  - canny ControlNet on the original cell;
  - IP-Adapter on the idle reference;
  - alpha taken from the original.
  The result has new fur contours and shading, not a plain upscale. Lower denoise (0.32/0.5) added almost nothing.
- Measured live at DPR3 (sheet px per device px):

  | Sheet | Ratio |
  |---|---|
  | original | 0.61 |
  | @2x | 1.22 |
  | round-05 young | 2.02–2.09 |
  | round-05 baby | 2.55–2.64 |

- Separate layers: towel (`maltese-young-towel@hd.webp`), foam and water drops.

### 3. Contact and expression
- Happy face lasts as long as the reward bubble, then the stat face comes back. Measured: 2.47 / 2.45 / 2.43 / 2.46 s.
  The bubbles are "맛있어!", "시원해!", "더 놀아" and "신난다!".
- Eat and drink use the round-04 pose sequences. Ball is held in the mouth; tug rope sits at the mouth (`feed_water_play.mp4`).

### 4. Furniture and turn (`room_furniture_taps.mp4`, `turn_acc.mp4`, `turn_acc_dpr3.jpg`)
- Real taps:
  - bed tap → walk → nap (hat stays on) → wake;
  - house tap → walk in → peek → out.
- Accessories are hidden only inside the house.
- Every turn is a real pose turn: plain-flip counter 0 and width ratio 1.0 in all runs.
- Accessories follow each turn pose (diagonal, front, mirrored). The offsets come from eye positions measured in the pose sheet.

### 5. Evidence
- 8 room regression runs (`test_results.json → room_8_runs`), all 8 passed:
  - 0 errors;
  - 0 leftover layers;
  - food and water 100%;
  - accessories shown;
  - the trial script loaded.
- Pet-missing measure:
  - after the fix, 1–7 frames per run were flagged;
  - all of them fall at a turn, where the front pose is narrower than the white-fur median;
  - every flagged frame was saved and checked by eye: the pet is visible in all of them.

## Bugs found and fixed in this round
1. A function-name clash (`warm`) stopped the whole trial motion script from loading. Found in the browser console.
   - Fixed by renaming the function.
   - The test now records that the trial script loaded and keeps script load errors.
   - Room runs made during the broken window were discarded and re-run.
2. After a meal, the first blink showed an empty clip for about 0.3 s: the pet vanished and the accessories floated alone (6 of 8 runs).
   - Cause: the big pose sheets push the clip sheet out of the browser's decoded-image memory.
   - Fix: after each pose layer ends, the clip sheet is painted again and clips wait 0.7 s. Result: 0 of 8 runs.
3. A new pose layer was shown before it was painted (one frame with no body).
   - Fix: the layer is painted once nearly transparent before the swap (at most 2 frames later).

## Not done / missing list
- Water ripple at the tongue contact: no close-up video proof.
- Chew/swallow vs tug mouth motion: different timing only, no separate jaw art.
- Furniture:
  - avoiding solid furniture while walking was not measured;
  - bed-in-front occlusion was not tested with real placement;
  - only the bed and the house were tested, not the full furniture matrix.
- Accessories tested: top hat, bandana, velvet necklace (bought). Not tested: clips, bands, glasses, fruit, the old collar.
- Baby stage:
  - only the shower was tested (4 runs);
  - room, turn and feed were young only;
  - there is no baby towel layer — baby cell 10 is a shake pose shown at the towel step.
- Other species: none (pilot is maltese only until approval).
- Videos are 300–450 px wide to stay under 500 KB.
