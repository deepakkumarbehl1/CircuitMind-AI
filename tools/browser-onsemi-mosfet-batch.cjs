const { chromium } = require('playwright');
const fs = require('node:fs');
const net = require('node:net');
const assert = require('node:assert/strict');
async function main() {
  const probe = net.createServer(); await new Promise(resolve => probe.listen(0, '127.0.0.1', resolve));
  const port = probe.address().port; await new Promise(resolve => probe.close(resolve));
  process.env.CIRCUITMIND_HOST = `127.0.0.1:${port}`;
  const server = require('../server')(''); await new Promise((resolve, reject) => server.once('error', reject).listen(port, '127.0.0.1', resolve));
  let browser; const cases = [['BSS138', 'physical:c10a533eee70cc059e52', 'BSS138/D Rev. 7'], ['BS170', 'physical:e481923a54d5682a7a0b', 'MMBF170/D Rev. 9']]; const errors = [];
  try {
    browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' });
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); page.on('pageerror', error => errors.push(error.message));
    await page.goto(`http://127.0.0.1:${port}`); await page.waitForFunction(() => document.documentElement.dataset.startup === 'ready', { timeout: 60000 }); await page.locator('#nav [data-go="Architect"]').click();
    const out = process.env.CIRCUITMIND_EVIDENCE_DIR || '.review/onsemi-mosfet-batch'; fs.mkdirSync(out, { recursive: true });
    for (const [name, id, revision] of cases) { if (!(await page.locator('#filter').isVisible())) await page.locator('#studioAdd').click(); await page.locator('#filter').fill(name); await page.locator(`[data-profile-id="${id}"]:visible`).first().click(); const panel = page.locator('#studioSelectedEvidence'); await panel.waitFor({ state: 'visible' }); if (!(await panel.evaluate(element => element.open))) await panel.locator('summary').first().click(); const review = panel.locator('details').filter({ hasText: 'Manufacturer profile review' }).first(); if (!(await review.evaluate(element => element.open))) await review.locator('summary').click(); assert.equal(await review.locator('li').count(), 10); assert.ok((await panel.textContent()).includes(`Revision: ${revision}`)); await page.screenshot({ path: `${out}/${name}.png` }); }
    assert.ok(await page.evaluate(() => window.CircuitMindStudio.save())); await page.reload(); await page.waitForFunction(() => document.documentElement.dataset.startup === 'ready', { timeout: 60000 }); assert.equal(await page.evaluate(ids => window.CircuitMindStudio.getCircuit().loads.filter(load => ids.includes(load.definition.id) && load.electricalEvidence?.status === 'verified').length, cases.map(item => item[1])), 2); assert.deepEqual(errors, []); fs.writeFileSync(`${out}/report.json`, JSON.stringify({ profiles: cases.map(item => item[0]), checksPerProfile: 10, persisted: true, errors }, null, 2) + '\n');
  } finally { await browser?.close(); await new Promise(resolve => server.close(resolve)); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
