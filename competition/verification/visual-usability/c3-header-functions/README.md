# ESP32-C3 header function comparison

The 30 J1/J3 functions were compared with the
[Espressif board guide](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c3/esp32-c3-devkitm-1/user_guide.html#header-block).
The comparison checks the existing connector identifiers, roles and GPIO
numbers, including all ten ground terminals. It does not certify physical
drawing coordinates or every electrical rating.

`node tools/browser-header-documentation.cjs` verifies the C3 and P4 inspector
and pin maps in the running application. The screenshots and report accompany
this record.
