# Release snapshot and Pre-built Studio follow-up

Date: 2026-12-28  
Branch: `main`  

## Reproduced defects and fixes

- `tools/release-snapshot-acceptance.cjs` initially failed because `server.js` exposed the non-existent `assets/components/esp32-s3-devkitc-1-v11-layout.png` route. The checker also classified missing files as untracked, obscuring the failure.
- `server.js` now exposes the tracked `assets/components/espressif-s3-layout.png` artwork. The checker now reports a file as untracked only when it exists and is absent from Git; missing files remain in the dedicated `missing` list.

## Verification

- `node tools/release-snapshot-acceptance.cjs`: passed; 105 server entries, 0 missing, 0 untracked, status `clean-tracked-runtime`.
- `node --test release-snapshot-acceptance.test.js`: **1/1 passed**, permanently guarding the missing-versus-untracked distinction and tracked runtime snapshot.
- The same regression now asserts every emitted runtime URL begins with `/`; the audit previously emitted malformed relative URLs for loop-generated artwork even though the server route was valid. This was corrected and the test remains **1/1 passed**.
- Focused regression: `node --test prebuilt-guided.test.js static-assets.test.js startup.test.js`: **8/8 passed**.
- Browser Pre-built Studio acceptance: **passed**. 11 Beginner guides, 3 source links, 11 mobile cards at 336px with no horizontal overflow, 8 teaching projects opened, and 0 page errors.
- Browser screenshots remain in `.review/prebuilt-learning/` (`prebuilt-learning-dark.png`, `prebuilt-learning-nature.png`, `prebuilt-learning-mobile.png`, `breadboard-article.png`, `breadboard-guided.png`).

## Electrical evidence boundary

The current committed audit remains authoritative: 6,104 searchable records, 1,211 source-backed profiles and 59 fully verified profiles. The remaining 4,893 records are explicitly unverified because source-backed operating data or exact variant evidence is unavailable; they were not promoted by guesswork.
