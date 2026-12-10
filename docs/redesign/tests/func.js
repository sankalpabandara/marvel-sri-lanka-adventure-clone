// Functional regression checks. usage: node func.js [xmas|plain]
const { chromium } = require('playwright-core');
const mode = process.argv[2] || 'xmas';
const results = [];
const ok = (name, pass, info = '') => results.push({ name, pass: !!pass, info });
(async () => {
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--autoplay-policy=no-user-gesture-required'] });
  const url = 'http://localhost:8080/' + (mode === 'xmas' ? '?xmas=1' : '');
  const init = p => mode === 'plain' && p.addInitScript(() => { Date.prototype.getMonth = function () { return 5; }; });

  /* ---------- desktop ---------- */
  let ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  let page = await ctx.newPage(); await init(page);
  const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await page.goto(url, { waitUntil: 'load' }); await page.waitForTimeout(800);

  // activity filters
  const counts = { 'All': 8, 'Abseiling': 2, 'Rope jumping': 1, 'Jet ski tours': 1, 'Rafting': 1, 'Kayaking': 1, 'Hiking': 2 };
  for (const [name, n] of Object.entries(counts)) {
    await page.click(`#terrain button[data-name="${name}"]`); await page.waitForTimeout(380);
    const r = await page.evaluate(name => {
      const b = document.querySelector(`#terrain button[data-name="${name}"]`), bar = document.querySelector('#terrain .filter-bar');
      const pressed = [...document.querySelectorAll('#terrain button')].filter(x => x.getAttribute('aria-pressed') === 'true').map(x => x.dataset.name);
      const br = bar.getBoundingClientRect(), bb = b.getBoundingClientRect();
      return { tiles: document.querySelectorAll('#grid .tile').length, pressed, barOk: Math.abs(br.left - bb.left) < 2 && Math.abs(br.width - bb.width) < 2 };
    }, name);
    ok(`filter ${name}`, r.tiles === n && r.pressed.length === 1 && r.pressed[0] === name && r.barOk, JSON.stringify(r));
  }
  ok('no capsule frames on filters', await page.evaluate(() => [...document.querySelectorAll('#terrain button')].every(b => { const s = getComputedStyle(b); return parseFloat(s.borderTopWidth) === 0 && s.backgroundColor === 'rgba(0, 0, 0, 0)' && parseFloat(s.borderRadius) === 0; })));
  ok('filter touch targets >= 44px', await page.evaluate(() => [...document.querySelectorAll('#terrain button,.gear-filters button')].every(b => b.getBoundingClientRect().height >= 44)));
  // keyboard on filters
  await page.focus('#terrain button[data-name="All"]'); await page.keyboard.press('Tab'); await page.keyboard.press('Enter'); await page.waitForTimeout(200);
  ok('filter keyboard (Tab + Enter)', await page.evaluate(() => document.querySelector('#terrain [aria-pressed=true]').dataset.name === 'Abseiling'));
  await page.click('#terrain button[data-name="All"]');

  // rail arrows
  await page.evaluate(() => document.querySelector('#grid').scrollIntoView()); await page.waitForTimeout(300);
  const s0 = await page.evaluate(() => document.querySelector('#grid').scrollLeft);
  await page.click('#adventure-next'); await page.waitForTimeout(700);
  ok('adventure rail next scrolls', await page.evaluate(s0 => document.querySelector('#grid').scrollLeft > s0, s0));

  // hero carousel next
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(200);
  const t0 = await page.textContent('#group-title'); await page.click('#next'); await page.waitForTimeout(1300);
  ok('hero collection next', (await page.textContent('#group-title')) !== t0);

  // About menu: keyboard + Escape
  await page.focus('.nav-dropdown summary'); await page.keyboard.press('Enter'); await page.waitForTimeout(150);
  const menu = await page.evaluate(() => { const d = document.querySelector('.nav-dropdown'), r = d.querySelector('div').getBoundingClientRect(); return { open: d.open, inView: r.right <= innerWidth && r.bottom <= innerHeight, links: d.querySelectorAll('a').length }; });
  await page.keyboard.press('Escape'); await page.waitForTimeout(100);
  ok('About menu opens by keyboard, 11 links, not clipped, Escape closes', menu.open && menu.inView && menu.links === 11 && !(await page.evaluate(() => document.querySelector('.nav-dropdown').open)), JSON.stringify(menu));

  // currency
  await page.selectOption('#currency', 'LKR'); await page.waitForTimeout(100);
  const lkr = await page.textContent('#gear .product strong');
  await page.selectOption('#currency', 'USD');
  ok('currency changes prices', /^Rs /.test(lkr) && /^\$/.test(await page.textContent('#gear .product strong')), lkr);

  // gear filter
  await page.click('.gear-filters button[data-name="Apparel"]');
  const vis = await page.evaluate(() => [...document.querySelectorAll('#gear .product')].filter(p => !p.hidden).length);
  await page.click('.gear-filters button[data-name="All gear"]');
  ok('shop filter Apparel shows 2', vis === 2, vis);

  // map
  await page.evaluate(() => document.querySelector('#map-shell').scrollIntoView()); await page.waitForTimeout(4000);
  ok('map initialised with markers', await page.evaluate(() => document.querySelectorAll('.map-pin').length === 7), await page.evaluate(() => document.querySelectorAll('.map-pin').length));
  ok('map attribution present', await page.evaluate(() => /OpenStreetMap/.test(document.querySelector('.leaflet-control-attribution')?.textContent || '')));
  await page.click('#map-filters button:nth-child(4)'); await page.waitForTimeout(500);
  ok('map filter single offering opens popup', await page.evaluate(() => document.querySelectorAll('.map-pin').length === 1 && !!document.querySelector('.leaflet-popup a[href*="/activities/"]')));
  await page.fill('#map-search', 'zzzz'); await page.waitForTimeout(200);
  ok('map empty state shown', await page.evaluate(() => !document.querySelector('#map-empty').hidden));
  await page.click('#map-clear'); await page.waitForTimeout(300);
  ok('map empty-state reset', await page.evaluate(() => document.querySelectorAll('.map-pin').length === 7 && document.querySelector('#map-search').value === ''));
  await page.fill('#map-search', 'ella'); await page.waitForTimeout(300);
  ok('map search ella', await page.evaluate(() => document.querySelectorAll('.map-pin').length === 1));
  await page.click('#map-reset'); await page.click('#map-expand'); await page.waitForTimeout(300);
  const max = await page.evaluate(() => { const r = document.querySelector('#map-shell').getBoundingClientRect(); return r.width === innerWidth && Math.abs(r.height - innerHeight) < 2; });
  await page.keyboard.press('Escape'); await page.waitForTimeout(200);
  ok('map fullscreen on/off', max && !(await page.evaluate(() => document.querySelector('#map-shell').classList.contains('map-max'))));
  const z0 = await page.evaluate(() => document.querySelector('.leaflet-proxy').style.transform);
  await page.click('#map-plus'); await page.waitForTimeout(500);
  ok('map zoom in', (await page.evaluate(() => document.querySelector('.leaflet-proxy').style.transform)) !== z0);
  await page.selectOption('#destination', '3'); await page.waitForTimeout(100);
  ok('destination picker updates card', (await page.getAttribute('#destination-card', 'href')).endsWith('/rafting') && (await page.textContent('#place-name')) === 'Kitulgala');

  // film
  await page.evaluate(() => document.querySelector('#adventure-film').scrollIntoView()); await page.waitForTimeout(300);
  ok('film not preloaded', (await page.getAttribute('#watch-player', 'preload')) === 'none');
  await page.click('#film-play'); await page.waitForTimeout(1500);
  const film = await page.evaluate(() => { const v = document.querySelector('#watch-player'); return { paused: v.paused, t: v.currentTime, btnHidden: document.querySelector('#film-play').hidden, controls: v.controls }; });
  ok('film plays from button, native controls kept', !film.paused && film.btnHidden && film.controls, JSON.stringify(film));
  await page.evaluate(() => document.querySelector('#watch-player').pause());

  // reviews
  await page.evaluate(() => document.querySelector('.reviews').scrollIntoView()); await page.waitForTimeout(300);
  const c0 = await page.textContent('#review-count'); await page.click('#review-next'); await page.waitForTimeout(800);
  const c1 = await page.textContent('#review-count'); await page.click('#review-prev'); await page.waitForTimeout(800);
  ok('review next/prev', c0 === '1 / 25' && c1 === '2 / 25' && (await page.textContent('#review-count')) === '1 / 25', c0 + ' ' + c1);
  const lbl = await page.getAttribute('#review-play', 'aria-label'); await page.click('#review-play');
  ok('review pause toggles', lbl !== (await page.getAttribute('#review-play', 'aria-label')), lbl);
  const more = page.locator('.review-row .review:first-child .review-more');
  if (await more.isVisible()) {
    await more.click();
    ok('review read more expands full text', await page.evaluate(() => { const q = document.querySelector('.review-row .review:first-child blockquote'); return q.scrollHeight <= q.clientHeight + 2 && document.querySelector('.review-row .review:first-child .review-more').getAttribute('aria-expanded') === 'true'; }));
  } else ok('review read more expands full text', false, 'button not visible');
  ok('reviews untouched (25, Google links)', await page.evaluate(() => document.querySelectorAll('.review').length === 25 && document.querySelectorAll('.review .byline a[href="https://g.page/r/CZCUzqjBqlrPEBI"]').length === 25));

  // partners
  ok('partner + training links', await page.evaluate(() => document.querySelectorAll('.orgs a[href$="/partners"]').length === 4 && document.querySelectorAll('.orgs a[href$="/certifications"]').length === 3));

  // community form: required validation, no fake success before submit
  await page.click('#community .cta');
  ok('community form validates required fields', await page.evaluate(() => !document.querySelector('#community').checkValidity() && document.querySelector('.form-status').textContent === ''));

  // back to top
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight)); await page.waitForTimeout(400);
  await page.click('.to-top'); await page.waitForTimeout(3500);
  ok('back to top', await page.evaluate(() => scrollY < 5));

  // links
  const links = await page.evaluate(() => [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')));
  const internal = links.filter(h => h.startsWith('#'));
  ok('in-page anchors resolve', (await page.evaluate(l => l.filter(h => h.length > 1 && !document.querySelector(h)), internal)).length === 0);
  ok('no empty hrefs', links.every(h => h && h !== '#'));

  // christmas
  if (mode === 'xmas') {
    const x = await page.evaluate(() => { const c = document.querySelector('.xmas-snow'); return { cap: !!document.querySelector('.wm-x .wm-cap'), snow: !!c && getComputedStyle(c).pointerEvents === 'none', greet: !!document.querySelector('.xmas-greet') }; });
    ok('christmas logo, snow (no pointer events), greeting', x.cap && x.snow && x.greet, JSON.stringify(x));
  } else {
    ok('plain mode: no christmas layers', await page.evaluate(() => !document.documentElement.classList.contains('xmas') && !document.querySelector('.wm-x,.xmas-snow')));
  }
  ok('no console errors (desktop)', errs.length === 0, errs.join(' | '));
  await ctx.close();

  /* ---------- phone ---------- */
  ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  page = await ctx.newPage(); await init(page);
  const errs2 = []; page.on('pageerror', e => errs2.push(e.message));
  await page.goto(url, { waitUntil: 'load' }); await page.waitForTimeout(800);
  ok('phone: no horizontal overflow', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  ok('phone: dock visible with 5 items', await page.evaluate(() => { const d = document.querySelector('.mobile-dock'); return getComputedStyle(d).display !== 'none' && d.querySelectorAll('a').length === 5; }));
  await page.tap('.mobile-dock [data-dock="about"]'); await page.waitForTimeout(200);
  const sheet = await page.evaluate(() => { const s = document.querySelector('.dock-sheet'); return { open: !s.hidden, links: s.querySelectorAll('a').length, daily: !!s.querySelector('a[href$="/daily-activities"]') }; });
  ok('phone: About sheet opens with all pages', sheet.open && sheet.links === 12 && sheet.daily, JSON.stringify(sheet));
  await page.keyboard.press('Escape');
  ok('phone: sheet closes', await page.evaluate(() => document.querySelector('.dock-sheet').hidden));
  await page.evaluate(() => document.querySelector('#terrain').scrollIntoView({ block: 'center' })); await page.waitForTimeout(200);
  await page.tap('#terrain button[data-name="Hiking"]'); await page.waitForTimeout(500);
  ok('phone: last filter reachable and in view', await page.evaluate(() => { const b = document.querySelector('#terrain button[data-name="Hiking"]').getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth && document.querySelectorAll('#grid .tile').length === 2; }));
  await page.evaluate(() => document.querySelector('#map-shell').scrollIntoView()); await page.waitForTimeout(4000);
  ok('phone: map tools do not overlap the dock', await page.evaluate(() => { const t = document.querySelector('.map-tools').getBoundingClientRect(), d = document.querySelector('.mobile-dock').getBoundingClientRect(); return document.querySelectorAll('.map-pin').length === 7 && (t.bottom <= d.top || t.top >= d.bottom || t.bottom < 0); }));
  ok('phone: no console errors', errs2.length === 0, errs2.join(' | '));
  await ctx.close();
  await browser.close();
  for (const r of results) console.log((r.pass ? 'PASS ' : 'FAIL ') + r.name + (r.pass ? '' : '  -> ' + r.info));
  console.log(`${results.filter(r => r.pass).length}/${results.length} passed (${mode})`);
})();
