# Reverse TFT Feather PCB pad verification

`pcb-pin-map.png` shows the source-derived PCB pad view. `studio.png` shows the assembled Studio view and inspector. `report.json` records the browser checks. The six assembled port positions remain unverified even though their PCB solder pads are mapped.

Reproduce from the repository root with `node tools/browser-reverse-feather.cjs`. Set `CIRCUITMIND_EVIDENCE_DIR` to an output folder to retain a new run.
