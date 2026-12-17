const menu = document.querySelector('[data-mobile-menu]');
if (menu) {
  const summary = menu.querySelector('summary');
  menu.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !menu.open) return;
    menu.open = false;
    summary.focus();
  });
  menu.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link) return;
    menu.open = false;
    if (!link.getAttribute('href').startsWith('#')) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
    target.focus({ preventScroll: true });
  });
  document.addEventListener('click', event => {
    if (menu.open && !menu.contains(event.target)) {
      if (menu.contains(document.activeElement)) summary.focus();
      menu.open = false;
    }
  });
  document.addEventListener('focusin', event => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  });
}
