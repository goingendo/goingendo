// One-screen Get started form. Each request is saved to Supabase and emailed through Formspree.
// The publishable key is meant to be public: row level security allows inserts only.
const SUPABASE_URL = 'https://shllfixeaajoreetfibm.supabase.co';
const SUPABASE_KEY = 'sb_publishable_gXNP3IlUVe6UecweyeWX3w_YhOu2vIz';
const FORM_ENDPOINT = 'https://formspree.io/f/xjyykvle';

const form = document.getElementById('start-form');
const failure = form.querySelector('.form-error');
const button = document.getElementById('send');
const done = document.getElementById('done');
const fields = [form.elements.details, form.elements.email];

function label() {
  const el = form.querySelector('[data-partner]');
  el.textContent = el.dataset[form.elements.path.value === 'Partnership' ? 'partner' : 'discovery'];
}

function check(input) {
  const value = input.value.trim();
  const isEmail = input.type === 'email';
  const ok = value !== '' && (!isEmail || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value));
  const msg = document.getElementById(input.id + '-error');
  input.setAttribute('aria-invalid', String(!ok));
  msg.textContent = ok ? '' : isEmail ? 'Enter an email, like name@company.com.' : 'A sentence is enough.';
  msg.hidden = ok;
  return ok;
}

form.addEventListener('change', label);
form.addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid') === 'true') check(e.target); });

async function post(url, options) {
  const res = await fetch(url, { method: 'POST', ...options });
  if (!res.ok) throw new Error('Request failed: ' + res.status);
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const invalid = fields.filter((f) => !check(f));
  if (invalid.length) { invalid[0].focus(); return; }

  const data = new FormData(form);
  const row = {};
  ['path', 'details', 'email'].forEach((k) => { row[k] = data.get(k).trim(); });
  failure.hidden = true;
  button.disabled = true;
  button.textContent = 'Sending…';
  try {
    if (!data.get('_gotcha')) {
      // Succeeds if at least one of the two receives the request
      await Promise.any([
        post(SUPABASE_URL + '/rest/v1/start_requests', {
          headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
          body: JSON.stringify(row),
        }),
        post(FORM_ENDPOINT, { headers: { Accept: 'application/json' }, body: data }),
      ]);
    }
    if (typeof gtag === 'function') gtag('event', 'generate_lead', { form_name: 'start', path: row.path });
    form.hidden = true;
    document.getElementById('done-email').textContent = row.email;
    done.hidden = false;
    done.focus();
  } catch (err) {
    failure.hidden = false;
    button.disabled = false;
    button.textContent = 'Get started';
  }
});

// Links such as start.html?path=partner pre-select the choice
if (new URLSearchParams(location.search).get('path') === 'partner') form.elements.path.value = 'Partnership';
label();
