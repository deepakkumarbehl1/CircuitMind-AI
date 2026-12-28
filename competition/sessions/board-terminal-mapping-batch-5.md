# Five pinned Adafruit PCB terminal-mapping batch

This batch completes the reusable source-to-terminal mapping replay for five exact Adafruit variants using pinned manufacturer Eagle PCB files:

| Variant | Pinned source | Result |
| --- | --- | --- |
| Adafruit AHT20 Temperature and Humidity Sensor | `Adafruit-AHT20-PCB` revision `6188da253330968dfac1ca1ff0389cd8942c50bb` | 12/12 displayed terminals mapped; 4 header positions geometrically matched and 8 port contacts remain explicitly location-unverified |
| Adafruit DS3231 STEMMA QT | `Adafruit-DS3231-PCB` revision `1d60495b54bd6ff8fa4d5acca7a6e1c1a317cfe1` | 16/16 mapped; 8 header positions matched and 8 port contacts remain explicitly location-unverified |
| Adafruit ESP32-S3 Reverse TFT Feather | `Adafruit-ESP32-S3-Reverse-TFT-Feather-PCB` revision `633459d74623227a18f7c4b1594db0840ba5592d` | 34/34 mapped; 28 header positions matched and 6 port contacts remain explicitly location-unverified |
| Adafruit INA219 | `Adafruit-INA219-Current-Sensor-PCB` revision `f7ef6a540648572549d64ff2b9b1932f17173e40` | 16/16 mapped; 6 header positions matched and 10 port contacts remain explicitly location-unverified |
| Adafruit PCF8523 STEMMA QT | `Adafruit-PCF8523-PCB` revision `4ec7e14d667a2d075430da0980c35c4f049e860b` | 13/13 mapped; 5 header positions matched and 8 port contacts remain explicitly location-unverified |

## Verification

- Source replay: `node --test tools/five-board-mapping.test.cjs` — 5/5 passed. Each map was checked against the local pinned `.brd` source, exact net names, unique connector IDs and source revision hash.
- Browser acceptance: `$env:CIRCUITMIND_EVIDENCE_DIR='.review/five-board-mapping'; node tools/browser-five-board-mapping.cjs` — passed. All five boards were searched, placed, inspected, saved, reloaded and found again with zero page errors.
- The browser report is retained in the ignored `.review/five-board-mapping/report.json` directory; the committed mapping definitions and tests are the reproducible evidence.

This batch does not promote the five boards to fully verified electrical profiles because the source records intentionally distinguish header pad position proof from port-net matches whose physical side/location is not independently proven. Their electrical guide fields and unknown limits remain visible and conservative in CircuitGuard.
