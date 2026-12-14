const input = document.querySelector('.notes input');
if (input) {
  const notes = [...document.querySelectorAll('.note')];
  input.hidden = false;
  input.addEventListener('input', () => {
    const terms = input.value.toLowerCase().trim().split(/\s+/);
    notes.forEach(note => {
      note.hidden = !terms.every(term => note.textContent.toLowerCase().includes(term));
    });
    document.querySelector('.notes [role=status]').hidden = notes.some(note => !note.hidden);
  });
  document.addEventListener('keydown', event => {
    if (event.key === '/' && !event.metaKey && !event.ctrlKey && event.target !== input) {
      event.preventDefault();
      input.focus();
    }
  });
}
const links = [...document.querySelectorAll('aside nav > ul > li > a')];
if (links.length) {
  const headings = links.map(link => document.getElementById(link.hash.slice(1)));
  function highlight() {
    const index = headings.findLastIndex(h => h && h.getBoundingClientRect().top < 120);
    links.forEach((link, i) => {
      if (i === index) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', highlight, {passive:true});
  highlight();
}

const themeSwitch = document.getElementById('theme');
function applyTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  themeSwitch.setAttribute('aria-checked', String(dark));
  themeSwitch.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
}
applyTheme(document.documentElement.dataset.theme !== 'light');
themeSwitch.hidden = false;
themeSwitch.addEventListener('click', () => {
  applyTheme(document.documentElement.dataset.theme === 'light');
  try { localStorage.setItem('xav-theme', document.documentElement.dataset.theme); } catch {}
});
