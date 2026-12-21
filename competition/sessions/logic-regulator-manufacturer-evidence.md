# Manufacturer evidence for logic and analog devices

The [TI SN74HC00](https://www.ti.com/lit/ds/symlink/sn74hc00.pdf) pin table and operating conditions are bound to the exact SN74HC00N registry projection. CircuitGuard checks actual wired supply-relative input range and declared logic state at the documented supply test points. Clamp current, timing and output loading remain unverified.

The [ST L78](https://www.st.com/resource/en/datasheet/l78.pdf) pin configuration, order code and L7805C characterization table are bound to L7805CV. The 4.75–5.25 V output range applies to the specified input, load and junction conditions. The 35 V input limit is an absolute maximum. Thermal values are reference metrics. Actual heat sinking and load remain unknown.

The [TI LM358](https://www.ti.com/lit/ds/symlink/lm358.pdf) original LM358 limits drive independent channel common-mode and absolute input checks. The checks use measured or declared terminal voltages on a common reference. An unknown or conflicting reference cannot establish safe operation.

Run `node --test semiconductor-evidence.test.js`, `node tools/browser-amplifier-limits.cjs` and `node tools/browser-logic-regulator-evidence.cjs`. Browser reports and screenshots are in the `lm358-input-limits` and `logic-regulator-evidence` verification folders. The tests use actual Studio pointer wiring and reload.

These are partial manufacturer profiles for generated package views. Land-pattern manufacturing validation, actual thermal conditions and complete circuit behavior remain open. No full-device certification is claimed.

The runtime audit now reports 6,104 searchable records, 45 partial source-backed profiles, 10 manufacturer package pinout matches and zero fully verified profiles. The full regression suite passed 479 tests and the acceptance validator passed 68 gates and 41 focused checks.
