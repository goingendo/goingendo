// Mobile menu and footer year
const toggle = document.querySelector('.menu-toggle');
const links = document.getElementById('nav-links');

function setMenu(open) {
  links.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

if (toggle && links) {
  toggle.addEventListener('click', () => setMenu(!links.classList.contains('open')));
  links.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && links.classList.contains('open')) { setMenu(false); toggle.focus(); }
  });
}

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

// Header dropdowns: one open at a time, close on outside click or Escape
const drops = [...document.querySelectorAll('.drop')];
document.addEventListener('click', (e) => {
  drops.forEach((d) => { if (!d.contains(e.target) || e.target.closest('a')) d.open = false; });
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') drops.forEach((d) => { d.open = false; });
});
