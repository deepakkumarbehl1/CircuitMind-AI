# Onsemi BJT profile batch 2

The grouped replay adds four exact TO-92 variants through the same generic BJT evidence path: 2N3904TFR, BC546BTA, BC548BTA and BC548CTA. The onsemi datasheet references, exact package artwork, 2.6 mm terminal geometry and source-labelled emitter/base/collector mappings are preserved.

Evidence:

- `node --test --test-concurrency=1 device-electrical-evidence.test.js`: the grouped batch tests pass, including exact identity and variant-drift rejection.
- `node tools/verify-manufacturer-profiles.cjs 2N3904TFR BC546BTA BC548BTA BC548CTA`: 4/4 package audits passed.
- `CIRCUITMIND_EVIDENCE_DIR=.review/bjt-batch-2 node tools/browser-onsemi-regulator.cjs 2N3904TFR BC546BTA BC548BTA BC548CTA`: 40/40 inspector checks, save/reload persistence and zero page errors.
- `node tools/audit-electrical-coverage.cjs`: 89 fully verified profiles (81 devices, 8 boards), 1,125 partial and 4,890 unverified records.
- `node --test --test-concurrency=1`: 589/589 tests passed, zero failures (`.review/bjt-batch-2/full-suite.log`). Acceptance-gate validation reports 123 unique valid gates.

The registry now lazily refreshes direct device evidence before returning a search result, so reviewed records remain visible as verified in the browser inspector even when a module fallback profile was cached earlier.
