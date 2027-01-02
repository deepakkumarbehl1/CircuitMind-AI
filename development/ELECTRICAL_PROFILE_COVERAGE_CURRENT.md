# Current electrical profile coverage

This is the canonical live coverage summary. Older session reports remain historical evidence and must not be interpreted as current totals.

Generated from the current main checkout with:

```text
node tools/audit-electrical-coverage.cjs
```

Current measured counts (fresh run on 2027-01-02 from the audited main checkout):

| Measure | Count |
| --- | ---: |
| Searchable physical records | 6,104 |
| Source-backed exact variants | 1,299 |
| Fully verified manufacturer-device profiles | 205 |
| Fully verified manufacturer-board profiles | 8 |
| Fully verified profiles (device + board) | 213 |
| Partial source-backed profiles | 1,086 |
| Unverified records | 4,805 |

“Source-backed” means at least one profile field has a traceable HTTPS source. “Fully verified” additionally requires exact identity and revision, complete documented checks, manufacturer evidence, matching pin signatures and physical package or PCB proof. The eight board profiles are exact Adafruit breakout variants with pinned PCB revisions and terminal geometry; their IC absolute limits, total board current and thermal behavior remain explicitly unknown where the source does not publish them. Unknown fields remain unknown; no supplier listing or generic footprint is promoted to verified status.

The older counts of 3, 37, 54 or 59 partial profiles in dated session records are preserved historical snapshots. They are not contradictory runtime results; they were produced before the current merged registry and manufacturer-review queue.

The full measured profile list and queue snapshot for the latest audit are retained at [`competition/verification/main-deep-audit-2027-01-02/final-profile-pass/electrical/coverage.json`](../competition/verification/main-deep-audit-2027-01-02/final-profile-pass/electrical/coverage.json) and `verification-queue.jsonl` beside it. The earlier 2027-01-02 and committed 2026-12-27 reports remain historical snapshots.

The production catalog now resolves electrical evidence only for the current search page, records whether the registry-wide scan has actually checked every physical definition, and exposes source-backed partial profiles through the same evidence object used by the inspector and CircuitGuard. The final registry audit checked all 6,104 physical definitions and found 1,299 source-backed profiles. Three exact legacy references (Adafruit DRV8833, SparkFun TB6612FNG and Adafruit BQ24074) were added as partial profiles with their existing manufacturer URLs; their unnormalized ranges are not used as numeric safety limits. This increased partial profiles from 1,083 to 1,086 and did not change the 213 strict verified count.

The latest incremental batch verifies the exact TI TLV70018DCKR SC70 and Microchip MCP1700-3302E/TO TO-92 variants using their manufacturer datasheets, package geometry and runtime CircuitGuard rail checks. The older committed baseline remains a dated snapshot. See [batch evidence](../competition/sessions/ti-microchip-regulator-profile-batch.md).

The latest grouped [BJT batch](../competition/sessions/bjt-profile-batch.md) verifies MCC 2N4401-AP and Nexperia BC847C,215 together. Both exact package mappings bind source-backed emitter/base/collector roles, voltage/current limits, thermal references and manufacturer review checks through the shared CircuitGuard bridge. The current audit is 129 fully verified profiles (121 devices and 8 boards), 1,087 partial and 4,888 unverified records.

The follow-on [Nexperia BJT batch](../competition/sessions/nexperia-bjt-profile-batch.md) adds BC847B,215 and BC846B,215 with their distinct 45 V and 65 V VCEO limits and exact SOT-23 Base/Emitter/Collector mapping. The current audit is 131 fully verified profiles (123 devices and 8 boards), 1,085 partial and 4,888 unverified records.

The grouped [MCC BJT batch](../competition/sessions/mcc-bjt-profile-batch.md) adds 2N3904-AP and 2N3906-AP with exact TO-92 formed-lead mapping and polarity-aware evidence. The current audit is 133 fully verified profiles (125 devices and 8 boards), 1,083 partial and 4,888 unverified records.

