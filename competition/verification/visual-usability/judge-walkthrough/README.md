# Judge walkthrough

The repeatable browser walkthrough in [`tools/browser-judge-walkthrough.cjs`](../../../../tools/browser-judge-walkthrough.cjs) uses the production DOM through the existing server-handler transport.

1. Places an exact ESP32-S3 Reverse TFT Feather and HC-SR04 variant.
2. Connects the documented Echo signal to a controller input and binds source-backed 5 V versus 3.3 V operating evidence.
3. Shows CircuitGuard finding `CM-PIN-001` in the visible warning panel.
4. Removes the unsafe physical wire and reassesses the circuit.
5. Opens Firmware Studio and verifies a generated controller sketch.

Run from the repository root:

```powershell
node tools/browser-judge-walkthrough.cjs
```

Evidence: [`report.json`](report.json), [`01-fault-circuitguard.png`](01-fault-circuitguard.png), [`02-corrected-circuit.png`](02-corrected-circuit.png), [`03-firmware-generated.png`](03-firmware-generated.png). The run completed with zero page errors. The generated sketch is a supported controller sketch; this is not a hardware flash or physical measurement claim.
