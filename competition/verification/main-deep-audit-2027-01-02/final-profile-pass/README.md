# Final main profile and canvas verification

This follow-up is on the main `CircuitMind-AI` repository only. It does not import or modify the separate Builder draft.

## Results

- Full registry audit: 13,048 source definitions, 13,049 imported definitions, 6,104 searchable physical records, 5,552 footprint templates, 0 structural issues.
- Every physical definition was checked by the production module/device evidence resolvers. There are 1,299 source-backed exact profiles: 213 strictly verified, 1,086 partial and 4,805 unverified.
- Three exact legacy references (Adafruit DRV8833, SparkFun TB6612FNG, Adafruit BQ24074) are exposed as partial inspector evidence. Each retains source links and explicit unknowns; human-readable values are not converted into numeric CircuitGuard operating limits.
- Real Chrome browser evidence covers five physical component searches, placements, exact rendered terminal coordinates, mouse wiring and save/reload journeys; the canvas expands from 874 px to 1,154 px. A separate browser pass inspected all three legacy partial profiles. No page errors were reported.
- `tools/catalog.test.cjs`: 15/15 passed. `electrical-profile-coverage.test.js`: 7/7 passed. Acceptance validator: 133/133 gates and 41/41 embedded checks passed.
- Latest full regression: `npm test` exited 0 with 669/669 tests passing, 0 failures, in 483,459 ms. The long runtime is driven by registry-heavy electrical test files; the run returned a complete summary and did not leave the runner open.

## Evidence files

- [`registry-audit.json`](registry-audit.json) and [`registry-quality.jsonl`](registry-quality.jsonl): complete production registry audit and per-record quality output.
- [`electrical/coverage.json`](electrical/coverage.json) and [`electrical/verification-queue.jsonl`](electrical/verification-queue.jsonl): exact-profile counts and remaining work queue.
- [`browser/report.json`](browser/report.json): combined browser evidence for five components and three partial electrical profiles.
- [`browser/wide-canvas.png`](browser/wide-canvas.png): actual Studio canvas screenshot.
- [`electrical-count-reconciliation.json`](electrical-count-reconciliation.json): reconciled 1,299 catalog and independently source-backed profiles, including three partial legacy references.
- [`regression-summary-final.json`](regression-summary-final.json): latest full-suite, focused-test, acceptance-gate and registry-audit result and timing. [`npm-test-rerun.log`](npm-test-rerun.log) contains the raw final suite output.


Post-fix browser check: the three legacy partial profiles were reopened in the actual Circuit Studio inspector after the exact-evidence merge. All three displayed their matching source and explicit unknown fields; browser errors: 0. See [`browser/post-fix/report.json`](browser/post-fix/report.json).

Additional real-browser profile coverage: XIAO RP2040 search, placement, all 14 physical terminal labels, mouse wiring and reload passed; its partial source-backed status and unknown board limits were retained. MCP23017-E/SP (PDIP-28) and MCP23017-E/SO (SOIC-28) each passed ten inspector review checks and persisted as verified after reload. Reports: [`browser/rp2040/report.json`](browser/rp2040/report.json) and [`browser/mcp23017/report.json`](browser/mcp23017/report.json).

### Final exhaustive registry audit rerun

The registry audit now checks the exact normalized substring predicate used by the production catalog index for every exact variant instead of running a complete ranked search once per record. The resulting audit finished in 46.4 seconds: 11,656/11,656 indexed records passed the index inclusion check, 11,656/11,656 had valid terminal-coordinate mappings, 11,226 artwork files were present and 8,783 content hashes matched the asset filename (two legacy source-addressed exceptions), with zero structural issues. The scope remains structural; it does not establish manufacturer pinout or electrical verification. The report and per-record review rows are [`registry-audit-rerun.json`](registry-audit-rerun.json) and [`registry-quality-rerun.jsonl`](registry-quality-rerun.jsonl). A real-browser sample separately covers exact Studio search, placement, wiring and reload.

The remaining electrical queue was inspected for locally promotable profiles. Five Adafruit board profiles have exact documentation and terminal labels, but only 4/12, 8/16, 28/34, 6/16 and 5/13 terminal positions respectively are matched to pinned PCB coordinates; the other listed nets have no verified physical position. LM339DT retains conflicting evidence and a package land-pattern review. No profile was promoted on that incomplete evidence. See [`electrical-profile-promotion-review.json`](electrical-profile-promotion-review.json).
