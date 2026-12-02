// Going Endo site behavior

// Mobile menu
const toggle = document.querySelector('.menu-toggle');
const links = document.getElementById('nav-links');
if (toggle && links) {
  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  links.querySelectorAll('a').forEach((a) =>
    a.addEventListener('click', () => {
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    })
  );
}

// Footer year
const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

// Waitlist modal. Buttons with data-open-waitlist open it; data-tier and data-role pre-tag it.
const FORM_ENDPOINT = 'https://formspree.io/f/xjyykvle';
const dialog = document.getElementById('waitlist-dialog');
const defaultTier = 'Founding 75 waitlist';
const defaultNote = 'Free community access. Founding batch capped at 75 builders.';

function resetModal() {
  const f = dialog.querySelector('form');
  f.hidden = false;
  dialog.querySelector('.modal-thanks').hidden = true;
  f.querySelector('.form-error').hidden = true;
}

document.querySelectorAll('[data-open-waitlist]').forEach((btn) =>
  btn.addEventListener('click', () => {
    const tier = btn.dataset.tier || defaultTier;
    document.getElementById('wl-tier').value = tier;
    document.getElementById('wl-tier-label').textContent =
      btn.dataset.tier ? 'Interested in: ' + tier : defaultNote;
    if (btn.dataset.role) document.getElementById('wl-role').value = btn.dataset.role;
    resetModal();
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    document.getElementById('wl-email').focus();
  })
);
dialog.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => dialog.close()));
dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });

// Every waitlist form posts to Formspree in the background
document.querySelectorAll('form[data-waitlist]').forEach((form) => {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const error = form.querySelector('.form-error');
    const btn = form.querySelector('button[type="submit"]');
    const label = btn.textContent;
    error.hidden = true;
    btn.disabled = true;
    btn.textContent = 'Sending…';
    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form),
      });
      if (!res.ok) throw new Error(res.status);
      if (typeof gtag === 'function') gtag('event', 'generate_lead', { form_name: 'waitlist' });
      form.hidden = true;
      const thanks = form.closest('dialog')
        ? form.closest('dialog').querySelector('.thanks')
        : document.querySelector('.hero-thanks');
      thanks.hidden = false;
    } catch (err) {
      error.hidden = false;
      btn.disabled = false;
      btn.textContent = label;
    }
  });
});
