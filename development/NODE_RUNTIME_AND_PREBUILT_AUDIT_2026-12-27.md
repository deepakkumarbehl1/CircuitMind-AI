# Node/runtime and Pre-built Studio audit — 2026-12-27

## Scope

This audit started from local `main` at `bf9fc1e2` and reproduced the three requested implementation areas before changing code. User-owned untracked files and the existing visual-usability report modification were left untouched.

## Findings and corrections

| Area | Reproduction | Correction | Verification |
|---|---|---|---|
| `physical-assets.js` Node detection | The module loaded in Node, but its previous `typeof module !== 'undefined'` branch could select CommonJS behavior in browser bundlers that expose a partial `module` object. | Require both a CommonJS export object and a callable `require` before selecting Node-only parsers/crypto. | `require('./physical-assets.js')`; `physical-assets.test.js` (4 passed). |
| `virtual-lab.js` Node import | `require('./virtual-lab.js')` threw `ReferenceError: window is not defined`. | Use `window` only when present, guard DOM binding behind a browser check, make the DOM lookup null-safe and expose a small CommonJS API for tooling/tests. | `require('./virtual-lab.js')` now succeeds; `virtual-lab.test.js` (5 passed); browser Pre-built/Simulate journeys remained error-free. |
| `static-assets.js` compressed accounting | The cache charged only the identity buffer (`data.length`). Retained gzip buffers were omitted, so the cache's byte total understated memory after compressed requests. | Track each entry key, compressed buffer length and combined weight; account for gzip buffers only while the entry is current; evict with the combined weight; add test-only cache inspection/reset helpers. | New compressed-buffer regression passed; focused static tests (4 passed). |

## License status

There is no root `LICENSE` file in the current repository. `git ls-files` confirms that licensing is instead recorded through `KICAD-LICENSE.md`, `PDFJS-LICENSE.txt`, `ASSET_CREDITS.md`, `competition/*LICENSE*` inventories and third-party package notices. The project license was not changed or inferred.

## Model-use evidence

`competition/MODEL_USAGE.md` records only evidence available from project records: model name, reasoning configuration, per-session token usage and a distinct session identifier are unavailable for the reviewed coding run. The Goal API exposes this thread's aggregate usage, but it does not establish a model identity or reasoning-effort setting. No unverified model or cost claim is added.

## Pre-built Studio verification

- `node --test physical-assets.test.js static-assets.test.js virtual-lab.test.js prebuilt-articles.test.js prebuilt-studio.test.js`: **22/22 passed** after the fixes.
- `node tools/browser-prebuilt-studio.cjs`: **passed** seven curated projects, physical divider rewiring, simulation controls, theme changes, persistence, and zero page errors.
- `node tools/browser-prebuilt-learning.cjs`: **passed** 11 Beginner guide cards, source links, animated article controls, reduced-motion behavior, eight teaching-project imports, 390px no-overflow, and zero page errors.
- `node tools/verify-acceptance-gates.cjs`: **41/41 checks passed** across 110 valid unique gates.
- `node tools/browser-startup-smoke.cjs`: **passed** normal, optional-unavailable, optional-timeout, invalid-saved-workspace, legacy migration, saved electrical evidence, safety/BOM and correction/undo scenarios.
- `node tools/browser-release-acceptance.cjs`: **passed** all seven workspaces at 1920, 1366, 1024, 768 and 390px, including placement, rotation, wiring, export/reload, Mentor, reduced-motion and zero page errors/failed requests.
- Browser images: `.review/prebuilt-studio/gallery.png`, `.review/prebuilt-studio/gallery-dark.png`, `.review/prebuilt-studio/project-details.png`, `.review/prebuilt-learning/breadboard-article.png`.

The article artwork is original inline/teaching SVG plus already licensed component artwork. Guides remain educational and do not claim hardware certification. Unsupported firmware drivers and idealized simulation limitations remain explicitly reported by the existing UI and tests.

## Electrical profile expansion

The runtime electrical audit now reports **1,211** distinct source-backed profiles, **51** fully reviewed exact manufacturer-device profiles and **1,160** partial profiles. The additional verified record is the exact `ATMEGA328P-PU` Microchip PDIP-28 variant, bound to the generated package asset, all 28 documented pin functions, 2.54 mm pitch/7.62 mm row spacing, source revision `DS40002061B`, supply/current/ADC guidance and the documented 200 mW package dissipation limit. TQFP ATmega variants remain partial because their land-pattern/thermal evidence is not complete; they were not promoted by association.

## Broader regression

The serialized full suite completed with `node --test --test-concurrency=1 --test-reporter=spec`: **561/561 tests passed, 0 failed, exit code 0**. The run took 391,442.95 ms. This is the authoritative post-fix regression result.
