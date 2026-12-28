# Texas Instruments LM741CN/NOPB manufacturer profile batch

This batch follows checkpoint `575bb7c3` and reviews the exact TI `LM741CN/NOPB` PDIP-8 order code from the [LM741 datasheet](https://www.ti.com/lit/ds/symlink/lm741.pdf), SNOSC25D revised October 2015. The pin table identifies pins 1 and 5 as offset-null, 2 as inverting input, 3 as noninverting input, 4 as V−, 6 as output, 7 as V+ and 8 as no-connect. The LM741C grade is the relevant grade for this order code: recommended supply magnitude ±10 to ±18 V and 0–70 °C; the datasheet lists ±18 V supply stress, ±30 V differential input, 500 mW maximum dissipation, PDIP θJA 100 °C/W and 0.1 µF supply bypass guidance. These ratings remain separate from actual circuit voltage, loading and cooling.

The generated PDIP projection uses the existing exact package artwork and its measured 2.540083 mm pitch and 7.619998 mm row spacing. The artwork hash is `27223de69b07ad1f56719e176efa896f8e93b681c57554ddcf77d0e008a827a1`. The review rejects changed identity, labels or geometry.

Verification:

- `node tools/verify-manufacturer-profiles.cjs LM741CN/NOPB`: one exact package profile passed artwork, all eight pads and DIP geometry.
- `node --test --test-name-pattern='LM741CN/NOPB' device-electrical-evidence.test.js`: one focused test passed, including exact pin functions, ten review checks, source-backed rail bounds, CircuitGuard over-voltage reassessment and variant rejection.
- `CIRCUITMIND_EVIDENCE_DIR=.review/lm741-batch node tools/browser-onsemi-regulator.cjs LM741CN/NOPB`: Chrome searched, placed and inspected the exact device, showed the corrected reviewed revision, saved and reloaded it with zero page errors.
- `node tools/audit-electrical-coverage.cjs`: 6,104 searchable records; 1,213 source-backed exact variants; 64 fully verified device profiles; 8 fully verified board profiles; 1,141 partial profiles; 4,891 unverified records.

The profile does not certify rail-to-rail operation, actual output swing, feedback stability, assembled thermal performance or a particular circuit topology.
