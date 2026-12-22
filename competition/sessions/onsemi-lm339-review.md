# onsemi LM339N review

The [legacy manufacturer document](https://www.onsemi.com/download/data-sheet/pdf/lm339a-d.pdf) identifies LM339N in 14-DIP, its 14 pin functions, the 2–36 V supply feature range and 0–70 °C ambient grade. The absolute supply limit is 36 V. The generated package projection matches nominal DIP pitch and row spacing.

The document lists 570 mW absolute dissipation without a derating curve. CircuitGuard flags declared power above this value and does not infer safe power at elevated temperature. Common-mode checks use the documented 30 V characterization point. Other supply conditions remain unknown. This device profile does not certify an assembled circuit.

[Chrome inspector and reload](../verification/visual-usability/onsemi-lm339/report.json), focused topology and package projection tests passed. The registry summary reports 38 verified devices, 66 partial profiles and 6,000 unverified records. No complete board profile is verified.
