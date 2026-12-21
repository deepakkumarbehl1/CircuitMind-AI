# Exact logic and amplifier evidence

TI's [SN74HC04](https://www.ti.com/lit/ds/symlink/sn74hc04.pdf), [SN74HC08](https://www.ti.com/lit/ds/symlink/sn74hc08.pdf), [LM358](https://www.ti.com/lit/ds/symlink/lm358.pdf) and [LM324](https://www.ti.com/lit/ds/symlink/lm324.pdf) pin tables are bound to five exact registry records. Identity, variant, artwork hash and terminal signature must match. The LM324AN and LM324ADR use four independent amplifier input checks; logic inputs use documented supply test points.

The [browser report](report.json) and [capture](review.png) show actual Studio pointer wiring of the fourth LM324AN channel, a common-mode finding and persistence after reload. Run `node tools/browser-quad-amplifier.cjs` with Chrome and Playwright installed.

Run `node --test semiconductor-evidence.test.js` and `node tools/audit-electrical-coverage.cjs`. The full regression run passed 480 tests; the acceptance validator passed 68 gates and 41 focused checks. The audit reports 6,104 searchable records, 50 partial source-backed profiles, 15 matching package pinouts and zero fully verified profiles. Generated package illustrations are not manufacturer-certified land patterns. Actual load and thermal conditions remain unverified.
