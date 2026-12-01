// ============================================================
// PgMP & PfMP PREPARATION page scripts (pgmp-pfmp-preparation.html).
// ============================================================
(() => {
  // ---------- The panel-review gate opens when the track comes into view ----------
  const track = document.getElementById('tpTrack');
  if (track) {
    if (!('IntersectionObserver' in window)) track.classList.add('is-open');
    else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(en => { if (en.isIntersecting) { track.classList.add('is-open'); io.disconnect(); } });
      }, { threshold: 0.45 });
      io.observe(track);
    }
  }

  // ---------- Course tabs (PgMP / PfMP), also opened by #pgmp or #pfmp in the URL ----------
  const tabs = [...document.querySelectorAll('.tp-tab')];
  const select = (tab, focus) => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      select(tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length], true);
    });
  });
  const fromHash = () => {
    const t = document.getElementById('tab-' + location.hash.replace('#', ''));
    if (t && tabs.includes(t)) { select(t); t.closest('section').scrollIntoView(); }
  };
  window.addEventListener('hashchange', fromHash);
  fromHash();
})();
