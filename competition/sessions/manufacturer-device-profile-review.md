# Manufacturer device-profile review

Eleven exact orderable devices have reviewed profiles: TI SN74HC00N, SN74HC04N, SN74HC08N, NE555P, LM358P, LM324AN, NE555DR, LM358DR and LM324ADR, ST L7805CV and onsemi BSS138LT1G. Each review binds the identity, package artwork hash and pin signature to manufacturer documentation. The package projection is checked for terminal spacing and against the actual SVG pad centers.

For the three SOIC variants, the measured PCB lands differ from TI's example layouts. The review calculates conservative centered lead overlap from the documented package dimensions. Placement tolerances, solderability and assembly suitability remain unverified.

The L7805CV review checks the linear TO-220 pin pitch and records separate input and output bypass guidance. Its thermal metrics depend on the actual heat sink and mounting.

The BSS138LT1G review checks the SOT-23 land projection against the onsemi case drawing. Its narrow calculated overlap assumes centered placement and does not certify assembly tolerances. Gate drive and transient protection remain application dependent.

The review records operating limits, absolute limits, current, thermal metrics, function and supporting circuitry. The Studio inspector exposes the review sections and source links. CircuitGuard continues to assess actual wired operating conditions.

This verifies the documented device profile and generated terminal projection. It does not certify a manufactured assembly, a particular silicon lot, actual cooling, or circuit safety. Other profiles remain partial or unverified.

Reproduce with `node tools/verify-manufacturer-profiles.cjs`, `node tools/audit-electrical-coverage.cjs` and `node tools/browser-manufacturer-profile.cjs`. The browser report and screenshots are in the linked verification folder.

The subsequent review adds TI SN74HC14N and SN74HC32N. The HC14 uses Schmitt-trigger thresholds, so ordinary HC input thresholds are deliberately not applied. The HC32 uses the documented supply-dependent logic thresholds. Both reviews bind the exact order code, pin signature and PDIP projection to the TI datasheet.

The current audit reports 13 reviewed device profiles, 55 partial and 6,036 unverified records out of 6,104 searchable records. The [13-profile browser report](../verification/visual-usability/manufacturer-profile-review-13/report.json) covers inspector selection and persistence. The remaining records require exact source and physical evidence; these counts do not certify assembled circuits.

