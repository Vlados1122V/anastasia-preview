export const motion = matchMedia('(prefers-reduced-motion: reduce)');

export function plainClick(event) {
  return !event.defaultPrevented && event.button === 0 &&
    !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
}

export function animate(element, distance = 6, duration = 220) {
  if (motion.matches || !element.animate) return;
  for (const animation of element.getAnimations()) animation.cancel();
  element.animate([
    { opacity: 0.75, transform: 'translateY(' + distance + 'px)' },
    { opacity: 1, transform: 'none' }
  ], { duration, easing: 'ease-out' });
}

export function measure(name, code = '') {
  if (!document.body.hasAttribute('data-variant')) return;
  document.dispatchEvent(new CustomEvent('qa:site-event', { detail: { name, code } }));
}
