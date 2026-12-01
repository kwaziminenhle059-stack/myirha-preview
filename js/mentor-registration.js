/* ============================================================
   MENTOR REGISTRATION page (mentor-registration.html)
   Designation switch, discipline text fill, radar self-check,
   staircase reveal, rolling words, live application card + form.
============================================================ */
(function () {
  // Form destination. Switch this one line to the EXRA endpoint later.
  const ENDPOINT = 'https://formsubmit.co/ajax/info@myirhaconsulting.co.za';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function once(el, cb, opts) {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { cb(); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { cb(); io.disconnect(); } });
    }, opts || { threshold: 0.25 });
    io.observe(el);
  }

  /* ---------- 1. Designation switch ---------- */
  const sw = document.querySelector('.mr-switch');
  const sheet = document.getElementById('mrSheet');
  if (sw && sheet) {
    const btns = sw.querySelectorAll('.mr-switch-btn');
    const swappable = sheet.querySelectorAll('[data-c][data-p]');
    btns.forEach((b) => b.addEventListener('click', () => {
      const d = b.dataset.d;
      if (sheet.dataset.d === d) return;
      sw.dataset.d = d;
      btns.forEach((x) => { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on); });
      sheet.classList.add('is-swapping');
      setTimeout(() => {
        swappable.forEach((el) => { el.textContent = el.dataset[d]; });
        sheet.dataset.d = d;
        sheet.classList.remove('is-swapping');
      }, reduce ? 0 : 250);
    }));
  }

  /* ---------- 2. Discipline words fill one after another ---------- */
  const words = document.getElementById('mrWords');
  if (words) {
    const items = words.querySelectorAll('li');
    once(words, () => {
      items.forEach((li, i) => setTimeout(() => li.classList.add('is-filled'), reduce ? 0 : i * 260));
    }, { threshold: 0.35 });
  }

  /* ---------- 3. Radar self-check ---------- */
  const svg = document.getElementById('mrRadar');
  const rate = document.getElementById('mrRate');
  if (svg && rate) {
    const NS = 'http://www.w3.org/2000/svg';
    const cx = 170, cy = 170, R = 112;
    const labels = [['Skills transfer'], ['Contract', 'administration'], ['Technical', 'competence'], ['Commercial', 'aspects'], ['Project', 'management']];
    const names = ['skills transfer and contractor assessment', 'contract administration', 'technical competence', 'commercial aspects', 'project management'];
    const vals = [1, 1, 1, 1, 1];
    const ang = (k) => (-90 + k * 72) * Math.PI / 180;
    const pt = (k, r) => [cx + r * Math.cos(ang(k)), cy + r * Math.sin(ang(k))];
    const grid = svg.querySelector('.mr-radar-grid');
    const shape = svg.querySelector('.mr-radar-shape');
    const dotsG = svg.querySelector('.mr-radar-dots');

    [1 / 3, 2 / 3, 1].forEach((f) => {
      const p = document.createElementNS(NS, 'polygon');
      p.setAttribute('points', [0, 1, 2, 3, 4].map((k) => pt(k, R * f).join(',')).join(' '));
      grid.appendChild(p);
    });
    labels.forEach((lines, k) => {
      const l = document.createElementNS(NS, 'line');
      const [x, y] = pt(k, R);
      l.setAttribute('x1', cx); l.setAttribute('y1', cy); l.setAttribute('x2', x); l.setAttribute('y2', y);
      grid.appendChild(l);
      const [tx, ty] = pt(k, R + 26);
      const t = document.createElementNS(NS, 'text');
      const c = Math.cos(ang(k));
      t.setAttribute('text-anchor', Math.abs(c) < 0.2 ? 'middle' : (c > 0 ? 'start' : 'end'));
      t.setAttribute('x', tx);
      t.setAttribute('y', ty - (lines.length - 1) * 7 + 4);
      lines.forEach((ln, i) => {
        const s = document.createElementNS(NS, 'tspan');
        s.setAttribute('x', tx); if (i) s.setAttribute('dy', 14);
        s.textContent = ln; t.appendChild(s);
      });
      grid.appendChild(t);
      const d = document.createElementNS(NS, 'circle');
      d.setAttribute('r', 5); dotsG.appendChild(d);
    });

    const summary = document.getElementById('mrSummary');
    let touched = false;
    function draw() {
      const pts = vals.map((v, k) => pt(k, R * v / 3));
      shape.setAttribute('points', pts.map((p) => p.join(',')).join(' '));
      dotsG.querySelectorAll('circle').forEach((c, k) => { c.setAttribute('cx', pts[k][0]); c.setAttribute('cy', pts[k][1]); });
      if (!touched) return;
      const low = names.filter((_, k) => vals[k] === 1);
      const mid = names.filter((_, k) => vals[k] === 2);
      if (!low.length && !mid.length) summary.innerHTML = '<b>A strong shape.</b> A mentor can confirm you\'re ready to apply.';
      else if (low.length) summary.innerHTML = '<b>Start with:</b> ' + low.join(', ') + '.';
      else summary.innerHTML = '<b>Sharpen:</b> ' + mid.join(', ') + '.';
    }
    rate.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-v]');
      if (!b) return;
      const li = b.closest('li');
      li.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
      vals[+li.dataset.k] = +b.dataset.v;
      touched = true;
      draw();
    });
    draw();
  }

  /* ---------- 4. Staircase reveal ---------- */
  const steps = document.querySelector('.mr-steps');
  once(steps, () => steps.classList.add('is-in'), { threshold: 0.2 });

  /* ---------- 5. Rolling words (synced slots) ---------- */
  const slots = document.querySelectorAll('.mr-slot');
  if (slots.length && !reduce) {
    let i = 0;
    const count = slots[0].children.length;
    let timer = null;
    const tick = () => {
      const next = (i + 1) % count;
      slots.forEach((s) => {
        const kids = s.children;
        kids[i].classList.remove('is-on'); kids[i].classList.add('is-out');
        const old = kids[i];
        setTimeout(() => old.classList.remove('is-out'), 650);
        kids[next].classList.add('is-on');
      });
      i = next;
    };
    once(document.querySelector('.mr-roll'), () => { timer = setInterval(tick, 2800); }, { threshold: 0.3 });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { clearInterval(timer); timer = null; }
      else if (!timer) timer = setInterval(tick, 2800);
    });
  }

  /* ---------- 6. Live card + form ---------- */
  const form = document.getElementById('mrForm');
  if (!form) return;
  const card = document.getElementById('mrCard');
  const out = {
    name: document.getElementById('mrCardName'),
    des: document.getElementById('mrCardDes'),
    disc: document.getElementById('mrCardDisc'),
    years: document.getElementById('mrCardYears'),
    reg: document.getElementById('mrCardReg')
  };
  const hint = document.getElementById('mrHint');
  const set = (el, txt) => { if (el.textContent === txt) return; el.textContent = txt; el.classList.remove('is-pulse'); void el.offsetWidth; el.classList.add('is-pulse'); };

  function sync() {
    const f = form.elements;
    set(out.name, f.name.value.trim() || 'Your name');
    set(out.des, f.designation.value === 'Not sure' ? 'Designation to confirm' : f.designation.value);
    set(out.disc, f.discipline.value || 'Not chosen');
    const y = f.years.value;
    set(out.years, y === '' ? '– years' : `${y} year${y === '1' ? '' : 's'}`);
    set(out.reg, f.registration.value || 'Not given');
    const n = parseInt(y, 10);
    if (y !== '' && n < 10) {
      hint.textContent = 'SACPCMP asks for at least ten years at senior management level. Send your details anyway, and we\'ll talk through your options.';
      hint.classList.add('is-warn');
    } else {
      hint.textContent = 'SACPCMP asks for at least ten years at senior management level.';
      hint.classList.remove('is-warn');
    }
  }
  form.addEventListener('input', sync);
  form.addEventListener('change', sync);

  const err = document.getElementById('mrError');
  const submit = form.querySelector('.mr-submit');
  const done = document.getElementById('mrDone');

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
      _subject: 'Mentor registration enquiry: ' + f.designation.value,
      _template: 'table',
      'Full name': f.name.value.trim(),
      'Email': f.email.value.trim(),
      'Phone': f.phone.value.trim() || 'Not given',
      'Designation': f.designation.value,
      'Discipline': f.discipline.value,
      'Years at senior management': f.years.value,
      'Current registration': f.registration.value || 'Not given',
      'Message': f.message.value.trim() || 'None',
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
      done.querySelector('.mr-done-title').textContent = `Thank you, ${first}. Your details are with us.`;
      form.hidden = true;
      done.hidden = false;
      card.classList.add('is-received');
      done.focus({ preventScroll: true });
      document.getElementById('apply').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    } catch (ex) {
      err.innerHTML = 'Your details couldn\'t be sent just now. Please try again, or email <a href="mailto:info@myirhaconsulting.co.za">info@myirhaconsulting.co.za</a>.';
      err.hidden = false;
    } finally {
      submit.disabled = false;
      submit.textContent = 'Send my details';
    }
  });
})();
