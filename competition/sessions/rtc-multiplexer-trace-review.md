# PCF8523 and TCA9548A board trace review

The [PCF8523 QT PCB](https://github.com/adafruit/Adafruit-PCF8523-RTC-Breakout-PCB/blob/4ec7e14d667a2d075430da0980c35c4f049e860b/Adafrruit%20PCF8523%20QT.brd) matches five header positions and eight port nets. Its main supply crosses R3 and the backup battery is separate. Direct interface voltage limits are not inferred from the external supply.

The [TCA9548A PCB](https://github.com/adafruit/Adafruit-TCA9548A-I2C-Multiplexer-PCB/blob/c5bdfe4c8e860cee7400539d6e45a235da7afcd2/Adafruit%20TCA9548A.brd) matches 24 header positions. The source trace retains all eight downstream clock and data pairs, the upstream bus, address inputs, reset and supply. The [TI pin table](https://www.ti.com/lit/ds/symlink/tca9548a.pdf#page=3) identifies the device pins.

[PCF8523](../verification/visual-usability/pcf-traced/report.json) and [TCA9548A](../verification/visual-usability/mux-traced/report.json) Chrome journeys verified physical wiring, rail-short detection, undo and reload. Complete assembled-board ratings, port contact locations and downstream bus operating conditions remain unverified.
