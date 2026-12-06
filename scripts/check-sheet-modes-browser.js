// Exercises the linked worksheet without opening a camera, sending data, or printing on paper.
const assert = require('node:assert/strict');
const { serve } = require('./showreel/lib');
const { chromium } = require('./lib/playwright');
(async () => {
  const { base, server } = await serve();
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({viewport:{width:390,height:844}, hasTouch:true, isMobile:true});
    const root = (process.env.NM_MODE_HOST || base) + '/number_magic/ws.html?';
    async function open(params){
      await page.goto(root+params);
      await page.waitForFunction(() => window.NM_WS_READY, null, {timeout:60000});
    }
    const mode = () => page.getAttribute('body','data-ws-mode');
    await open('c=C5&r=5&w=2026-W49&mode=pen');
    assert.equal(await mode(),'pen');
    for(const width of [320,390,768,1024]){
      await page.setViewportSize({width,height:844});
      for(const id of ['wsPen','wsPhoto','wsPrint']){
        const b=await page.locator('#'+id).boundingBox();
        assert(b && b.height>=44 && b.x>=0 && b.x+b.width<=width+1, id+' @ '+width);
      }
    }
    await page.click('[data-pen=plus]');
    assert.equal(await mode(),'pen');
    assert.equal(await page.innerText('[data-pen=fit]'),'125%');
    await page.click('#wsPhoto');
    assert.equal(await mode(),'photo');
    assert(await page.locator('.nm-ph-panel').isVisible());
    assert(!await page.locator('.nm-pen-bar').isVisible());
    await page.click('.nm-ph-panel [data-close]');
    assert.equal(await mode(),'pen');
    await page.click('#wsPrint');
    assert.equal(await mode(),'print');
    assert(await page.locator('.nm-nup').isVisible());
    assert(!await page.locator('.nm-pen-bar').isVisible());
    assert.match(await page.innerText('.nm-nup'),/사진 채점/);
    await page.click('.nm-nup-no');
    assert.equal(await mode(),'pen');
    await page.emulateMedia({media:'print'});
    assert(!await page.locator('.nm-pen-bar').isVisible());
    assert(await page.locator('.nm-ph-qr').first().isVisible());
    await page.evaluate(()=>document.documentElement.classList.add('ws-nup2'));
    assert(!await page.locator('.nm-ph-qr').first().isVisible());
    await page.emulateMedia({media:'screen'});
    await open('c=C5&s=5&p=1&w=2026-W49&auto=0');
    assert(await page.locator('#wsPen').isVisible());
    assert(await page.locator('#wsPhoto').isVisible());
    await open('c=C5&refs=E1.999&amt=1&mode=photo');
    assert.equal(await page.evaluate(()=>window.NM_WS_READY),'error');
    console.log('PASS: three modes, four screen widths, zoom, cancel, print, managed link and invalid QR');
  } finally { await browser.close(); server.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
