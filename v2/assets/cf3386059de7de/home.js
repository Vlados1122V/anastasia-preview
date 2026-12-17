import { animate, measure, motion } from './dom.js';

const hero = document.querySelector('[data-hero]');
const panel = hero?.querySelector('.portrait-panel');
const mark = hero?.querySelector('.portrait-mark');
const palette = hero?.querySelector('[data-palette-controls]');
if (palette && panel && mark) {
  palette.addEventListener('click', event => {
    const button = event.target.closest('[data-palette]');
    if (!button) return;
    document.body.dataset.palette = button.dataset.palette;
    for (const swatch of palette.querySelectorAll('button')) {
      swatch.setAttribute('aria-pressed', String(swatch === button));
    }
    if (!motion.matches && mark.animate) {
      for (const animation of mark.getAnimations()) animation.cancel();
      mark.animate([{ rotate: '-14deg' }, { rotate: '0deg' }], { duration: 540, easing: 'ease-out' });
    }
  });
  palette.hidden = false;

  let frame = 0;
  let coordinates;
  const reset = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    panel.style.removeProperty('--drift-x');
    panel.style.removeProperty('--drift-y');
  };
  hero.addEventListener('pointermove', event => {
    if (motion.matches || event.pointerType !== 'mouse') return;
    coordinates = [event.clientX, event.clientY];
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const bounds = hero.getBoundingClientRect();
      const x = Math.max(-8, Math.min(8, ((coordinates[0] - bounds.left) / bounds.width - 0.5) * 16));
      const y = Math.max(-8, Math.min(8, ((coordinates[1] - bounds.top) / bounds.height - 0.5) * 16));
      panel.style.setProperty('--drift-x', x + 'px');
      panel.style.setProperty('--drift-y', y + 'px');
    });
  });
  hero.addEventListener('pointerleave', reset);
  motion.addEventListener?.('change', reset);
}

for (const card of document.querySelectorAll('[data-service-card]')) {
  card.addEventListener('toggle', () => {
    if (card.open) measure('service_open', card.dataset.serviceCard);
  });
}

for (const demo of document.querySelectorAll('[data-time-demo]')) {
  const copy = JSON.parse(demo.dataset.timeDemo);
  const output = demo.querySelector('[data-time-output]');
  demo.addEventListener('change', () => {
    const time = demo.querySelector('input:checked').value;
    const service = demo.querySelector('select')?.value || copy.first;
    const prefix = demo.hasAttribute('data-simple') ? copy.simple : copy.prefix + ' · ' + service;
    output.textContent = prefix + ' · ' + time;
    animate(output);
  });
  for (const control of demo.querySelectorAll('[data-demo-controls]')) control.hidden = false;
}
