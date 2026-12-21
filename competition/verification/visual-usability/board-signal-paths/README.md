# Board signal paths and regulator capacitors

The pinned BME280 and VL53L0X PCB files contain two BSS138 footprint paths each. The source replay traces the external signal, sensor-side pads, gate rail and pull-up resistors on both sides. These are PCB connections. The exact fitted transistor manufacturer, timing and signal loading remain unverified.

The same replay traces the regulator output capacitors to ground. The [MIC5225 datasheet, section 4.3](https://ww1.microchip.com/downloads/aemDocuments/documents/APID/ProductDocuments/DataSheets/MIC5225-Ultra-Low-Quiescent-Current-150mA-MicroCap-Low-Dropout-Regulator-DS20006683.pdf#page=9) gives 1 µF or greater for stability and discusses low ESR. Its introduction also describes a 2.2 µF application. Nominal PCB values do not establish effective capacitance, ESR or voltage rating.

CircuitGuard reviews external signal-to-rail and signal-to-signal shorts, and missing or insufficient nominal regulator output capacitance. Run `node tools/build-board-power-paths.cjs`, `node --test regulator-evidence.test.js` and `node tools/browser-board-signal-paths.cjs`. The [browser report](report.json) and [screenshot](review.png) record physical wiring and separate findings after placement.
