# AHT20 and MCP4725 breakout trace review

The [AHT20 PCB](https://github.com/adafruit/Adafruit-AHT20-PCB/blob/6188da253330968dfac1ca1ff0389cd8942c50bb/Adafruit%20AHT20%20Temperature%20%26%20Humidity.brd) matches four header positions and eight port nets. Port contact locations remain unverified. Its sensor supply crosses R1, so direct supply-relative signal limits are not asserted.

The [MCP4725 QT PCB](https://github.com/adafruit/Adafruit-MCP4725-PCB/blob/0c89d205fcd7d0a1269a4f57c5cdfa0ce09e54dd/Adafruit%20MCP4725%20QT.brd) matches six header positions. Its MCP4725A1T-E/CH signal limits use the [Microchip absolute ratings](https://ww1.microchip.com/downloads/aemDocuments/documents/MSLD/ProductDocuments/DataSheets/MCP4725-Data-Sheet-20002039E.pdf#page=3). The output is a buffered DAC output, not a power rail.

The renderer now orders Eagle perimeter segments and retains internal open milling guides as strokes. It rejects ambiguous or open outer perimeters. Source files and licenses are retained in board-sources. Chrome verified [AHT20](../verification/visual-usability/aht-traced/report.json) rail-short detection and undo, and [MCP4725](../verification/visual-usability/dac-traced/report.json) signal correction and reload. Complete assembled-board electrical verification remains open.
