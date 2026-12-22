# AVR clock and supply guidance

[Microchip DS40002061B](https://ww1.microchip.com/downloads/aemDocuments/documents/MCU08/ProductDocuments/DataSheets/ATmega48A-PA-88A-PA-168A-PA-328-P-DS-DS40002061B.pdf#page=2) gives 4 MHz at 1.8 V, 10 MHz at 2.7 V and 20 MHz at 4.5 V as speed grades. CircuitGuard compares an optional declared CPU clock with the actual wired supply and return. Frequencies above a listed grade prompt review of the operating curve. Frequencies above 20 MHz exceed all listed grades. Missing or inconsistent rail evidence stays unknown.

The [Chrome journey](../verification/visual-usability/avr-clock/report.json) placed the exact ATMEGA328P-PU record, saved the clock through the review interface and reopened it. Focused tests cover grade boundaries and missing ground connections. The controller remains partially verified because complete thermal and land-pattern evidence is unavailable.
