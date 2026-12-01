// ============================================================
// TRACK RECORD page scripts (track-record.html).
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

  // ---------- 1. Odometer: each digit rolls to its value ----------
  const odo = document.querySelector('[data-odo]');
  if (odo) {
    const digits = String(odo.dataset.odo).split('');
    odo.innerHTML = digits.map(() =>
      `<div class="tr-odo-digit"><div class="tr-odo-strip">${'0123456789'.split('').concat('0123456789'.split('')).map(n => `<span>${n}</span>`).join('')}</div></div>`
    ).join('') + '<span class="tr-odo-plus">+</span>';
    const strips = [...odo.querySelectorAll('.tr-odo-strip')];
    const roll = () => strips.forEach((s, i) => {
      const d = parseInt(digits[i], 10);
      const h = s.firstElementChild.getBoundingClientRect().height;
      // roll through one full cycle before landing, staggered right to left
      s.style.transitionDelay = reduce ? '0s' : `${(strips.length - 1 - i) * 0.18}s`;
      s.style.transform = `translateY(-${(reduce ? d : d + 10) * h}px)`;
    });
    setTimeout(roll, reduce ? 0 : 350);
    window.addEventListener('resize', () => strips.forEach((s, i) => {
      s.style.transition = 'none';
      const h = s.firstElementChild.getBoundingClientRect().height;
      s.style.transform = `translateY(-${(parseInt(digits[i], 10) + 10) * h}px)`;
    }));
  }

  // ---------- 2. Mosaic tiles scale in ----------
  once(document.getElementById('trMosaic'), el => el.classList.add('is-in'), 0.2);

  // ---------- 3. Dot matrix pops in, record by record ----------
  const matrix = document.getElementById('trMatrix');
  if (matrix) {
    [...matrix.children].forEach((d, i) => d.style.transitionDelay = reduce ? '0s' : `${i * 35}ms`);
    once(matrix, el => el.classList.add('is-in'), 0.35);
  }

  // ---------- 5. Plaques: light sweep as each scrolls in ----------
  document.querySelectorAll('.tr-plaque').forEach((p, i) => once(p, el => setTimeout(() => el.classList.add('is-in'), i * 220), 0.5));

  // ---------- 6. Register rows slide in ----------
  once(document.querySelector('.tr-table'), el => el.classList.add('is-in'), 0.25);

  // ---------- Gentle fade-up ----------
  const blocks = document.querySelectorAll('.tr-mosaic-sec .tr-heading, .tr-mosaic-sec .tr-lead, .tr-case-grid > div:first-child, .tr-orgs .tr-heading, .tr-logos, .tr-rec .tr-heading, .tr-reg-head, .tr-close-inner');
  blocks.forEach(b => b.classList.add('tr-reveal'));
  blocks.forEach(b => once(b, el => el.classList.add('is-visible'), 0.15));
})();
