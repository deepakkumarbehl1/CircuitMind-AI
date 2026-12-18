# Engineering capability matrix

This matrix consolidates existing acceptance evidence with the current isolated registry/profile checkpoint. It does not promote metadata into electrical, firmware or simulation support.

| Capability | Status | Current evidence and boundary |
|---|---|---|
| Physical registry/search/placement | Verified | 10,126 source records; 8,732 deduplicated variants; browser lifecycle evidence covers visible placement, terminals, wiring, rotation, undo/redo and reload. |
| Archive and directory ingestion | Verified | Bounded nested archive discovery, cache reuse and rejection reporting are covered by focused importer tests. |
| Physical artwork and terminal mappings | Verified for accepted records | Accepted definitions have artwork and mapped terminals; rejected definitions remain excluded rather than guessed. |
| Local exact-variant discovery/cache | Verified | Controlled local sources persist bounded discovery results and register each variant once. Live retrieval remains separate. |
| CircuitGuard/power-tree/electrical findings | Verified bounded engine | Existing acceptance covers source-aware voltage/power findings, unknown propagation and approval-gated corrections; global component electrical coverage is not claimed. |
| Source-backed electrical profiles | Improved, partial | 3 exact commercial modules now attach validated profiles; 8,732 searchable variants are not electrically verified by default. |
| Supporting-component recommendations | Verified where evidence exists | Existing Advisor/Mentor/BOM contracts expose requirements and unknowns; recommendations do not invent supplier stock or ratings. |
| GPIO, buses and multi-controller firmware | Verified/partial | Existing data-driven allocation and contract tests pass; target-specific external compilation evidence remains bounded by recorded platform results. |
| Datasheet intelligence | Verified bounded workflow | PDF/link evidence, exact-variant attachment, page provenance, reassessment and unknown/conflict handling are accepted; live retrieval/OCR remain limited. |
| Numerical simulation and virtual lab | Verified supported models | Existing DC/transient/digital and instrument acceptance passes; unsupported nonlinear models remain explicit. No physical hardware claim. |
| Firmware generation/compiler diagnostics | Partial but externally evidenced | Local generation, diagnostics and approved corrections are verified; external target coverage is recorded in acceptance gates and must not be inferred beyond those results. |
| Mentor/Advisor coordination | Verified local integration | Current project context, findings, BOM, troubleshooting and correction proposals flow through existing contracts. |
| Project persistence/documentation | Verified | Existing acceptance records persistence, save/reload and evidence-aware export behavior. |
| Performance/scalability | Verified measured baseline | Existing performance acceptance records indexed search, lazy loading, canvas interaction and large-registry behavior; 10k/25k synthetic scale remains a separate measurement task. |

## Separate counts

| Classification | Count/status |
|---|---:|
| Source records | 10,126 |
| Unique searchable variants | 8,732 |
| Fritzing physical definitions | 3,180 |
| KiCad footprint records | 5,552 |
| Schematic symbols | 0 detected as physical records |
| Electrically documented variants | 3 |
| Firmware-supported devices | Contract-specific; not inferred from registry membership |
| Validated simulation models | Model-specific; not inferred from registry membership |
