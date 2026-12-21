# Physical artwork recovery and verification

The pinned Adafruit Fritzing archive was replayed locally. Of 1,543 candidate definitions, 1,427 matched existing identities, 93 were rejected, and 23 had unmatched identities. Twelve were selected for import. Seven had the same normalized name as an existing record and need variant comparison; four were decorative characters. See `manifest.json` and `source-replay.json` for the selection and rejection details.

The additions are two DotStar strip variants and ten battery variants. The graphics are source-backed illustrations. Their terminals follow the Fritzing drawings and have not been independently checked against manufacturer PCB drawings or connector polarity. They do not add verified electrical profiles or simulation models. The normal Circuit Studio renderer and wiring engine load them.

`browser.json` records real mouse connections to all 36 terminals of the 12 additions. Each connection was undone before testing the next terminal. The two screenshots show actual placed artwork. `registry-audit.json` covers search, geometry and asset integrity across the registry. This structural audit does not establish manufacturer pinout accuracy or physical mouse coverage for every record.

Reproduce the import with the checksum-pinned archive at `.review/physical/adafruit.zip` and `node tools/import-reviewed-physical.cjs .review/physical/adafruit.zip`. Run `node tools/browser-reviewed-physical.cjs` for the pointer test and `node tools/audit-studio-registry.cjs <report.json>` for the registry audit. The original upstream repository and revision are in `manifest.json`; the upstream license is retained in `third_party/adafruit-fritzing/`.
