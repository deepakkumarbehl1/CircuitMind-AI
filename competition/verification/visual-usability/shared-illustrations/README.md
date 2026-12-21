# Shared source drawing recovery

The production registry now displays 195 previously quarantined records using the drawing explicitly referenced by their pinned Fritzing source. Their artwork is shared across identities, so the library and inspector label it **Shared source drawing · verify physical board and pinout**. This is a provisional visual aid. It does not certify the manufacturer's physical board or electrical limits.

The generated manifest binds each record to its exact variant, artwork SHA-256 and source pin signature. The build checks asset hashes and the pinned source comparison index. Changed identities or pin signatures cannot use the entry. Electrical profiles remain excluded for these shared drawings.

| Check | Before | After |
| --- | ---: | ---: |
| Searchable physical records | 6,104 | 6,104 |
| Records with a loadable image | 5,674 | 5,869 |
| Labelled artwork fallbacks | 430 | 235 |
| Source pin agreements | 5,579 | 5,774 |
| Records without indexed pin agreement | 525 | 330 |
| Partial electrical profiles | 32 | 32 |

The 195 recovered records use 82 distinct source artworks. They comprise 36 complete-module classifications, 40 bare ICs, 111 discrete components and 8 other physical components. A source drawing match establishes agreement with the source definition only. The [pin audit](pin-agreement/source-pin-browser.json) and [image audit](render-audit/report.json) retain separate per-record evidence. The image audit decoded all 3,635 distinct displayed images.

The [browser journey](browser.json) wired and reopened representative modules, physical components, discretes and bare ICs with real mouse input. Screenshots show the shared-drawing warning. The [regression log](node-test.log) records 433 passing tests. The [gate log](acceptance-gates.log) records the focused checks.

Reproduce with `node tools/build-shared-source-illustrations.cjs` and `node tools/browser-shared-illustrations.cjs`. Browser scripts require Chrome and Playwright. Set `CIRCUITMIND_EVIDENCE_DIR` to a disposable directory when rerunning browser audits.

Manufacturer-position verification remains limited to the separately documented boards. A complete manufacturer-verified library and comprehensive active-module simulation remain open.
