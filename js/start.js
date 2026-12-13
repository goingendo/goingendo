// Short contact form, for people who don't use WhatsApp. Each message is saved to Supabase and emailed through Formspree.
// The publishable key is meant to be public: row level security allows inserts only.
const SUPABASE_URL = 'https://shllfixeaajoreetfibm.supabase.co';
const SUPABASE_KEY = 'sb_publishable_gXNP3IlUVe6UecweyeWX3w_YhOu2vIz';
const FORM_ENDPOINT = 'https://formspree.io/f/xjyykvle';

const form = document.getElementById('contact');
const message = document.getElementById('message');
const email = document.getElementById('email');
const error = document.getElementById('form-error');
const button = form.querySelector('button');

const path = new URLSearchParams(location.search).get('path') === 'partner' ? 'Partnership' : 'Paid discovery';
if (path === 'Partnership') {
  document.getElementById('title').textContent = 'Partner with us';
  document.getElementById('message-label').textContent = 'What would you like to do together?';
}

async function post(url, options) {
  const res = await fetch(url, { method: 'POST', ...options });
  if (!res.ok) throw new Error('Request failed: ' + res.status);
}

function showError(text, field) {
  error.textContent = text;
  error.hidden = false;
  if (field) { field.setAttribute('aria-invalid', 'true'); field.focus(); }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  error.hidden = true;
  message.removeAttribute('aria-invalid');
  email.removeAttribute('aria-invalid');
  if (!message.value.trim()) return showError('Write a short message.', message);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) return showError('Enter an email, like name@company.com.', email);
  if (document.getElementById('gotcha').value) return;

  const row = { path, details: message.value.trim(), email: email.value.trim() };
  const data = new FormData();
  Object.entries(row).forEach(([k, v]) => data.append(k, v));
  button.disabled = true;
  try {
    // Succeeds if at least one of the two receives the message
    await Promise.any([
      post(SUPABASE_URL + '/rest/v1/start_requests', {
        headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify(row),
      }),
      post(FORM_ENDPOINT, { headers: { Accept: 'application/json' }, body: data }),
    ]);
  } catch (err) {
    button.disabled = false;
    return showError("That didn't send. Check your connection and try again.");
  }
  if (typeof gtag === 'function') gtag('event', 'generate_lead', { form_name: 'contact', path });
  form.hidden = true;
  const done = document.getElementById('done');
  done.textContent = "Sent. We'll email " + row.email + '.';
  done.hidden = false;
});
