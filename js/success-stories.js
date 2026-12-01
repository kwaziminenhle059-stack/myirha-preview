// ============================================================
// SUCCESS STORIES page scripts (success-stories.html).
// Shared scripts live in js/global.js.
// ============================================================
(() => {
  const grid = document.getElementById('ssGrid');
  if (!grid) return;
  const items = [...grid.querySelectorAll('.ss-item')];
  const filters = [...document.querySelectorAll('.ss-filter')];
  const showing = document.getElementById('ssShowing');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const matches = (item, key) => key === 'all' || item.dataset.tags.split(' ').includes(key);

  // counts on each filter chip
  filters.forEach(f => {
    const n = items.filter(i => matches(i, f.dataset.filter)).length;
    f.querySelector('.ss-filter-count').textContent = n;
  });

  // stagger visible items in (only those on screen get a delay, the rest appear on scroll)
  const reveal = (list) => {
    list.forEach((item, i) => {
      item.style.setProperty('--d', reduce ? '0ms' : Math.min(i, 11) * 55 + 'ms');
      requestAnimationFrame(() => item.classList.add('is-in'));
    });
  };

  const apply = (key) => {
    const visible = items.filter(i => matches(i, key));
    showing.textContent = visible.length === 1 ? 'Showing 1 professional' : `Showing ${visible.length} professionals`;
    if (reduce) {
      items.forEach(i => { i.hidden = !visible.includes(i); i.classList.add('is-in'); });
      return;
    }
    // fade everything out, swap, then stagger the new set in
    items.forEach(i => { i.style.setProperty('--d', '0ms'); i.classList.remove('is-in'); });
    setTimeout(() => {
      items.forEach(i => { i.hidden = !visible.includes(i); });
      reveal(visible);
    }, 220);
  };

  filters.forEach(f => f.addEventListener('click', () => {
    if (f.classList.contains('is-active')) return;
    filters.forEach(o => { const on = o === f; o.classList.toggle('is-active', on); o.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    apply(f.dataset.filter);
  }));

  // first load: header animates via CSS, grid follows just after
  showing.textContent = `Showing ${items.length} professionals`;
  if (reduce || !('IntersectionObserver' in window)) { items.forEach(i => i.classList.add('is-in')); return; }
  let first = true;
  const io = new IntersectionObserver((entries) => {
    const entering = entries.filter(e => e.isIntersecting).map(e => e.target);
    if (!entering.length) return;
    entering.forEach((item, i) => item.style.setProperty('--d', (first ? 250 : 0) + i * 55 + 'ms'));
    entering.forEach(item => { item.classList.add('is-in'); io.unobserve(item); });
    first = false;
  }, { threshold: 0.15 });
  items.forEach(i => io.observe(i));
})();
