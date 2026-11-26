import { register } from './scroll-loop.js';

const SCROLL_THRESHOLD = 80;
const PILL_MAX_WIDTH = 700;
const DESKTOP_MIN_WIDTH = 768;

export function init() {
  const header = document.querySelector('[data-header]');
  const bar = document.querySelector('[data-header-bar]');
  if (!header || !bar) return;

  register({
    read: () => {
      const scrolled = window.scrollY > SCROLL_THRESHOLD;
      const isDesktop = window.innerWidth >= DESKTOP_MIN_WIDTH;
      const barWidth = bar.clientWidth;
      const inset = isDesktop ? Math.max(0, (barWidth - Math.min(PILL_MAX_WIDTH, barWidth)) / 2) : 0;
      return { scrolled, inset };
    },
    write: ({ scrolled, inset }) => {
      header.style.setProperty('--pill-inset', `${inset}px`);
      header.toggleAttribute('data-scrolled', scrolled);
    },
  });
}
