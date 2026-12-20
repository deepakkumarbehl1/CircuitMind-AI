# Source-backed practical profile enrichment

This isolated checkpoint adds three exact commercial-module profiles to the existing electrical-profile bridge. Profiles attach by the imported variant identity; they do not promote every searchable component to electrically verified status.

| Exact imported variant | Profile | Evidence |
|---|---|---|
| Adafruit DRV8833 breakout (`adafruit_b1b54e5f6895d87deb7c46483fddee77_7`) | Motor/stepper dual H-bridge, 2.7–10.8 V motor/logic supply, source-backed current guidance and integrated inductive-load protection | [Adafruit DRV8833 guide](https://learn.adafruit.com/adafruit-drv8833-dc-stepper-motor-driver-breakout-board) |
| SparkFun ROB-14451 TB6612FNG v1.1 (`14451_14450_sfe_motor_driver-dual_TB6612FNG_v11_a9fe8c0da826b571b6170fd748e9b43b_1`) | Dual H-bridge, VCC 2.7–5.5 V, VM up to 15 V, PWM/STBY requirements and board decoupling | [SparkFun ROB-14451](https://www.sparkfun.com/sparkfun-motor-driver-dual-tb6612fng-1a.html) |
| Adafruit BQ24074 charger breakout (`adafruit_54b7c7a1cacd597f30ab648b8b355876_1`) | USB/DC/solar charger and load sharing, 5–10 V USB/DC or 6–10 V solar input, single-cell Li-ion/LiPo constraint | [Adafruit BQ24074 guide](https://learn.adafruit.com/adafruit-bq24074-universal-usb-dc-solar-charger-breakout) |

## Verification

`node --test electrical-profiles.test.js electrical-bridge.test.js electrical-enrichment.test.js` passed 9/9 on 2026-12-19. The profile test also checks that the TB6612 key exists in `imported-library.js`, preventing a profile from silently attaching to a typo or a different hardware variant.

The registry audit reports 10,126 source definitions, 8,732 unique component variants and 3 electrically documented definitions. Physical, firmware and simulation counts remain separate; these additions do not claim firmware drivers, numerical models or physical hardware validation.

MP1584, TP4056, INMP441, OV5647 and N20 remain unprofiled where the available evidence described a bare IC, generic module family, incomplete module identity or insufficient exact terminal/specification provenance. Their manufacturer/source links remain tracked in the practical gaps document rather than receiving guessed ratings.
