# Production supply-rail follow-up

The website in `CircuitMind-AI` now binds four additional exact Fritzing variants to manufacturer guides. The registry has 32 distinct partial electrical profiles across 6,104 searchable physical records. Zero profiles establish complete hardware safety.

- The [A4988 guide](https://learn.adafruit.com/adafruit-a4988-stepper-motor-driver-breakout-board?view=all) specifies separate logic and motor supply ranges. CircuitGuard compares each wired rail against its documented return when operating voltages share an explicit reference. Missing or conflicting measurements remain unknown. Current and thermal capacity depend on operating conditions.
- The [24LC32 guide](https://learn.adafruit.com/adafruit-24lc32-i2c-eeprom-breakout-32kbit-4-kb/pinouts) provides the board supply range, pin functions and default I²C address. The Fritzing VCC label is mapped to the guide's VIN. Exact board revisions and physical positions remain unverified.
- Artwork hashes and source pin signatures lock both profiles to their imported variants. The two variants per board do not represent four distinct product families.

[Coverage](coverage.json) lists all partial profiles. [Browser evidence](browser.json) and [the screenshot](rail-finding.png) show actual mouse wiring, the out-of-range motor rail finding, persistence and EEPROM inspection. The test uses declared bench voltages, not physical measurements.

From the repository root, run `node tools/browser-supply-rails.cjs`, `node --test` and `node tools/verify-acceptance-gates.cjs`. The saved logs record 432 passing regression tests, 42 valid gate records and 41 passing focused checks. Chrome and Playwright are needed for the browser test.
