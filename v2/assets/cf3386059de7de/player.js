import { plainClick } from './dom.js';

const dialog = document.querySelector('[data-player]');
if (dialog && typeof dialog.showModal === 'function') {
  const video = dialog.querySelector('video');
  const title = dialog.querySelector('[data-player-title]');
  const description = dialog.querySelector('[data-player-description]');
  const close = dialog.querySelector('[data-player-close]');
  const file = dialog.querySelector('[data-player-file]');
  const status = dialog.querySelector('[data-player-status]');
  let opener;
  let fallback;

  function play(url) {
    video.src = url;
    video.play().catch(() => {});
  }
  video.addEventListener('error', () => {
    if (!dialog.open) return;
    if (fallback) {
      const next = fallback;
      fallback = null;
      play(next);
    } else {
      status.textContent = status.dataset.error;
    }
  });
  for (const film of document.querySelectorAll('[data-film]')) {
    film.setAttribute('aria-haspopup', 'dialog');
    film.addEventListener('click', event => {
      if (!plainClick(event) || dialog.open) return;
      dialog.showModal();
      event.preventDefault();
      opener = film;
      title.textContent = film.dataset.filmTitle;
      description.textContent = film.dataset.filmDescription;
      status.textContent = '';
      const mp4 = film.href;
      const webm = mp4.replace(/\.mp4$/, '.webm');
      const supported = video.canPlayType('video/mp4; codecs="avc1.64001f"');
      fallback = supported ? webm : mp4;
      file.href = supported ? mp4 : webm;
      play(file.href);
      close.focus();
    });
  }
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    fallback = null;
    video.pause();
    video.removeAttribute('src');
    video.load();
    opener?.focus({ preventScroll: true });
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) video.pause();
  });
}
