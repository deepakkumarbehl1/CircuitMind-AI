# Controller module supply evidence

The exact ESP32-C3-DevKitM-1, ESP32-C6-DevKitC-1 v1.2, and three documented ESP32-S3-DevKitC-1 v1.1 variants now carry source-linked 3V3 module-supply guidance. The board guides identify the 3V3/GND supply option. The module datasheets specify 3.0–3.6 V operating supply.

Sources are the [C3 module](https://documentation.espressif.com/esp32-c3-mini-1_datasheet_en.pdf), [C6 module](https://documentation.espressif.com/esp32-c6-wroom-1_wroom-1u_datasheet_en.pdf), [S3 module](https://documentation.espressif.com/esp32-s3-wroom-1_wroom-1u_datasheet_en.pdf), and their linked board guides in the inspector. Other variants are not inferred. Header positions are illustration-based, not measured PCB coordinates.

The wired check requires a common referenced return and declared operating voltage. It does not establish USB or 5V input tolerance, regulator output capacity, thermal limits, or complete board safety. The audit counts these reference controllers separately from the 6,104 physical-library records and their 35 partial profiles.

Run `node --test header-documentation.test.js` and `node tools/browser-controller-rails.cjs`. Chrome wired two boards, showed the 3.7 V review and verified reload. See [browser report](report.json), [screenshot](review.png), and [coverage](coverage.json).

The [verification queue](verification-queue.jsonl) records the outstanding evidence for every searchable physical-library record. It contains 6,069 unverified and 35 partial records, with zero fully verified. A missing exact PCB proof or electrical profile is a blocker to certification, not evidence of a bad component. Generate the queue with `node tools/audit-electrical-coverage.cjs` and set `CIRCUITMIND_EVIDENCE_DIR` to choose its output directory. The five reference controllers are reported separately in `coverage.json`.
