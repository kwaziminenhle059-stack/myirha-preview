/* ============================================================
   PMP PREPARATION page (pmp-preparation.html)
   Sentence eligibility check, week calendar, receipt reveal, enrol form.
============================================================ */
(function () {
  // Form destination. Switch this one line to the EXRA endpoint later.
  const ENDPOINT = 'https://formsubmit.co/ajax/info@myirhaconsulting.co.za';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Sentence eligibility ---------- */
  const edu = document.getElementById('ppEdu');
  const months = document.getElementById('ppMonths');
  const verdict = document.getElementById('ppVerdict');
  if (edu && months && verdict) {
    verdict.innerHTML = '<div class="pp-verdict-meter" aria-hidden="true"><i></i></div><p class="pp-verdict-text"></p>';
    const bar = verdict.querySelector('i');
    const text = verdict.querySelector('.pp-verdict-text');
    const sizeInput = () => { months.style.width = Math.max(2, String(months.value || '').length + 1.2) + 'ch'; };
    function check() {
      const need = parseInt(edu.value, 10);
      let have = parseInt(months.value, 10);
      if (isNaN(have) || have < 0) have = 0;
      const pct = Math.min(100, have / need * 100);
      bar.style.width = pct + '%';
      const yes = have >= need;
      verdict.classList.toggle('is-yes', yes);
      if (yes) {
        text.innerHTML = `<b>You meet the experience requirement.</b> PMI asks for ${need} months with your education. Add our 35 training hours and you can apply.`;
      } else {
        const left = need - have;
        const y = Math.round(left / 12 * 10) / 10;
        const yrs = left >= 12 ? ` (about ${y} year${y === 1 ? '' : 's'})` : '';
        text.innerHTML = `<b>${left} more month${left === 1 ? '' : 's'}${yrs} to go.</b> PMI asks for ${need} months with your education. Until then, <a href="project-management.html#pathways">CAPM® may be the right start</a>.`;
      }
      sizeInput();
    }
    // size the select to the chosen option so the sentence reads naturally
    const sizer = document.createElement('span');
    sizer.className = 'pp-sizer';
    edu.parentNode.appendChild(sizer);
    const sizeSelect = () => {
      const cs = getComputedStyle(edu);
      sizer.style.font = cs.font;
      sizer.style.letterSpacing = cs.letterSpacing;
      sizer.textContent = edu.options[edu.selectedIndex].text;
      edu.style.width = (sizer.offsetWidth + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 4) + 'px';
    };
    edu.addEventListener('change', sizeSelect);
    window.addEventListener('resize', sizeSelect);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(sizeSelect);
    sizeSelect();
    edu.addEventListener('change', check);
    months.addEventListener('input', check);
    check();
  }

  /* ---------- 2. Week calendar ---------- */
  const cal = document.getElementById('ppCal');
  if (cal) {
    const body = cal.querySelector('.pp-cal-body');
    const hours = [];
    for (let h = 8; h <= 20; h++) hours.push(h);
    hours.forEach((h) => {
      const row = document.createElement('div');
      row.className = 'pp-cal-row';
      row.innerHTML = `<span>${String(h).padStart(2, '0')}:00</span>` +
        [0, 1, 2, 3, 4, 5, 6].map((d) => `<i class="pp-cal-cell${d > 4 ? ' is-weekend' : ''}" data-d="${d}" data-h="${h}"></i>`).join('');
      body.appendChild(row);
    });
    const cells = body.querySelectorAll('.pp-cal-cell');
    const rules = {
      fast: (d, h) => d <= 4 && h >= 9 && h < 17,
      eve: (d, h) => (d === 0 || d === 1) && h >= 17 && h < 21
    };
    const notes = {
      fast: 'One full working week in class. Best if your employer can release you for five days.',
      eve: 'Two evenings a week after work, so you keep your working days. The course runs over several weeks.'
    };
    const note = document.getElementById('ppFormatNote');
    function paint(f) {
      cal.dataset.f = f;
      cells.forEach((c) => {
        const d = +c.dataset.d, h = +c.dataset.h;
        c.style.setProperty('--d', reduce ? '0s' : ((d * 0.04) + ((h - 8) * 0.015)) + 's');
        c.classList.toggle('is-on', rules[f](d, h));
      });
      note.textContent = notes[f];
    }
    document.querySelectorAll('.pp-format').forEach((b) => b.addEventListener('click', () => {
      document.querySelectorAll('.pp-format').forEach((x) => { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on); });
      paint(b.dataset.f);
    }));
    paint('fast');
  }

  /* ---------- 3. Receipt lines print in ---------- */
  const receipt = document.querySelector('.pp-receipt');
  if (receipt) {
    receipt.querySelectorAll('.pp-receipt-lines li').forEach((li, i) => li.style.setProperty('--i', i));
    if (reduce || !('IntersectionObserver' in window)) receipt.classList.add('is-in');
    else {
      const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { receipt.classList.add('is-in'); io.disconnect(); } }, { threshold: 0.3 });
      io.observe(receipt);
    }
  }

  /* ---------- 4. Enrol form ---------- */
  const form = document.getElementById('ppForm');
  if (!form) return;
  const err = document.getElementById('ppError');
  const submit = form.querySelector('.pp-submit');
  const done = document.getElementById('ppDone');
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
      _subject: 'PMP Preparation enrolment: ' + f.format.value,
      _template: 'table',
      'Full name': f.name.value.trim(),
      'Email': f.email.value.trim(),
      'Phone': f.phone.value.trim() || 'Not given',
      'Organisation': f.org.value.trim() || 'Not given',
      'Preferred format': f.format.value,
      'PMI member': f.member.value,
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
      const first = data['Full name'].split(/\s+/)[0];
      done.querySelector('.pp-done-title').textContent = `Thank you, ${first}. Your details are with us.`;
      form.hidden = true;
      done.hidden = false;
      done.focus({ preventScroll: true });
      document.getElementById('enrol').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    } catch (ex) {
      err.innerHTML = 'Your details couldn\'t be sent just now. Please try again, or email <a href="mailto:info@myirhaconsulting.co.za">info@myirhaconsulting.co.za</a>.';
      err.hidden = false;
    } finally {
      submit.disabled = false;
      submit.textContent = 'Send my details';
    }
  });
})();
