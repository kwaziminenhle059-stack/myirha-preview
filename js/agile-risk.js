// ============================================================
// AGILE & RISK page scripts (agile-risk.html).
// ============================================================
(() => {
  // ---------- Statements tip the scale toward ACP or RMP ----------
  const beam = document.getElementById('arBeam');
  const verdict = document.getElementById('arVerdict');
  const items = [...document.querySelectorAll('.ar-st')];

  const update = () => {
    const on = items.filter(b => b.getAttribute('aria-pressed') === 'true');
    const agile = on.filter(b => b.dataset.side === 'agile').length;
    const risk = on.length - agile;
    // heavier side goes down: agile pulls the left end down (negative rotation)
    const tilt = Math.max(-14, Math.min(14, (risk - agile) * 5));
    if (beam) beam.style.setProperty('--tilt', `${tilt}deg`);
    if (!verdict) return;
    if (!on.length) verdict.textContent = 'Tick a statement to start.';
    else if (agile > risk) verdict.textContent = 'You lean toward the PMI-ACP®.';
    else if (risk > agile) verdict.textContent = 'You lean toward the PMI-RMP®.';
    else verdict.textContent = 'An even balance. Many people take both, one after the other.';
  };

  items.forEach(b => b.addEventListener('click', () => {
    b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
    update();
  }));
  update();
})();
