# Manual browser acceptance checklist

Use this checklist when direct localhost browser access is available. The automated handler-routed evidence is already recorded in `browser-ide-acceptance.json` and `browser-registry-acceptance.json`; this checklist covers the remaining actual-process check.

1. From the CircuitMind repository root, run the following PowerShell commands in one window, then open the shown URL in Chrome:
   ```powershell
   Set-Location 'C:\Users\darsh\Downloads\atelier-study-nov-30-2026-8-25-03-pm\CircuitMind-AI'
   npm start
   ```
   In a second PowerShell window run `Start-Process 'http://127.0.0.1:4178/'`. If your checkout is elsewhere, replace only the `Set-Location` path. Stop the server with `Ctrl+C` when finished.
2. Confirm the splash disappears and the Learn workspace loads without a console error.
3. Choose **Architect**. Confirm the left component library is open, searchable and shows indexed/placement counts; confirm the center canvas and right CircuitGuard/Mentor inspector are visible together.
4. Search for an exact resistor variant and click it twice. Confirm two separate visible physical parts appear, each with documented terminals and no orphan record.
5. Search for a capacitor, HC-SR04, XL6009, battery, DRV8833 and ESP32-S3 variant. Confirm each exact physical artwork and terminal labels appear on the same canvas.
6. Click two documented terminals to create a wire. Drag a part, rotate it, zoom in/out and drag empty canvas space to pan. Confirm wires stay attached to the physical terminals.
7. Remove the last part, use Undo, then Redo. Confirm the canvas and CircuitGuard findings change with the project state.
8. Reload the page. Confirm the placed parts, wire, rotation and project selection persist.
9. Open **Review**, run **Scan Entire Project**, and confirm findings and missing-component BOM reflect the current topology. Open Mentor tabs for recommendations, compatibility, BOM and corrections.
10. Open **Simulate** and **Code** to confirm the instrument controls and firmware views remain accessible without changing the saved topology. The Simulate drawer should open inside the viewport rather than pushing the workspace below it.

Record browser console errors, failed asset requests, the selected variants and a screenshot at an ordinary laptop resolution. Do not mark direct localhost acceptance passed if any step fails.

For a clean-checkout smoke test, use a fresh directory and install only the declared package dependencies:

```powershell
git clone <repository-url> CircuitMind-AI-clean
Set-Location .\CircuitMind-AI-clean
npm install
npm start
Start-Process 'http://127.0.0.1:4178/'
```

The repository URL is intentionally left as a placeholder because this local workspace does not publish a canonical remote URL. The clean checkout must contain `kicad.js`, `symbol-data.js`, `KICAD-LICENSE.md` and the importer tool before this check is considered complete.
