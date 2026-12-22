# ADS1115 breakout analog interface review

The pinned Adafruit PCB connects JP1:1–4 directly to ADS1115IDGST AIN3–AIN0. FB1 and FB2 sit in the supply and return paths. The source replay checks both bead connections and each analog pad mapping before generating the limits.

[TI's ADS1115 datasheet](https://www.ti.com/lit/ds/symlink/ads1115.pdf#page=4) gives absolute analog input limits of GND − 0.3 V and VDD + 0.3 V. Its [recommended operating conditions](https://www.ti.com/lit/ds/symlink/ads1115.pdf#page=5) specify GND to VDD. CircuitGuard distinguishes the two ranges. External rail potentials are estimates of die rails because ferrite drops are not measured. Findings based on them require review. The selected gain and differential full-scale range do not override the pin voltage limits.

The focused test covers normal, boundary, operating-range, absolute-limit and unknown-reference cases. [Chrome evidence](../verification/visual-usability/ads1115-interface/report.json) records physical wiring, detection, correction and reload. This does not verify transient behavior, input current, the selected gain or the complete assembled board.
