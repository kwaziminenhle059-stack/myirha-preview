// ============================================================
// CANDIDATE PORTAL page scripts (candidate-portal.html).
// ============================================================
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Rows take focus one by one; the sticky counter follows ----------
  const rows = [...document.querySelectorAll('.cpo-row')];
  const now = document.getElementById('cpoNow');
  let current = 0;

  const setActive = (i) => {
    if (i === current) return;
    current = i;
    rows.forEach((r, j) => r.classList.toggle('is-active', j === i));
    if (!now) return;
    const label = String(i + 1).padStart(2, '0');
    if (reduce) { now.textContent = label; return; }
    now.classList.add('is-swapping');
    setTimeout(() => { now.textContent = label; now.classList.remove('is-swapping'); }, 200);
  };

  if (rows.length) {
    let ticking = false;
    const update = () => {
      ticking = false;
      // the active row is the last one whose top has passed 45% of the viewport
      const line = window.innerHeight * 0.45;
      let idx = 0;
      rows.forEach((r, i) => { if (r.getBoundingClientRect().top < line) idx = i; });
      setActive(idx);
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  // ---------- Gentle fade-up ----------
  const blocks = document.querySelectorAll('.cpo-routes .cpo-heading, .cpo-route, .cpo-close-inner');
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); } });
  }, { threshold: 0.15 });
  blocks.forEach(b => { b.classList.add('cpo-reveal'); io.observe(b); });
})();
