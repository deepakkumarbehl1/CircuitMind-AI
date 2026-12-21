Run node server.js, choose a new V4 rover sample and scan. Show the modeled high, rail overload and conflicting pin. Preview a correction, apply and undo. Select an Uno circuit and draft BME280 and SHT31-D using 18 and 19. Inspect generated code and export. Local compilation requires owner access and libraries. No hardware steps.

## Verified Studio demonstration

1. Create a blank project named BME280 environmental monitor.
2. In Circuit Studio, place the Adafruit BME280 and ESP32-S3 Reverse TFT Feather. Add the virtual supply from Simulation Lab.
3. Connect VIN and GND to the supply, then SDA to D5 and SCL to D6. Use **Edit tools → Replay wire drawing** to show the thin routes in sequence.
4. Visit Build, then run Scan Entire Project in Engineering Review. Explain the remaining unknown evidence.
5. Open the BME280 register probe in Simulation Lab and run it. The synthetic example reports 25.08 °C.
6. Open Firmware Studio, export the project and reload. Verify the three components and four connections remain.

[Browser capture and exported project](verification/visual-usability/final-end-to-end/README.md) contain the tested journey. The virtual probe does not execute firmware or replace hardware testing.
