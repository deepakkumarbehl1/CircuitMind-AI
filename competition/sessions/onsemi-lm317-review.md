# onsemi LM317 regulator review

The LM317T and LM317TG records are bound to their exact order codes, generated TO-220 asset and terminal signature. [KA317/D Rev 2](https://www.onsemi.com/pdf/datasheet/lm317t-d.pdf) and [LM317/D Rev 17](https://www.onsemi.com/pub/Collateral/LM317-D.PDF) specify adjust, output and input on pins 1–3. Their reference thermal metrics differ: 80 and 65 °C/W junction-to-ambient respectively, with 5 °C/W junction-to-case. Actual cooling remains application dependent.

CircuitGuard uses the onsemi 3 V characterized input-to-output headroom and 1.2–1.3 V reference range. Current depends on differential voltage and dissipation. The reviewed device profiles do not certify assembled circuits.

Focused topology tests, package projection replay and [Chrome inspector and reload](../verification/visual-usability/onsemi-regulator/report.json) passed. The registry summary now reports 37 verified device profiles, 66 partial and 6,001 unverified across 6,104 searchable records. No complete board profile is verified.
