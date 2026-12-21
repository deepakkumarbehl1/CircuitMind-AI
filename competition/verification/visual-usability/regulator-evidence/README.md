# Regulator evidence

The pinned Adafruit BME280 and VL53L0X PCB paths identify MIC5225 regulators and their external input, output and ground terminals. The generated profiles bind those paths to [Microchip's MIC5225 datasheet](https://ww1.microchip.com/downloads/aemDocuments/documents/APID/ProductDocuments/DataSheets/MIC5225-Ultra-Low-Quiescent-Current-150mA-MicroCap-Low-Dropout-Regulator-DS20006683.pdf). The board input guidance remains separate from the regulator IC's wider range.

CircuitGuard checks the documented input range, declared regulator output current, and the 150 mA dropout point. With explicit current, measured wired voltages, ambient temperature and an effective thermal resistance with conditions, it estimates junction temperature using the manufacturer's dissipation equation. Reference θJA is not a measured board value. Missing conditions do not establish thermal safety. External output loads and total internal regulator current are distinct.

Run `node tools/build-board-power-paths.cjs`, `node --test regulator-evidence.test.js` and `node tools/browser-regulator-evidence.cjs`. The [browser report](report.json) and [review screenshot](review.png) show actual wiring, a thermal review and project reload. Full board electrical verification remains open.
