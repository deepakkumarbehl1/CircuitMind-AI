# Temperature, security and optical module evidence

Five exact Adafruit artwork and terminal signatures now bind manufacturer guide evidence for AD8495, ADT7410, ATECC608, AS7341 and AS5600. These are partial board profiles. Guide supply recommendations remain separate from absolute limits and assembled-board thermal/current ratings. The ADS1015 profile also records TI SBAS473F die limits, sample rate, typical current and decoupling guidance. These values describe the IC, not the entire breakout.

The shared I²C address resolver now uses documented ADS1015/ADS1115 ADDR connections to GND, VDD, SDA or SCL. Tests exercise the actual registry definitions and CircuitGuard, including removal of a resolved address conflict. Unknown connections remain unknown.

The [Chrome journey](../verification/visual-usability/temperature-security-spectral/report.json) placed all five modules, checked inspector sources and reopened the project without page errors. Screenshots are adjacent to the report. [TI ADS1015 datasheet](https://www.ti.com/lit/ds/symlink/ads1015.pdf) and the individual board guide links are available in the inspector.

The runtime audit counts 6,104 searchable records, 33 verified device profiles, 68 partial profiles and 6,003 unverified records. There are no fully verified assembled-board profiles. A guide match or browser placement does not establish a manufactured board's electrical limits. Full manufacturer verification remains open.

Focused tests and the 512-test regression run passed. The final ADS1015 source-field change was also checked by focused tests.
