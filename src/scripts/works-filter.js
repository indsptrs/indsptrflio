export function init() {
  const group = document.querySelector('[data-works-filters]');
  const grid = document.querySelector('[data-works-grid]');
  const countRegion = document.querySelector('[data-works-count]');
  if (!group || !grid) return;

  const buttons = [...group.querySelectorAll('[data-filter]')];
  const cards = [...grid.querySelectorAll('[data-work-card]')];

  group.addEventListener('click', (event) => {
    const button = event.target.closest('[data-filter]');
    if (!button) return;

    const selected = button.dataset.filter;
    buttons.forEach((btn) => btn.setAttribute('aria-pressed', String(btn === button)));

    let visible = 0;
    cards.forEach((card) => {
      const hidden = selected !== 'all' && card.dataset.type !== selected;
      card.hidden = hidden;
      if (!hidden) visible += 1;
    });

    if (countRegion) countRegion.textContent = `${visible} projects shown`;
  });
}
