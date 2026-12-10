// usage: node shoot.js <outdir> [xmas|plain|both] [widths...]
const { chromium } = require('playwright-core');
const fs = require('fs'), path = require('path');
const out = process.argv[2] || 'shots';
const mode = process.argv[3] || 'both';
const all = [[360,800],[390,844],[430,932],[768,1024],[1024,768],[1366,768],[1440,900],[1920,1080],[2560,1440]];
const pick = process.argv.slice(4).map(Number);
const vps = pick.length ? all.filter(v => pick.includes(v[0])) : all;
(async () => {
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--autoplay-policy=no-user-gesture-required'] });
  const report = {};
  for (const m of (mode === 'both' ? ['xmas', 'plain'] : [mode])) {
    for (const [w, h] of vps) {
      const mobile = w < 768;
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: mobile, isMobile: mobile });
      const page = await ctx.newPage();
      if (m === 'plain') await page.addInitScript(() => { Date.prototype.getMonth = function () { return 5; }; });
      const errs = [], fails = [];
      page.on('console', msg => { if (msg.type() === 'error') errs.push(msg.text()); });
      page.on('pageerror', e => errs.push('pageerror: ' + e.message));
      page.on('requestfailed', r => { if (!/tiles\.openfreemap|\.mp4/.test(r.url())) fails.push(r.url() + ' ' + (r.failure() || {}).errorText); });
      page.on('response', r => { if (r.status() >= 400) fails.push(r.status() + ' ' + r.url()); });
      await page.goto('http://localhost:8080/' + (m === 'xmas' ? '?xmas=1' : ''), { waitUntil: 'load' });
      // scroll through so lazy content, map and reveals run
      const H = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < H; y += Math.round(h * .7)) { await page.evaluate(y => scrollTo(0, y), y); await page.waitForTimeout(140); }
      await page.waitForTimeout(1200);
      await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(700);
      const dir = path.join(out, m); fs.mkdirSync(dir, { recursive: true });
      await page.screenshot({ path: path.join(dir, `${w}x${h}-fold.png`) });
      await page.screenshot({ path: path.join(dir, `${w}x${h}-full.png`), fullPage: true });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      report[`${m} ${w}x${h}`] = { errs, fails: [...new Set(fails)], overflowX: overflow };
      await ctx.close();
    }
  }
  fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(report, null, 1));
  console.log(JSON.stringify(report, null, 1));
  await browser.close();
})();
