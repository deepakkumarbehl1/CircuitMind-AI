# VL53L0X board signal guidance

The [Adafruit pinout guide](https://learn.adafruit.com/adafruit-vl53l0x-micro-lidar-distance-sensor-breakout/pinouts) describes shutdown input level shifting and the unshifted 2.8 V data-ready output. The exact artwork and pin signature must match before this evidence is attached.

`evidenceFor` exposes the guidance in the inspector. `studioSafetyTopology` follows physical wires and a common return, and `inspectElectricalSafety` flags declared shutdown voltages outside the documented high-level guidance. It reports unknown when reference evidence is missing or inconsistent. The range is board guidance, not an absolute maximum. Output drive, sequencing, tolerances and full board thermal limits remain unverified.

The [browser report](report.json) records real mouse wiring, inspector source links, a visible CircuitGuard review finding and reload. Run `node --test module-electrical-evidence.test.js` and `node tools/browser-sensor-die-limits.cjs` to reproduce.
