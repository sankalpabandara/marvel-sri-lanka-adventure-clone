// usage: node sect.js <outdir> <width> <height> <mode xmas|plain> <selector...>
const { chromium } = require('playwright-core');
const fs = require('fs'), path = require('path');
const [out, w, h, mode, ...sels] = process.argv.slice(2);
(async () => {
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const mobile = +w < 768;
  const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, hasTouch: mobile, isMobile: mobile, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  if (mode === 'plain') await page.addInitScript(() => { Date.prototype.getMonth = function () { return 5; }; });
  const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await page.goto('http://localhost:8080/' + (mode === 'xmas' ? '?xmas=1' : ''), { waitUntil: 'load' });
  fs.mkdirSync(out, { recursive: true });
  for (const s of sels) {
    const el = page.locator(s).first();
    await el.scrollIntoViewIfNeeded(); await page.waitForTimeout(s.includes('map') ? 3500 : 600);
    await el.screenshot({ path: path.join(out, `${w}-${s.replace(/[^a-z0-9]+/gi, '_')}.png`) });
  }
  if (errs.length) console.log('ERRORS', errs);
  await browser.close();
})();
