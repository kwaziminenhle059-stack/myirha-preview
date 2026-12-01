// ============================================================
// CONSULTING page scripts (consulting.html).
// Shared scripts (theme, drawer, dropdowns, footer, back-to-top)
// live in js/global.js.
// ============================================================

// ================= IN-PAGE NAV: shadow when stuck + scroll-spy =================
(() => {
  const subnav = document.getElementById('csSubnav');
  if (!subnav) return;
  const links = [...subnav.querySelectorAll('.cs-subnav-link')];
  const sections = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);

  const headerH = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 68;

  const update = () => {
    const top = subnav.getBoundingClientRect().top;
    subnav.classList.toggle('is-stuck', top <= headerH() + 1);

    // active = last section whose top has passed the line under the sub-nav
    const line = headerH() + subnav.offsetHeight + 24;
    let current = null;
    sections.forEach(sec => { if (sec.getBoundingClientRect().top <= line) current = sec; });
    // at the very bottom, light up the last item
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) current = sections[sections.length - 1];

    links.forEach(a => {
      const on = current && a.getAttribute('href') === '#' + current.id;
      a.classList.toggle('is-active', on);
      if (on) {
        a.setAttribute('aria-current', 'true');
        // keep the active tab visible when the list scrolls horizontally (mobile)
        const list = a.closest('.cs-subnav-list');
        if (list.scrollWidth > list.clientWidth) {
          const l = a.offsetLeft - list.offsetLeft;
          if (l < list.scrollLeft || l + a.offsetWidth > list.scrollLeft + list.clientWidth) {
            list.scrollTo({ left: l - 16, behavior: 'smooth' });
          }
        }
      } else {
        a.removeAttribute('aria-current');
      }
    });
  };

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

// ================= SMOOTH ANCHOR SCROLL + highlight a service on arrival =================
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const flash = (el) => {
    if (!el || !el.classList.contains('cs-service')) return;
    el.classList.remove('is-target');
    void el.offsetWidth;
    el.classList.add('is-target');
  };

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"], a[href^="consulting.html#"]');
    if (!a) return;
    const hash = a.getAttribute('href').replace('consulting.html', '');
    if (hash.length < 2) return;
    const target = document.querySelector(hash);
    if (!target) return;
    e.preventDefault();
    a.blur(); // lets a hover/focus mega-menu close after the jump
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', hash);
    setTimeout(() => flash(target), reduce ? 0 : 450);
  });

  // arriving from another page with a hash (e.g. index.html → consulting.html#programme)
  if (location.hash) {
    const target = document.querySelector(location.hash);
    if (target) setTimeout(() => flash(target), 300);
  }
})();

// ================= LIFECYCLE: reveal on scroll-in =================
(() => {
  const stages = document.querySelector('.cs-stages');
  if (!stages) return;
  if (!('IntersectionObserver' in window)) { stages.classList.add('is-visible'); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { stages.classList.add('is-visible'); io.disconnect(); }
    });
  }, { threshold: 0.3 });
  io.observe(stages);
})();

// ================= ENQUIRY FORM =================
(() => {
  const form = document.getElementById('csForm');
  if (!form) return;
  const status = document.getElementById('csFormStatus');
  const serviceSelect = document.getElementById('csService');
  const submit = form.querySelector('.cs-form-submit');

  // "Enquire about …" links pre-select the service
  document.querySelectorAll('.cs-service-link[data-service]').forEach(link => {
    link.addEventListener('click', () => {
      const value = link.dataset.service;
      const opt = [...serviceSelect.options].find(o => o.value === value || o.text === value);
      if (!opt) return;
      serviceSelect.value = opt.value;
      const field = serviceSelect.closest('.cs-field');
      field.classList.add('is-preset');
      field.classList.remove('is-invalid');
      setTimeout(() => document.getElementById('csName').focus({ preventScroll: true }), 700);
    });
  });

  // clear error state as the visitor fixes a field
  form.addEventListener('input', (e) => {
    const field = e.target.closest('.cs-field');
    if (field && e.target.checkValidity()) field.classList.remove('is-invalid');
    if (e.target === serviceSelect) serviceSelect.closest('.cs-field').classList.remove('is-preset');
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    status.textContent = '';
    status.className = 'cs-form-status cs-field--full';

    const controls = [...form.querySelectorAll('input, select, textarea')];
    const invalid = controls.filter(c => !c.checkValidity());
    controls.forEach(c => c.closest('.cs-field')?.classList.toggle('is-invalid', invalid.includes(c)));

    if (invalid.length) {
      status.textContent = 'Please complete the required fields marked *.';
      status.classList.add('is-error');
      invalid[0].focus();
      return;
    }

    // No backend yet — acknowledge on the page only.
    // When going live: POST new FormData(form) to the chosen endpoint here.
    const original = submit.textContent;
    submit.textContent = 'Sent';
    submit.classList.add('is-ok');
    submit.disabled = true;
    status.textContent = 'Thank you. Your enquiry has been received and the team will be in touch.';
    status.classList.add('is-ok');
    form.reset();
    serviceSelect.closest('.cs-field').classList.remove('is-preset');
    setTimeout(() => { submit.textContent = original; submit.classList.remove('is-ok'); submit.disabled = false; }, 2500);
  });
})();
