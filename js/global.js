// ============================================================
// GLOBAL scripts — shared across every page.
// Theme • header scroll + height • mobile drawer • dropdowns •
// footer newsletter • back-to-top • footer-columns accordion.
// Page-specific scripts live in js/index.js (or a sibling).
// ============================================================

// Theme follows the visitor's system setting (no manual toggle)
const root = document.documentElement;
const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
const applyTheme = () => root.setAttribute('data-theme', darkQuery.matches ? 'dark' : 'light');
applyTheme();
darkQuery.addEventListener('change', applyTheme);

const header = document.getElementById('siteHeader');
if (header) {
  window.addEventListener('scroll', () => header.classList.toggle('scrolled', window.scrollY > 8));

  // Expose header height so mega-menu panels can sit flush beneath it
  const setHeaderHeight = () => {
    document.documentElement.style.setProperty('--header-h', header.offsetHeight + 'px');
  };
  setHeaderHeight();
  window.addEventListener('resize', setHeaderHeight);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setHeaderHeight);
}

// ================= MOBILE DRAWER =================
(() => {
  const drawer = document.getElementById('drawer');
  const toggle = document.getElementById('menuToggle');
  if (!drawer || !toggle) return;

  const open = () => {
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    toggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('no-scroll');
  };
  const close = () => {
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('no-scroll');
    // collapse any open accordion items so it starts fresh next time
    drawer.querySelectorAll('.drawer-item.is-open').forEach(collapseItem);
    toggle.focus();
  };

  toggle.addEventListener('click', () => drawer.classList.contains('is-open') ? close() : open());
  drawer.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer.classList.contains('is-open')) close(); });

  // close when a sub-link is tapped (navigation would happen here later)
  drawer.querySelectorAll('.drawer-sub-inner a, .drawer-cta').forEach(link => {
    link.addEventListener('click', close);
  });

  // close if resizing up past the mobile breakpoint
  window.matchMedia('(min-width: 861px)').addEventListener('change', (e) => { if (e.matches) close(); });

  // ---- accordion ----
  function collapseItem(item) {
    const sub = item.querySelector('.drawer-sub');
    const btn = item.querySelector('.drawer-toggle');
    sub.style.height = sub.scrollHeight + 'px';   // from measured
    requestAnimationFrame(() => { sub.style.height = '0px'; });
    item.classList.remove('is-open');
    btn.setAttribute('aria-expanded', 'false');
  }
  function expandItem(item) {
    const sub = item.querySelector('.drawer-sub');
    const btn = item.querySelector('.drawer-toggle');
    item.classList.add('is-open');
    btn.setAttribute('aria-expanded', 'true');
    sub.style.height = sub.scrollHeight + 'px';
    sub.addEventListener('transitionend', function onEnd(ev) {
      if (ev.propertyName !== 'height') return;
      if (item.classList.contains('is-open')) sub.style.height = 'auto';
      sub.removeEventListener('transitionend', onEnd);
    });
  }

  drawer.querySelectorAll('.drawer-item').forEach(item => {
    const btn = item.querySelector('.drawer-toggle');
    if (!btn) return; // plain link item (e.g. Candidate Portal) has no submenu
    btn.addEventListener('click', () => {
      if (item.classList.contains('is-open')) collapseItem(item);
      else {
        // optional: close other open items for a clean single-open accordion
        drawer.querySelectorAll('.drawer-item.is-open').forEach(other => { if (other !== item) collapseItem(other); });
        expandItem(item);
      }
    });
  });
})();

// ================= DESKTOP DROPDOWN (keyboard + ARIA) =================
(() => {
  const items = document.querySelectorAll('.nav-item.has-dropdown');
  items.forEach(item => {
    const btn = item.querySelector('.nav-toggle');
    const panel = item.querySelector('.nav-panel');
    if (!btn || !panel) return;

    // reflect open/closed on hover + focus into aria-expanded
    const sync = () => {
      const open = item.matches(':hover') || item.contains(document.activeElement);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    item.addEventListener('mouseenter', sync);
    item.addEventListener('mouseleave', sync);
    item.addEventListener('focusin', sync);
    item.addEventListener('focusout', () => setTimeout(sync, 0));

    // Escape closes and returns focus to the trigger
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { btn.focus(); btn.blur(); }
    });
  });
})();

// ================= FOOTER =================
(() => {
  // Newsletter form — sends the address to the Myirha inbox through FormSubmit,
  // the same service the site's other forms use. Success is shown only once
  // the service confirms it; otherwise the visitor is told and given the email.
  const form = document.getElementById('footerNews');
  if (form) {
    const ENDPOINT = 'https://formsubmit.co/ajax/info@myirhaconsulting.co.za';
    const btn = form.querySelector('.footer-news-btn');
    const input = form.querySelector('.footer-news-input');
    const status = document.createElement('p');
    status.className = 'footer-news-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    form.insertAdjacentElement('afterend', status);
    const original = btn.textContent;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      status.textContent = '';
      status.className = 'footer-news-status';
      if (!input.value || !input.checkValidity()) {
        input.focus();
        input.reportValidity();
        return;
      }
      btn.disabled = true;
      btn.textContent = 'Sending…';
      try {
        const res = await fetch(ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            _subject: 'Newsletter sign-up from the website',
            _template: 'table',
            'Email address': input.value.trim(),
            'Signed up from': document.title
          })
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || json.success === 'false' || json.success === false) throw new Error(json.message || 'Send failed');
        input.value = '';
        btn.textContent = 'Subscribed';
        btn.classList.add('is-ok');
        status.textContent = 'Thank you. You are on the list for Myirha news.';
        status.classList.add('is-ok');
        setTimeout(() => { btn.textContent = original; btn.classList.remove('is-ok'); }, 2500);
      } catch (err) {
        btn.textContent = original;
        status.innerHTML = 'That didn\'t go through. Please try again, or email <a href="mailto:info@myirhaconsulting.co.za">info@myirhaconsulting.co.za</a>.';
        status.classList.add('is-error');
      } finally {
        btn.disabled = false;
      }
    });
  }

  // Back to top
  const btt = document.getElementById('backToTop');
  if (!btt) return;
  const show = () => btt.classList.toggle('is-visible', window.scrollY > 400);
  show();
  window.addEventListener('scroll', show, { passive: true });
  btt.addEventListener('click', () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });
})();

