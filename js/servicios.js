/* =========================================================================
   ACC 06 — SERVICIOS (servicios.html): el marco enseña el servicio señalado o
   abierto; sin ninguno, va pasando por los ocho. Abierto, tiñe la página.
   ========================================================================= */
(() => {
  'use strict';
  const { reduced, canHover } = window.acc;
  const root = document.querySelector('[data-svc]');
  const items = [...root.querySelectorAll('.acc__item')], videos = [...root.querySelectorAll('.svc__frame video')];
  const frame = root.querySelector('.svc__frame'), caption = frame.querySelector('.label');
  let hovered = null, idle = 0, visible = false, centred = false, timer = 0;
  const show = () => {
    const open = items.find(i => i.open), it = hovered || open || items[idle], k = items.indexOf(it);
    frame.style.setProperty('--svc-c', it.dataset.color);
    caption.textContent = `${String(k + 1).padStart(2, '0')} ${it.querySelector('.acc__name').textContent}`;
    const live = visible && frame.offsetWidth > 0;
    videos.forEach((v, i) => {
      v.classList.toggle('is-active', i === k);
      if (i !== k || !live) v.pause(); else if (reduced) v.preload = 'auto'; else v.play().catch(() => {});
    });
    if (open && centred) window.accTint.set('servicio', open.dataset.color, window.accTint.OPEN); else window.accTint.clear('servicio');
    clearTimeout(timer);
    if (live && !hovered && !open && !reduced) timer = setTimeout(() => { idle = (idle + 1) % items.length; show(); }, 3200);
  };
  items.forEach(it => {
    it.addEventListener('toggle', show);
    if (canHover) {
      it.addEventListener('pointerenter', () => { hovered = it; show(); });
      it.addEventListener('pointerleave', () => { hovered = null; show(); });
    }
  });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; show(); }, { rootMargin: '100px 0px' }).observe(root);
  new IntersectionObserver(([e]) => { centred = e.isIntersecting; show(); }, { rootMargin: '-45% 0px' }).observe(root);
})();
