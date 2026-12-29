/* =========================================================================
   ACC 06 — PALABRAS DESTACADAS ([data-hl], .hl)
   Al señalarla (puntero, foco o toque) asoma su vídeo, su ciclo de imágenes o
   su dato, y la página toma su color (data-color).
   ========================================================================= */
(() => {
  'use strict';
  const { reduced, canHover, point } = window.acc;
  const words = [...document.querySelectorAll('[data-hl]')];
  words.forEach(word => {
    const video = word.querySelector('video');
    const imgs = [...word.querySelectorAll('.hl__gif > img')];
    let timer = 0, i = 0;
    const on = () => {
      word.classList.add('is-on');
      if (word.dataset.color) window.accTint.set('hl', word.dataset.color, window.accTint.POINTER);
      if (reduced) return;
      video?.play().catch(() => {});
      if (imgs.length > 1 && !timer) timer = setInterval(() => {
        imgs[i].classList.remove('is-active');
        i = (i + 1) % imgs.length;
        imgs[i].classList.add('is-active');
      }, 280);
    };
    const off = () => {
      word.classList.remove('is-on');
      clearInterval(timer); timer = 0;
      video?.pause();
      window.accTint.clear('hl');
    };
    point(word, on, off);
    /* Táctil: un toque la enseña y otro la guarda (los enlaces navegan) */
    if (!canHover && !word.href) word.addEventListener('click', () => {
      const was = word.classList.contains('is-on');
      words.forEach(w => w.classList.remove('is-on'));
      was ? off() : on();
    });
  });
})();