// ================= FOOTER COLUMNS — mobile accordion =================
(() => {
  const cols = document.querySelectorAll('.footer-col');
  if (!cols.length) return;
  const mq = window.matchMedia('(max-width: 860px)');

  function expand(col) {
    const panel = col.querySelector('.footer-col-panel');
    const btn = col.querySelector('.footer-col-toggle');
    col.classList.add('is-open');
    btn.setAttribute('aria-expanded', 'true');
    panel.style.height = panel.scrollHeight + 'px';
    panel.addEventListener('transitionend', function onEnd(ev) {
      if (ev.propertyName !== 'height') return;
      if (col.classList.contains('is-open')) panel.style.height = 'auto';
      panel.removeEventListener('transitionend', onEnd);
    });
  }
  function collapse(col) {
    const panel = col.querySelector('.footer-col-panel');
    const btn = col.querySelector('.footer-col-toggle');
    panel.style.height = panel.scrollHeight + 'px';
    requestAnimationFrame(() => {
      col.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
      panel.style.height = '0px';
    });
  }

  cols.forEach(col => {
    const btn = col.querySelector('.footer-col-toggle');
    if (!btn) return;
    btn.addEventListener('click', () => {
      if (!mq.matches) return;   // desktop: no-op — CSS keeps panels open
      col.classList.contains('is-open') ? collapse(col) : expand(col);
    });
  });

  // When resizing back up to desktop, clear any inline height / open state
  function onBreakpointChange(e) {
    if (e.matches) return;  // entering mobile: nothing to do
    cols.forEach(col => {
      col.classList.remove('is-open');
      const panel = col.querySelector('.footer-col-panel');
      if (panel) panel.style.height = '';
      const btn = col.querySelector('.footer-col-toggle');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    });
  }
  mq.addEventListener('change', onBreakpointChange);
})();

// ================= CART (all pages) =================
// Visitors can add programmes to a cart and see the count in the header.
// There is no checkout yet: no payment provider is connected. The panel says so
// and points to the contact page. The list is kept per browser in localStorage
// (wrapped in try/catch so a blocked storage never breaks the page).
(() => {
  const KEY = 'myirha-cart';
  const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
  const write = (items) => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) { /* storage blocked: keep working for this page view */ } };
  let items = read();

  const btn = document.getElementById('cartBtn');
  const badge = document.querySelector('.cart-count');
  let panel = null;

  const esc = (s) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const render = () => {
    if (badge) badge.textContent = String(items.length);
    if (btn) btn.setAttribute('aria-label', `Cart, ${items.length} item${items.length === 1 ? '' : 's'}`);
    document.querySelectorAll('.prog-card-cta').forEach(b => {
      const name = b.dataset.item;
      const on = items.includes(name);
      b.classList.toggle('is-added', on);
      b.setAttribute('aria-pressed', String(on));
      b.textContent = on ? 'Added ✓' : 'Add to Cart';
    });
    if (!panel) return;
    const list = panel.querySelector('.cart-list');
    list.innerHTML = items.length
      ? items.map(n => `<li><span>${esc(n)}</span><button type="button" class="cart-remove" data-item="${esc(n)}" aria-label="Remove ${esc(n)}">Remove</button></li>`).join('')
      : '<li class="cart-empty">Your cart is empty.</li>';
  };

  const save = () => { write(items); render(); };
  const toggle = (name) => { items = items.includes(name) ? items.filter(i => i !== name) : [...items, name]; save(); };

  // Add to Cart buttons (home page programme cards): name each by its card title
  document.querySelectorAll('.prog-card-cta').forEach(b => {
    const card = b.closest('.prog-card');
    const title = card && card.querySelector('.prog-card-cover-title');
    b.dataset.item = title ? title.textContent.trim() : 'Programme';
    b.addEventListener('click', () => toggle(b.dataset.item));
  });

  // Cart panel, opened from the header icon
  if (btn) {
    panel = document.createElement('div');
    panel.className = 'cart-panel';
    panel.id = 'cartPanel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Your cart');
    panel.hidden = true;
    panel.innerHTML =
      '<p class="cart-title">Your cart</p>' +
      '<ul class="cart-list"></ul>' +
      '<button type="button" class="cart-checkout" disabled aria-disabled="true">Payment temporarily unavailable</button>';
    btn.parentElement.style.position = 'relative';
    btn.insertAdjacentElement('afterend', panel);

    const open = (v) => { panel.hidden = !v; btn.setAttribute('aria-expanded', String(v)); };
    btn.addEventListener('click', (e) => { e.stopPropagation(); open(panel.hidden); });
    panel.addEventListener('click', (e) => {
      e.stopPropagation();
      const r = e.target.closest('.cart-remove');
      if (r) toggle(r.dataset.item);
    });
    document.addEventListener('click', () => open(false));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { open(false); btn.focus(); } });
  }

  // keep several open tabs in step
  window.addEventListener('storage', (e) => { if (e.key === KEY) { items = read(); render(); } });
  render();
})();