export function init() {
  const button = document.querySelector('[data-menu-button]');
  const panel = document.getElementById('mobile-menu');
  if (!button || !panel) return;

  function setOpen(isOpen) {
    button.setAttribute('aria-expanded', String(isOpen));
    button.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
    panel.hidden = !isOpen;
  }

  button.addEventListener('click', () => {
    setOpen(button.getAttribute('aria-expanded') !== 'true');
  });

  panel.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || panel.hidden) return;
    setOpen(false);
    button.focus();
  });

  document.addEventListener('pointerdown', (event) => {
    if (panel.hidden || event.target.closest('[data-header]')) return;
    setOpen(false);
  });

  matchMedia('(min-width: 768px)').addEventListener('change', (event) => {
    if (event.matches) setOpen(false);
  });
}
