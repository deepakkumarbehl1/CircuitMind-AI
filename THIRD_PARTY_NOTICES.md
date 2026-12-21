# Third-party notices and attribution

This document records evidenced provenance only. Fritzing, Adafruit and SparkFun parts carry their recorded CC BY-SA obligations; KiCad-derived material carries its applicable CC BY-SA 4.0/design-exception notice; PDF.js and npm notices must accompany the shipped versions. See [`competition/THIRD_PARTY_LICENSE_INVENTORY.md`](competition/THIRD_PARTY_LICENSE_INVENTORY.md) for source-level status.

The identified Seeed archive below has a documented license. DFRobot, mixed community definitions and any separate DigiKey Fritzing assets remain unresolved. No project-wide CircuitMind license has been selected. No permission is inferred from repository availability.
# Physical library additions

SparkFun Fritzing Parts artwork and definitions are attributed to
https://github.com/sparkfun/Fritzing_Parts under CC BY-SA 4.0
https://creativecommons.org/licenses/by-sa/4.0/ as described in the
collection's License.md. The importer normalizes SVG markup and extracts
terminal coordinates. The supplied archive SHA-256 is
ADA9888BB0914AC099547A36204875F0CC2AE731F12DD0CFBB4166B095690165.

Seeed Studio Fritzing Parts are attributed to
https://github.com/Seeed-Studio/fritzing_parts under CC BY-SA 4.0
https://creativecommons.org/licenses/by-sa/4.0/ as described in the
collection's README. The importer normalizes SVG markup and extracts
terminal coordinates. The supplied archive SHA-256 is
28009341D78BD5F3851BB42ACCB265381BF77E16015A5793283C9C2050DA8300.

The XL6009 Flying Fish SVG is a local illustration. Its terminal positions
are provisional and require verification against the actual board.

## Additional reviewed collections

- [GreenShoeGarage Arduino Fritzing parts](https://github.com/GreenShoeGarage/Fritzing-Parts-Modern-Arduino-Boards/tree/65e4695c74728fb2cd41ecfc7ce55f5aea28b849) declares part assets CC BY-SA 3.0. Imported SVGs are normalized and terminal mappings extracted. [License](https://creativecommons.org/licenses/by-sa/3.0/).
- [OgreTransporter Fritzing parts](https://github.com/OgreTransporter/fritzing-parts-extra/tree/d2b6cd12f8b231a97ab975f715358e4212efd0df) includes GPL version 3. The original corresponding source archive and license are in `third_party/ogretransporter/`. Imported SVGs are normalized and terminal mappings extracted.
- [Wokwi Elements](https://github.com/wokwi/wokwi-elements/tree/34a216f66ec3b862c57e52d2232a9e39b108a4c7) is MIT, copyright 2020 Uri Shaked. Its license is in `third_party/wokwi-elements/LICENSE`. The generated SVG snapshots are sanitized source illustrations, not photographs or manufacturer-approved pinouts.
- [SparkFun KiCad Libraries](https://github.com/sparkfun/SparkFun-KiCad-Libraries/tree/07c18b5615d41bbc062f542906ab9c5d959cd9ce) declares CC BY 4.0. [License](https://creativecommons.org/licenses/by/4.0/). The importer projects footprint pads and supported outlines into SVG and associates symbol pin functions. These are generated package views, not complete module artwork.

DFRobot and e-radionica were reviewed but are not redistributed. The inspected DFRobot archive contained no explicit license grant, and e-radionica's README says open-source without specifying license terms. Obtain clarification of redistribution terms before shipping their assets. See the integration report for pinned revisions and import results.

The ESP32-P4-Function-EV-Board v1.5.2 J1 labels were checked against the [Espressif user guide](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32p4/esp32-p4-function-ev-board/user_guide.html). Espressif licenses documentation under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The local reference retains only the header labels and adds locked-state explanations. Its board illustration and terminal coordinates remain provisional.

- [Alternate KiCad Library](https://github.com/DawidCislo/Alternate-KiCad-Library) by Dawid Cisło and KiCad contributors is CC BY-SA 4.0 with the KiCad exception. The imported footprint projections are adaptations, distributed under the same license. Attribution and license documents are in `third_party/alternate-kicad/`. The source archive SHA-256 is `97859d0942c4343f89b79a7e9d95bf36de4d23e83ac5b11550f5078102f12cff`. Footprints are package geometry and do not establish a device's electrical pin functions.

- [Digi-Key KiCad Library](https://github.com/Digi-Key/digikey-kicad-library) and [Digi-Key Partner KiCad Library](https://github.com/Digi-Key/digikey-partner-kicad-library) are CC BY-SA 4.0 with the KiCad exception. Original notices and attribution are retained in `third_party/digikey-kicad/` and `third_party/digikey-partner-kicad/`. Generated physical projections retain source pin numbers and functions. Archive hashes and rejected mappings are recorded in `competition/REQUESTED_LIBRARY_INTEGRATION.md`.

- [Adafruit Fritzing Library](https://github.com/adafruit/Fritzing-Library/tree/177b43989c4e827ac2f1cb4581ed4ea3efc07ac6) is distributed under CC BY-SA 3.0. The original license is in `third_party/adafruit-fritzing/LICENSE`. Individual creator names are retained in the component records. SVGs are sanitized and normalized, and terminal coordinates are extracted from the source drawings. These adaptations retain CC BY-SA 3.0 terms. The drawings do not independently establish manufacturer pinout accuracy.
# Manufacturer PCB layout views

The generated `assets/components/pcb-*.svg` views are adaptations of the
Adafruit BME280, VL53L0X and ADS1115 Eagle board layouts. The original files,
revision identifiers, attribution and license texts are retained in
`competition/verification/visual-usability/board-sources/`. The per-board
map files identify the original source and license. The BME280 and VL53L0X
views are distributed under CC BY-SA 3.0. The ADS1115 source states that it is
in the public domain and supplies a disclaimer. The generated views omit some
layers and replace source pin captions with interactive terminal labels.
They are layout views, not photographs or fabrication files.
