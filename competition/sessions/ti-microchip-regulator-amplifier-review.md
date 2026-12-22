# TI and Microchip package review

The [TI LM317 datasheet](https://www.ti.com/lit/ds/symlink/lm317.pdf)
documents the DCY package pinout on page 5, operating conditions on page 6,
thermal metrics on page 7 and the package outline and land example on pages 35–36.
LM317DCYR's output tab and pin 2 share an internal connection. The shared
netlist and restored snapshots now preserve that documented connection.
The projected terminal geometry is checked against the package drawing.
The source distinguishes legacy and new chip thermal metrics; the displayed
legacy metric is a reference, and the review records both values.

The [Microchip MCP6002/MCP6004 datasheet](https://www.microchip.com/content/dam/mchp/documents/MSLD/ProductDocuments/DataSheets/MCP6001-1R-1U-2-4-1-MHz-Low-Power-Op-Amp-DS20001733L.pdf)
supplies the industrial PDIP pinout, supply range, rail-relative analog input
limits and package thermal reference metrics. Input current and actual loading
still require circuit-specific assessment. The engine evaluates declared input
potentials against the actual wired supply and return.

Focused regression, package projection replay and Chrome inspector/save/reload
passed for the three exact records. Browser evidence is under
`competition/verification/visual-usability/ti-lm317-dcyr` and
`competition/verification/visual-usability/microchip-mcp600x`.
The registry contains 46 reviewed device profiles, 66 partial and 5,992
unverified records. No assembled-board profile has complete verification.
