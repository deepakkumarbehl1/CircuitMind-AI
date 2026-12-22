# Instrumentation amplifier device review

Reviewed Analog Devices AD620ANZ (Rev H) and AD623ANZ (Rev G), exact A-grade PDIP-8 variants. The source documents are linked by field in the inspector. The generated DIP projections have eight mapped terminals at 2.54 mm pitch and 7.62 mm row spacing; these are package projections, not photographs or assembled-board certification.

- [AD620](https://www.analog.com/media/en/technical-documentation/data-sheets/AD620.pdf) specifies dual supplies of ±2.3 V to ±18 V and a 49.4 kΩ gain constant.
- [AD623](https://www.analog.com/media/en/technical-documentation/data-sheets/AD623.pdf) specifies 2.7–12 V single supply or ±2.5–6 V dual supply and a 100 kΩ gain constant. The difference between rails alone does not establish valid dual-supply operation.

Both profiles retain unknown input common-mode/output headroom, loading and cooling. CircuitGuard checks supply voltage difference and absolute limits from actual entered or connected voltages. Gain selection and reference wiring require application review.

Focused device tests, manufacturer projection replay and Chrome acceptance passed. The browser wired both supply terminals, detected excessive voltage, cleared the finding after correction and restored the project after reload. Screenshots and reports are in `competition/verification/visual-usability/AD620ANZ-instrumentation` and `AD623ANZ-instrumentation`.
