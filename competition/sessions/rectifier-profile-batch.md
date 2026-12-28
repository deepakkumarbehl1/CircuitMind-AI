# 1N400x rectifier manufacturer batch

Two additional exact DO-41 variants are now source-bound through the universal diode evidence path:

| Variant | Source | Reverse rating | Forward rating |
| --- | --- | ---: | ---: |
| 1N4001-TP | Micro Commercial Co. 1N4001–1N4007 (1 A) datasheet | 50 V | 1 A |
| 1N4004-T | Diodes Incorporated 1N4004 datasheet | 400 V | 1 A |

Both retain cathode/anode labels, exact DO-41 artwork and terminal geometry, nonrepetitive 30 A / 8.3 ms surge guidance and explicit unknown assembled-board thermal behavior.

Verification: `node --test device-electrical-evidence.test.js --test-name-pattern='1N4001|fast diode'` passed 20/20; `node tools/browser-rectifier-batch.cjs` passed both inspector, save and reload journeys with ten review checks per profile and zero page errors. The live audit is 115 fully verified profiles (107 devices and 8 boards), 1,100 partial and 4,889 unverified records.
