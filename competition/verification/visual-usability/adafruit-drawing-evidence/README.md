# Adafruit drawing evidence

The pinned [Adafruit Fritzing library](https://github.com/adafruit/Fritzing-Library/tree/177b43989c4e827ac2f1cb4581ed4ea3efc07ac6) is distributed under CC BY-SA 3.0. The archive SHA-256 is recorded in `manufacturer-drawing-evidence.json`. The original artwork is normalized for the existing renderer. See THIRD_PARTY_NOTICES.md for attribution.

The source replay checks the FZP identity, SVG content hash, terminal identifiers, labels and positions. The inspector also checks the current variant and displayed terminal geometry. Of 635 source matches, 632 are usable in the searchable registry. Three remain unmatched after display scaling: Feather HUZZAH ESP8266, Ultimate GPS USB and Mini TFT Display 0.96in 160x80. The 227 other Adafruit library rows are outside the current branded-part selection. Shared or quarantined artwork is not promoted.

These are drawing matches, not measured PCB pin positions, electrical ratings or complete hardware verification. The independent electrical audit still reports 59 partial profiles and zero fully verified profiles across 6,104 searchable records.

Replay with the pinned archive supplied locally using `node tools/build-manufacturer-drawings.cjs <archive>`. Add `--write` to regenerate the manifest. Run `node --test manufacturer-drawing.test.js`, `node tools/audit-electrical-coverage.cjs` and `node tools/browser-manufacturer-drawing.cjs` for runtime checks. The browser report and screenshot here cover actual Studio search, placement, source link and reload for one variant.

## Subsequent correction

The three withheld mappings were corrected in the drawing projection follow-up. The current count is 635 usable matches. See [the follow-up](../../../sessions/drawing-projection-storage-evidence.md).
