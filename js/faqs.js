/* ============================================================
   FAQ page (faqs.html): live search, topic chips, highlights.
============================================================ */
(function () {
  const search = document.getElementById('fqSearch');
  const items = [...document.querySelectorAll('.fq-item')];
  const chips = document.querySelectorAll('.fq-chip');
  const count = document.getElementById('fqCount');
  const empty = document.getElementById('fqEmpty');
  if (!search || !items.length) return;
  let cat = 'all';
  // keep the original question text so highlights can be reset
  items.forEach((it) => { const q = it.querySelector('.fq-q'); q.dataset.raw = q.textContent; });
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const safe = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  function apply() {
    const term = search.value.trim().toLowerCase();
    const words = term.split(/\s+/).filter(Boolean);
    let shown = 0;
    items.forEach((it) => {
      const q = it.querySelector('.fq-q');
      const text = (q.dataset.raw + ' ' + it.querySelector('.fq-a').textContent).toLowerCase();
      const ok = (cat === 'all' || it.dataset.c === cat) && words.every((w) => text.includes(w));
      it.hidden = !ok;
      if (ok) shown++;
      if (words.length && ok) {
        const re = new RegExp('(' + words.map(esc).join('|') + ')', 'gi');
        q.innerHTML = safe(q.dataset.raw).replace(re, '<mark>$1</mark>');
      } else q.textContent = q.dataset.raw;
    });
    count.textContent = shown === items.length ? `${shown} questions` : `${shown} of ${items.length} questions`;
    empty.hidden = shown !== 0;
  }
  search.addEventListener('input', apply);
  chips.forEach((c) => c.addEventListener('click', () => {
    cat = c.dataset.c;
    chips.forEach((x) => { const on = x === c; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on); });
    apply();
  }));
  // press "/" to jump to search
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== search && !/input|textarea|select/i.test(document.activeElement.tagName)) {
      e.preventDefault(); search.focus();
    }
  });
  // open a question linked by #number, e.g. faqs.html#q6
  const m = location.hash.match(/^#q(\d+)$/);
  if (m && items[+m[1] - 1]) { items[+m[1] - 1].open = true; items[+m[1] - 1].scrollIntoView({ block: 'center' }); }
})();
