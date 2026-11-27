import { register } from './scroll-loop.js';

const SCALE_STEP = 0.03;
const DIM_STEP = 0.1;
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
  let strip = 64;
  let stackTop = 80;

  function readStackMetrics() {
    const styles = getComputedStyle(document.documentElement);
    strip = parseFloat(styles.getPropertyValue('--stack-strip')) || 64;
    stackTop = parseFloat(styles.getPropertyValue('--stack-top')) || 80;
  }

  // Reference stk(): for each card i, sum how far subsequent cards j have covered it.
  // Replaces reference filter: blur/brightness with opacity overlay (--stack-dim) per motion rule.
  const task = {
    read() {
      const vh = window.innerHeight || 1;
      return {
        vh,
        tops: cards.map((card, index) => ({
          top: card.getBoundingClientRect().top,
          pinnedTop: stackTop + index * strip,
        })),
      };
    },
    write({ vh, tops }) {
      const ramp = vh * 0.45;
      cards.forEach((card, i) => {
        let n = 0;
        for (let j = i + 1; j < cards.length; j += 1) {
          n += clamp(1 - (tops[j].top - tops[j].pinnedTop) / ramp, 0, 1);
        }
        card.style.setProperty('--stack-scale', (1 - SCALE_STEP * n).toFixed(4));
        card.style.setProperty('--stack-dim', Math.min(DIM_MAX, n * DIM_STEP).toFixed(3));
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
