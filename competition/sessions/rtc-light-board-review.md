# DS3231 and TSL2561 breakout review

The pinned [DS3231 STEMMA QT PCB](https://github.com/adafruit/Adafruit-DS3231-Precision-RTC-Breakout-PCB/blob/1d60495b54bd6ff8fa4d5acca7a6e1c1a317cfe1/Adafruit%20DS3231%20STEMMA%20QT.brd) matches eight header positions. Eight STEMMA contacts are net-matched only. The main and battery supply paths are separate. The [Analog Devices datasheet](https://www.analog.com/media/en/technical-documentation/data-sheets/ds3231.pdf#page=2) supplies the fixed absolute pin limits.

The [TSL2561 5V revision A PCB](https://github.com/adafruit/TSL2561-breakout-board-PCB/blob/d949119f096adcdd69122fa0ae8a410190f3239d/TSL2561_5V_REV-A.brd) matches seven header positions. Its regulator and two I²C level-shift paths are traced. The interrupt output is directly connected and uses the [ams OSRAM output voltage limit](https://look.ams-osram.com/m/6ecb086edd840d9f/original/TSL2561-DS000110.pdf#page=7). The sensor supply range comes from the recommended operating conditions.

The source and license files are retained with the board maps. The header suggestion tool produces review-only candidates; it does not certify port geometry. Pull-up extraction now counts each physical resistor once even when several headers expose the same net.

Chrome verified wiring, voltage findings, correction and reload for [RTC](../verification/visual-usability/rtc-traced/report.json) and [light sensor](../verification/visual-usability/light-traced/report.json). Complete assembled-board ratings and connector contact geometry remain unverified.
