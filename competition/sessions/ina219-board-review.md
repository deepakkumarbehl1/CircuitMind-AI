# INA219 breakout board review

The [Adafruit STEMMA QT PCB](https://github.com/adafruit/Adafruit-INA219-Current-Sensor-PCB/blob/f7ef6a540648572549d64ff2b9b1932f17173e40/Adafruit%20INA219%20STEMMA%20QT.brd) is pinned by SHA-256. Its upstream README and attribution are retained alongside the source.

The six header pads match the imported variant's geometry. Ten terminal-block and STEMMA QT contacts match the PCB nets; their assembled contact locations remain unverified. The PCB layout view shows solder-pad positions. The assembled Fritzing artwork remains the default view.

The source traces U1, the two ends of shunt R5, and the supply and return. CircuitGuard checks SCL against the actual supply-relative limit and SDA against its fixed absolute limit from the [TI INA219 datasheet](https://www.ti.com/lit/ds/symlink/ina219.pdf#page=4). It also warns when a direct wire bypasses R5. The original source labels R5 as 0.1 Ω, 1%; its full thermal and current limits remain unverified.

Focused tests cover PCB replay, artwork, pin mapping, shunt bypass and voltage findings. [Chrome evidence](../verification/visual-usability/ina219-interface/report.json) records physical wiring, warning correction and reload. Complete assembled-board verification remains open.
