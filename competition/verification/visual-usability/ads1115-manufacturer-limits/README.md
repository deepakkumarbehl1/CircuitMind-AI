# ADS1115 manufacturer limits

The exact Adafruit ADS1115 breakout variant now exposes TI's die specifications alongside the board guide. The [Adafruit pinout](https://learn.adafruit.com/adafruit-4-channel-adc-breakouts/pinouts) documents a 2–5 V board supply and ferrite-connected analog supply and return. The [TI SBAS444E datasheet](https://www.ti.com/lit/ds/symlink/ads1115.pdf#page=4) specifies the recommended analog range from GND to VDD and absolute stress limits from GND − 0.3 V to VDD + 0.3 V. The latter do not guarantee operation.

CircuitGuard compares each wired analog channel against the actual declared supply and return using a shared voltage reference. It distinguishes recommended-range violations from absolute-limit violations. Missing or inconsistent operating values remain unknown. The check assumes negligible DC drop through the board ferrites. Verify the die rails under load for hardware decisions.

The inspector displays source links and distinguishes die specifications from complete breakout ratings. The [browser capture](adc-limits.png) and [result](report.json) cover actual placement, four mouse-wired connections, a fault, correction of one channel while another remains unsafe, and reload. The [regression log](node-test.log) records 445 passing tests. The [gate log](gates.log) predates the new gate. The [evidence validation](evidence.log) passed.

Run `node --test module-electrical-evidence.test.js` and `node tools/browser-adc-limits.cjs` with Chrome and Playwright installed. Set `CIRCUITMIND_EVIDENCE_DIR` to a disposable output directory.

This is partial verification for one exact variant. Complete board current, thermal behavior, tolerances, revision identity and all other variants remain unverified. No physical hardware measurement was performed.
