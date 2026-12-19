const THEME_KEY = 'cevia_theme';

function getCurrentTheme() {
  return document.documentElement.getAttribute('data-theme') || 'light';
}

// change theme
function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch (error) {}
  // Lets the header update its icon: document.addEventListener('themechange', e => e.detail.theme)
  document.dispatchEvent(new CustomEvent('themechange', { detail: { theme } }));
}

function toggleTheme() {
  setTheme(getCurrentTheme() === 'dark' ? 'light' : 'dark');
}

// Apply the saved theme immediately (prevents a white flash)
(function initTheme() {
  let saved = 'light';
  try {
    saved = localStorage.getItem(THEME_KEY) || 'light';
  } catch (error) {}
  if (saved !== 'light' && saved !== 'dark') saved = 'light';
  document.documentElement.setAttribute('data-theme', saved);
})();