# Exact IC profile batch

### Latest grouped continuation — SN74LS14N

TI `SN74LS14N` PDIP-14 is now source-verified from the official [SN74LS14 datasheet](https://www.ti.com/lit/ds/symlink/sn74ls14.pdf). Six Schmitt-trigger inverter channels, VCC/GND, exact source-backed artwork and PDIP geometry are bound through the universal review path. Focused verification passed 47/47; the isolated Chrome batch covers 32 exact profiles with ten review checks each, save/reload persistence and zero page errors. Latest audit: 6,104 searchable records, 1,225 source-backed profiles, 157 fully verified (149 devices and 8 boards), 1,068 partial, 4,879 unverified and 150 package pinout matches.

### TI SN74LS gate batch

The reusable exact-package path now verifies four additional TI PDIP-14 order codes: `SN74LS00N` (NAND), `SN74LS02N` (NOR), `SN74LS08N` (AND) and `SN74LS32N` (OR). Their documented gate pin maps, VCC/GND rails, TTL supply limits, thermal reference and exact package geometry are source-bound through one generic configuration-driven review path. Focused verification passed 48/48. `node tools/browser-ls-logic-batch.cjs` exercised all four profiles, ten review checks each, save/reload persistence and zero page errors. Latest audit: 6,104 searchable records, 1,229 source-backed profiles, 161 fully verified (153 devices and 8 boards), 1,068 partial, 4,875 unverified and 154 package pinout matches.

### Microchip MCP23017 continuation

The same exact-package path now verifies Microchip `MCP23017-E/SP` PDIP-28 from the official [MCP23017 datasheet](https://ww1.microchip.com/downloads/aemDocuments/documents/OTH/ProductDocuments/DataSheets/20001952C.pdf). Its 16 GPIO terminals, VDD/VSS, serial pins, address straps and reset/interrupt pins are mapped to the exact footprint and integrated with CircuitGuard. Focused verification passed 49/49. `node tools/browser-mcp23017-profile.cjs` passed the inspector review, ten checks, save/reload persistence and zero page errors. Latest audit: 6,104 searchable records, 1,230 source-backed profiles, 162 fully verified (154 devices and 8 boards), 1,068 partial, 4,874 unverified and 155 package pinout matches.

The MCP23017 package continuation adds the exact Microchip `MCP23017-E/SO` SOIC-28 order code from the same official datasheet. The 16 GPIO, VDD/VSS, serial, address, reset and interrupt mappings remain tied to the SOIC footprint signature; its measured 1.27 mm pitch and 9.4 mm row spacing are validated independently from the DIP package. Focused verification passed 50/50. `node tools/browser-mcp23017-package-batch.cjs` passed both package variants with ten review checks each, save/reload persistence and zero page errors. Latest audit: 6,104 searchable records, 1,231 source-backed profiles, 163 fully verified (155 devices and 8 boards), 1,068 partial, 4,873 unverified and 156 package pinout matches.

### Microchip ATtiny85 package batch

The exact Microchip `ATTINY85-20PU` DIP-8 and `ATTINY85-20SU` SOIC-8 order codes are now source-verified from the official ATtiny25/45/85 datasheet. PB0–PB5 multifunction roles, VCC/GND, USI, ADC and PWM constraints are bound to each package signature with separate measured geometry. Focused verification passed 51/51. `node tools/browser-attiny85-package-batch.cjs` passed both variants with ten review checks each, save/reload persistence and zero page errors. Latest audit: 6,104 searchable records, 1,233 source-backed profiles, 165 fully verified (157 devices and 8 boards), 1,068 partial, 4,871 unverified and 158 package pinout matches.

### Microchip MCP23008 continuation

The exact `MCP23008-E/P` PDIP-18 order code is now source-verified from Microchip [DS21919E](https://ww1.microchip.com/downloads/en/DeviceDoc/21919e.pdf). Its eight GPIO terminals, I²C pins, address straps, reset, interrupt and VDD/VSS are bound to the exact footprint and integrated with CircuitGuard. Focused verification passed 52/52. `node tools/browser-mcp23008-profile.cjs` passed the inspector review, ten checks, save/reload persistence and zero page errors. Latest audit: 6,104 searchable records, 1,234 source-backed profiles, 166 fully verified (158 devices and 8 boards), 1,068 partial, 4,870 unverified and 159 package pinout matches.

### ATtiny84A SOIC continuation

The exact SparkFun/KiCad `ATtiny84A-SS` SO-14 order code is now source-verified from Microchip DS40002269A. Its PA/PB multifunction pins, TWI/I²C, ADC, PWM, VCC and GND are mapped to the exact SO-14 footprint with measured 1.27 mm pitch and 5.6 mm row spacing. Focused verification passed 53/53. `node tools/browser-attiny84-so-profile.cjs` passed the inspector review, ten checks, save/reload persistence and zero page errors. Latest audit: 6,104 searchable records, 1,235 source-backed profiles, 167 fully verified (159 devices and 8 boards), 1,068 partial, 4,869 unverified and 160 package pinout matches.

### TI 555 timer batch

The exact TI `TLC555CDR` SOIC-8, `TLC555CP` PDIP-8 and `LM555CN/NOPB` PDIP-8 order codes are now source-verified. TRIG, THRES, DISCH, OUT, RESET/CONT, VDD/GND, supply ranges and timer-specific topology guidance are bound through one reusable configuration-driven path. Focused verification passed 54/54. `node tools/browser-timer555-batch.cjs` passed all three profiles with ten review checks each, save/reload persistence and zero page errors. Latest audit: 6,104 searchable records, 1,238 source-backed profiles, 170 fully verified (162 devices and 8 boards), 1,068 partial, 4,866 unverified and 163 package pinout matches.

### TI SN74LS04 continuation

The exact TI `SN74LS04N` PDIP-14 order code is now source-verified from the official SN74LS04 datasheet. Six inverter channels, VCC/GND, TTL supply limits and exact package geometry are bound through the same reusable logic review path. Focused verification passed 55/55. `node tools/browser-sn74ls04-profile.cjs` passed the inspector review, ten checks, save/reload persistence and zero page errors. Latest audit: 6,104 searchable records, 1,239 source-backed profiles, 171 fully verified (163 devices and 8 boards), 1,068 partial, 4,865 unverified and 164 package pinout matches.

### TI LM386 and flip-flop continuation

Four exact TI LM386 order codes (`LM386MX-1/NOPB`, `LM386N-1/NOPB`, `LM386N-3/NOPB`, `LM386N-4/NOPB`) and two exact storage devices (`SN74LS74AN`, `CD4013BE`) are now source-verified from the official TI datasheets. Their analog/audio or clocked-storage functions, supply/ground terminals and PDIP/SOIC geometry are bound through the reusable device review path. Focused verification passed 57/57; `node tools/browser-lm386-profile.cjs` and `node tools/browser-flipflop-profile.cjs` passed inspector review, ten checks per profile, save/reload persistence and zero page errors. Latest audit: 6,104 searchable records, 1,245 source-backed profiles, 157 fully verified (149 devices and 8 boards), 1,088 partial, 4,859 unverified and 170 package pinout matches.

This batch adds source-backed electrical reviews for three exact KiCad-derived package variants through the shared manufacturer-review path.

| Component | Exact variant | Source | Review scope |
| --- | --- | --- | --- |
| 74HC595D,118 | Nexperia SOIC-16_W3.90mm | [Nexperia 74HC/HCT595 datasheet](https://assets.nexperia.com/documents/data-sheet/74HC_HCT595.pdf) | QB–QH/QH', control pins, 2–6 V supply, ±35 mA output stress, package thermal/dissipation |
| TB6612FNG,C,8,EL | Toshiba LSSOP-24_W5.6mm | [Toshiba TB6612FNG datasheet](https://toshiba.semicon-storage.com/info/docget.jsp?did=10660&prodName=TB6612FNG) | AO/BO outputs, VM/VCC/grounds, 2.7–5.5 V logic, 2.5–13.5 V motor rail, current and thermal guidance |
| L293D | ST PDIP-16_W7.62mm | [ST L293D datasheet](https://www.st.com/content/ccc/resource/technical/document/datasheet/04/ac/22/f9/20/5d/43/a1/CD00000059.pdf/files/CD00000059.pdf/jcr:content/translations/en.CD00000059.pdf) | Enables, inputs/outputs, VS/VSS/grounds, 4.5–36 V motor rail, 600 mA/channel and thermal guidance |
| LM7812CT | ON Semiconductor TO-220-3 | [ON Semiconductor LM78xx datasheet](https://www.onsemi.com/download/data-sheet/pdf/lm78xx-d.pdf) | IN/GND/OUT, 14–35 V input context for regulated 12 V output, 1 A class current and thermal guidance |
| LM324DT, LM358DT, LM393DT | STMicroelectronics SOIC-14/SOIC-8 | [ST LM324](https://www.st.com/resource/en/datasheet/lm324.pdf), [ST LM358](https://www.st.com/resource/en/datasheet/lm358.pdf), [ST LM393](https://www.st.com/resource/en/datasheet/lm393.pdf) | Exact analog input/output and supply pin mappings, package geometry and source-backed operating limits |
| LM393N, LM324N | ON Semiconductor PDIP-8/PDIP-14 | [ON Semiconductor LM393](https://www.onsemi.com/download/data-sheet/pdf/lm393-d.pdf), [ON Semiconductor LM324](https://www.onsemi.com/download/data-sheet/pdf/lm2902a-d.pdf) | Exact DIP comparator/op-amp pin maps, supply rails and source-backed limits |
| LM358AN, LM358N, TL072IP, TL072CP, TL082IP, TL074CN, TL084CN | ON Semiconductor/TI PDIP op-amps | Manufacturer order-code datasheets recorded in the profile reviews | Exact dual/quad op-amp pin maps, package geometry and grade-specific supply/thermal evidence |
| LM324N, LM324AN, LM324ADR, LM358P, LM358DR | Texas Instruments PDIP/SOIC op-amps | SLOS066AE and SLOS068AB order-code datasheets | Exact package pin mappings, supply rails, common-mode limits and runtime-label reconciliation |
| MCP6002-I/P, MCP6004-I/P | Microchip PDIP-8/PDIP-14 | [Microchip MCP600x datasheet](https://www.microchip.com/content/dam/mchp/documents/MSLD/ProductDocuments/DataSheets/MCP6001-1R-1U-2-4-1-MHz-Low-Power-Op-Amp-DS20001733L.pdf) | Exact amplifier channels, supply pins, package geometry and industrial-grade operating evidence |
| MCP3008-I/P | Microchip PDIP-16 ADC | [Microchip MCP3008 datasheet](https://ww1.microchip.com/downloads/aemDocuments/documents/OTH/ProductDocuments/DataSheets/21295d.pdf) | Eight analog channels, SPI pins, VREF/AGND relationship, VDD limits and reference bypass guidance |
| ATMEGA328-PU | Microchip PDIP-28 microcontroller | [Microchip ATmega48A/88A/168A/328/P datasheet](https://ww1.microchip.com/downloads/aemDocuments/documents/MCU08/ProductDocuments/DataSheets/ATmega48A-PA-88A-PA-168A-PA-328-P-DS-DS40002061B.pdf) | Exact non-P order code, 28-pin GPIO/ADC/USART/SPI/TWI/PWM mapping, supply and package limits |
| ULN2003ADR | Texas Instruments SOIC-16 sink driver | [TI ULN2003A datasheet](https://www.ti.com/lit/ds/symlink/uln2003a.pdf) | Exact SOIC-16 input/output/COM/GND mapping, open-collector current limits, clamp and thermal guidance |

The importer keeps package coordinates from the physical registry and validates pitch, row spacing, pin count and label order before the profile becomes `verified`. The TB6612 review uses the measured 7.15 mm row spacing of the imported LSSOP artwork; this is not a generic package assumption.

Verification:

- `node --test device-electrical-evidence.test.js` — 41/41 passed.
- `node tools/browser-exact-ic-batch.cjs` — twenty-six profiles opened in Circuit Studio, ten review checks per profile, screenshots generated, saved and reloaded with all twenty-six verified, zero page errors.
- Measured audit after this batch: 6,104 searchable records; 1,219 source-backed profiles; 151 fully verified profiles (143 devices, 8 boards); 1,068 partial; 4,885 unverified; 144 package pinout matches.

These figures are a current audit snapshot, not a claim that every library record has been electrically verified. The remaining unverified queue is intentionally preserved for later grouped source review.

## ATmega328PB-AU continuation — current batch

The exact Microchip `ATMEGA328PB-AU` TQFP-32 order code was added using the official [DS40001906A datasheet](https://ww1.microchip.com/downloads/en/DeviceDoc/40001906A.pdf). Its 32 physical terminals, including the PB-only PE0–PE3 pins, are bound to the imported footprint signature and routed through the generic electrical evidence path. Focused verification passed 42/42 tests. The isolated Chrome batch now exercises 27 exact profiles, ten review checks per profile, save/reload persistence and zero page errors. The current audit reports 6,104 searchable records, 1,220 source-backed profiles, 152 fully verified profiles (144 devices and 8 boards), 1,068 partial, 4,884 unverified and 145 package pinout matches. The grouped Goal remains active; these numbers do not certify the remaining unverified records.

The next grouped continuation adds Microchip `ATTINY84A-PU` PDIP-14 from the official [DS40002269A datasheet](https://ww1.microchip.com/downloads/en/DeviceDoc/ATtiny24A-44A-84A-Data-Sheet-DS40002269A.pdf), including its exact PB/PA pin order, USI/ADC/PWM interfaces and source-backed package limits. Focused verification is now 43/43; the isolated Chrome batch covers 28 exact profiles with persistence and zero page errors. The current audit is 6,104 searchable records, 1,221 source-backed profiles, 153 fully verified (145 devices and 8 boards), 1,068 partial, 4,883 unverified and 146 package pinout matches. The remaining queue is still active and unverified records remain explicitly unpromoted.

The next grouped continuation adds Texas Instruments `ADS1115IDGST` MSOP-10 from the official [ADS1115 datasheet](https://www.ti.com/lit/ds/symlink/ads1115.pdf). Its ADDR, ALRT/RDY, four analog inputs, VDD/GND and SDA/SCL terminals are mapped to the exact footprint, with source-backed ADC limits and I²C address guidance. Focused verification is now 44/44; the isolated Chrome batch covers 29 exact profiles with persistence and zero page errors. The current audit is 6,104 searchable records, 1,222 source-backed profiles, 154 fully verified (146 devices and 8 boards), 1,068 partial, 4,882 unverified and 147 package pinout matches.

The next grouped continuation adds Texas Instruments `ADS1015IDGST` MSOP-10 from the official [ADS1015 datasheet](https://www.ti.com/lit/ds/symlink/ads1015.pdf), reusing the validated two-sided MSOP geometry while keeping the device identity and datasheet evidence separate. Focused verification is now 45/45; the isolated Chrome batch covers 30 exact profiles with persistence and zero page errors. The current audit is 6,104 searchable records, 1,223 source-backed profiles, 155 fully verified (147 devices and 8 boards), 1,068 partial, 4,881 unverified and 148 package pinout matches.

The next grouped continuation adds Texas Instruments `SN74AHCT125N` PDIP-14 from the official [SN74AHCT125 datasheet](https://www.ti.com/lit/ds/symlink/sn74ahct125.pdf). Its four active-low output enables, four inputs, four outputs, VCC and GND are mapped to the exact physical package and routed through the generic digital safety path. Focused verification is now 46/46; the isolated Chrome batch covers 31 exact profiles with persistence and zero page errors. The current audit is 6,104 searchable records, 1,224 source-backed profiles, 156 fully verified (148 devices and 8 boards), 1,068 partial, 4,880 unverified and 149 package pinout matches.

`ATTINY45-20PU` PDIP-8 is now source-verified from the Microchip ATtiny25/45/85 datasheet using the shared AVR pin mapping. Focused verification passed 58/58; the dedicated browser profile passed review, persistence and zero page errors. Latest audit: 6,104 searchable records, 1,246 source-backed profiles, 158 fully verified (150 devices and 8 boards), 1,088 partial, 4,858 unverified and 171 package pinout matches.

Audit reconciliation: the shared review path now correctly preserves sequential-logic reviews that do not declare a separate runtime signature. This restores their valid evidence without changing their definitions. The corrected audit is 6,104 searchable records, 1,246 source-backed profiles, 178 fully verified (170 devices and 8 boards), 1,068 partial, 4,858 unverified and 171 package pinout matches. The grouped TI HC sequential-logic browser batch (`SN74HC595N`, `SN74HC74N`, `SN74HC164N`) passed review, ten checks per profile and save/reload persistence.

### TI CMOS gate continuation

TI `CD4011BE` and `CD4093BE` PDIP-14 variants now pass the reusable manufacturer-package review with exact gate, VSS/VDD, package geometry and 3–18 V supply evidence from official TI datasheets. Focused verification passed 60/60; `node tools/browser-cmos-gate-profile.cjs` passed both profiles with inspector review and save/reload persistence. The audit remains 6,104 searchable, 1,246 source-backed, 178 fully verified (170 devices and 8 boards), 1,068 partial, 4,858 unverified and 171 package matches because both records were already included in the reconciled count and were not double-counted.

### MCP23017 Digi-Key `-ND` alias continuation

The two exact supplier-suffix records `MCP23017-E/SO-ND` and `MCP23017-E/SP-ND` are now verified through the same Microchip MCP23017 package evidence, while preserving their distinct registry identities. The `-ND` suffix is recorded as a Digi-Key ordering alias, not a fabricated silicon variant; SOIC-28 and PDIP-28 pin positions, GPIO/I²C/SPI functions, VDD/VSS and 1.8–5.5 V limits remain source-bound to Microchip DS 20001952C. Focused verification passed 61/61. The isolated browser replay reached the known startup timeout in this environment, so browser acceptance is pending and no pass is claimed. Latest audit: 6,104 searchable records, 1,248 source-backed profiles, 180 fully verified (172 devices and 8 boards), 1,068 partial, 4,856 unverified and 173 package pinout matches.

### Seeed XIAO RP2040 board evidence continuation

The exact source-backed `XIAO RP2040` registry variant now receives conservative board-guide evidence from the [Seeed XIAO RP2040 documentation](https://wiki.seeedstudio.com/XIAO-RP2040/). D0–D10, 3V3, GND and 5V header aliases are retained with their documented board roles, and the 3.0–3.6 V 3V3 rail is exposed to CircuitGuard. GPIO numbers, board absolute limits, total current, thermal capacity and 5V/VBUS direction remain explicitly unknown; the profile is intentionally `partial`, not promoted to verified. Focused module evidence passed 1/1. Latest audit: 6,104 searchable records, 1,249 source-backed profiles, 180 fully verified (172 devices and 8 boards), 1,069 partial and 4,855 unverified.

### RP2040 board guide batch

Official board-guide evidence is now attached to three additional exact variants: Arduino `NANO RP2040 CONNECT with headers`, Adafruit `QT Py RP2040` and Adafruit `Feather RP2040`. Their source-labelled rails, interface aliases and 3.0–3.6 V 3V3 guidance are visible to CircuitGuard. GPIO-number maps, board-level absolute limits, total current, thermal capacity and power-state-dependent VIN/VUSB behavior remain unknown where the guide or imported artwork does not prove them. Focused module verification passed 2/2 tests. Latest audit: 6,104 searchable records, 1,252 source-backed profiles, 180 fully verified (172 devices and 8 boards), 1,072 partial and 4,852 unverified.

### Additional Adafruit RP2040 board batch

Conservative source-backed guide evidence now also covers Adafruit `ItsyBitsy RP2040`, `MacroPad RP2040` and `Feather RP2040 Adalogger`. Their exact imported variants expose documented rails, controls and interface aliases; GPIO-number mappings and complete board power/thermal limits remain explicitly unknown. Focused module verification passed 3/3. Latest audit: 6,104 searchable records, 1,255 source-backed profiles, 180 fully verified (172 devices and 8 boards), 1,075 partial and 4,849 unverified.

### RP2040 feature-board guide batch

Seven additional exact Adafruit variants—Feather RP2040 DVI, RFM, SCORPIO, ThinkInk, USB Host, RP2040 CAN Bus Feather and RP2040 Prop-Maker Feather—now have conservative official-guide evidence bound to their individual artwork and terminal signatures. Focused module verification passed 4/4. Latest audit: 6,104 searchable records, 1,262 source-backed profiles, 180 fully verified (172 devices and 8 boards), 1,082 partial and 4,842 unverified.

### MCP23017 breakout guide batch

The exact Adafruit MCP23017 STEMMA QT board variant now has official pinout evidence bound to its artwork and terminal signature. Focused module verification passed 5/5. Latest audit: 6,104 searchable records, 1,263 source-backed profiles, 180 fully verified (172 devices and 8 boards), 1,083 partial and 4,841 unverified.

### MCP23018 exact-device batch

Microchip `MCP23018-E/SP` and its Digi-Key `-ND` supplier alias now bind the exact open-drain PDIP-28 pinout and DS20002103 operating limits. Focused device verification passed 2/2; the full device regression suite passed 63/63. Latest audit: 6,104 searchable records, 1,265 source-backed profiles, 182 fully verified (174 devices and 8 boards), 1,083 partial and 4,839 unverified.

### MCP23008 supplier-alias batch

`MCP23008-E/P-ND` now binds the exact MCP23008-E/P PDIP-18 profile while retaining its distinct supplier identity. Focused alias verification passed 2/2; the full device regression suite passed 64/64. Latest audit: 6,104 searchable records, 1,266 source-backed profiles, 183 fully verified (175 devices and 8 boards), 1,083 partial and 4,838 unverified.

### ATtiny85 and LM386 supplier-alias batch

The two ATtiny85 and one LM386 Digi-Key aliases now reuse their exact package and manufacturer-limit profiles. Focused alias verification passed 4/4; the full device regression suite passed 66/66. Latest audit: 6,104 searchable records, 1,269 source-backed profiles, 185 fully verified (177 devices and 8 boards), 1,084 partial and 4,835 unverified.

### MCP3008 Digi-Key supplier-alias batch

`MCP3008-I/P-ND` now binds the exact Microchip MCP3008-I/P PDIP-16 profile from [DS21295D](https://ww1.microchip.com/downloads/aemDocuments/documents/OTH/ProductDocuments/DataSheets/21295d.pdf). The alias retains all eight ADC channels, CS/SHDN, DIN, DOUT, CLK, VREF/AGND and VDD/DGND relationships, 2.7–5.5 V operating rail and reference-bypass guidance. Focused verification passed 2/2 and the full device regression suite passed 67/67. Latest audit: 6,104 searchable records, 1,270 source-backed profiles, 186 fully verified (178 devices and 8 boards), 1,084 partial and 4,834 unverified. Browser acceptance remains pending under the documented startup/loopback blocker.

### MCP600 and ATmega328 supplier-alias batch

`MCP6002-I/P-ND` and `MCP6004-I/P-ND` now reuse the exact Microchip DS20001733L op-amp profiles. `ATMEGA328P-AU-ND`, `ATMEGA328P-AURCT-ND`, `ATMEGA328-PU-ND`, `ATMEGA328P-PU-ND` and `ATMEGA328PB-AU-ND` now reuse their exact Microchip order-code profiles with distinct package mappings and source revisions. The Digi-Key `-ND` suffix is treated as a supplier alias only. Focused verification passed 5/5; the full device regression suite passed 69/69. Latest audit: 6,104 searchable records, 1,277 source-backed profiles, 193 fully verified (185 devices and 8 boards), 1,084 partial and 4,827 unverified. `ATMEGA328-AU-ND` remains unverified because no exact verified ATmega328-AU base profile is available; it was not conflated with ATmega328P-AU. Browser acceptance remains pending under the documented startup/loopback blocker.

### MCP6001 SOT-23-5 supplier-alias batch

`MCP6001T-I/OT` and `MCP6001T-I/OTCT-ND` now bind the exact single-amplifier SOT-23-5 pinout and operating limits from Microchip DS20001733L. OUT, VSS, IN+, IN− and VDD are mapped to the actual five terminals, and the reusable staggered-five geometry validator now correctly checks the row midpoint rather than one pad edge. Focused verification passed 1/1; the full device regression suite passed 70/70. Latest audit: 6,104 searchable records, 1,279 source-backed profiles, 195 fully verified (187 devices and 8 boards), 1,084 partial and 4,825 unverified. Browser acceptance remains pending under the documented startup/loopback blocker.

### MCP1700 and ATtiny84 supplier-alias batch

`MCP1700-3302E/TO-ND` and `ATTINY84A-PU-ND` now reuse exact Microchip package profiles while preserving their Digi-Key registry identities. The TO-92 regulator alias retains VIN/VOUT/GND, 2.3–6 V operating limits, thermal data and capacitor requirements from DS20001826F. The ATtiny84 PDIP alias retains all 14 physical pin functions, 1.8–5.5 V clock-conditioned supply limits, USI/ADC/PWM metadata and package evidence from DS40002269A. Focused verification passed 2/2; the full device regression suite passed 71/71. Latest audit: 6,104 searchable records, 1,281 source-backed profiles, 197 fully verified (189 devices and 8 boards), 1,084 partial and 4,823 unverified. Browser acceptance remains pending under the documented startup/loopback blocker.

The same batch now includes `MCP1700T-3302E/TT` and its `MCP1700T3302ETTCT-ND` SOT-23-3 supplier alias. The exact pin-3 VIN, pin-2 VOUT and pin-1 GND mapping, 2.3–6 V operating range, 250 mA conditional output guidance and output-capacitor requirement are bound to Microchip DS20001826F. The generic triangle package geometry validator accepted the measured SOT-23 terminal spacing. Focused verification remains 2/2 for the batch test; the full device regression suite passed 71/71. Latest audit: 6,104 searchable records, 1,283 source-backed profiles, 199 fully verified (191 devices and 8 boards), 1,084 partial and 4,821 unverified. Browser acceptance remains pending under the documented startup/loopback blocker.

### TI TL431 TO-92 batch

`TL431CLPM` now has an exact TI TL431 TO-92 profile. REF, A and K are mapped to pins 1, 2 and 3, with the 2.5–36 V operating range, 1–100 mA cathode guidance, 37 V/150 mA stress limits and shunt-reference support requirements tied to the TI TL431 datasheet. Focused verification passed 1/1; the full device regression suite passed 72/72. Latest audit: 6,104 searchable records, 1,284 source-backed profiles, 200 fully verified (192 devices and 8 boards), 1,084 partial and 4,820 unverified. Browser acceptance remains pending under the documented startup/loopback blocker.

`TL431AQDBZR,215` now has a separate Nexperia SOT-23-3 profile from the Nexperia TL431 family datasheet. K, REF and A are mapped to pins 1, 2 and 3; the profile records shunt voltage/current limits, thermal guidance and required current-limiting/feedback support without conflating it with the TI order code. Focused verification passed 1/1; the full device regression suite passed 73/73. Latest audit: 6,104 searchable records, 1,284 source-backed profiles, 201 fully verified (193 devices and 8 boards), 1,083 partial and 4,820 unverified. Browser acceptance remains pending under the documented startup/loopback blocker.

### ST ULN2003 sink-driver batch

`ULN2003D1013TR` now has an exact STMicroelectronics SOIC-16 profile from the ST ULN2003 datasheet. IN1–IN7, GND, COM and OUT1–OUT7 are mapped to the measured package terminals, with the open-collector sink behavior, 500 mA conditional channel guidance, 95 °C/W reference thermal metric and inductive-load clamp requirement integrated into CircuitGuard evidence. Focused verification passed 1/1; the full device regression suite passed 74/74. Latest audit: 6,104 searchable records, 1,285 source-backed profiles, 202 fully verified (194 devices and 8 boards), 1,083 partial and 4,819 unverified. Browser acceptance remains pending under the documented startup/loopback blocker.

The same generic adapter now verifies `SN74LVC1G14DBVR`, `SN74LVC1G17DBVR`, `SN74LVC1G07DCKR` and `SN74LVC1G125DCKR`, preserving their Schmitt-trigger and supplier-package identities. Focused verification passed 4/4; the full device regression suite passed 76/76. Latest audit: 6,104 searchable records, 1,293 source-backed profiles, 210 fully verified (202 devices and 8 boards), 1,083 partial and 4,811 unverified. Browser acceptance remains pending under the documented startup/loopback blocker.

The generic adapter now also covers the narrow SC-70-5 `SN74LVC1G08DCKR` and `SN74LVC1G17DCKR` packages. Their 0.65 mm pitch and 2.2 mm row spacing passed the reusable staggered-five geometry validator; pin functions, rails and TI source references remain exact. Focused verification passed 2/2; the full device regression suite passed 77/77. Latest audit: 6,104 searchable records, 1,295 source-backed profiles, 212 fully verified (204 devices and 8 boards), 1,083 partial and 4,809 unverified. Browser acceptance remains pending under the documented startup/loopback blocker.

### TI SN74LVC1G123DCTR MSOP-8 batch

`SN74LVC1G123DCTR` now binds the exact MSOP-8 timing-device variant through the reusable exact-IC adapter. Focused direct verification passed 1/1, including all eight terminal labels, source-backed supply limits, Rext/Cext support and exact artwork signature. Latest audit: 6,104 searchable, 1,296 source-backed, 213 fully verified (205 devices, 8 boards), 1,083 partial and 4,808 unverified, with 207 manufacturer package-pinout matches. Browser acceptance remains pending under the unchanged startup/loopback blocker.

### TI SN74LVC1G logic batch

`SN74LVC1G04DBVR`, `SN74LVC1G07DBVR`, `SN74LVC1G08DBVR` and `SN74LVC1G125DBVR` now bind exact TI SOT-23-5 package profiles. Their NC/A/B/~OE, GND, Y and VCC pins, 1.65–5.5 V operating rails, input stress limits, output-drive guidance and open-drain/tri-state support requirements are source-bound to the corresponding TI datasheets. Focused verification passed 4/4; the full device regression suite passed 75/75. Latest audit: 6,104 searchable records, 1,289 source-backed profiles, 206 fully verified (198 devices and 8 boards), 1,083 partial and 4,815 unverified. Browser acceptance remains pending under the documented startup/loopback blocker.
