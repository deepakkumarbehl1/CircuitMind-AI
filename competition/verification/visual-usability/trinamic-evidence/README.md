# Trinamic manufacturer evidence

The Analog Devices datasheets for [TMC2208](https://www.analog.com/media/en/technical-documentation/data-sheets/tmc2202_tmc2208_tmc2224_datasheet_rev1.14.pdf), [TMC2130](https://www.analog.com/media/en/technical-documentation/data-sheets/TMC2130_datasheet_rev1.15.pdf) and [TMC5160](https://www.analog.com/media/en/technical-documentation/data-sheets/TMC5160A_datasheet_rev1.17.pdf) provide pin tables and operating conditions for five exact registry records. The generated package projections remain distinct from assembled modules.

CircuitGuard checks motor and I/O supply ranges separately and compares wired digital input potentials with the documented absolute limits relative to VCC_IO. Unknown or inconsistent references cannot establish safety. The TMC5160 requires an external MOSFET bridge, whose current capability is not a chip rating.

Run `node --test semiconductor-evidence.test.js` and `node tools/browser-trinamic-evidence.cjs`. The [browser report](report.json) and [capture](review.png) record physical wiring, the inspector and a missing-supply finding after placement. Run `node tools/audit-electrical-coverage.cjs` for current counts.

The audit reports 55 partial source-backed profiles, 20 package pinout matches and zero fully verified profiles among 6,104 searchable records. Actual motor current, thermal performance and footprint manufacturing suitability remain unverified.
