// ============================================================
// PORTFOLIO MANAGEMENT page scripts (portfolio-management.html).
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

  // ---------- Eligibility: qualification switch drives the portfolio bar ----------
  const timeline = document.getElementById('pfTimeline');
  const fill = document.getElementById('pfPortFill');
  const label = document.getElementById('pfPortLabel');
  const segs = [...document.querySelectorAll('.pf-seg-btn')];
  segs.forEach(btn => btn.addEventListener('click', () => {
    segs.forEach(b => { const on = b === btn; b.classList.toggle('is-active', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); });
    const m = parseInt(btn.dataset.port, 10);
    fill.style.setProperty('--m', m);
    label.textContent = `${m} months · ${m / 12} years`;
  }));
  // arrow keys inside the radio group
  segs.forEach((btn, i) => btn.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const next = segs[(i + d + segs.length) % segs.length];
    next.click(); next.focus();
  }));
  once(timeline, el => el.classList.add('is-visible'));

  // ---------- Exam ring: draws itself in ----------
  const ring = document.getElementById('pfRing');
  const isDark = () => document.documentElement.getAttribute('data-theme') === 'dark';
  let parts = [];
  const setParts = () => { parts = [[25, isDark() ? '#5d77b8' : '#0b1d44'], [20, '#1b4dc4'], [25, '#3c4a73'], [15, '#24547b'], [15, '#7b8cb5']]; };
  setParts();
  let drawn = 0;
  const gap = 0.6; // % gap between segments
  const paint = (p) => {
    let acc = 0; const stops = [];
    parts.forEach(([v, c]) => {
      const a = Math.min(acc, p), b = Math.min(acc + v - gap, p), e = Math.min(acc + v, p);
      if (b > a) stops.push(`${c} ${a}% ${b}%`);
      if (e > b) stops.push(`transparent ${b}% ${e}%`);
      acc += v;
    });
    if (p < 100) stops.push(`var(--card-border) ${p}% 100%`);
    ring.style.background = `conic-gradient(${stops.join(',')})`;
    drawn = p;
  };
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => setTimeout(() => { setParts(); paint(drawn); }, 0));
  paint(0);
  once(ring, () => {
    if (reduce) { paint(100); return; }
    const t0 = performance.now(), dur = 1300;
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      paint(100 * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, 0.4);

  // ---------- Journey: each step lights up as it scrolls in ----------
  document.querySelectorAll('.pf-step').forEach(step => once(step, el => el.classList.add('is-in'), 0.6));

  // ---------- Spotlight count-up ----------
  const counts = document.querySelectorAll('.pf-spot-figures [data-count]');
  once(document.querySelector('.pf-spot-figures'), () => counts.forEach(el => {
    const end = parseInt(el.dataset.count, 10);
    if (reduce) { el.textContent = end; return; }
    const t0 = performance.now();
    const tick = (t) => { const k = Math.min(1, (t - t0) / 900); el.textContent = Math.round(end * k); if (k < 1) requestAnimationFrame(tick); };
    el.textContent = '0'; requestAnimationFrame(tick);
  }), 0.5);

  // ---------- Gentle fade-up for blocks ----------
  const blocks = document.querySelectorAll('.pf-band, .pf-who-grid, .pf-elig-head, .pf-timeline, .pf-notes, .pf-exam-grid, .pf-journey-side, .pf-spot-grid, .pf-close-inner');
  blocks.forEach(b => b.classList.add('pf-reveal'));
  blocks.forEach(b => once(b, el => el.classList.add('is-visible'), 0.12));
})();
