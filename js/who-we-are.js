// ============================================================
// WHO WE ARE page scripts (who-we-are.html).
// ============================================================
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const once = (el, cb, threshold = 0.25) => {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { cb(el); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => { if (en.isIntersecting) { cb(en.target); io.unobserve(en.target); } });
    }, { threshold });
    io.observe(el);
  };

  // Eras track fills left to right
  once(document.querySelector('.wa-eras'), el => el.classList.add('is-visible'), 0.3);

  // Footprint figures count up
  const counters = [...document.querySelectorAll('.wa-figs [data-count]')];
  once(document.querySelector('.wa-figs'), () => counters.forEach((el, i) => {
    const end = parseInt(el.dataset.count, 10);
    if (reduce) { el.textContent = end; return; }
    const t0 = performance.now() + i * 90, dur = 1200;
    el.textContent = '0';
    const tick = (t) => {
      const k = Math.max(0, Math.min(1, (t - t0) / dur));
      el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }), 0.35);

  // Gentle fade-up
  const blocks = document.querySelectorAll('.wa-story .wa-heading, .wa-founder-photo, .wa-founder-text, .wa-do .wa-heading, .wa-do-col, .wa-sister, .wa-foot .wa-heading, .wa-team-head, .wa-person, .wa-close-inner');
  blocks.forEach(b => b.classList.add('wa-reveal'));
  blocks.forEach((b, i) => {
    if (b.classList.contains('wa-person') || b.classList.contains('wa-do-col')) b.style.transitionDelay = (i % 4) * 90 + 'ms';
    once(b, el => el.classList.add('is-visible'), 0.12);
  });
})();

// ================= TEAM — mobile carousel dots =================
(() => {
  const list = document.getElementById('waPeople');
  const wrap = document.getElementById('waDots');
  if (!list || !wrap) return;
  const items = [...list.children];
  const pad = () => parseFloat(getComputedStyle(list).scrollPaddingLeft) || 0;
  const dots = items.map((_, i) => {
    const d = document.createElement('button');
    d.type = 'button'; d.className = 'wa-dot'; d.tabIndex = -1;
    d.addEventListener('click', () => list.scrollTo({ left: items[i].offsetLeft - list.offsetLeft - pad(), behavior: 'smooth' }));
    wrap.appendChild(d);
    return d;
  });
  const update = () => {
    let idx = 0, best = Infinity;
    items.forEach((it, i) => { const dist = Math.abs(it.offsetLeft - list.offsetLeft - pad() - list.scrollLeft); if (dist < best) { best = dist; idx = i; } });
    dots.forEach((d, i) => d.classList.toggle('is-active', i === idx));
  };
  list.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();
