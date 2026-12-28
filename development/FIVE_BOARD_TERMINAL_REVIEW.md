# Five pinned board terminal review

The five exact variants in `tools/five-board-mapping.test.cjs` have complete one-to-one source-to-terminal **net** mappings. Every mapped PCB file passes its pinned SHA-256 check. The header positions below also match the source drawing. Smaller QT and battery contacts are on different physical faces or illustrations; the existing Fritzing coordinates do not establish their assembled-board positions. They remain `port-net-matched-location-unverified` in `board-pin-evidence.js`.

| Board | Mapped terminals | Position matched | Net matched, position unverified |
| --- | ---: | ---: | ---: |
| AHT20 | 12 | 4 | 8 |
| DS3231 STEMMA QT | 16 | 8 | 8 |
| ESP32-S3 Reverse TFT Feather | 34 | 28 | 6 |
| INA219 | 16 | 6 | 10 |
| PCF8523 STEMMA QT | 13 | 5 | 8 |

The maps and pinned `.brd` files are in `competition/verification/visual-usability/board-sources/`. Run `node --test tools/five-board-mapping.test.cjs` to replay all five; the latest run passed 5/5. Run `node tools/browser-five-board-mapping.cjs` for an isolated Chrome journey covering exact-variant search, placement, pin-evidence status, save and reload for all five boards. That browser journey passed with zero page errors and recorded 91 mapped terminals: 51 matching physical header positions and 40 source-net-matched port terminals whose assembled positions remain unverified. The local machine report is `.review/five-board-mapping/report.json`.

The pinned PCB files prove which PCB pad and net each displayed terminal represents. They do not prove where a connector's accessible mating contact appears in the existing Fritzing illustration. An exact manufacturer mechanical drawing, measured source or a PCB-view rendering tied to those pad coordinates is required before promoting those 40 positions. These five electrical profiles remain partial until that geometry and the remaining electrical review checks are complete.
