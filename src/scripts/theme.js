const root = document.documentElement;

function readStoredTheme() {
  try {
    const stored = localStorage.getItem('theme');
    return stored === 'light' || stored === 'dark' ? stored : null;
  } catch (error) {
    return null;
  }
}

function applyTheme(theme, toggles) {
  root.setAttribute('data-theme', theme);
  toggles.forEach((toggle) => toggle.setAttribute('aria-pressed', String(theme === 'dark')));
}

export function init() {
  const toggles = document.querySelectorAll('[data-theme-toggle]');
  if (toggles.length === 0) return;

  applyTheme(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark', toggles);

  toggles.forEach((toggle) => {
    toggle.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next, toggles);
      try {
        localStorage.setItem('theme', next);
      } catch (error) {
        // Storage unavailable: the choice applies for this page view only.
      }
    });
  });

  // Follow the system setting while the visitor has not made a choice.
  matchMedia('(prefers-color-scheme: light)').addEventListener('change', (event) => {
    if (readStoredTheme()) return;
    applyTheme(event.matches ? 'light' : 'dark', toggles);
  });
}
