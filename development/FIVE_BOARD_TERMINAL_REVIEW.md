# Five pinned board terminal review

The five exact variants in `tools/five-board-mapping.test.cjs` have complete one-to-one source-to-terminal **net** mappings. Every mapped PCB file passes its pinned SHA-256 check. The header positions below also match the source drawing. Smaller QT and battery contacts are on different physical faces or illustrations; the existing Fritzing coordinates do not establish their assembled-board positions. They remain `port-net-matched-location-unverified` in `board-pin-evidence.js`.

| Board | Mapped terminals | Position matched | Net matched, position unverified |
| --- | ---: | ---: | ---: |
| AHT20 | 12 | 4 | 8 |
| DS3231 STEMMA QT | 16 | 8 | 8 |
| ESP32-S3 Reverse TFT Feather | 34 | 28 | 6 |
| INA219 | 16 | 6 | 10 |
| PCF8523 STEMMA QT | 13 | 5 | 8 |

The maps and pinned `.brd` files are in `competition/verification/visual-usability/board-sources/`. Run `node --test tools/five-board-mapping.test.cjs` to replay all five. The browser electrical expansion check places and reloads source-backed profiles but does not establish the missing assembled-board positions. These five electrical profiles remain partial until an exact manufacturer mechanical drawing or equivalent measured source resolves each contact position, alongside the remaining electrical review checks.