The grouped [BC817 batch](../competition/sessions/bc817-profile-batch.md) adds three exact SOT-23 variants from Nexperia, Micro Commercial Co. and onsemi with shared Base/Emitter/Collector geometry and source-backed limits. The current audit is 136 fully verified profiles (128 devices and 8 boards), 1,080 partial and 4,888 unverified records.

The follow-on [BC807 batch](../competition/sessions/bc807-profile-batch.md) adds the exact Nexperia BC807-40,215 PNP variant with polarity-aware SOT-23 rails. The current audit is 137 fully verified profiles (129 devices and 8 boards), 1,079 partial and 4,888 unverified records.

The grouped [MMBT2222A batch](../competition/sessions/mmbt2222-profile-batch.md) adds three exact SOT-23 variants from onsemi/Fairchild, Diodes Incorporated and Micro Commercial Co. with shared Base/Emitter/Collector mapping and source-backed limits. The current audit is 140 fully verified profiles (132 devices and 8 boards), 1,076 partial and 4,888 unverified records.

The grouped [MMBT3904 batch](../competition/sessions/mmbt3904-profile-batch.md) adds four exact SOT-23 variants from onsemi, Diodes Incorporated, Micro Commercial Co. and Nexperia. Each binds source-backed Base/Emitter/Collector roles, 40 V VCEO, 200 mA collector-current guidance and package geometry through the shared BJT reviewer. Focused verification passed 32/32 and the isolated browser inspector/save/reload journey passed all four profiles with 40 review checks and zero page errors. The current audit is 144 fully verified profiles (136 devices and 8 boards), 1,072 partial and 4,888 unverified records across 6,104 searchable records.

The following STMicroelectronics batch verifies the exact standard-grade LD1117V33 TO-220 variant, including its output tab, characterized 3.3 V range and required 10 µF output capacitor. See [ST batch evidence](../competition/sessions/st-ld1117-profile-batch.md).

The Diodes Incorporated batch verifies the exact 1N4007-T DO-41 rectifier from DS28002 Rev. 11-3. Its manufacturer lifecycle status remains “not recommended for new designs.” See [rectifier batch evidence](../competition/sessions/diodes-1n4007-profile-batch.md).

The TI batch verifies the exact LM741CN/NOPB PDIP-8 operational amplifier, including the LM741C grade limits, pin functions, package geometry, thermal metric and supply bypass guidance. See [LM741 batch evidence](../competition/sessions/ti-lm741-profile-batch.md).

The grouped fast-diode batch verifies six exact manufacturer variants: 1N4148TA, 1N4148W-7-F, 1N4148WS, 1N4148WS-7-F, 1N4148X-TP and 1N5819HW-7-F. Each binds cathode/anode terminals, reverse-voltage and forward-current limits, package geometry, revision evidence and conditional surge guidance. Focused CircuitGuard tests passed 19/19 and the isolated Chrome inspector/save/reload journey passed for all six variants with zero page errors. See [fast-diode batch evidence](../competition/sessions/fast-diode-profile-batch.md).

The following rectifier batch adds exact 1N4001-TP and 1N4004-T DO-41 variants from Micro Commercial Co. and Diodes Incorporated. The two profiles preserve distinct 50 V and 400 V reverse limits and are verified through the same shared CircuitGuard and browser persistence path. See [rectifier batch evidence](../competition/sessions/rectifier-profile-batch.md).

The MOSFET batch adds exact 2N7000TA and BSS138-7-F variants from onsemi and Diodes Incorporated. Both bind gate/drain/source roles, package geometry, VDS/current limits and gate-drive conditions through the reusable MOSFET reviewer. See [MOSFET batch evidence](../competition/sessions/mosfet-profile-batch.md).

The [exact IC batch](../competition/sessions/exact-ic-profile-batch.md) adds 74HC595D,118, TB6612FNG,C,8,EL, L293D and LM7812CT with exact manufacturer pin labels, package geometry, rail limits, current guidance and thermal review. The current measured audit is 148 fully verified profiles (140 devices and 8 boards), 1,068 partial, 4,888 unverified, 1,216 source-backed profiles and 141 package pinout matches across 6,104 searchable records. The audit now consumes runtime `evidenceFor` results so newly verified profiles are counted in the canonical report rather than remaining stale partial records.
