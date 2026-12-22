# BME280 breakout direct interface review

The pinned [Adafruit PCB](https://github.com/adafruit/Adafruit-BME280-Breakout-PCB/blob/93e2b97928ba906ba19b265e9f2d0024d29472f0/Adafruit%20BME280.brd)
connects header JP2:5 directly to BME280 U1:5 and pull-up R4.
The same board connects VDDIO to the regulator output and exposes it at JP2:2.
[Bosch table 5](https://www.bosch-sensortec.com/media/boschsensortec/downloads/datasheets/bst-bme280-ds002.pdf#page=13)
limits interface pins to −0.3 V through VDDIO + 0.3 V.
Adafruit's general 3–5 V logic guidance does not establish 5 V tolerance for this direct path.
SCK and SDI have separate transistor paths and are not treated as direct connections.

CircuitGuard compares declared signal, I/O supply and ground on the same
reference. Missing or conflicting measurements remain unknown. The absolute
limit is not an operating target; power sequencing also requires review.

The PCB replay and focused tests passed. Chrome placed and wired two boards,
reported the 5 V signal fault against 3.3 V I/O, cleared it after correction,
and preserved the correction after reload. Evidence is in
`competition/verification/visual-usability/board-direct-interface`.
The assembled board remains partially verified.
