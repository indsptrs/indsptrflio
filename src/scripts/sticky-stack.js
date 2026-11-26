import { register } from './scroll-loop.js';

const SCALE_PER_LEVEL = 0.96;
const DIM_PER_LEVEL = 0.1;
const DIM_MAX = 0.3;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function init() {
  const root = document.querySelector('[data-stack]');
  const pill = document.querySelector('[data-open-pill]');
  if (!root) return;
  const cards = [...root.querySelectorAll('[data-stack-card]')];
  if (cards.length === 0) return;

  const wideQuery = matchMedia('(min-width: 720px)');
  const motionQuery = matchMedia('(prefers-reduced-motion: no-preference)');
  const pointerQuery = matchMedia('(hover: hover) and (pointer: fine)');

  let unregister = null;
  let strip = 0;
  let stackTop = 0;

  function readStackMetrics() {
    const styles = getComputedStyle(document.documentElement);
    strip = parseFloat(styles.getPropertyValue('--stack-strip')) || 0;
    stackTop = parseFloat(styles.getPropertyValue('--stack-top')) || 0;
  }

  // How far card j has slid over the cards before it (0 to 1), then summed per covered card.
  const task = {
    read() {
      return cards.map((card, index) => ({
        top: card.getBoundingClientRect().top,
        height: card.offsetHeight,
        pinnedTop: stackTop + index * strip,
      }));
    },
    write(measures) {
      const progress = measures.map(({ top, height, pinnedTop }) =>
        height > 0 ? clamp((height - (top - pinnedTop)) / height, 0, 1) : 0,
      );
      cards.forEach((card, index) => {
        let level = 0;
        for (let next = index + 1; next < cards.length; next += 1) level += progress[next];
        card.style.setProperty('--stack-scale', Math.pow(SCALE_PER_LEVEL, level).toFixed(4));
        card.style.setProperty('--stack-dim', Math.min(DIM_MAX, level * DIM_PER_LEVEL).toFixed(3));
      });
    },
  };

  function enableStack() {
    readStackMetrics();
    root.dataset.stack = 'on';
    unregister = register(task);
  }

  function disableStack() {
    if (unregister) unregister();
    unregister = null;
    root.dataset.stack = 'off';
    cards.forEach((card) => {
      card.style.removeProperty('--stack-scale');
      card.style.removeProperty('--stack-dim');
    });
    hidePill();
  }

  // "Open" pill that follows the cursor (transform and opacity only).
  let pointerX = 0;
  let pointerY = 0;
  let isPillQueued = false;

  function isPillAllowed() {
    return Boolean(pill) && Boolean(unregister) && pointerQuery.matches;
  }

  function hidePill() {
    if (pill) pill.dataset.show = 'off';
  }

  function movePill() {
    isPillQueued = false;
    pill.style.setProperty('--pill-x', `${pointerX}px`);
    pill.style.setProperty('--pill-y', `${pointerY}px`);
  }

  root.addEventListener('pointermove', (event) => {
    if (!isPillAllowed()) return;
    const isOverCard = Boolean(event.target.closest('[data-stack-card]'));
    pill.dataset.show = isOverCard ? 'on' : 'off';
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (!isPillQueued) {
      isPillQueued = true;
      requestAnimationFrame(movePill);
    }
  });
  root.addEventListener('pointerleave', hidePill);

  function sync() {
    const shouldStack = wideQuery.matches && motionQuery.matches;
    if (shouldStack && !unregister) enableStack();
    if (!shouldStack && (unregister || !root.dataset.stack)) disableStack();
  }

  wideQuery.addEventListener('change', sync);
  motionQuery.addEventListener('change', sync);
  sync();
}
