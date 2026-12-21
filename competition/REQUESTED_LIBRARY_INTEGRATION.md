# Requested component libraries

The eight requested collections were inspected. Five added records in this work. MatsRobot yielded no new identities. DFRobot and e-radionica await clear redistribution terms.

| Collection | Pinned revision or archive | Result |
| --- | --- | --- |
| [Seeed Fritzing](https://github.com/Seeed-Studio/fritzing_parts) | SHA-256 `28009341d78bd5f3851bb42accb265381bf77e16015a5793283c9c2050da8300` | 78 candidates, 7 added, 62 duplicates, 9 rejected. CC BY-SA 4.0. |
| [DFRobot Fritzing](https://github.com/DFRobot/Fritzing-library) | `2ccdf815b9f27a18691d0466167e074001b76391` | Reviewed, 0 added. No explicit redistribution license found in the inspected archive. |
| [e-radionica](https://github.com/solderedelectronics/e-radionica.com-fritzing-library-parts-) | `8a01be089b45803b98b64f6357666bec6e69e493` | Reviewed, 0 added. README says open-source and requests attribution but gives no specific license terms. |
| [GreenShoeGarage](https://github.com/GreenShoeGarage/Fritzing-Parts-Modern-Arduino-Boards) | `65e4695c74728fb2cd41ecfc7ce55f5aea28b849` | 8 candidates, 6 added, 1 duplicate, 1 rejected. Part assets CC BY-SA 3.0. |
| [OgreTransporter](https://github.com/OgreTransporter/fritzing-parts-extra) | `d2b6cd12f8b231a97ab975f715358e4212efd0df` | 8 candidates, 4 added, 4 duplicates. GPLv3 source and license retained in `third_party/ogretransporter`. |
| [MatsRobot](https://github.com/MatsRobot/Fritzing_Part_Catalogue) | `9e02881669420e177a9a0958e5f01fc75f609154` | 15 candidates, 0 added, 14 duplicates, 1 rejected. MIT. |
| [Wokwi Elements](https://github.com/wokwi/wokwi-elements) | `34a216f66ec3b862c57e52d2232a9e39b108a4c7` | 51 element candidates, 46 imported illustrations, 5 rejected for invalid coordinates or empty viewport. MIT. |
| [SparkFun KiCad](https://github.com/sparkfun/SparkFun-KiCad-Libraries) | `07c18b5615d41bbc062f542906ab9c5d959cd9ce` | 808 symbols, 644 footprint entries, 669 mapped definitions, 139 rejected. CC BY 4.0. Generated footprint views retain pin numbers, functions and repeated physical pads. |

The supplied SparkFun Fritzing collection was also reprocessed, adding seven definitions from 489 candidates, with 450 duplicates and 32 rejected. These seven and Seeed's seven were already included in the starting audit count.

The imported KiCad definitions are physical package projections, including some board footprints. They do not establish complete assembled-module artwork. Wokwi snapshots use the source element's default visual and pin coordinates. Neither source provides manufacturer certification of every pin or operating limit. An imported definition is not necessarily a unique commercial SKU.

The import reports under `verification/visual-usability/imports` retain rejected entries and reasons. A repeat import reports zero *new* additions for already imported Wokwi and SparkFun records. Their initial additions were 46 and 669 respectively.

## Reproduction

Use the pinned archives from the linked repositories. The importers check archive hashes before using them. The Seeed archive hash identifies the previously supplied archive, whose Git commit was not recorded.

- `node tools/import-reviewed-collection.cjs <archive.zip> --apply` for reviewed Fritzing archives
- `node tools/export-wokwi-visuals.cjs <archive.zip> --apply` for Wokwi snapshots
- `node tools/import-sparkfun-kicad.cjs <archive.zip> --apply` for SparkFun symbol-to-footprint mapping

Install the pinned development dependencies with `npm ci` and provide Chrome or set `CHROME_PATH` for Wokwi rendering. The Wokwi build renders reviewed, hash-pinned source in a browser with network requests blocked. The application ships the resulting assets and does not execute Wokwi code.

## Additional libraries found in the local review archives

| Collection | Archive SHA-256 | Result |
| --- | --- | --- |
| [Alternate KiCad Library](https://github.com/DawidCislo/Alternate-KiCad-Library) | `97859d0942c4343f89b79a7e9d95bf36de4d23e83ac5b11550f5078102f12cff` | Reprojected 5,550 legacy footprint records from actual pad and supported outline geometry. These remain templates, not identified devices. CC BY-SA 4.0 with KiCad exception. |
| [Digi-Key KiCad](https://github.com/Digi-Key/digikey-kicad-library) | `31b3380aa1a57d91d117fdf91db169465755bcf1679b81400a7a120c6d016c77` | 2,150 symbols, 2,126 mapped, 24 rejected. CC BY-SA 4.0 with KiCad exception. |
| [Digi-Key Partner KiCad](https://github.com/Digi-Key/digikey-partner-kicad-library) | `8522df923421be3c077b42e3650c023d1ccc82bc5ce13bbf6b525554bada43d4` | 135 symbols, 45 mapped, 90 rejected. CC BY-SA 4.0 with KiCad exception. |

Digi-Key mappings use the assigned local footprint and require matching symbol and physical pad numbers. A module footprint is a generated PCB view and does not establish exact assembled-board artwork. The 100 module footprint candidates are classified from the footprint name. Original symbol pin names and electrical types are retained when provided. Missing names appear as numbered pins.

The source license notices are in `third_party/alternate-kicad`, `third_party/digikey-kicad` and `third_party/digikey-partner-kicad`. Detailed Digi-Key rejection reports are in `verification/visual-usability/imports`. The source archives are identified by content hash because their Git commits were not recorded.

To reproduce with the corresponding pinned archives

- `node tools/reproject-alternate-kicad.cjs <archive.zip> --apply` for the existing footprint records
- `node tools/import-digikey-kicad.cjs <archive.zip> primary --apply`
- `node tools/import-digikey-kicad.cjs <archive.zip> partner --apply`
