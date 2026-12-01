// ============================================================
// HOME-ONLY scripts (index.html).
// Shared scripts (theme, drawer, dropdowns, back-to-top,
// footer newsletter + accordion) live in js/global.js.
// ============================================================

// ================= HERO CAROUSEL =================
(() => {
  const hero = document.getElementById('hero');
  if (!hero) return;
  const slides = [...hero.querySelectorAll('.hero-slide')];
  const dots = [...hero.querySelectorAll('.hero-dot')];
  const INTERVAL = 7000, FADE = 1600;
  let current = 0, timer = null;

  function show(next) {
    next = (next + slides.length) % slides.length;
    if (next === current) return;
    const prev = slides[current];
    prev.classList.remove('is-active');
    prev.classList.add('is-leaving');       // keeps its zoom while fading out
    prev.setAttribute('inert', '');
    setTimeout(() => prev.classList.remove('is-leaving'), FADE);

    const slide = slides[next];
    slide.classList.remove('is-leaving');
    void slide.offsetWidth;                  // restart Ken Burns from 1.0
    slide.classList.add('is-active');
    slide.removeAttribute('inert');

    dots[current].classList.remove('is-active'); dots[current].removeAttribute('aria-current');
    dots[next].classList.add('is-active');       dots[next].setAttribute('aria-current', 'true');
    current = next;
  }

  const start = () => { stop(); timer = setInterval(() => show(current + 1), INTERVAL); };
  const stop = () => { clearInterval(timer); timer = null; };
  const go = (i) => { show(i); if (!hero.matches(':hover')) start(); };

  hero.querySelector('.hero-arrow--prev').addEventListener('click', () => go(current - 1));
  hero.querySelector('.hero-arrow--next').addEventListener('click', () => go(current + 1));
  dots.forEach((dot, i) => dot.addEventListener('click', () => go(i)));

  hero.addEventListener('mouseenter', stop);
  hero.addEventListener('mouseleave', start);
  start();
})();

// ================= PROGRAMMES CAROUSEL =================
(() => {
  const viewport = document.getElementById('progViewport');
  const prevBtn = document.getElementById('progPrev');
  const nextBtn = document.getElementById('progNext');
  if (!viewport || !prevBtn || !nextBtn) return;

  const track = viewport.querySelector('.prog-track');
  const cards = track.querySelectorAll('.prog-card');
  if (!cards.length) return;

  // how much to scroll per step: one card + the gap
  const stepSize = () => {
    const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 0;
    return cards[0].getBoundingClientRect().width + gap;
  };

  const updateArrows = () => {
    const max = viewport.scrollWidth - viewport.clientWidth - 1;
    prevBtn.disabled = viewport.scrollLeft <= 0;
    nextBtn.disabled = viewport.scrollLeft >= max;
  };

  prevBtn.addEventListener('click', () => viewport.scrollBy({ left: -stepSize(), behavior: 'smooth' }));
  nextBtn.addEventListener('click', () => {
    const max = viewport.scrollWidth - viewport.clientWidth - 1;
    if (viewport.scrollLeft >= max - 2) viewport.scrollTo({ left: 0, behavior: 'smooth' });
    else viewport.scrollBy({ left: stepSize(), behavior: 'smooth' });
  });

  viewport.addEventListener('scroll', updateArrows, { passive: true });
  window.addEventListener('resize', updateArrows);
  updateArrows();

  // ---- mouse drag (touch swipe is native via overflow-x) ----
  // Drag mode starts only once the mouse has actually moved, and never from a
  // button or link, so a plain click on "Add to Cart" still reaches the button.
  let isDown = false, startX = 0, startScroll = 0, moved = 0;
  viewport.addEventListener('mousedown', (e) => {
    if (e.button !== 0 || e.target.closest('button, a')) return;
    isDown = true; moved = 0;
    startX = e.pageX; startScroll = viewport.scrollLeft;
    e.preventDefault();
  });
  window.addEventListener('mouseup', () => {
    if (!isDown) return;
    isDown = false;
    viewport.classList.remove('is-dragging');
  });
  window.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    const dx = e.pageX - startX;
    moved = Math.abs(dx);
    if (moved > 5) viewport.classList.add('is-dragging');
    viewport.scrollLeft = startScroll - dx;
  });
  // suppress a click that follows a drag
  viewport.addEventListener('click', (e) => { if (moved > 5) { e.preventDefault(); e.stopPropagation(); } }, true);

  // ---- subtle autoplay, pauses on hover / interaction ----
  const AUTO_MS = 5000;
  let timer = null;
  const start = () => { stop(); timer = setInterval(() => {
    const max = viewport.scrollWidth - viewport.clientWidth - 1;
    if (viewport.scrollLeft >= max - 2) viewport.scrollTo({ left: 0, behavior: 'smooth' });
    else viewport.scrollBy({ left: stepSize(), behavior: 'smooth' });
  }, AUTO_MS); };
  const stop = () => { clearInterval(timer); timer = null; };

  viewport.addEventListener('mouseenter', stop);
  viewport.addEventListener('mouseleave', start);
  viewport.addEventListener('touchstart', stop, { passive: true });
  viewport.addEventListener('focusin', stop);
  // respect reduced-motion visitors: no autoplay
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) start();

  // "Add to Cart" is handled site-wide by the CART block in global.js
})();

// ================= CLIENTS BAND — trigger stagger animation on scroll-in =================
(() => {
  const row = document.querySelector('.clients-row');
  if (!row) return;
  if (!('IntersectionObserver' in window)) { row.classList.add('is-visible'); return; }

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        row.classList.add('is-visible');
        io.disconnect();
      }
    });
  }, { threshold: 0.25 });
  io.observe(row);
})();

