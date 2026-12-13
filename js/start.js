// Three-step Get started flow. Each request is saved to Supabase and emailed through Formspree.
// The publishable key is meant to be public: row level security allows inserts only.
const SUPABASE_URL = 'https://shllfixeaajoreetfibm.supabase.co';
const SUPABASE_KEY = 'sb_publishable_gXNP3IlUVe6UecweyeWX3w_YhOu2vIz';
const FORM_ENDPOINT = 'https://formspree.io/f/xjyykvle';

const form = document.getElementById('start-form');
const steps = [...form.querySelectorAll('.step')];
const back = document.getElementById('back');
const next = document.getElementById('next');
const failure = form.querySelector('.form-error');
const done = document.getElementById('done');
let current = 0;
let sent = null;

const isPartner = () => form.elements.path.value === 'Partnership';

function show(index, focus = true) {
  current = index;
  steps.forEach((s, i) => { s.hidden = i !== index; });
  document.getElementById('step-number').textContent = index + 1;
  back.hidden = index === 0;
  next.textContent = index === steps.length - 1 ? 'Send and get started' : 'Continue';
  const key = isPartner() ? 'partner' : 'discovery';
  form.querySelectorAll('[data-partner]').forEach((el) => { el.textContent = el.dataset[key]; });
  failure.hidden = true;
  if (focus) steps[index].querySelector('legend').focus();
}

function check(input) {
  const value = input.value.trim();
  const ok = value !== '' && (input.type !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value));
  const msg = document.getElementById(input.id + '-error');
  input.setAttribute('aria-invalid', String(!ok));
  msg.textContent = ok ? '' : input.type === 'email' ? 'Enter an email, like name@company.com.' : 'Fill this in to continue.';
  msg.hidden = ok;
  return ok;
}

form.addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid') === 'true') check(e.target); });
back.addEventListener('click', () => show(current - 1));

async function post(url, options) {
  const res = await fetch(url, { method: 'POST', ...options });
  if (!res.ok) throw new Error('Request failed: ' + res.status);
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fields = [...steps[current].querySelectorAll('input:not([type="radio"]), textarea')];
  const invalid = fields.filter((f) => !check(f));
  if (invalid.length) { invalid[0].focus(); return; }
  if (current < steps.length - 1) { show(current + 1); return; }

  const data = new FormData(form);
  const row = {};
  ['path', 'topic', 'details', 'name', 'email', 'company'].forEach((k) => { row[k] = data.get(k).trim(); });
  failure.hidden = true;
  next.disabled = back.disabled = true;
  next.textContent = 'Sending…';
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
    sent = row;
    if (typeof gtag === 'function') gtag('event', 'generate_lead', { form_name: 'start', path: row.path });
    form.hidden = true;
    document.getElementById('done-text').textContent =
      (row.path === 'Partnership' ? 'Your partnership request' : 'Your discovery request') + ' for ' + row.company + ' is in.';
    done.hidden = false;
    done.focus();
  } catch (err) {
    failure.hidden = false;
    next.disabled = back.disabled = false;
    next.textContent = 'Send and get started';
  }
});

document.getElementById('download').addEventListener('click', () => {
  const text = ['Going Endo: ' + sent.path, '', 'Topic: ' + sent.topic, 'Details: ' + sent.details, '',
    'Name: ' + sent.name, 'Email: ' + sent.email, 'Company: ' + sent.company].join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
  a.download = 'going-endo-summary.txt';
  a.click();
  URL.revokeObjectURL(a.href);
});

// Links such as start.html?path=partner skip the first step
const wanted = new URLSearchParams(location.search).get('path');
if (wanted === 'partner') form.elements.path.value = 'Partnership';
show(wanted === 'partner' || wanted === 'discovery' ? 1 : 0, false);
