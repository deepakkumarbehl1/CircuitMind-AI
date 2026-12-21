# Bosch and ST sensor limits

The pinned BME280 and VL53L0X breakout PCBs connect their regulated output to
the sensor supply. The [Bosch BME280 datasheet](https://www.bosch-sensortec.com/media/boschsensortec/downloads/datasheets/bst-bme280-ds002.pdf)
and [ST VL53L0X datasheet](https://www.st.com/resource/en/datasheet/vl53l0x.pdf)
provide the IC limits. CircuitGuard checks the regulated output against those
limits when its actual voltage and return are known. The board VIN remains
subject to the breakout guide. IC current and interface ratings are shown with
their conditions and are not treated as complete board ratings.

The [browser capture](studio.png) and [report](report.json) cover actual Studio
placement, wiring, source links and reload. Run
`node tools/browser-sensor-die-limits.cjs` with Chrome and Playwright installed.

The [coverage snapshot](coverage.json) reports the current runtime profiles.
Run `node tools/audit-electrical-coverage.cjs` to regenerate it in
`.review/electrical-coverage-current`. The audit distinguishes PCB position
matches, net-only matches, partial profiles and fully reviewed profiles. The
34 source-backed profiles remain partial. This does not certify the remaining
registry or establish full thermal, revision or simulation coverage.

The same checkpoint adds source-backed [Mini TFT](https://learn.adafruit.com/adafruit-mini-tft-0-dot-96-inch-180x60-breakout?view=all)
and [2.13-inch eInk](https://learn.adafruit.com/adafruit-2-13-eink-display-breakouts-and-featherwings?view=all)
profiles. CircuitGuard follows their documented SPI clock and chip-select
connections, and reviews shared or missing display selects. The TFT's backlight
current is typical, not a maximum. EInk SRAM and SD chip selects remain
optional until their use is established.

The [display browser report](display-report.json) and [capture](review.png)
record real pointer wiring and reassessment. Run
`node tools/browser-display-spi-check.cjs` with Chrome and Playwright installed.
The inspector now displays readable field names, rating types and unverified
fields. Browser checks for ADC, INA219 and separate supply rails also passed.


## Reusable PCB matching

`node tools/verify-board-mapping.cjs competition/verification/visual-usability/board-sources/bme280-map.json --suggest`
compares the pinned PCB header geometry and named nets with the selected
physical definition. Supply `netAliases` in the board configuration when
manufacturer net names differ from displayed pin labels. The command checks the
board hash and returns candidates for review. It never writes evidence or
certifies a board. Two-pin, symmetric, ambiguous and indirect connections need
independent review. Ports on the reverse side require a separate location check.

`node --test tools/match-board-terminals.test.cjs` compares candidates against
the three existing reviewed manufacturer PCB maps and tests ambiguous matches.
