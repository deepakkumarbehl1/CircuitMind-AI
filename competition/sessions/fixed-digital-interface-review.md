# Fixed digital interface limits

The pinned VL53L0X PCB connects its GPIO header directly to U1:7. [ST's absolute maximum table](https://www.st.com/resource/en/datasheet/vl53l0x.pdf#page=19) lists −0.5 to 3.6 V for GPIO1 and the other digital pins. XSHUT has a series diode and the I²C pins have level-shifting transistors, so these paths are excluded from direct checks.

The ADS1115 PCB directly connects ALERT, ADDR, SDA and SCL to U1. [TI's absolute maximum table](https://www.ti.com/lit/ds/symlink/ads1115.pdf#page=4) lists −0.3 to 5.5 V for these pins. FB2 separates the external ground from the die ground, so findings use a rail estimate and require review.

The importer checks each signal net and ground path against the pinned PCB. CircuitGuard requires a common voltage reference and reports unknown values when it cannot establish one. Absolute limits do not establish logic compatibility, safe current or correct output direction.

[Chrome evidence](../verification/visual-usability/vl53l0x-fixed-interface/report.json) records a physical connection, an excessive voltage finding, correction and reload.
