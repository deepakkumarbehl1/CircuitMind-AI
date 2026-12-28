# Exact IC profile batch

This batch adds source-backed electrical reviews for three exact KiCad-derived package variants through the shared manufacturer-review path.

| Component | Exact variant | Source | Review scope |
| --- | --- | --- | --- |
| 74HC595D,118 | Nexperia SOIC-16_W3.90mm | [Nexperia 74HC/HCT595 datasheet](https://assets.nexperia.com/documents/data-sheet/74HC_HCT595.pdf) | QB–QH/QH', control pins, 2–6 V supply, ±35 mA output stress, package thermal/dissipation |
| TB6612FNG,C,8,EL | Toshiba LSSOP-24_W5.6mm | [Toshiba TB6612FNG datasheet](https://toshiba.semicon-storage.com/info/docget.jsp?did=10660&prodName=TB6612FNG) | AO/BO outputs, VM/VCC/grounds, 2.7–5.5 V logic, 2.5–13.5 V motor rail, current and thermal guidance |
| L293D | ST PDIP-16_W7.62mm | [ST L293D datasheet](https://www.st.com/content/ccc/resource/technical/document/datasheet/04/ac/22/f9/20/5d/43/a1/CD00000059.pdf/files/CD00000059.pdf/jcr:content/translations/en.CD00000059.pdf) | Enables, inputs/outputs, VS/VSS/grounds, 4.5–36 V motor rail, 600 mA/channel and thermal guidance |

The importer keeps package coordinates from the physical registry and validates pitch, row spacing, pin count and label order before the profile becomes `verified`. The TB6612 review uses the measured 7.15 mm row spacing of the imported LSSOP artwork; this is not a generic package assumption.

Verification:

- `node --test device-electrical-evidence.test.js` — 33/33 passed.
- `node tools/browser-exact-ic-batch.cjs` — three profiles opened in Circuit Studio, ten review checks per profile, screenshots generated, saved and reloaded with all three verified, zero page errors.
- Measured audit after this batch: 6,104 searchable records; 1,216 source-backed profiles; 145 fully verified profiles (137 devices, 8 boards); 1,071 partial; 4,888 unverified; 140 package pinout matches.

These figures are a current audit snapshot, not a claim that every library record has been electrically verified. The remaining unverified queue is intentionally preserved for later grouped source review.