The exact Adafruit BME280 breakout now includes the manufacturer's 100 mA external 3Vo guidance. This is separate from the MIC5225's 150 mA IC rating and does not establish thermal headroom. CircuitGuard checks the declared external load separately. The [browser report](../verification/visual-usability/board-output-guidance/report.json) verifies that correcting this finding leaves the independent thermal finding visible. This adds partial board evidence and does not promote the board to a fully verified profile. [Adafruit pinout guide](https://learn.adafruit.com/adafruit-bme280-humidity-barometric-pressure-temperature-sensor-breakout/pinouts).

The L293DNE review adds the exact TI PDIP-16 pinout, thermal reference metrics, supply limits and two bypass requirements. CircuitGuard checks supply ordering and declared motor currents only when the motor is wired across a documented output pair. The 1.2 A rating is nonrepetitive for at most 100 µs and does not authorize repeated startup or stall operation. [TI datasheet](https://www.ti.com/lit/ds/symlink/l293d.pdf).

The [14-profile browser report](../verification/visual-usability/manufacturer-profile-review-14/report.json) covers selection, inspector and reload. The audit now reports 14 reviewed device profiles, 55 partial and 6,035 unverified records. Full library verification remains incomplete.

The [16-profile browser report](../verification/visual-usability/manufacturer-profile-review-16/report.json) adds TI LM393DR and LM339AN. The exact package profiles record 2–30 V recommended supplies, 36 V stress limits, open-collector behavior and package thermal metrics. CircuitGuard uses the documented comparator input exception: one input may reach VCC while the other remains in range. A common-mode average alone can conceal invalid inputs. Pull-up sizing depends on the circuit load and remains unverified.

For LM339AN the normalized channel labels follow the pin-function descriptions. TI's table uses differing channel numbers in some name and description entries and notes that manufacturers transpose channels 1 and 2. Physical pin numbers and input polarity are preserved. The audit reports 16 reviewed device profiles, 55 partial and 6,033 unverified records. Full library verification remains open.

Verification for the comparator follow-up: 496 regression tests passed, 80 acceptance gates validated, and Chrome inspector selection and reload passed for 16 profiles. Focused tests cover one valid comparator input, two invalid inputs, and disconnected inputs.


The [17-profile browser report](../verification/visual-usability/manufacturer-profile-review-17/report.json) adds the ST LM317T TO-220 review. CircuitGuard checks input-to-output headroom and output-to-adjust reference voltage without assuming a ground pin. Characterized limits depend on load and dissipation. [ST datasheet](https://www.st.com/resource/en/datasheet/lm217.pdf).

The TI TL431AIDBZR profile remains partial because physical lead overlap is unverified. Its documented cathode current and voltage limits are available in Studio, with optional declared operating current and regulating mode. CircuitGuard checks these when the corresponding terminals are wired. [TI datasheet](https://www.ti.com/lit/ds/symlink/tl431.pdf). The audit reports 17 reviewed, 56 partial and 6,031 unverified records. Actual load, thermal conditions and feedback stability remain unverified.

Verification passed 498 regression tests and 81 acceptance gates. Chrome verified the reviewed profiles, the partial TL431 inspector and persistence of its declared operating input. Focused topology tests cover independent regulator findings and shunt limits.


The [21-profile browser report](../verification/visual-usability/manufacturer-profile-review-21/report.json) adds TI SN74HC595N, SN74HC74N, SN74HC164N and SN74HC165N. Each exact PDIP profile binds pin functions, source limits, thermal metrics and bypass guidance. CircuitGuard checks documented input thresholds at the specified supply test points. Timing, output loading and cooling remain application dependent. The audit reports 21 reviewed, 56 partial and 6,027 unverified.

Verification passed 499 regression tests and 81 acceptance gates. Chrome verified inspector selection and reload for the 21 reviewed profiles.

The [CD4011BE browser evidence](../verification/visual-usability/manufacturer-profile-review-22/report.json) records the corrected VSS label on pin 7, source-backed supply limits and relative input checks. The source imported VCC at pin 7. The profile remains partial because land-pattern and application thermal verification are outstanding. [TI datasheet](https://www.ti.com/lit/ds/symlink/cd4011b.pdf). Audit: 21 reviewed, 57 partial, 6,026 unverified. Chrome inspector and focused topology checks passed. The full suite passed 500 tests and 82 acceptance gates.

The [24-profile browser report](../verification/visual-usability/manufacturer-comparator-review-24/report.json) adds TI LM2903DR, LM339ADR and LM339N. Their exact package projections and pin functions are source-bound. LM2903 uses the −40 to 125 °C grade. Wired common-mode checks cover each comparator channel. The SOIC lead overlap checks assume centered leads and do not certify assembly. [TI LM2903](https://www.ti.com/lit/ds/symlink/lm2903.pdf), [TI LM339](https://www.ti.com/lit/ds/symlink/lm339a.pdf). Audit: 24 reviewed, 57 partial, 6,023 unverified. Chrome, source replay and 501 regression tests passed.

The [30-profile browser report](../verification/visual-usability/manufacturer-fet-review-30/report.json) adds LM324N and five TI TL07x/TL08x FET amplifier variants. Source-bound pinouts and supply-relative input limits are checked. Common-mode behavior outside the characterized supply point remains unknown. The audit reports 30 reviewed, 57 partial and 6,017 unverified. Actual cooling and assembly suitability remain unverified.

Chrome verified inspector selection and reload. A large-project test exposed browser storage quota exhaustion from recovery snapshots. Saving now prioritizes the current project and trims older snapshots only when needed. The full suite passed 502 tests before this storage fix, and the Chrome save/reload journey passed afterward.