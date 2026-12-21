# Shared adapter artwork follow-up

The source Fritzing SO08 drawing depicts a generic adapter. Its markings were checked against a source template and its terminal coordinates compared by connector ID. Thirty-five records match that source drawing and geometry. The Studio labels them as shared adapter views requiring pinout verification. They are not exact assembled modules or verified chip packages.

The source hash and markings are checked by `node tools/build-package-art-evidence.cjs`. The browser test also places an Arduino Nano and verifies the revision warning. The browser test places ACS712, verifies the actual artwork loads and checks that no electrical profile is inferred. Thin terminal rings preserve the source pin numbers.

Four Arduino Nano/Pro Mini variants also recover source board artwork after their printed identity matches the source name. The drawings are shared across variants, so voltage and revision are not visually verified. The remaining 377 ambiguous artwork records stay quarantined. The current registry has 6,092 default records, including 35 shared adapter views. Six partial electrical profiles remain. Manufacturer-level verification and the requested 10,000 fully verified modules remain open.

[Browser screenshot and registry results](../verification/visual-usability/package-art/) preserve the latest evidence. Browser placement is sampled and does not certify all physical pinouts.
