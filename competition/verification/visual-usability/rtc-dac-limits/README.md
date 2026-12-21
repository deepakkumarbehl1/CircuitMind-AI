# RTC backup and DAC address checks

The [DS3231 breakout guide](https://learn.adafruit.com/adafruit-ds3231-precision-rtc-breakout/pinouts)
documents separate VIN and BAT supplies. The Studio checks each wired supply
against its own return using actual operating evidence. This does not establish
battery chemistry or charging compatibility.

The [MCP4725 breakout guide](https://learn.adafruit.com/mcp4725-12-bit-dac-tutorial/pinouts)
documents the 0x62 default and 0x63 A0-high address. The I²C probe resolves a
wired A0 strap only when its connection to VDD or GND is known. The physical
solder jumper state is not observable and must be confirmed separately.

The focused DS3231/MCP4725 regression exercises actual registry definitions,
wired rails and the I²C probe. Run `node --test module-electrical-evidence.test.js`.
These are partial manufacturer-backed checks, not complete electrical certification.
