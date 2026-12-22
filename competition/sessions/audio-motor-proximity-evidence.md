# Audio, motor and proximity board evidence

Three exact Adafruit breakout variants now expose source-linked pin roles and applicable supply guidance in Circuit Studio. The DRV8871 motor rail is separate from controller logic power. The MAX98357A speaker output is bridge-tied and its guide recommends a minimum 4 Ω load. The APDS-9960 has a fixed I²C address of 0x39.

The [browser report](../verification/visual-usability/board-guide-batch/report.json) records actual Studio selection, inspector sources and persistence. The coverage audit reports 64 partial profiles and zero fully verified profiles. Board current, thermal behavior, physical revision and complete operating conditions remain unverified. Bridge output grounding and direct shorts are checked by CircuitGuard; speaker impedance remains informational.
