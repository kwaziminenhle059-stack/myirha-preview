// ============================================================
// CANDIDATE PROGRAMMES page scripts (candidate-programmes.html).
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

  // ---------- 2. Route slider ----------
  const slider = document.getElementById('cpSlider');
  if (slider) {
    const stops = [...document.querySelectorAll('.cp-stops span')];
    const cand = document.querySelector('.cp-verdict-card[data-route="cand"]');
    const prof = document.querySelector('.cp-verdict-card[data-route="prof"]');
    const update = () => {
      const v = parseInt(slider.value, 10);
      slider.style.setProperty('--p', `${(v / 3) * 100}%`);
      slider.setAttribute('aria-valuetext', stops[v].textContent);
      stops.forEach((s, k) => s.classList.toggle('is-on', k === v));
      const showProf = v >= 2;
      if (prof.hidden === !showProf) return;
      cand.hidden = showProf; prof.hidden = !showProf;
    };
    slider.addEventListener('input', update);
    update();
  }

  // ---------- 3. Wheel: click a stage; auto-advance until the visitor interacts ----------
  const nodes = [...document.querySelectorAll('.cp-node')];
  const details = [...document.querySelectorAll('.cp-detail')];
  const track = document.querySelector('.cp-wheel-track');
  let current = 0, timer = null;
  const show = (i) => {
    current = i;
    nodes.forEach((n, k) => n.classList.toggle('is-active', k === i));
    details.forEach((d, k) => d.classList.toggle('is-active', k === i));
    if (track) track.style.setProperty('--rot', `${i * (360 / nodes.length)}deg`);
  };
  const stop = () => { clearInterval(timer); timer = null; };
  nodes.forEach((n, k) => n.addEventListener('click', () => { stop(); show(k); }));
  once(document.querySelector('.cp-wheel'), () => {
    if (reduce) return;
    timer = setInterval(() => show((current + 1) % nodes.length), 4200);
  }, 0.5);

  // ---------- 5. Tilt tiles ----------
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.cp-tile').forEach(tile => {
      tile.addEventListener('mousemove', (e) => {
        const r = tile.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        tile.style.transform = `rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateZ(0)`;
      });
      tile.addEventListener('mouseleave', () => { tile.style.transform = ''; });
    });
  }

  // ---------- Gentle fade-up ----------
  const blocks = document.querySelectorAll('.cp-route .cp-heading, .cp-route .cp-lead, .cp-slider-wrap, .cp-verdict, .cp-cycle-text, .cp-wheel, .cp-fact-inner, .cp-inc .cp-heading, .cp-tile, .cp-close-card');
  blocks.forEach(b => b.classList.add('cp-reveal'));
  blocks.forEach((b, i) => {
    if (b.classList.contains('cp-tile')) b.style.transitionDelay = `${(i % 5) * 70}ms`;
    once(b, el => { el.classList.add('is-visible'); if (el.classList.contains('cp-tile')) setTimeout(() => { el.style.transitionDelay = ''; }, 900); }, 0.12);
  });
})();
