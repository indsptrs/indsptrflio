import { register } from './scroll-loop.js';

const FOCUS_LINE = 0.6;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function init() {
  const list = document.querySelector('[data-journey]');
  if (!list) return;

  const motionQuery = matchMedia('(prefers-reduced-motion: no-preference)');
  let unregister = null;

  const task = {
    read() {
      const { top, height } = list.getBoundingClientRect();
      return { top, height, focus: window.innerHeight * FOCUS_LINE };
    },
    write({ top, height, focus }) {
      const progress = height > 0 ? clamp((focus - top) / height, 0, 1) : 1;
      list.style.setProperty('--journey-progress', progress.toFixed(4));
    },
  };

  function sync() {
    if (motionQuery.matches && !unregister) unregister = register(task);
    if (!motionQuery.matches) {
      if (unregister) unregister();
      unregister = null;
      list.style.removeProperty('--journey-progress');
    }
  }

  motionQuery.addEventListener('change', sync);
  sync();
}
