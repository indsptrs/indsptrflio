import { register } from './scroll-loop.js';

const rnd = (min, max) => min + Math.random() * (max - min);

export function init() {
  const hero = document.querySelector('[data-hero]');
  const content = hero?.querySelector('[data-hero-content]');
  if (!hero || !content) return;

  const reducedQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const fineQuery = matchMedia('(pointer: fine)');
  const wideQuery = matchMedia('(min-width: 900px)');
  const cursors = [...hero.querySelectorAll('[data-hero-cursor]')];

  // 1. Scroll feedback on hero content: move down ~12%, scale to 0.95, fade to ~0.3
  let unregisterScroll = null;
  const scrollTask = {
    read() {
      return { y: window.scrollY, h: window.innerHeight };
    },
    write({ y, h }) {
      if (reducedQuery.matches || h <= 0) {
        content.style.transform = '';
        content.style.opacity = '';
        return;
      }
      if (y < h * 1.2) {
        const k = Math.min(y / h, 1);
        const fade = Math.min(y / (h * 0.8), 1);
        content.style.transform = `translate3d(0, ${(y * 0.12).toFixed(2)}px, 0) scale(${(1 - k * 0.05).toFixed(4)})`;
        content.style.opacity = (1 - fade * 0.7).toFixed(3);
      }
    },
  };

  function syncScroll() {
    if (!reducedQuery.matches && !unregisterScroll) {
      unregisterScroll = register(scrollTask);
    } else if (reducedQuery.matches && unregisterScroll) {
      unregisterScroll();
      unregisterScroll = null;
      content.style.transform = '';
      content.style.opacity = '';
    }
  }

  // 2. Floating labelled cursors (desktop fine pointer >= 900px, not reduced motion, paused when off-screen)
  const timers = new Map();
  let isHeroVisible = true;

  function canRunCursors() {
    return isHeroVisible && !reducedQuery.matches && fineQuery.matches && wideQuery.matches;
  }

  function stopCursors() {
    timers.forEach((id) => clearTimeout(id));
    timers.clear();
  }

  function startCursors() {
    stopCursors();
    if (!canRunCursors()) return;
    cursors.forEach((el, index) => {
      const step = () => {
        if (!canRunCursors()) return;
        const dx = rnd(-0.035, 0.035) * hero.clientWidth;
        const dy = rnd(-26, 26);
        el.style.setProperty('--cx', `${dx.toFixed(1)}px`);
        el.style.setProperty('--cy', `${dy.toFixed(1)}px`);
        timers.set(el, window.setTimeout(step, rnd(4200, 6200)));
      };
      timers.set(el, window.setTimeout(step, 1200 + index * 900));
    });
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      isHeroVisible = entries.some((entry) => entry.isIntersecting);
      if (isHeroVisible) startCursors();
      else stopCursors();
    });
    observer.observe(hero);
  }

  const onEnvChange = () => {
    syncScroll();
    startCursors();
  };

  reducedQuery.addEventListener('change', onEnvChange);
  fineQuery.addEventListener('change', onEnvChange);
  wideQuery.addEventListener('change', onEnvChange);

  syncScroll();
  startCursors();
}
