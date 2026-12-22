# Breakout input rail verification

The exact Adafruit BME280 and VL53L0X breakout variants now retain both the manufacturer-guide VIN range (3–5 V) and the separate IC supply range. The ADS1115 breakout VDD uses the guide's 2–5 V board range. These are operating ranges, not absolute maximum ratings. The checks require a common reference and actual operating values. The catalog avoids adding the same board rail twice when a pinned PCB regulator path is also available.

Sources are the [BME280](https://learn.adafruit.com/adafruit-bme280-humidity-barometric-pressure-temperature-sensor-breakout/pinouts), [VL53L0X](https://learn.adafruit.com/adafruit-vl53l0x-micro-lidar-distance-sensor-breakout/pinouts) and [ADS1115](https://learn.adafruit.com/adafruit-4-channel-adc-breakouts/pinouts) manufacturer guides. IC limits retain their separate datasheet citations.

`node --test --test-name-pattern="breakout supply checks" module-electrical-evidence.test.js` passed boundary, out-of-range, reference and correction checks. `node tools/browser-breakout-input-rails.cjs` passed physical ADS1115 wiring, overvoltage review, correction and reload in Chrome. The correction remains visible as a resolved finding. The full Node run passed 509 tests and the acceptance-gate validator passed 41 checks.

The registry audit reported 6,104 searchable records, 91 source-backed profiles, 33 verified device profiles, zero verified board profiles, 58 partial profiles and 6,013 unverified records. The 33 are bare-device profiles. Board input checks do not establish complete board current, thermal or manufacturing verification. `node tools/audit-electrical-coverage.cjs` reports the separate scopes.
