// Briefing intake. Each request is saved to Supabase and emailed through Formspree.
// The publishable key is meant to be public: row level security allows inserts only.
const SUPABASE_URL = 'https://shllfixeaajoreetfibm.supabase.co';
const SUPABASE_KEY = 'sb_publishable_gXNP3IlUVe6UecweyeWX3w_YhOu2vIz';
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

async function post(url, options) {
  const res = await fetch(url, { method: 'POST', ...options });
  if (!res.ok) throw new Error('Request failed: ' + res.status);
}

// Succeeds if at least one of the two receives the request
async function send(data) {
  if (data.get('_gotcha')) return; // spam trap
  const row = {};
  ['name', 'email', 'organization', 'goal', 'next_step'].forEach((key) => { row[key] = data.get(key).trim(); });
  await Promise.any([
    post(SUPABASE_URL + '/rest/v1/briefing_requests', {
      headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(row),
    }),
    post(FORM_ENDPOINT, { headers: { Accept: 'application/json' }, body: data }),
  ]);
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
