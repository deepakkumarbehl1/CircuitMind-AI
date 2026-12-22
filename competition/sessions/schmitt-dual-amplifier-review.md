# Schmitt NAND and dual amplifier review

[TI CD4093BE](https://www.ti.com/lit/ds/symlink/cd4093b.pdf) is bound to its exact DIP-14 record. The profile distinguishes the Schmitt action from ordinary NAND behavior. CircuitGuard checks input rail limits and reports unknown switching thresholds when no verified threshold point is available. The 100 mW figure applies per output transistor.

[onsemi LM358AN and LM358N](https://www.onsemi.com/download/data-sheet/pdf/lm358a-d.pdf) have separate exact identities and share the documented DIP pinout. The [case 626 thermal reference](https://www.onsemi.com/download/data-sheet/pdf/lm358-d.pdf#page=3) gives 161 °C/W on the reference board. Actual cooling and output loading remain application dependent. Common-mode checks use the documented 30 V test point.

The focused topology test, package replay and [Chrome inspector/reload](../verification/visual-usability/logic-amp-review/report.json) passed. The registry summary now reports 41 verified device profiles, 66 partial profiles and 5,997 unverified records. No complete board profile is verified.
