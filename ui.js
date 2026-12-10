/* Page-wide interface behaviour: header state, back to top, section reveal, filter markers,
   community form note, hero wordmark light, mobile dock and its menu sheet.
   Replaces upgrade.js (decorative tilt, glow, pop-up and count-up effects were removed in the redesign). */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');

  /* header: solid once the page scrolls; back-to-top button after the first screens */
  const header = document.querySelector('.ref-header');
  const top = document.createElement('button');
  top.type = 'button'; top.className = 'to-top'; top.setAttribute('aria-label', 'Back to top');
  top.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6"/></svg>';
  document.body.append(top);
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    header?.classList.toggle('scrolled', scrollY > 24);
    top.classList.toggle('show', scrollY > 1200);
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  top.addEventListener('click', () => {
    scrollTo({ top: 0, behavior: reduce.matches ? 'auto' : 'smooth' });
    document.querySelector('.brand')?.focus({ preventScroll: true });
  });

  /* section reveal: one gentle fade per section. Added by script only, so content stays visible if this fails. */
  if ('IntersectionObserver' in window && !reduce.matches) {
    const io = new IntersectionObserver((entries, observer) => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); observer.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    for (const el of document.querySelectorAll('main > section:not(.hero):not(.stats)')) {
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight) continue; // never hide what is already on screen
      el.classList.add('rv'); io.observe(el);
    }
  }

  /* index filters: one bar slides under the pressed button */
  function indexFilter(group) {
    const bar = document.createElement('span');
    bar.className = 'filter-bar'; bar.setAttribute('aria-hidden', 'true');
    group.append(bar);
    let first = true;
    const place = () => {
      const on = group.querySelector('button[aria-pressed="true"]');
      if (!on || on.hidden || !on.offsetWidth) { bar.style.opacity = '0'; return; }
      if (first) bar.style.transition = 'none';
      bar.style.opacity = '1';
      bar.style.width = on.offsetWidth + 'px';
      bar.style.transform = 'translateX(' + on.offsetLeft + 'px)';
      if (first) { bar.offsetWidth; bar.style.transition = ''; first = false; }
      // keep the chosen item in view when the row scrolls sideways (phones)
      if (group.scrollWidth > group.clientWidth + 2) {
        const left = on.offsetLeft - group.scrollLeft, right = left + on.offsetWidth;
        if (left < 0 || right > group.clientWidth) group.scrollTo({ left: on.offsetLeft - 16, behavior: reduce.matches ? 'auto' : 'smooth' });
      }
    };
    new MutationObserver(place).observe(group, { subtree: true, attributes: true, attributeFilter: ['aria-pressed', 'hidden'], childList: true });
    new ResizeObserver(place).observe(group);
    document.fonts?.ready.then(place);
    place();
  }
  document.querySelectorAll('.index-filter').forEach(indexFilter);

  /* community form: there is no backend, so be plain about what happens */
  const form = document.querySelector('#community');
  if (form) {
    const status = document.createElement('p');
    status.className = 'form-status'; status.setAttribute('role', 'status');
    form.append(status);
    form.addEventListener('submit', () => {
      status.textContent = 'Our WhatsApp channel should now be open in a new tab. Tap Follow there to join.';
    });
  }

  /* hero wordmark (outside December): each figure fills in as the mouse comes near it. Desktop pointer only. */
  const wm = document.querySelector('.hero .wordmark');
  if (wm && !document.documentElement.classList.contains('xmas') && fine.matches && !reduce.matches) {
    const W = 1556, H = 577, R = 170;
    const figs = [[125, 40, 365, 350], [415, 50, 620, 345], [676, 0, 1150, 355], [1050, 130, 1460, 376]].map(([x0, y0, x1, y1]) => {
      const im = document.createElement('img');
      im.className = 'wordmark-fig'; im.src = 'assets/wordmark-fill.png?v=13'; im.alt = ''; im.setAttribute('aria-hidden', 'true');
      im.style.clipPath = `inset(${100 * y0 / H}% ${100 * (W - x1) / W}% ${100 * (H - y1) / H}% ${100 * x0 / W}%)`;
      wm.appendChild(im);
      return { im, x0, y0, x1, y1, v: 0, t: 0 };
    });
    let px = -1e4, py = -1e4, raf = 0;
    const loop = () => {
      let busy = false;
      for (const f of figs) {
        const d = Math.hypot(Math.max(f.x0 - px, 0, px - f.x1), Math.max(f.y0 - py, 0, py - f.y1));
        f.t = Math.min(1, Math.max(0, (R - d) / (R * .6)));
        f.v += (f.t - f.v) * (f.t > f.v ? .22 : .09);
        if (Math.abs(f.t - f.v) < .004) f.v = f.t; else busy = true;
        f.im.style.opacity = f.v.toFixed(3);
      }
      raf = busy ? requestAnimationFrame(loop) : 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    wm.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const b = wm.getBoundingClientRect();
      px = (e.clientX - b.left) * W / b.width; py = (e.clientY - b.top) * H / b.height; kick();
    });
    wm.addEventListener('pointerleave', () => { px = py = -1e4; kick(); });
  }

  /* mobile dock: mark the section in view; About opens a sheet with the remaining pages */
  const dock = document.querySelector('.mobile-dock');
  if (dock) {
    const links = [...dock.querySelectorAll('a')];
    const inPage = links.filter(a => a.hash && a.getAttribute('href').startsWith('#'));
    const seen = new Map();
    const pick = () => {
      let best = null, ratio = 0;
      for (const a of inPage) { const v = seen.get(a.hash) || 0; if (v > ratio) { ratio = v; best = a; } }
      for (const a of inPage) a === best ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current');
    };
    const io = new IntersectionObserver(entries => {
      for (const e of entries) seen.set('#' + e.target.id, e.isIntersecting ? e.intersectionRatio : 0);
      pick();
    }, { threshold: [0, .2, .4, .6] });
    for (const a of inPage) { const t = document.querySelector(a.hash); if (t) io.observe(t); }

    const about = dock.querySelector('[data-dock="about"]');
    const src = document.querySelectorAll('.nav-dropdown > div a');
    if (about && src.length) {
      const sheet = document.createElement('div');
      sheet.className = 'dock-sheet'; sheet.id = 'dock-sheet'; sheet.hidden = true;
      sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', 'More pages');
      const daily = document.querySelector('#nav > a[href$="/daily-activities"]');
      sheet.innerHTML = (daily ? '<a class="sheet-lead" href="' + daily.getAttribute('href') + '">Daily activities</a>' : '') +
        '<h2>About The Marvel</h2><div>' + [...src].map(a => '<a href="' + a.getAttribute('href') + '">' + a.textContent + '</a>').join('') + '</div>';
      document.body.appendChild(sheet);
      about.setAttribute('aria-controls', 'dock-sheet');
      about.setAttribute('aria-expanded', 'false');
      const setOpen = open => {
        sheet.hidden = !open; about.setAttribute('aria-expanded', String(open));
        if (open) sheet.querySelector('a')?.focus();
      };
      about.addEventListener('click', e => { e.preventDefault(); setOpen(sheet.hidden); });
      document.addEventListener('click', e => { if (!sheet.hidden && !sheet.contains(e.target) && !about.contains(e.target)) setOpen(false); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) { setOpen(false); about.focus(); } });
      sheet.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
    }
  }
})();
