const FOLLOWS_POINTER = '(hover: hover) and (pointer: fine)';
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

export function init() {
  const hero = document.querySelector('[data-hero]');
  if (!hero) return;

  const fineQuery = matchMedia(FOLLOWS_POINTER);
  const reducedQuery = matchMedia(REDUCED_MOTION);
  let pointerX = 0;
  let pointerY = 0;
  let isQueued = false;

  function isAllowed() {
    return fineQuery.matches && !reducedQuery.matches;
  }

  function paint() {
    isQueued = false;
    const bounds = hero.getBoundingClientRect();
    hero.style.setProperty('--spot-x', `${pointerX - bounds.left}px`);
    hero.style.setProperty('--spot-y', `${pointerY - bounds.top}px`);
  }

  hero.addEventListener('pointermove', (event) => {
    if (!isAllowed() || event.pointerType === 'touch') return;
    pointerX = event.clientX;
    pointerY = event.clientY;
    hero.dataset.spot = 'on';
    if (!isQueued) {
      isQueued = true;
      requestAnimationFrame(paint);
    }
  });

  hero.addEventListener('pointerleave', () => {
    hero.dataset.spot = 'off';
  });
}
