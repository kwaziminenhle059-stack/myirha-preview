// ============================================================
// OUR APPROACH page scripts (our-approach.html).
// ============================================================
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const once = (el, cb, threshold = 0.3) => {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { cb(el); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => { if (en.isIntersecting) { cb(en.target); io.unobserve(en.target); } });
    }, { threshold });
    io.observe(el);
  };

  // ---------- 1. Heading: words come into focus one by one ----------
  const title = document.querySelector('[data-reveal-words]');
  if (title) {
    const words = title.textContent.trim().split(/\s+/);
    title.setAttribute('aria-label', title.textContent.trim());
    title.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true" style="transition-delay:${i * 90}ms">${w}</span>`).join(' ');
    requestAnimationFrame(() => requestAnimationFrame(() => title.classList.add('is-in')));
  }

  // ---------- 2. Stacking cards: earlier cards shrink and dim as later ones arrive ----------
  const cards = [...document.querySelectorAll('.ap-card')];
  cards.forEach((c, i) => c.style.setProperty('--i', i));
  if (!reduce && cards.length) {
    let ticking = false;
    const update = () => {
      ticking = false;
      if (window.innerWidth <= 760) { cards.forEach(c => { c.style.transform = ''; c.style.filter = ''; }); return; }
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) { card.style.transform = ''; card.style.filter = ''; return; }
        const a = card.getBoundingClientRect(), b = next.getBoundingClientRect();
        // 0 when the next card is a full card-height below, 1 when it has covered this one
        const p = Math.min(1, Math.max(0, 1 - (b.top - a.top) / a.height));
        card.style.transform = `scale(${1 - p * 0.06})`;
        card.style.filter = `brightness(${1 - p * 0.12})`;
      });
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  // ---------- 3. Two sides glide together ----------
  once(document.querySelector('.ap-sides-grid'), el => el.classList.add('is-in'), 0.3);

  // ---------- 4. Highlighter sweep on the quote ----------
  once(document.querySelector('.ap-quote-fig'), el => el.classList.add('is-in'), 0.5);

  // ---------- Gentle fade-up ----------
  const blocks = document.querySelectorAll('.ap-principles .ap-heading, .ap-sides .ap-heading, .ap-sides .ap-lead, .ap-quote-slot, .ap-close-inner');
  blocks.forEach(b => b.classList.add('ap-reveal'));
  blocks.forEach(b => once(b, el => el.classList.add('is-visible'), 0.15));
})();
