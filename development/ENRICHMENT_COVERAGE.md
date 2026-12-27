# Electrical enrichment coverage

> This legacy inventory snapshot is retained for historical traceability. The
> canonical current count is the runtime registry audit in
> `competition/verification/electrical-profile-coverage-2026-12-27/coverage.json`.

Inventory command: `node tools/enrichment-inventory.cjs`

Current local inventory:

- Interactive physical records: **2,316**
- Identified records with a part-number field: **1,173**
- Generic/schematic-only records counted separately: **0** in the inspected physical libraries
- Populated electrical profiles in the local registry (historical snapshot): **0**
- Current runtime source-backed profiles: **1,211 distinct variants**
- Current runtime fully reviewed profiles: **54**
- Current runtime partial source-backed profiles: **1,157**
- Profiles with supporting requirements: **0**
- Unresolved electrical conflicts: **0**
- Locally available manufacturer PDF documents discovered: **0**

Source-backed means at least one profile field has a traceable HTTPS datasheet
reference. Partial profiles do not provide complete electrical ratings and
unsupported fields remain unknown. The resumable PDF pipeline remains ready for
field-level extraction and records successful, rejected and resumed items
without inflating exact-variant counts.
