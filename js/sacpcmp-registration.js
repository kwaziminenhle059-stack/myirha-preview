// ============================================================
// SACPCMP REGISTRATION page scripts (sacpcmp-registration.html).
// Intake + notify-me send to info@myirhaconsulting.co.za via FormSubmit.
// To route into EXRA Business later, change ENDPOINT below.
// ============================================================
(() => {
  const ENDPOINT = 'https://formsubmit.co/ajax/info@myirhaconsulting.co.za';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const once = (el, cb, threshold = 0.3) => {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { cb(el); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => { if (en.isIntersecting) { cb(en.target); io.unobserve(en.target); } });
    }, { threshold });
    io.observe(el);
  };
  const send = async (data) => {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || json.success === 'false' || json.success === false) throw new Error('send failed');
  };

  // ---------- 1. Document stack fans out ----------
  const docs = document.querySelector('.sr-docs');
  if (docs) setTimeout(() => docs.classList.add('is-fanned'), reduce ? 0 : 300);

  // ---------- 2. Chapters accordion (one open at a time) ----------
  const chapters = [...document.querySelectorAll('.sr-ch')];
  const count = document.getElementById('srChCount');
  const setCount = (n) => {
    if (!count) return;
    const v = String(n).padStart(2, '0');
    if (count.textContent === v) return;
    count.classList.add('is-swap');
    setTimeout(() => { count.textContent = v; count.classList.remove('is-swap'); }, 200);
  };
  const close = (ch) => {
    const panel = ch.querySelector('.sr-ch-panel');
    panel.style.height = panel.scrollHeight + 'px';
    requestAnimationFrame(() => { ch.classList.remove('is-open'); panel.style.height = '0px'; });
    ch.querySelector('.sr-ch-head').setAttribute('aria-expanded', 'false');
    panel.addEventListener('transitionend', function end(e) { if (e.propertyName === 'height') { panel.hidden = true; panel.removeEventListener('transitionend', end); } });
  };
  const open = (ch) => {
    const panel = ch.querySelector('.sr-ch-panel');
    panel.hidden = false;
    ch.classList.add('is-open');
    ch.querySelector('.sr-ch-head').setAttribute('aria-expanded', 'true');
    panel.style.height = '0px';
    requestAnimationFrame(() => { panel.style.height = panel.scrollHeight + 'px'; });
    panel.addEventListener('transitionend', function end(e) { if (e.propertyName === 'height') { if (ch.classList.contains('is-open')) panel.style.height = 'auto'; panel.removeEventListener('transitionend', end); } });
    setCount(chapters.indexOf(ch) + 1);
  };
  chapters.forEach(ch => {
    if (ch.classList.contains('is-open')) ch.querySelector('.sr-ch-panel').style.height = 'auto';
    ch.querySelector('.sr-ch-head').addEventListener('click', () => {
      if (ch.classList.contains('is-open')) { close(ch); return; }
      chapters.filter(c => c.classList.contains('is-open')).forEach(close);
      open(ch);
    });
  });

  // ---------- 3. Notify me ----------
  const notify = document.getElementById('srNotify');
  if (notify) {
    const status = document.getElementById('srNotifyStatus');
    const input = document.getElementById('srNotifyEmail');
    const btn = notify.querySelector('button');
    notify.addEventListener('submit', async (e) => {
      e.preventDefault();
      status.className = 'sr-notify-status';
      if (!input.value.trim() || !input.checkValidity()) {
        notify.classList.add('is-invalid'); status.textContent = 'Please enter a valid email address.'; status.classList.add('is-error'); input.focus(); return;
      }
      notify.classList.remove('is-invalid');
      btn.disabled = true; btn.textContent = 'Sending';
      try {
        await send({ _subject: 'Notify me: SACPCMP submission window (website)', _template: 'table', email: input.value.trim(), Request: 'Tell me when the next SACPCMP submission window is confirmed' });
        status.textContent = "Done. We'll email you when SACPCMP confirms the dates.";
        status.classList.add('is-ok');
        input.value = '';
      } catch {
        status.textContent = "That didn't go through. Please try again, or email info@myirhaconsulting.co.za.";
        status.classList.add('is-error');
      } finally { btn.disabled = false; btn.textContent = 'Notify me'; }
    });
  }

  // ---------- 4. Step-by-step intake ----------
  const form = document.getElementById('srForm');
  if (form) {
    const steps = [...form.querySelectorAll('.sr-step')];
    const total = steps.length - 1;            // last one is the review screen
    const bar = document.getElementById('srProgress');
    const stepCount = document.getElementById('srStepCount');
    const back = document.getElementById('srBack');
    const next = document.getElementById('srNext');
    const error = document.getElementById('srError');
    const summary = document.getElementById('srSummary');
    const done = document.getElementById('srDone');
    let i = 0;

    const values = (name) => [...form.querySelectorAll(`[name="${name}"]:checked`)].map(x => x.value);
    const render = (dir = 1) => {
      steps.forEach((s, k) => {
        s.classList.toggle('is-active', k === i);
        s.classList.toggle('is-back', k === i && dir < 0);
      });
      bar.style.width = `${(Math.min(i, total) / total) * 100}%`;
      stepCount.textContent = i < total ? `Step ${i + 1} of ${total}` : 'Review';
      back.hidden = i === 0;
      next.textContent = i < total - 1 ? 'Continue' : (i === total - 1 ? 'Review answers' : 'Send to a mentor');
      error.textContent = '';
      if (i === total) buildSummary();
    };
    const validStep = () => {
      const s = steps[i], req = s.dataset.required;
      if (req === 'radio' || req === 'checkbox') {
        if (!s.querySelector('input:checked')) { error.textContent = req === 'radio' ? 'Please choose one option.' : 'Please choose at least one option.'; return false; }
      }
      if (req === 'contact') {
        let ok = true;
        s.querySelectorAll('.sr-field input[required]').forEach(inp => {
          const bad = !inp.value.trim() || !inp.checkValidity();
          inp.closest('.sr-field').classList.toggle('is-invalid', bad);
          if (bad) ok = false;
        });
        const consent = document.getElementById('srConsent');
        consent.closest('.sr-consent').classList.toggle('is-invalid', !consent.checked);
        if (!consent.checked) ok = false;
        if (!ok) { error.textContent = 'Please add your name, a valid email and tick the consent box.'; return false; }
      }
      return true;
    };
    const buildSummary = () => {
      const rows = [
        ['Designation', values('Designation').join(', ')],
        ['Qualification', values('Highest qualification').join(', ')],
        ['Experience', values('Years of relevant experience').join(', ')],
        ['Roles on projects', values('Roles on projects').join(', ')],
        ['Documents ready', values('Documents ready').join(', ')],
        ['Name', form.querySelector('[name="Full name"]').value],
        ['Email', form.querySelector('[name="email"]').value],
        ['Phone', form.querySelector('[name="Phone"]').value || 'Not given']
      ];
      summary.innerHTML = rows.map(([k, v]) => `<div><dt>${k}</dt><dd></dd></div>`).join('');
      [...summary.querySelectorAll('dd')].forEach((dd, k) => { dd.textContent = rows[k][1]; });
    };

    // auto-advance single-choice steps for a smoother feel
    form.querySelectorAll('.sr-step[data-required="radio"] input').forEach(r => r.addEventListener('change', () => {
      error.textContent = '';
      setTimeout(() => { if (steps[i].contains(r)) { i++; render(1); } }, reduce ? 0 : 260);
    }));
    form.addEventListener('input', (e) => {
      const f = e.target.closest('.sr-field');
      if (f && e.target.checkValidity()) f.classList.remove('is-invalid');
    });

    back.addEventListener('click', () => { if (i > 0) { i--; render(-1); } });
    next.addEventListener('click', async () => {
      if (i < total) { if (!validStep()) return; i++; render(1); return; }
      // send
      if (form.querySelector('[name="_honey"]').value) return;
      const data = {
        _subject: form.querySelector('[name="_subject"]').value,
        _template: 'table',
        Designation: values('Designation').join(', '),
        'Highest qualification': values('Highest qualification').join(', '),
        'Years of relevant experience': values('Years of relevant experience').join(', '),
        'Roles on projects': values('Roles on projects').join(', '),
        'Documents ready': values('Documents ready').join(', '),
        'Full name': form.querySelector('[name="Full name"]').value.trim(),
        email: form.querySelector('[name="email"]').value.trim(),
        Phone: form.querySelector('[name="Phone"]').value.trim() || 'Not given'
      };
      next.disabled = true; next.textContent = 'Sending';
      try {
        await send(data);
        const first = data['Full name'].split(/\s+/)[0];
        document.getElementById('srDoneTitle').textContent = first ? `Thank you, ${first}.` : 'Thank you.';
        form.hidden = true;
        document.querySelector('.sr-progress').style.visibility = 'hidden';
        stepCount.hidden = true;
        done.hidden = false;
        done.focus({ preventScroll: true });
      } catch {
        error.innerHTML = 'Your answers couldn\'t be sent just now. Please try again, or email <a href="mailto:info@myirhaconsulting.co.za">info@myirhaconsulting.co.za</a>.';
      } finally { next.disabled = false; next.textContent = 'Send to a mentor'; }
    });
    render(1);
  }

  // ---------- 5. Recent names pop in ----------
  const names = document.querySelector('.sr-names');
  if (names) {
    [...names.children].forEach((li, k) => li.style.transitionDelay = `${k * 80}ms`);
    once(names, el => el.classList.add('is-in'), 0.3);
  }

  // ---------- Gentle fade-up ----------
  const blocks = document.querySelectorAll('.sr-journey-side, .sr-window-card, .sr-intake-side, .sr-wizard, .sr-recent .sr-heading, .sr-faq-grid > *');
  blocks.forEach(b => b.classList.add('sr-reveal'));
  blocks.forEach(b => once(b, el => el.classList.add('is-visible'), 0.12));
})();
