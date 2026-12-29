/* =========================================================================
   ACC 06 — VÍDEOS CON SONIDO DE UNA FICHA ([data-player], [data-chapters])
   En silencio y en bucle mientras están en pantalla. Al pulsar: desde el
   principio, con sonido y controles. Solo suena uno; al salir de pantalla
   vuelve al silencio. Con capítulos, al terminar uno pasa al siguiente.
   ========================================================================= */
(() => {
  'use strict';
  const { reduced, canHover, scrollTo: goTo } = window.acc;
  const players = [...document.querySelectorAll('[data-player]')].map(box => {
    const video = box.querySelector('video'), button = box.querySelector('button'), tag = box.querySelector('.play-tag');
    const p = { box, video, visible: false, next: null };
    p.quiet = () => {
      box.classList.remove('is-on');
      Object.assign(video, { muted: true, controls: false, loop: true });
      if (p.visible && !reduced) video.play().catch(() => {}); else video.pause();
    };
    p.sound = () => {
      players.forEach(o => { if (o !== p && o.box.classList.contains('is-on')) o.quiet(); });
      box.classList.add('is-on');
      Object.assign(video, { muted: false, controls: true, loop: false, currentTime: 0 });
      video.play().catch(() => {});
      video.focus({ preventScroll: true });
    };
    button.addEventListener('click', p.sound);
    video.addEventListener('ended', () => { if (!p.next?.()) p.quiet(); });
    new IntersectionObserver(([e]) => {
      p.visible = e.isIntersecting;
      if (box.classList.contains('is-on') && p.visible) return;
      p.quiet();
    }, { threshold: 0.35 }).observe(box);
    if (canHover) {
      button.addEventListener('pointermove', e => {
        const r = box.getBoundingClientRect();
        tag.classList.add('is-following');
        tag.style.setProperty('--cx', e.clientX - r.left + 'px'); tag.style.setProperty('--cy', e.clientY - r.top + 'px');
      });
      button.addEventListener('pointerleave', () => tag.classList.remove('is-following'));
    }
    return p;
  });

  document.querySelectorAll('[data-chapters]').forEach(root => {
    const p = players.find(x => root.contains(x.box)), tabs = [...root.querySelectorAll('.chapter')];
    let at = 0;
    const pick = i => {
      at = i;
      tabs.forEach((t, k) => (k === i ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current')));
      p.video.poster = tabs[i].querySelector('img').src;
      p.video.src = tabs[i].dataset.src;
      p.video.setAttribute('aria-label', tabs[i].textContent.trim().replace(/\s+/g, ' '));
      p.sound();
    };
    tabs.forEach((t, i) => t.addEventListener('click', () => {
      pick(i);
      const r = p.box.getBoundingClientRect();
      if (r.top < 0 || r.bottom > innerHeight) goTo(scrollY + r.top - Math.max(0, (innerHeight - r.height) / 2));
    }));
    p.next = () => { if (at >= tabs.length - 1) return false; pick(at + 1); return true; };
  });
})();
