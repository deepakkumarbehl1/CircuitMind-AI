# Drawing projection and storage evidence

The three previously withheld Adafruit mappings were affected by differences between the canvas bounds and the SVG artwork aspect ratio. Source terminal coordinates are now projected through the same contain transform used for the artwork. The identity, artwork hash and complete pin labels must match before correction.

The [browser report](../verification/visual-usability/drawing-projection/report.json) records real mouse connections and reload for all three. The [source audit](../verification/visual-usability/adafruit-drawing-evidence/README.md) now has 635 usable matches. Reproduce the source comparison with `node tools/build-manufacturer-geometry.cjs <pinned-adafruit.zip> --audit`. It compares all 635 drawings against the runtime registry at a 0.25 canvas-unit threshold. The three corrected records can be regenerated with `--write` instead.

Two SPI storage breakout profiles now use [SD card](https://learn.adafruit.com/adafruit-spi-flash-sd-card/pinouts) and [flash breakout](https://learn.adafruit.com/adafruit-spi-flash-breakouts/pinouts) manufacturer guidance. The [browser report](../verification/visual-usability/storage-spi/report.json) covers missing and shared chip-select findings after mouse wiring. Capacity, actual current, chip revision and complete electrical limits remain unverified.

The current audit has 61 partial electrical profiles and zero fully verified profiles. Drawing agreement does not establish physical PCB measurements or electrical safety.
