# Semiconductor source evidence

Four exact library records now have partial manufacturer evidence. TI's [NE555 datasheet](https://www.ti.com/lit/ds/symlink/ne555.pdf) covers NE555P and NE555DR, TI's [LM358 datasheet](https://www.ti.com/lit/ds/symlink/lm358.pdf) covers LM358P, and [onsemi's BSS138LT1G datasheet](https://www.onsemi.com/download/data-sheet/pdf/bss138lt1-d.pdf) covers the SOT-23 MOSFET. The bindings require matching identity, variant, asset and terminal signature. LM358 pin names are loaded from the manufacturer pinout.

The Studio inspector displays the evidence. CircuitGuard compares documented signed terminal limits with actual referenced operating voltages where supplied. Unknown or inconsistent potentials remain unknown. The MOSFET test exercises gate and drain boundaries.

The [coverage report](coverage.json) and [per-record queue](verification-queue.jsonl) count 6,104 searchable records, 43 partial source-backed profiles, 6,061 unverified and zero fully verified. Eight records have manufacturer package pinout matches. Package projections are not assembled modules or verified land patterns. Actual load, thermal margins and complete board behavior remain unverified.

Run `node --test semiconductor-evidence.test.js`, `node tools/browser-semiconductor-evidence.cjs` and `node tools/audit-electrical-coverage.cjs`. The [browser report](report.json) and [screenshot](inspector.png) record physical wiring, inspector evidence and reload. The full regression run passed 475 tests.

Generated IC views now fill closed KiCad fabrication outlines and print the exact library identity. This is a package illustration, not a photograph or assembled module. `node --test package-body.test.js` checks the source geometry projection; Chrome verified all three rendered bodies.
