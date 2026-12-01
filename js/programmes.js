// ============================================================
// PROGRAMMES hub page scripts (programmes.html).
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

  // ---------- 1. Credential ribbon: clone the list so the loop is seamless ----------
  const ribbon = document.querySelector('.pr-ribbon');
  const track = ribbon && ribbon.querySelector('.pr-ribbon-track');
  if (track && !reduce) {
    const clone = track.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    ribbon.appendChild(clone);
  }

  // ---------- 2. Catalogue filter: sliding pill + cards reflow (FLIP) ----------
  const filter = document.querySelector('.pr-filter');
  const pill = filter && filter.querySelector('.pr-filter-pill');
  const btns = filter ? [...filter.querySelectorAll('.pr-filter-btn')] : [];
  const cards = [...document.querySelectorAll('.pr-card')];
  const count = document.getElementById('prCount');

  const movePill = (btn) => {
    if (!pill || !btn) return;
    pill.style.width = btn.offsetWidth + 'px';
    pill.style.height = btn.offsetHeight + 'px';
    pill.style.transform = `translate(${btn.offsetLeft}px, ${btn.offsetTop}px)`;
  };
  if (pill) {
    filter.classList.add('has-pill');
    const active = () => btns.find(b => b.getAttribute('aria-pressed') === 'true');
    // place without animating on first paint
    pill.style.transition = 'none';
    movePill(active());
    requestAnimationFrame(() => { pill.style.transition = ''; });
    window.addEventListener('resize', () => movePill(active()));
  }

  const apply = (key) => {
    const show = c => key === 'all' || c.dataset.tags.split(' ').includes(key);
    // FIRST: where each visible card is now
    const first = new Map(cards.filter(c => !c.classList.contains('is-hidden')).map(c => [c, c.getBoundingClientRect()]));

    cards.forEach(c => c.classList.toggle('is-hidden', !show(c)));
    const visible = cards.filter(show);
    if (count) count.textContent = `Showing ${visible.length} programme${visible.length === 1 ? '' : 's'}`;
    if (reduce) return;

    // LAST + INVERT + PLAY
    visible.forEach(c => {
      const last = c.getBoundingClientRect();
      const was = first.get(c);
      if (was) {
        const dx = was.left - last.left, dy = was.top - last.top;
        if (!dx && !dy) return;
        c.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],
          { duration: 450, easing: 'cubic-bezier(.22,.9,.25,1)' });
      } else {
        c.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }],
          { duration: 380, easing: 'ease-out' });
      }
    });
  };

  btns.forEach(btn => btn.addEventListener('click', () => {
    if (btn.getAttribute('aria-pressed') === 'true') return;
    btns.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    movePill(btn);
    apply(btn.dataset.filter);
  }));

  // ---------- 3. Ladders: rail fills upward, rungs light bottom to top ----------
  document.querySelectorAll('.pr-ladder').forEach(ladder => {
    once(ladder, el => {
      el.classList.add('is-in');
      const rungs = [...el.querySelectorAll('.pr-rung')].reverse(); // listed top-down, light bottom-up
      rungs.forEach((r, i) => setTimeout(() => r.classList.add('is-lit'), reduce ? 0 : 250 + i * 380));
    }, 0.35);
  });

  // ---------- Gentle fade-up ----------
  const blocks = document.querySelectorAll('.pr-catalogue .pr-head, .pr-routes .pr-head, .pr-included .pr-head, .pr-incl-item, .pr-close-inner');
  blocks.forEach((b, i) => {
    b.classList.add('pr-reveal');
    if (b.classList.contains('pr-incl-item')) b.style.transitionDelay = `${(i % 4) * 90}ms`;
    once(b, el => el.classList.add('is-visible'), 0.15);
  });
})();
