# Practical Physical-Component Gaps and Supply Sources

This is a follow-up to the category matrix and does not rerun completed archive imports. KiCad
footprints remain a separate representation; the requests below target Fritzing physical parts and
complete commercial modules.

## Current evidence

- The committed registry contains 8,732 deduplicated variants: 3,180 Fritzing physical definitions
  and 5,552 KiCad footprints.
- The latest local import inspected 13,806 candidates. It produced 5,551 net-new rows, 1,290
  rejected definitions and 6,968 duplicate identities.
- Rejection grouping: 1,150 invalid KiCad footprints; 59 invalid buses; 16 unsupported XML; 16
  missing/ambiguous Fritzing terminal mappings; 11 definitions with no physical pads; 10 complex
  graphics; 7 missing part metadata; 5 unsupported terminal geometries; 3 oversized entries.
- The Fritzing rejection report contains recoverable-looking commercial modules such as display
  FeatherWings, CAN/audio boards, ESP32/RP2040/RP2350 boards, FONA/cellular boards, chargers,
  camera boards, GPIO expanders, motor/robotics boards and instrumentation modules. They are not
  counted until their exact terminal mapping and artwork pass the existing parser.

## Priority physical gaps

| Priority | Gap to fill | Why it matters | Evidence needed |
| --- | --- | --- | --- |
| P0 | Battery chargers, BMS/protection boards and complete DC/DC modules | Practical power designs need actual modules, not regulator footprints | FZPZ/FZBZ with VCC/GND/IN/OUT terminals and upstream license |
| P0 | Common motor drivers, servos, stepper motors and robotics boards | Current robotics coverage is small and overlaps name heuristics | Complete module/actuator artwork, mapped power/control terminals and exact variant |
| P1 | Camera boards and common imaging modules | Only 14 indicative camera variants were found | Fritzing physical definitions with connector mappings |
| P1 | Communication modules | Bluetooth/Wi-Fi/GPS/LoRa/RS-485/CAN modules need practical board variants | Board-level FZPZ/FZBZ, not only bare transceiver footprints |
| P1 | Displays, audio and storage modules | Existing records mix ICs, packages and modules | Complete module definitions with interface and power pins |
| P2 | Beginner passives, switches, connectors and breadboards | Coverage exists but common values/mechanical variants are not exhaustively verified | Licensed physical definitions and exact dimensions/terminal labels |
| P2 | Controller/development-board variants | Boards exist, but exact firmware target and revision must be linked separately | Stable board identity, revision, pin map and source-backed firmware adapter |

## Official small collections to supply manually

These are official upstream repositories or their directly listed part-bin files. They are acquisition
links only; no permission is inferred beyond the upstream repository's own license/readme, and each
archive will remain license-qualified until imported metadata is inspected.

| Collection | Official source | Useful small download |
| --- | --- | --- |
| SparkFun Fritzing parts | https://github.com/sparkfun/Fritzing_Parts | Repository ZIP or selected `.fzpz` files under the repository |
| Seeed Studio Fritzing parts | https://github.com/Seeed-Studio/fritzing_parts | `seeed_fritzing_parts.fzbz` and selected XIAO/Grove `.fzpz` files |
| DFRobot Fritzing library | https://github.com/DFRobot/Fritzing-library | `DFRobot_fritzing_library.fzbz` or selected module `.fzpz` files |
| Adafruit Fritzing library | https://github.com/adafruit/Fritzing-Library | `Adafruit Feather.fzbz`, `Adafruit Batteries.fzbz`, `CircuitPlayground.fzbz` or selected parts |
| Fritzing community extra parts | https://github.com/OgreTransporter/fritzing-parts-extra | Selected module `.fzpz` files only, with upstream attribution checked |

Please supply only the smallest relevant archives or selected part files where possible. For each
supplied item, preserve its original LICENSE/README alongside the archive so redistribution terms can
be recorded exactly. Do not supply bare KiCad symbol/footprint repositories as substitutes for missing
physical modules.

## Acceptance for the next physical batch

An item counts as a net-new physical component only when it has exact identity/variant metadata,
source attribution and license state, paired physical artwork, validated terminal coordinates and no
duplicate identity in the existing registry. Bare ICs, schematic symbols, PCB footprints and supplier
references remain separately reported. Electrical profiles, firmware support and simulation models
remain Unknown until independently documented; artwork alone does not establish them.
