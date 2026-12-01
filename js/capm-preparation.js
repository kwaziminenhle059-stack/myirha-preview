/* ============================================================
   CAPM PREPARATION page (capm-preparation.html)
   Domain waffle, equation reveal, exam-day dial, enquiry form.
============================================================ */
(function () {
  // Form destination. Switch this one line to the EXRA endpoint later.
  const ENDPOINT = 'https://formsubmit.co/ajax/info@myirhaconsulting.co.za';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const once = (el, cb, t) => {
    if (!el) return;
    if (reduce || !('IntersectionObserver' in window)) { cb(); return; }
    const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { cb(); io.disconnect(); } }, { threshold: t || 0.3 });
    io.observe(el);
  };

  /* ---------- 1. Waffle: 100 squares by domain ---------- */
  const waffle = document.getElementById('cmWaffle');
  const legend = document.getElementById('cmLegend');
  if (waffle && legend) {
    // order matches the legend: fundamentals 36, business analysis 27, agile 20, predictive 17
    const parts = [[0, 36], [3, 27], [2, 20], [1, 17]];
    let n = 0;
    parts.forEach(([k, count]) => {
      for (let i = 0; i < count; i++, n++) {
        const s = document.createElement('i');
        s.className = 'cm-sq cm-sq--' + k;
        s.dataset.k = k;
        s.style.setProperty('--d', (n * 12) + 'ms');
        waffle.appendChild(s);
      }
    });
    once(waffle, () => waffle.classList.add('is-in'));
    const squares = waffle.querySelectorAll('.cm-sq');
    const hot = (k) => {
      waffle.classList.toggle('is-dim', k !== null);
      squares.forEach((s) => s.classList.toggle('is-hot', s.dataset.k === k));
      legend.querySelectorAll('li').forEach((li) => li.classList.toggle('is-hot', li.dataset.k === k));
    };
    legend.querySelectorAll('li').forEach((li) => {
      li.addEventListener('mouseenter', () => hot(li.dataset.k));
      li.addEventListener('click', () => hot(li.classList.contains('is-hot') ? null : li.dataset.k));
    });
    legend.addEventListener('mouseleave', () => hot(null));
    squares.forEach((s) => s.addEventListener('mouseenter', () => hot(s.dataset.k)));
    waffle.addEventListener('mouseleave', () => hot(null));
  }

  /* ---------- 2. Equation ---------- */
  const sum = document.getElementById('cmSum');
  once(sum, () => sum.classList.add('is-in'));

  /* ---------- 3. Dial sweeps to 180 minutes ---------- */
  const dial = document.getElementById('cmDial');
  const num = document.getElementById('cmDialNum');
  if (dial) {
    if (reduce) { dial.style.setProperty('--p', 100); }
    else {
      dial.style.setProperty('--p', 0);
      num.textContent = '0';
      once(dial, () => {
        const start = performance.now(), dur = 1800;
        const step = (now) => {
          const p = Math.min(1, (now - start) / dur), e = 1 - Math.pow(1 - p, 3);
          dial.style.setProperty('--p', (e * 100).toFixed(2));
          num.textContent = Math.round(180 * e);
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }, 0.4);
    }
  }

  /* ---------- 4. Enquiry form ---------- */
  const form = document.getElementById('cmForm');
  if (!form) return;
  const err = document.getElementById('cmError');
  const submit = form.querySelector('.cm-submit');
  const done = document.getElementById('cmDone');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    err.hidden = true;
    form.querySelectorAll('.is-bad').forEach((x) => x.classList.remove('is-bad'));
    const bad = [...form.querySelectorAll('[required]')].filter((x) => !x.checkValidity());
    if (bad.length) {
      bad.forEach((x) => { if (x.type !== 'checkbox') x.classList.add('is-bad'); });
      err.textContent = bad.some((x) => x.type === 'checkbox')
        ? 'Please complete the highlighted fields and agree to the consent statement.'
        : 'Please complete the highlighted fields.';
      err.hidden = false;
      bad[0].focus();
      return;
    }
    const f = form.elements;
    if (f._honey.value) return;
    const data = {
      _subject: 'CAPM Preparation enquiry',
      _template: 'table',
      'Full name': f.name.value.trim(),
      'Email': f.email.value.trim(),
      'Phone': f.phone.value.trim() || 'Not given',
      'Profile': f.profile.value,
      'POPIA consent': 'Yes'
    };
    submit.disabled = true;
    submit.textContent = 'Sending';
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.success === 'false' || json.success === false) throw new Error('Send failed');
      done.querySelector('.cm-done-title').textContent = `Thank you, ${data['Full name'].split(/\s+/)[0]}. Your details are with us.`;
      form.hidden = true;
      done.hidden = false;
      done.focus({ preventScroll: true });
    } catch (ex) {
      err.innerHTML = 'Your details couldn\'t be sent just now. Please try again, or email <a href="mailto:info@myirhaconsulting.co.za">info@myirhaconsulting.co.za</a>.';
      err.hidden = false;
    } finally {
      submit.disabled = false;
      submit.textContent = 'Send';
    }
  });
})();
