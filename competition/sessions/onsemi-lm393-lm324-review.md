# onsemi LM393N and LM324N review

Reviewed the exact ON Semiconductor DIP records, separately from similarly named TI records.
The [LM393 datasheet](https://www.onsemi.com/download/data-sheet/pdf/lm393-d.pdf)
pages 1–3 supplies the pin diagram, maximum ratings and characterized limits.
The [LM324 datasheet](https://www.onsemi.com/download/data-sheet/pdf/lm2902a-d.pdf)
pages 2–5 and 11 supplies the DIP pin diagram, thermal data, characteristics and ordering information.

The package drawings are generated projections. LM393 package power is limited to
570 mW at 25 °C with documented derating. LM324's 95 °C/W reference metric
does not predict actual board temperature. CircuitGuard evaluates declared input
conditions and leaves unspecified conditions unknown. Neither profile certifies an assembled module.

Focused regression, package projection replay and Chrome inspector/save/reload passed.
Screenshots and browser results are in [the review folder](../verification/visual-usability/onsemi-analog-review/).
The registry contains 43 reviewed device profiles, 66 partial profiles and 5,995
unverified records. No complete assembled-board profile is verified.
