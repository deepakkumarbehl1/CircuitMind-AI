const { chromium } = require('playwright');
const fs = require('node:fs');
const net = require('node:net');
const assert = require('node:assert/strict');

async function main() {
  const probe = net.createServer();
  await new Promise(resolve => probe.listen(0, '127.0.0.1', resolve));
  const port = probe.address().port;
  await new Promise(resolve => probe.close(resolve));
  process.env.CIRCUITMIND_HOST = `127.0.0.1:${port}`;
  const server = require('../server')('');
  await new Promise((resolve, reject) => server.once('error', reject).listen(port, '127.0.0.1', resolve));
  let browser;
  const cases = [
    ['2N7002', 'physical:0e6938181c2f1dc60301', 'NDS7002A/D Rev. 1'],
    ['2N7002-7-F', 'physical:a64fa2d44daf737a9f02', 'DS11303 Rev. 40-2'],
    ['2N7002LT1G', 'physical:4f0311f31cc3d03d075a', '2N7002L/D Rev. 3'],
    ['2N7002P,215', 'physical:773ea9311906bfc9c778', 'Nexperia 2N7002P Rev. 3']
  ];
  const errors = [];
  try {
    browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' });
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`http://127.0.0.1:${port}`);
    await page.waitForFunction(() => document.documentElement.dataset.startup === 'ready');
    await page.locator('#nav [data-go="Architect"]').click();
    const out = process.env.CIRCUITMIND_EVIDENCE_DIR || '.review/2n7002-batch';
    fs.mkdirSync(out, { recursive: true });
    for (const [name, id, revision] of cases) {
      if (!(await page.locator('#filter').isVisible())) await page.locator('#studioAdd').click();
      await page.locator('#filter').fill(name);
      await page.locator(`[data-profile-id="${id}"]:visible`).first().click();
      const panel = page.locator('#studioSelectedEvidence');
      await panel.waitFor({ state: 'visible' });
      if (!(await panel.evaluate(element => element.open))) await panel.locator('summary').first().click();
      const review = panel.locator('details').filter({ hasText: 'Manufacturer profile review' }).first();
      if (!(await review.evaluate(element => element.open))) await review.locator('summary').click();
      assert.equal(await review.locator('li').count(), 10);
      assert.ok((await panel.textContent()).includes(`Revision: ${revision}`));
      await page.screenshot({ path: `${out}/${name.replaceAll(',', '_')}.png` });
    }
    assert.ok(await page.evaluate(() => window.CircuitMindStudio.save()));
    await page.reload();
    await page.waitForFunction(() => document.documentElement.dataset.startup === 'ready');
    assert.equal(await page.evaluate(ids => window.CircuitMindStudio.getCircuit().loads.filter(load => ids.includes(load.definition.id) && load.electricalEvidence?.status === 'verified').length, cases.map(item => item[1])), 4);
    assert.deepEqual(errors, []);
    fs.writeFileSync(`${out}/report.json`, JSON.stringify({ profiles: cases.map(item => item[0]), checksPerProfile: 10, persisted: true, errors }, null, 2) + '\n');
  } finally {
    await browser?.close();
    await new Promise(resolve => server.close(resolve));
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
