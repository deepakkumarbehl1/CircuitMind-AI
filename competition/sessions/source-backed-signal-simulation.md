# Source-backed signal and passive simulation follow-up

The production Simulation Lab now includes an ideal pulse-echo timing test
for three exact HC-SR04 source variants. It requires four separately wired
terminals and an explicit powered assumption. The reference timing comes from
the [HC-SR04 user manual](https://robu-prod-media.s3.ap-south-1.amazonaws.com/uploads/2014/08/edited_HC-SR04-User-Manual-1.pdf#page=7).
The displayed traces show independent pulse widths. Their relative latency,
power, logic voltage, acoustic response and MCU execution are not modeled.
Distance and trigger settings persist with the project; the powered assumption
must be confirmed again. The 60,000 µs trigger limit is a tool input bound.

Three exact Adafruit board variants also have partial passive models built
from pinned PCB values and direct, mapped external nets. BME280 has five
eligible passive branches, VL53L0X six, and ADS1115 one. Unmapped and
series-mediated branches are excluded. A branch enters the numerical solver
only when both corresponding nets are wired. Active ICs remain unmodeled,
so the result remains partial. The board source files and licenses are in
[board-sources](../verification/visual-usability/board-sources/).

The DC solver now treats capacitors as open at steady state. Transient analysis
uses the capacitor companion model and reports capacitor current.

Real loopback browser journeys [board passives](../verification/visual-usability/production-followup/board-passives/report.json)
and [pulse echo](../verification/visual-usability/production-followup/pulse-echo/report.json)
exercise physical mouse wiring and the production lab. The passive journey
uses an injected ideal test supply. BME280 and VL53L0X each measured 0.5 mA
through a documented 10 kΩ branch at 5 V. ADS1115's documented capacitor
has zero steady-state current. The pulse test calculated 5,800 µs at 100 cm
and verified saved settings after reload.

Reproduce with `node tools/build-board-passives.cjs`,
`node --test board-passives.test.js pulse-echo.test.js`,
`node tools/browser-board-passives.cjs` and
`node tools/browser-pulse-echo.cjs`. Browser tests require Chrome and
Playwright. This evidence does not establish full active-module simulation,
physical hardware safety or 10,000 manufacturer-verified modules.

## Wiring validation follow-up

Pulse tests reject dangling and reserved wire endpoints and invalid sensor indices. Focused browser verification passed; the full suite passed 417 tests.

## I²C address probe

Simulation Lab now compares documented default addresses for supported devices sharing actual SDA and SCL nets. The probe requires an explicit powered/default-strap assumption and reports conflicts. It does not simulate electrical signaling or controller firmware. Two physically wired ADS1115 boards produced a 0x48 conflict in the browser test. Run `node tools/browser-i2c-probe.cjs`. Full regression passed 420 tests.

The probe also resolves documented ADS1115 address connections and the BME280 grounded SDO address. Unknown connected straps remain unknown. Sources include [ADS1115 addressing](https://learn.adafruit.com/adafruit-4-channel-adc-breakouts/assembly-and-wiring) and [BME280 alternate address](https://learn.adafruit.com/working-with-multiple-i2c-devices/two-devices-using-alternate-address). The full suite passed 421 tests.
