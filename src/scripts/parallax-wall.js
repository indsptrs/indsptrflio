import { register } from './scroll-loop.js';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function init() {
  const section = document.querySelector('[data-showcase]');
  const wall = section?.querySelector('[data-art-wall]');
  if (!section || !wall) return;

  const motionQuery = matchMedia('(prefers-reduced-motion: no-preference)');
  const tabletQuery = matchMedia('(min-width: 768px)');
  let unregister = null;

  const task = {
    read() {
      const { top, height } = section.getBoundingClientRect();
      return { top, height, viewport: window.innerHeight };
    },
    write({ top, height, viewport }) {
      const progress = height > 0 ? clamp((viewport - top) / height, 0, 1) : 1;
      wall.style.setProperty('--wall-p', progress.toFixed(4));
    },
  };

  function sync() {
    const shouldRun = motionQuery.matches && tabletQuery.matches;
    if (shouldRun && !unregister) unregister = register(task);
    if (!shouldRun && unregister) {
      unregister();
      unregister = null;
    }
    if (!shouldRun) wall.style.removeProperty('--wall-p');
  }

  motionQuery.addEventListener('change', sync);
  tabletQuery.addEventListener('change', sync);
  sync();
}
