# Practical Component Coverage Matrix

Generated from the committed registry after content-based local expansion (`dead283`). Counts are
deduplicated by component identity across core, Adafruit, KiCad and imported records. Category matches
use names, source paths and recorded properties as an audit aid; they are not a substitute for exact
manufacturer classification.

## Registry shape

| Record class | Unique records | Interpretation |
| --- | ---: | --- |
| All source records | 10,126 | Includes provenance-preserving duplicate source records |
| Deduplicated variants | 8,732 | Search/Studio variant count |
| Fritzing physical definitions | 3,180 | Physical artwork and terminals from FZP/FZPZ |
| KiCad footprints | 5,552 | Package artwork generated from footprint pads; not complete modules |
| Schematic symbols detected | 0 | Symbols are not imported as interactive physical components |

## Coverage matrix

The `FZP` and `KiCad` columns show the composition of each indicative category. A category can overlap
another category because a board may be both a sensor and a communication module.

| Practical category | Unique | FZP physical | KiCad footprints | Assessment |
| --- | ---: | ---: | ---: | --- |
| Basic passives | 2,031 | 142 | 1,889 | Broad package coverage; verify values and ratings from datasheets |
| Semiconductors, logic, amplifiers and timers | 960 | 344 | 616 | Broad device/package coverage; bare ICs are not complete modules |
| Breadboards/prototyping | 786 | 786 | 0 | Strong Fritzing physical coverage |
| Connectors and wiring accessories | 483 | 363 | 120 | Useful coverage; exact mechanical variants remain mixed |
| Switches, relays and buttons | 195 | 195 | 0 | Physical coverage present |
| Power converters, regulators, chargers and protection | 375 | 286 | 89 | Modules are present, but BMS/charger/protection subtype verification is incomplete |
| Motors and actuators | 80 | 80 | 0 | Practical motor-driver/servo examples present; motor breadth remains limited |
| Sensors and instrumentation | 336 | 334 | 2 | Good module coverage; source-backed electrical profiles are not attached globally |
| Displays and indicators | 708 | 414 | 294 | Broad display/LED coverage; exact interface variants need profile validation |
| Audio | 324 | 280 | 44 | Modules and ICs are mixed; complete audio-chain coverage is not proven |
| Cameras and imaging | 14 | 14 | 0 | Clear gap for common camera/module families |
| Communications and interfaces | 328 | 300 | 28 | Bluetooth, Ethernet, serial, GPS and related records present; driver support is separate |
| Storage and memory | 57 | 57 | 0 | Present but comparatively narrow |
| Microcontrollers and development boards | 406 | 404 | 2 | Arduino/ESP/RP and board variants present; exact firmware adapter coverage is separate |
| Robotics modules | 83 | 83 | 0 | Motor/servo/robotics records present; chassis, actuator and complete robot kits remain sparse |

## Remaining gaps and classification limits

- No schematic symbols were imported as physical components. KiCad symbol-only records must remain
  separate from placement-eligible parts.
- KiCad footprint records have valid pad geometry and generated package artwork, but they are not
  counted as complete commercial modules or electrically verified components.
- The current registry reports zero source-backed electrical profiles for these legacy tuples. Voltage,
  current, logic thresholds, thermal limits, protection requirements and supporting parts therefore
  remain Unknown until exact-variant datasheet evidence is attached.
- The matrix does not claim firmware-driver support or validated simulation models. Those are separate
  contracts and require per-component adapter/model evidence.
- Common practical gaps requiring future supplied evidence include camera ecosystems, BMS boards,
  battery chargers, complete motor/servo kits, robotics chassis/actuators, storage modules and
  exact commercial power-converter variants.
- Category totals are not completeness claims: name-based matches can overcount adjacent concepts
  (for example an amplifier IC appearing in audio and semiconductor categories).

The authoritative per-source imported/rejected/duplicate counts remain in
`development/CONTENT_DISCOVERY_EXPANSION_2026-12-18.md` and the ignored local report
`.review/physical/content-discovery-import-report.json`.
