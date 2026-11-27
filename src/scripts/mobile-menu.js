export function init() {
  const button = document.querySelector('[data-menu-button]');
  const panel = document.querySelector('[data-mobile-menu]');
  if (!button || !panel) return;

  const inertTargets = [...document.querySelectorAll('main, footer')];
  const focusableSelector = 'header a, [data-menu-button], [data-mobile-menu] a, [data-mobile-menu] button';

  function isOpen() {
    return button.getAttribute('aria-expanded') === 'true';
  }

  function setOpen(open) {
    button.setAttribute('aria-expanded', String(open));
    const openLabel = button.dataset.labelOpen || 'Open menu';
    const closeLabel = button.dataset.labelClose || 'Close menu';
    button.setAttribute('aria-label', open ? closeLabel : openLabel);
    panel.toggleAttribute('data-open', open);
    inertTargets.forEach((el) => {
      el.inert = open;
    });
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (open) {
      const firstLink = panel.querySelector('a');
      if (firstLink) firstLink.focus();
    }
  }

  function close(restoreFocus = false) {
    if (!isOpen()) return;
    setOpen(false);
    if (restoreFocus) button.focus({ preventScroll: true });
  }

  button.addEventListener('click', () => {
    setOpen(!isOpen());
  });

  panel.addEventListener('click', (event) => {
    if (event.target.closest('a')) close(false);
  });

  document.addEventListener('keydown', (event) => {
    if (!isOpen()) return;
    if (event.key === 'Escape') {
      close(true);
      return;
    }
    if (event.key === 'Tab') {
      const focusables = [...document.querySelectorAll(focusableSelector)].filter(
        (el) => el.offsetParent !== null
      );
      if (focusables.length === 0) return;
      const currentIndex = focusables.indexOf(document.activeElement);
      if (event.shiftKey && currentIndex <= 0) {
        event.preventDefault();
        focusables[focusables.length - 1].focus();
      } else if (!event.shiftKey && currentIndex === focusables.length - 1) {
        event.preventDefault();
        focusables[0].focus();
      }
    }
  });

  matchMedia('(min-width: 768px)').addEventListener('change', (event) => {
    if (event.matches) close(false);
  });
}
