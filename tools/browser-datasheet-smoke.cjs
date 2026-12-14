const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const url = process.env.CIRCUITMIND_URL || 'http://127.0.0.1:4178/';
const pdf = process.env.DATASHEET_PDF;
if (!pdf || !fs.existsSync(pdf)) { console.error('Set DATASHEET_PDF to a local manufacturer PDF.'); process.exit(2); }
(async () => {
  const executablePath = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
  const browser = await chromium.launch({ headless: true, executablePath });
  const page = await browser.newPage();
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  const input = page.locator('#electricalInspector input[type=file]');
  await input.waitFor({ state: 'visible', timeout: 10000 });
  await input.setInputFiles(path.resolve(pdf));
  await page.waitForFunction(() => document.querySelector('#electricalInspector')?.textContent.includes('Evidence pages:'), null, { timeout: 30000 });
  await page.screenshot({ path: 'browser-datasheet-smoke.png', fullPage: true });
  fs.writeFileSync('browser-datasheet-smoke.json', JSON.stringify({ url, pdf: path.basename(pdf), evidenceVisible: true }, null, 2));
  await browser.close();
  console.log('PDF upload and enrichment evidence rendered successfully.');
})().catch(err => { console.error(err.stack || err); process.exitCode = 1; });
