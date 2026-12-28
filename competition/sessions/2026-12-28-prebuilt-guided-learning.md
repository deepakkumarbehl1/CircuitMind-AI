# Pre-built Studio guided learning — 2026-12-28

The Beginner learning section was polished within the Pre-built Studio boundary. It now uses a scoped teal, sage and navy visual system, staggered lesson-card entrance animation, calmer project surfaces and reduced-motion-safe controls. Existing projects, source links, wiring diagrams and article content remain data-driven and unchanged.

Each guide now exposes a Guided project mode with five persisted phases: choose parts, place parts, wire named pins, check the circuit and try the supported simulation or firmware path. Phase details derive from the guide's actual `parts`, `pins`, `simulation` and `firmware` fields. The circuit-check action imports an independent project copy and reads the shared Studio audit when available; unavailable checks remain explicitly labelled. A knowledge check and a “What went wrong?” disclosure use the guide's existing test and mistake evidence. Progress is saved under a guide-scoped local-storage key and survives reopening the article.

## Verification

- `node --test prebuilt-guided.test.js prebuilt-articles.test.js prebuilt-studio.test.js` — 11/11 passed.
- `node --check prebuilt-studio-ui.js` — passed.
- `node tools/browser-prebuilt-learning.cjs` — passed with 11 Beginner guides, 8 teaching projects opened, source links verified, guided progress and knowledge state exercised, Midnight Black and Nature Green screenshots captured, 390px layout checked, zero page errors and zero failed responses.
- The same browser harness now verifies the scroll regression at 1366×820: `#workspaceSurface` measured 714px of viewport height and 2,972px of content, and a real scroll moved from 0 to 2,258px. Mobile remained 336px wide with no horizontal overflow.
- The browser harness now exercises the repaired CircuitGuard step through the real controls; its persisted finding/import message remains visible after the guided renderer refresh, and reopening the same article restores both step 4 and the saved knowledge-check state before the harness returns to Pre-built Studio.
- `node tools/audit-electrical-coverage.cjs` — audited all 6,104 searchable physical records: 1,211 source-backed profiles, 54 fully reviewed exact manufacturer-device profiles, 1,157 partial profiles and 4,893 records still explicitly unverified. The audit preserves unknown fields and does not promote records without exact source/variant evidence.
- `node tools/verify-manufacturer-profiles.cjs` — independently reproduced all 54 fully reviewed records with source URLs and package-terminal geometry; no unsupported profile was promoted.
- `npm test -- --test-force-exit` — current committed checkpoint passed **566/566** tests with exit code 0 (390.5 seconds). This is the current regression result; older Evidence Pack counts remain historical records.
- After the guided audit-message fix, the full suite was rerun and passed **566/566** with exit code 0 (442.9 seconds).

The remaining-review audit is explicit rather than silently promotional: 4,893 records have no source-backed electrical profile, 1,157 have incomplete electrical reviews, five source-backed board records lack complete terminal coverage, six package reviews require land-pattern evidence, one record contains conflicting evidence, and the rest lack exact manufacturer/package or physical-board proof. These are the actionable queues for a future evidence-supplied review; generic value-only passives and bare footprint templates are not treated as verified devices.
- Screenshots: `.review/prebuilt-learning/breadboard-guided.png`, `prebuilt-learning-dark.png`, `prebuilt-learning-nature.png`, `prebuilt-learning-mobile.png`.

The browser harness uses reduced motion and native button controls with focus-visible styling. Guided mode does not certify unsupported simulation or firmware; it reports those limitations in the step content.
