/* Public previews only. Each sample must work without a profile or network. */
'use strict';
const { chromium } = require('./lib/playwright');
const { serve } = require('./showreel/lib');
const assert = require('node:assert/strict');

async function check() {
  const { server, base } = await serve();
  let browser;
  try {
    browser = await chromium.launch();
    const page = await browser.newPage({ reducedMotion:'reduce', serviceWorkers:'block' });
    await page.route('**/*', r => r.request().url().startsWith(base+'/') ? r.continue() : r.abort());
    const links = new Set();
    for (const file of ['landing','about']) {
      await page.goto(base + '/number_magic/' + file + '.html?lang=ko');
      for (const width of [320,390,600,780,1100]) for (const lang of ['ko','en','zh']) {
        await page.setViewportSize({width,height:780});
        await page.locator('.langbtn[data-lang="'+lang+'"]').click();
        await page.locator('.hero [href="#workbooks"]').click();
        const items = page.locator('.sample-volume');
        assert.equal(await items.count(),4);
        for (const a of await items.all()) {
          const url = new URL(await a.evaluate(el=>el.href));
          assert.equal(url.searchParams.get('l'),lang);
          assert.equal(url.searchParams.get('auto'),'0');
          links.add(url.href);
          const box = await a.boundingBox();
          assert(box.x>=0 && box.x+box.width<=width);
          await a.locator('img').evaluate(img=>img.decode());
        }
      }
    }
    assert.equal(links.size,12);
    for (const lang of ['ko','en','zh']) {
      await page.goto(base+'/number_magic/promo/index.html?lang='+lang+'#worksheet');
      for (const [stage,c,r] of [['preschool',0,9],['elementary',9,1],['middle',31,4],['high',73,2]]) {
        await page.locator('[data-sample="'+stage+'"]').click();
        await page.locator('#sampleCover').evaluate(img=>img.decode());
        const url = new URL(await page.locator('#sampleSource a').evaluate(el=>el.href));
        assert.equal(url.searchParams.get('l'),lang);
        assert.equal(url.searchParams.get('c'),'C'+c);
        assert.equal(url.searchParams.get('r'),String(r));
        assert.equal(url.searchParams.get('auto'),'0');
        links.add(url.href);
      }
    }
    assert.equal(links.size,24);
    for (const url of links) {
      await page.goto(url);
      await page.locator('.nm-series-front').first().waitFor();
    }
    console.log('30 layouts and 24 localized sample workbooks passed');
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}
check().catch(e=>{console.error(e);process.exitCode=1;});
