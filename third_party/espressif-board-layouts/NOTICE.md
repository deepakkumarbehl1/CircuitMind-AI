# Espressif board pin layouts

Source illustration by Espressif Systems (Shanghai) Co., Ltd.
From [esp-dev-kits at d9298299d2b666eea5f289dc397ee132b81fa8be](https://github.com/espressif/esp-dev-kits/blob/d9298299d2b666eea5f289dc397ee132b81fa8be/docs/_static/esp32-s3-devkitc-1/ESP32-S3_DevKitC-1_pinlayout_v1.1.jpg).
The repository supplies [CC BY-SA 4.0](https://github.com/espressif/esp-dev-kits/blob/d9298299d2b666eea5f289dc397ee132b81fa8be/LICENSE-CC-BY-SA).
The S3 source SHA-256 is `3237fd9183a10d686a5bdd2268e40fb6f5624526a85132e717b8ada8b5cbdf7b`.

CircuitMind crops and resizes the illustration for its canvas. The derived
PNG is distributed under CC BY-SA 4.0. Header centers are mapped from the
illustration, and are not measured PCB coordinates. The illustration shows
the v1.1 board family. Check the actual module and revision before wiring.

The [official board guide](https://documentation.espressif.com/esp-dev-kits/en/latest/esp32s3/esp32-s3-devkitc-1/user_guide_v1.1.html)
provides the J1 and J3 pin names and functions.

The same pinned repository also supplies the
[C3 layout](https://github.com/espressif/esp-dev-kits/blob/d9298299d2b666eea5f289dc397ee132b81fa8be/docs/_static/esp32-c3-devkitm-1/esp32-c3-devkitm-1-v1-pinout.png)
and [C6 v1.2 layout](https://github.com/espressif/esp-dev-kits/blob/d9298299d2b666eea5f289dc397ee132b81fa8be/docs/_static/esp32-c6-devkitc-1/esp32-c6-devkitc-1-pin-layout.png).
Their SHA-256 values and crop coordinates are recorded in
`board-art-layouts.js`. Run `node tools/build-espressif-layout.cjs` after
`npm ci` to reproduce the three derived PNGs. See the
[C3 guide](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c3/esp32-c3-devkitm-1/user_guide.html)
and [C6 guide](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c6/esp32-c6-devkitc-1/user_guide.html).
