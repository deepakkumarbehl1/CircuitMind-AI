# Bridge speaker output verification

The exact MAX98357A breakout exposes a documented bridge output to the shared CircuitGuard engine. Direct grounding and shorting the two outputs produce separate findings. Other amplifier variants require their own documented bindings.

A production Chrome test placed the board, wired VO+ to GND with mouse clicks, checked the review warning and reloaded the project. Reproduce with `node tools/browser-bridge-speaker.cjs`. See report.json and review.png.

The 4 Ω minimum speaker guidance remains informational. Actual speaker impedance, frequency response, thermal conditions and full board suitability remain unverified.
