// ============================================================
// CONTACT page scripts (contact.html).
// Sends the form to info@myirhaconsulting.co.za via FormSubmit.
// ============================================================
(() => {
  // Change this one line to send enquiries somewhere else.
  const ENDPOINT = 'https://formsubmit.co/ajax/info@myirhaconsulting.co.za';

  const form = document.getElementById('ctForm');
  if (!form) return;
  const submit = document.getElementById('ctSubmit');
  const status = document.getElementById('ctStatus');
  const done = document.getElementById('ctDone');
  const doneTitle = document.getElementById('ctDoneTitle');
  const orgField = document.getElementById('ctOrgField');
  const consent = document.getElementById('ctConsent');

  // Highlight the organisation field when "An organisation" is chosen
  form.querySelectorAll('input[name="Reaching out as"]').forEach(r => r.addEventListener('change', () => {
    orgField.classList.toggle('is-wanted', r.value === 'An organisation' && r.checked);
  }));

  // Clear error styling as fields are corrected
  form.addEventListener('input', (e) => {
    const f = e.target.closest('.ct-field');
    if (f && e.target.checkValidity()) f.classList.remove('is-invalid');
    if (e.target === consent) consent.closest('.ct-consent').classList.toggle('is-invalid', !consent.checked);
  });

  const validate = () => {
    let first = null;
    form.querySelectorAll('.ct-field input[required], .ct-field textarea[required]').forEach(el => {
      const bad = !el.value.trim() || !el.checkValidity();
      el.closest('.ct-field').classList.toggle('is-invalid', bad);
      if (bad && !first) first = el;
    });
    const consentBad = !consent.checked;
    consent.closest('.ct-consent').classList.toggle('is-invalid', consentBad);
    if (!first && consentBad) first = consent;
    return first;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.className = 'ct-status';
    status.textContent = '';

    const firstBad = validate();
    if (firstBad) {
      status.textContent = 'Please complete your name, a valid email, your message and the consent box.';
      status.classList.add('is-error');
      firstBad.focus();
      return;
    }

    // Collect fields; join multiple pathway choices into one line
    const data = {};
    new FormData(form).forEach((v, k) => {
      if (k === 'Pathway') data[k] = data[k] ? `${data[k]}, ${v}` : v;
      else data[k] = v;
    });
    if (!data.Pathway) data.Pathway = 'Not specified';
    if (data._honey) return; // bot

    submit.disabled = true;
    submit.classList.add('is-sending');
    submit.querySelector('.ct-submit-text').textContent = 'Sending';

    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.success === 'false' || json.success === false) throw new Error(json.message || 'Send failed');

      const first = (data['Full name'] || '').trim().split(/\s+/)[0];
      doneTitle.textContent = first ? `Thank you, ${first}.` : 'Thank you.';
      form.hidden = true;
      done.hidden = false;
      done.focus({ preventScroll: true });
      done.closest('.ct-card').scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (err) {
      status.innerHTML = 'Your message couldn\'t be sent just now. Please try again, or email <a href="mailto:info@myirhaconsulting.co.za">info@myirhaconsulting.co.za</a>.';
      status.classList.add('is-error');
    } finally {
      submit.disabled = false;
      submit.classList.remove('is-sending');
      submit.querySelector('.ct-submit-text').textContent = 'Send message';
    }
  });
})();
