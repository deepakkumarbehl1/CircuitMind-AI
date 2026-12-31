# Builder draft to Circuit Studio handoff — 2026-12-31

## Scope

The Builder draft remains an independent application in `CircuitMind-Builder-Draft`. This additive main-site change implements a JSON receiver inside Circuit Studio. It does not merge the Builder interface, voice recognizer, planning rules or preview into the main website.

## Changes

- Added `builder-handoff.js` and `builder-handoff.css` to the main application, and explicitly added both resources to `server.js`'s static resource map.
- The visible Circuit Studio toolbar exposes **Import Builder plan**. The first attempt placed the trigger inside the hidden component drawer; browser diagnostics found that the script itself was 404 because the static server allowlist did not include it. The route map and toolbar mount were corrected.
- The receiver bounds JSON size, group count, quantity and retained metadata. It presents component candidates from `CircuitMindPhysicalLibrary`, excludes footprint-only templates, and requires selecting the exact registered variant plus checking each group before placement.
- Selected variants are placed through the existing `CircuitMindParts` and `CircuitMindStudio.importProject` paths. There is no component-specific renderer and no wire generation. Requested but unplaced groups, budget selection, assumptions, risks and unresolved notes are retained in project metadata.
- The draft's own acceptance notes now describe this file-based handoff and its limitations.

## Verification evidence

- Draft: `node --test` — 96 passed, 0 failed. Browser report from the current 260-description corpus run is `CircuitMind-Builder-Draft/preview/browser-smoke-latest.log`: 260 distinct descriptions × 3 experience levels = 780 plan applications; voice UI was tested with a speech-recognition test double, not a physical microphone.
- Main focused unit suite: `node --test builder-handoff.test.js` — 5 passed, 0 failed. Cases cover bounds, exact variant selection, footprint rejection, placement quantity, controller metadata, no invented wires, unplaced unknown groups and stale variants.
- Main browser acceptance: `node tools/browser-builder-handoff.cjs` — passed in isolated local Chrome. It selected the registry's `Adafruit BME280` physical profile `physical:adafruit_136a07ae8aa`, variant `adafruit_136a07ae8aaf30250653a8807cd44496_1`; placed two instances; preserved a requested but unresolved camera module and a 5,000 INR budget record; created zero wires; and reloaded with the same profiles, variants, metadata and zero page/request errors. A 390 px viewport opened the same import dialog with no horizontal overflow (358 px dialog). Screenshot and JSON results are under `.review/builder-handoff/` (local review output, not source evidence).
- A full main `node --test` run was started after the integration changes; final totals are pending in this record until the process completes. Do not infer pass status from intermediate output.

## Limits and next verification

This proves only the file-based transfer receiver for the tested BME280 profile. It does not test all component families, automatically resolve an ambiguous part, connect components, transfer the Builder drawing as an electrical netlist, or assert CircuitGuard findings for the imported sample. The draft's actual voice API and transcription quality remain unverified against a microphone. Main source files were changed in the existing integration working tree; pre-existing evidence JSON and untracked archives/worktree artifacts were left intact. No push or destructive Git action was performed.
