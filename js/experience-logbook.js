/* ============================================================
   EXPERIENCE & LOGBOOK SUPPORT page (experience-logbook.html)
   Knowledge-area marking, hours stepper, building floors, entry rewrite.
============================================================ */
(function () {
  /* ---------- 1. Knowledge areas ---------- */
  const els = document.querySelectorAll('#elElements .el-el');
  const count = document.getElementById('elCount');
  const readout = document.getElementById('elReadout');
  function updateAreas() {
    const on = [...els].filter((b) => b.getAttribute('aria-pressed') === 'true').length;
    count.textContent = on;
    const left = 15 - on;
    if (on === 0) readout.textContent = 'Nothing marked yet.';
    else if (left === 0) readout.textContent = 'Every area has evidence. Ready for a mentor to check the detail.';
    else readout.textContent = `${left} area${left === 1 ? '' : 's'} still need${left === 1 ? 's' : ''} evidence. That's where your logbook needs work.`;
  }
  els.forEach((b) => b.addEventListener('click', () => {
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    updateAreas();
  }));

  /* ---------- 2. Hours stepper ---------- */
  const MAX = 6600, MIN_PM = 5, MAX_PM = 200;
  let pm = 45;
  const out = document.querySelector('#elPerMonth b');
  const marker = document.getElementById('elMarker');
  const result = document.getElementById('elHoursResult');
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  function updateHours() {
    out.textContent = pm;
    const three = pm * 36;
    marker.style.left = Math.min(100, three / MAX * 100) + '%';
    const months = Math.ceil(1600 / pm);
    let msg;
    const five = pm * 60;
    if (three < 1600) {
      msg = `In three years you'd log <b>${fmt(three)} hours</b>, under the 1,600-hour minimum. Reaching it in three years takes about <b>45 hours a month</b>.`;
    } else if (three <= 3000) {
      msg = `In three years you'd log <b>${fmt(three)} hours</b>, inside the three-year range. You'd pass 1,600 hours after about <b>${months} months</b>.`;
    } else {
      msg = `In three years you'd log <b>${fmt(three)} hours</b>, above the three-year range. Over four to five years you'd log <b>${fmt(pm * 48)} to ${fmt(five)} hours</b>, against a range of 3,000 to 5,000.`;
    }
    result.innerHTML = msg;
  }
  document.querySelectorAll('.el-step-btn').forEach((b) => b.addEventListener('click', () => {
    pm = Math.max(MIN_PM, Math.min(MAX_PM, pm + parseInt(b.dataset.d, 10)));
    updateHours();
  }));
  updateHours();

  /* ---------- 3. Building floors ---------- */
  const floors = document.querySelectorAll('.el-floor');
  const read = document.getElementById('elStagesRead');
  floors.forEach((f) => f.addEventListener('click', () => {
    f.setAttribute('aria-pressed', f.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    const on = [...floors].filter((x) => x.getAttribute('aria-pressed') === 'true').map((x) => +x.dataset.s).sort((a, b) => a - b);
    if (!on.length) read.textContent = 'Tap the floors you were involved in on one of your projects.';
    else if (on.length === 6) read.textContent = 'All six stages. Your report should describe your role in each one, and what the project achieved.';
    else read.textContent = `Stage${on.length > 1 ? 's' : ''} ${on.length > 1 ? on.slice(0, -1).join(', ') + ' and ' + on[on.length - 1] : on[0]}. For each, your report describes what you did and what came of it. The report has room for up to four projects, so others can cover the remaining stages.`;
  }));

  /* ---------- 4. Entry rewrite ---------- */
  const entry = document.getElementById('elEntry');
  if (entry) {
    const tabs = entry.querySelectorAll('.el-entry-tabs button');
    tabs.forEach((t) => t.addEventListener('click', () => {
      const v = t.dataset.v;
      entry.dataset.v = v;
      tabs.forEach((x) => { const on = x === t; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on); });
      entry.querySelectorAll('.el-entry-text [data-v], .el-entry-tags [data-v]').forEach((el) => { el.hidden = el.dataset.v !== v; });
    }));
  }
})();
