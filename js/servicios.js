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
  /* En pantallas estrechas no hay marco: la píldora va dentro de su servicio, plegada con él */
  const narrow = matchMedia('(max-width: 1023px)');
  items.forEach((it, i) => {
    const clip = document.createElement('div'), v = videos[i].cloneNode(true);
    clip.className = 'media svc__clip';
    clip.setAttribute('aria-hidden', 'true');
    v.muted = true;
    clip.append(v);
    /* Arranca sola al abrir su servicio; se para al cerrarlo o al salir de la pantalla */
    let near = false;
    const play = () => { if (near && it.open && !reduced) v.play().catch(() => {}); else v.pause(); };
    new IntersectionObserver(([e]) => { near = e.isIntersecting; play(); }, { rootMargin: '250px 0px' }).observe(clip);
    it.addEventListener('toggle', () => { if (it.open && narrow.matches && !reduced) v.play().catch(() => {}); else v.pause(); });
    it.querySelector('.acc__body').prepend(clip);
    /* Al cerrarse el servicio de arriba, el pulsado no se mueve de su sitio */
    it.querySelector('summary').addEventListener('click', e => {
      if (!narrow.matches || it.open) return;
      /* Dentro del propio toque: así arranca también con el ahorro de batería */
      if (!reduced) v.play().catch(() => {});
      const s = e.currentTarget, y = s.getBoundingClientRect().top, t0 = performance.now();
      let stop = false;
      const end = () => { stop = true; };
      ['touchstart', 'wheel'].forEach(n => addEventListener(n, end, { once: true, passive: true }));
      const hold = () => {
        const d = s.getBoundingClientRect().top - y;
        if (stop) return;
        if (Math.abs(d) > 1) scrollTo({ top: scrollY + d, behavior: 'instant' });
        if (performance.now() - t0 < 900) requestAnimationFrame(hold);
      };
      requestAnimationFrame(hold);
    });
  });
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