// ================= HOW IT WORKS — reveal path on scroll-in =================
(() => {
  const path = document.querySelector('.howit-path');
  if (!path) return;
  if (!('IntersectionObserver' in window)) { path.classList.add('is-visible'); return; }

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { path.classList.add('is-visible'); io.disconnect(); }
    });
  }, { threshold: 0.2 });
  io.observe(path);
})();

// ================= FAQ =================
(() => {
  const list = document.querySelector('.faq-list');
  const expandAllBtn = document.getElementById('faqExpandAll');
  if (!list || !expandAllBtn) return;

  const items = [...list.querySelectorAll('.faq-item')];

  function openItem(item) {
    const panel = item.querySelector('.faq-panel');
    const row = item.querySelector('.faq-row');
    if (item.classList.contains('is-open')) return;
    panel.hidden = false;
    item.classList.add('is-open');
    row.setAttribute('aria-expanded', 'true');
    panel.style.height = panel.scrollHeight + 'px';
    panel.addEventListener('transitionend', function onEnd(ev) {
      if (ev.propertyName !== 'height') return;
      if (item.classList.contains('is-open')) panel.style.height = 'auto';
      panel.removeEventListener('transitionend', onEnd);
    });
  }

  function closeItem(item) {
    const panel = item.querySelector('.faq-panel');
    const row = item.querySelector('.faq-row');
    if (!item.classList.contains('is-open')) return;
    // from auto -> exact px -> 0 so the transition has a value to animate
    panel.style.height = panel.scrollHeight + 'px';
    requestAnimationFrame(() => {
      item.classList.remove('is-open');
      row.setAttribute('aria-expanded', 'false');
      panel.style.height = '0px';
    });
    panel.addEventListener('transitionend', function onEnd(ev) {
      if (ev.propertyName !== 'height') return;
      panel.hidden = true;
      panel.removeEventListener('transitionend', onEnd);
    });
  }

  items.forEach(item => {
    const row = item.querySelector('.faq-row');
    row.addEventListener('click', () => {
      item.classList.contains('is-open') ? closeItem(item) : openItem(item);
      syncExpandAll();
    });
  });

  function syncExpandAll() {
    const allOpen = items.every(i => i.classList.contains('is-open'));
    expandAllBtn.textContent = allOpen ? 'Collapse all' : 'Expand all';
    expandAllBtn.setAttribute('aria-expanded', allOpen ? 'true' : 'false');
  }

  expandAllBtn.addEventListener('click', () => {
    const allOpen = items.every(i => i.classList.contains('is-open'));
    items.forEach(allOpen ? closeItem : openItem);
    syncExpandAll();
  });
})();

// ================= SUCCESS STORIES — stagger in on scroll =================
(() => {
  const list = document.querySelector('.stories-list');
  if (!list) return;
  if (!('IntersectionObserver' in window)) { list.classList.add('is-visible'); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { list.classList.add('is-visible'); io.disconnect(); }
    });
  }, { threshold: 0.2 });
  io.observe(list);
})();

// ================= SUCCESS STORIES — mobile carousel dots =================
(() => {
  const list = document.getElementById('storiesList');
  const dotsWrap = document.getElementById('storiesDots');
  if (!list || !dotsWrap) return;
  const items = [...list.children];
  const dots = items.map((_, i) => {
    const d = document.createElement('button');
    d.type = 'button'; d.className = 'stories-dot'; d.tabIndex = -1;
    d.addEventListener('click', () => list.scrollTo({ left: items[i].offsetLeft - list.offsetLeft - parseFloat(getComputedStyle(list).scrollPaddingLeft || 0), behavior: 'smooth' }));
    dotsWrap.appendChild(d);
    return d;
  });
  const update = () => {
    const x = list.scrollLeft;
    let idx = 0, best = Infinity;
    items.forEach((it, i) => { const dist = Math.abs(it.offsetLeft - list.offsetLeft - x - parseFloat(getComputedStyle(list).scrollPaddingLeft || 0)); if (dist < best) { best = dist; idx = i; } });
    dots.forEach((d, i) => d.classList.toggle('is-active', i === idx));
  };
  list.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();


/* ============================================================
   POSITIONING FIGURES: count up from 0 when scrolled into view.
   data-count = fixed figure; data-sum = comma list added up here,
   so updating one credential figure updates the total.
============================================================ */
(function () {
  const nums = document.querySelectorAll('.pos-fact-num[data-count], .pos-fact-num[data-sum]');
  if (!nums.length) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const target = (el) => el.dataset.sum
    ? el.dataset.sum.split(',').reduce((a, n) => a + (parseInt(n, 10) || 0), 0)
    : parseInt(el.dataset.count, 10) || 0;
  const show = (el, n) => { el.textContent = n.toLocaleString('en-US') + (el.dataset.suffix || ''); };

  nums.forEach((el) => {
    const t = target(el);
    el.setAttribute('aria-label', t + (el.dataset.suffix || ''));
    if (reduce || !('IntersectionObserver' in window)) { show(el, t); return; }
    show(el, 0);
  });
  if (reduce || !('IntersectionObserver' in window)) return;

  const run = (el) => {
    const t = target(el), dur = 1600, start = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      show(el, Math.round(t * eased));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
  }, { threshold: 0.6 });
  nums.forEach((el) => io.observe(el));
})();
