// ============================================================
// PROGRAMME MANAGEMENT page scripts (programme-management.html).
// Shared scripts live in js/global.js.
// ============================================================

const pmReduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Generic tab behaviour: buttons with aria-controls → panels
function pmTabs(buttons, onShow) {
  const show = (btn, focus) => {
    buttons.forEach(b => {
      const on = b === btn;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(b.getAttribute('aria-controls'));
      if (!panel) return;
      if (on) {
        panel.hidden = false;
        panel.classList.add('is-active');
        if (!pmReduce) { panel.classList.remove('is-entering'); void panel.offsetWidth; panel.classList.add('is-entering'); }
      } else {
        panel.hidden = true;
        panel.classList.remove('is-active', 'is-entering');
      }
    });
    if (focus) btn.focus();
    if (onShow) onShow(btn);
  };
  buttons.forEach((btn, i) => {
    btn.addEventListener('click', () => show(btn));
    btn.addEventListener('keydown', (e) => {
      const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
      if (e.key in keys) {
        e.preventDefault();
        show(buttons[(i + keys[e.key] + buttons.length) % buttons.length], true);
      } else if (e.key === 'Home') { e.preventDefault(); show(buttons[0], true); }
      else if (e.key === 'End') { e.preventDefault(); show(buttons[buttons.length - 1], true); }
    });
  });
  return show;
}

// ================= WHO IT'S FOR: individuals / organisations =================
pmTabs([...document.querySelectorAll('.pm-switch-btn')]);

// ================= PATHWAY FINDER =================
(() => {
  const options = [...document.querySelectorAll('.pm-option')];
  if (!options.length) return;
  const show = pmTabs(options);

  // Hero chips jump to the finder with that pathway selected
  document.querySelectorAll('.pm-chip[data-pathway]').forEach(chip => {
    chip.addEventListener('click', (e) => {
      e.preventDefault();
      const opt = options.find(o => o.dataset.pathway === chip.dataset.pathway);
      if (opt) show(opt);
      document.getElementById('pathways').scrollIntoView({ behavior: pmReduce ? 'auto' : 'smooth', block: 'start' });
    });
  });
})();

// ================= SCROLL-TRIGGERED: domains bar, steps, count-up, reveal =================
(() => {
  const once = (el, cb, threshold = 0.3) => {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { cb(el); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => { if (en.isIntersecting) { cb(en.target); io.unobserve(en.target); } });
    }, { threshold });
    io.observe(el);
  };

  once(document.getElementById('pmDomains'), el => el.classList.add('is-visible'));
  once(document.querySelector('.pm-steps'), el => el.classList.add('is-visible'));

  // Count-up for track-record figures
  const counters = document.querySelectorAll('.pm-proof [data-count]');
  const animate = (el) => {
    const end = parseInt(el.dataset.count, 10);
    if (pmReduce || !end) { el.textContent = end; return; }
    const dur = 1100, t0 = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    el.textContent = '0';
    requestAnimationFrame(tick);
  };
  once(document.querySelector('.pm-proof'), () => counters.forEach(animate), 0.4);

  // Gentle fade-up for section blocks
  const blocks = document.querySelectorAll('.pm-head, .pm-finder, .pm-formats, .pm-next-grid');
  blocks.forEach(b => b.classList.add('pm-reveal'));
  blocks.forEach(b => once(b, el => el.classList.add('is-visible'), 0.12));
})();
