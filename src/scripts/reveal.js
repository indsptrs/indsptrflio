export function init() {
  const targets = [...document.querySelectorAll('[data-reveal]')];
  if (targets.length === 0) return;

  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    targets.forEach((el) => {
      el.dataset.revealed = 'true';
    });
    return;
  }

  document.documentElement.classList.add('has-reveal');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.dataset.revealed = 'true';
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 },
  );

  targets.forEach((el) => observer.observe(el));

  // 2.5 s failsafe (DESIGN.md Section 06): everything visible if observer never fires.
  window.setTimeout(() => {
    targets.forEach((el) => {
      el.dataset.revealed = 'true';
    });
  }, 2500);
}
