// ============================================================
// BUILT ENVIRONMENT & CIVIL page scripts (built-environment.html).
// Shared scripts live in js/global.js.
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

  // ---------- Header: crop marks draw in ----------
  const hero = document.querySelector('.be-hero');
  if (hero) requestAnimationFrame(() => hero.classList.add('is-ready'));

  // ---------- Designation cards (tabs) ----------
  const cards = [...document.querySelectorAll('.be-card')];
  const show = (card, focus) => {
    cards.forEach(c => {
      const on = c === card;
      c.classList.toggle('is-active', on);
      c.setAttribute('aria-selected', on ? 'true' : 'false');
      c.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(c.getAttribute('aria-controls'));
      panel.hidden = !on;
      panel.classList.toggle('is-active', on);
      if (on && !reduce) { panel.classList.remove('is-entering'); void panel.offsetWidth; panel.classList.add('is-entering'); }
    });
    if (focus) card.focus();
  };
  cards.forEach((card, i) => {
    card.addEventListener('click', () => show(card));
    card.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      show(cards[(i + d + cards.length) % cards.length], true);
    });
  });

  // ---------- Submission checklist ----------
  const boxes = [...document.querySelectorAll('.be-list input[type="checkbox"]')];
  const fill = document.getElementById('beMeterFill');
  const num = document.getElementById('beMeterNum');
  const msg = document.getElementById('beMeterMsg');
  const meter = document.querySelector('.be-meter');
  const C = 2 * Math.PI * 52;
  const messages = [
    'Start ticking to see where you stand.',
    'A start. A readiness assessment shows what is still needed.',
    'Good progress. Myirha can help shape the remaining documents.',
    'Halfway there. The next pieces are usually the hardest to write.',
    'Close. A review now avoids a rejected submission later.',
    'Almost ready. Interview preparation is the final step.',
    'Everything in place. Time to book your submission review.'
  ];
  const update = () => {
    const n = boxes.filter(b => b.checked).length;
    fill.style.strokeDashoffset = C * (1 - n / boxes.length);
    num.textContent = `${n}/${boxes.length}`;
    msg.textContent = messages[n];
    meter.classList.toggle('is-done', n === boxes.length);
  };
  boxes.forEach(b => b.addEventListener('change', update));
  update();

  // ---------- Zig-zag sequence ----------
  once(document.querySelector('.be-zig'), el => el.classList.add('is-visible'), 0.25);

  // ---------- Proof count-up ----------
  const count = document.querySelector('.be-proof [data-count]');
  once(count, el => {
    const end = parseInt(el.dataset.count, 10);
    if (reduce) { el.textContent = end; return; }
    const t0 = performance.now();
    const tick = (t) => { const k = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); };
    el.textContent = '0'; requestAnimationFrame(tick);
  }, 0.5);

  // ---------- Gentle fade-up ----------
  const blocks = document.querySelectorAll('.be-des .be-heading, .be-des .be-lead, .be-cards, .be-detail, .be-check-side, .be-list, .be-seq .be-heading, .be-seq .be-lead, .be-proof-grid, .be-cp-inner, .be-close-inner');
  blocks.forEach(b => b.classList.add('be-reveal'));
  blocks.forEach(b => once(b, el => el.classList.add('is-visible'), 0.12));
})();
