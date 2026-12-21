# Header documentation and label framing

The [Espressif v1.5.2 guide](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32p4/esp32-p4-function-ev-board/user_guide.html#header-block) documents the ESP32-P4-Function-EV-Board J1 header. The reusable header documentation adapter compares the exact board's 40 pin names, roles and unavailable positions with that table. Eight ground pins retain distinct identifiers. GPIO0, GPIO1 and GPIO45 require board modification and remain locked, as do the two NC positions.

This checks functions in the guide. The board illustration and physical pin coordinates remain provisional. No new manufacturer artwork was imported. The [Espressif repository](https://github.com/espressif/esp-dev-kits#open-source-licensing) describes documentation licensing. The adapter records factual header mappings and links to the guide.

Fit All now includes selected-module label rails in its bounds. The browser journey checks that all 40 labels fit inside the canvas and that the inspector and expanded pin map show the source and limitations.

Run `node --test header-documentation.test.js` and `node tools/browser-header-documentation.cjs` with Chrome and Playwright installed. [Inspector](inspector.png) · [Pin map](pin-map.png) · [Browser results](report.json) · [Focused tests](focused-tests.log)

Downloading the official board image from the local shell failed at DNS resolution. The source guide was accessible through web search. Physical location verification and a licensed local artwork file remain outstanding.
