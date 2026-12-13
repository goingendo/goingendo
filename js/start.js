// Chat-style discovery start (scripted questions, no AI calls). Each request is saved to Supabase and emailed through Formspree.
// The publishable key is meant to be public: row level security allows inserts only.
const SUPABASE_URL = 'https://shllfixeaajoreetfibm.supabase.co';
const SUPABASE_KEY = 'sb_publishable_gXNP3IlUVe6UecweyeWX3w_YhOu2vIz';
const FORM_ENDPOINT = 'https://formspree.io/f/xjyykvle';

const log = document.getElementById('log');
const replies = document.getElementById('replies');
const composer = document.getElementById('composer');
const input = document.getElementById('answer');
const error = document.getElementById('answer-error');

const FLOWS = {
  'Paid discovery': [{ label: 'Problem', ask: "Hi! What's slowing your business down?" }],
  'Partnership': [{ label: 'Idea', ask: 'Hi! What would you like to do together?' }],
};
const COMMON = [{ label: 'Email', ask: "What's your email? We'll reply there.", type: 'email' }];

const path = new URLSearchParams(location.search).get('path') === 'partner' ? 'Partnership' : 'Paid discovery';
const steps = [...FLOWS[path], ...COMMON];
let answers = [];
let finished = false;

function say(who, text, extra) {
  const li = document.createElement('li');
  li.className = who + (extra ? ' ' + extra : '');
  li.textContent = text;
  log.append(li);
  log.scrollTop = log.scrollHeight;
  return li;
}

function ask() {
  const step = steps[answers.length];
  say('us', step.ask);
  input.type = step.type || 'text';
  input.autocomplete = step.type === 'email' ? 'email' : 'off';
  input.placeholder = step.type === 'email' ? 'name@company.com' : 'Type your answer';
  document.getElementById('answer-label').textContent = step.ask;
}

function answer(value) {
  const step = steps[answers.length];
  const text = value.trim();
  const ok = text !== '' && (step.type !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text));
  input.setAttribute('aria-invalid', String(!ok));
  error.hidden = ok;
  if (!ok) {
    error.textContent = step.type === 'email' ? 'Enter an email, like name@company.com.' : 'Type an answer to continue.';
    input.focus();
    return;
  }
  say('them', text);
  answers.push(text);
  input.value = '';
  if (answers.length < steps.length) { ask(); input.focus(); } else { finish(); }
}

async function post(url, options) {
  const res = await fetch(url, { method: 'POST', ...options });
  if (!res.ok) throw new Error('Request failed: ' + res.status);
}

const details = () => steps.map((s, i) => s.label + ': ' + answers[i]).join('\n');

function choice(label, action) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = label;
  b.addEventListener('click', action);
  return b;
}

async function finish() {
  composer.hidden = true;
  replies.replaceChildren();
  const waiting = say('us', 'Sending…');
  const row = {
    path,
    details: details().slice(0, 2000),
    email: answers[steps.length - 1].slice(0, 200),
  };
  const data = new FormData();
  Object.entries(row).forEach(([k, v]) => data.append(k, v));
  try {
    // Succeeds if at least one of the two receives the request
    await Promise.any([
      post(SUPABASE_URL + '/rest/v1/start_requests', {
        headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify(row),
      }),
      post(FORM_ENDPOINT, { headers: { Accept: 'application/json' }, body: data }),
    ]);
  } catch (err) {
    waiting.textContent = "That didn't send. Check your connection and try again. Your answers are still here.";
    replies.replaceChildren(choice('Try again', () => { waiting.remove(); finish(); }));
    return;
  }
  finished = true;
  if (typeof gtag === 'function') gtag('event', 'generate_lead', { form_name: 'start_chat', path });
  waiting.textContent = "You're started. We'll email " + row.email + '.';
}

function begin() {
  answers = [];
  finished = false;
  log.replaceChildren();
  composer.hidden = false;
  error.hidden = true;
  input.value = '';
  input.removeAttribute('aria-invalid');
  ask();
}

composer.addEventListener('submit', (e) => { e.preventDefault(); if (!finished) answer(input.value); });
document.getElementById('restart').addEventListener('click', begin);
begin();
