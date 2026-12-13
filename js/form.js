// Briefing intake. To move to another backend, change FORM_ENDPOINT and send().
const FORM_ENDPOINT = 'https://formspree.io/f/xjyykvle';

const form = document.getElementById('briefing-form');
const thanks = document.getElementById('briefing-thanks');
const failure = form.querySelector('.form-error');
const button = form.querySelector('button[type="submit"]');

const messages = {
  name: 'Enter your name.',
  email: 'Enter a work email, like name@company.com.',
  organization: 'Enter your organization and role.',
  goal: 'Tell us the bottleneck or goal. One sentence is enough.',
};

function check(input) {
  const value = input.value.trim();
  const ok = value !== '' && (input.type !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value));
  const msg = document.getElementById(input.id + '-error');
  input.setAttribute('aria-invalid', String(!ok));
  msg.textContent = ok ? '' : messages[input.name];
  msg.hidden = ok;
  return ok;
}

const fields = Object.keys(messages).map((name) => form.elements[name]);
fields.forEach((input) =>
  input.addEventListener('input', () => { if (input.getAttribute('aria-invalid') === 'true') check(input); })
);

// Offering links pre-select the matching next step
document.querySelectorAll('[data-offer]').forEach((link) =>
  link.addEventListener('click', () => {
    const radio = form.querySelector(`input[name="next_step"][value="${link.dataset.offer}"]`);
    if (radio) radio.checked = true;
  })
);

async function send(data) {
  const res = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { Accept: 'application/json' }, body: data });
  if (!res.ok) throw new Error('Request failed: ' + res.status);
}

form.noValidate = true;
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const invalid = fields.filter((input) => !check(input));
  if (invalid.length) { invalid[0].focus(); return; }

  failure.hidden = true;
  button.disabled = true;
  button.textContent = 'Sending your request…';
  try {
    await send(new FormData(form));
    if (typeof gtag === 'function') gtag('event', 'generate_lead', { form_name: 'briefing' });
    form.hidden = true;
    thanks.hidden = false;
    thanks.focus();
  } catch (err) {
    failure.hidden = false;
    button.disabled = false;
    button.textContent = 'Request Your AI Briefing';
  }
});
