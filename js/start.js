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
  'Paid discovery': [
    { label: 'Problem', ask: "Let's start your discovery. What's slowing your business down?" },
    { label: 'How often', ask: 'How often does it happen?', options: ['Daily', 'Weekly', 'Monthly'] },
    { label: 'Done today with', ask: 'How do you handle it today?', options: ['By hand', 'Spreadsheets', 'Email', 'Business software'] },
    { label: 'A win looks like', ask: 'What would make this a win?', options: ['Save time', 'Fewer errors', 'Lower cost', 'More sales'] },
  ],
  'Partnership': [
    { label: 'Idea', ask: 'Good to meet you. What would you like to do together?' },
    { label: 'Partner type', ask: 'Which describes you?', options: ['Industry network', 'Engineering partner', 'Researcher', 'Co-founder'] },
  ],
};
const COMMON = [
  { label: 'Company', ask: "What's your company or organization called?" },
  { label: 'Email', ask: 'What work email should we use to continue?', type: 'email' },
];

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
  replies.replaceChildren(...(step.options || []).map((option) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = option;
    b.addEventListener('click', () => answer(option));
    return b;
  }));
  input.type = step.type || 'text';
  input.autocomplete = step.type === 'email' ? 'email' : step.label === 'Company' ? 'organization' : 'off';
  input.placeholder = step.options ? 'Tap one or type your own' : 'Type your answer';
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

const brief = () => [path === 'Partnership' ? 'Partnership brief' : 'Discovery brief', '',
  ...steps.map((s, i) => s.label + ': ' + answers[i])].join('\n');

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
  const waiting = say('us', 'Saving your brief…');
  const row = {
    path,
    details: brief().slice(0, 2000),
    company: answers[steps.length - 2].slice(0, 200),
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
  waiting.textContent = "You're started. Here is your brief:";
  say('us', brief(), 'brief');
  say('us', "We'll email " + row.email + ' to take the next step.');
  replies.replaceChildren(choice('Download my brief', () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([brief()], { type: 'text/plain' }));
    a.download = 'going-endo-brief.txt';
    a.click();
    URL.revokeObjectURL(a.href);
  }));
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
