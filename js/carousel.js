/* =========================================================================
   ACC 06 — CARRUSEL ([data-carousel]): bucle continuo que se arrastra con
   inercia, se mueve con ← → y, con data-carousel="scroll", acompaña al scroll.
   Se para fuera de pantalla y con el foco dentro.
   ========================================================================= */
(() => {
  'use strict';
  const { reduced, canHover, onTick, observe } = window.acc;
  document.querySelectorAll('[data-carousel]').forEach(root => {
    const track = root.querySelector('.carousel__track');
    const cursor = root.querySelector('.carousel__cursor');
    const own = [...track.children];
    let unit = 0, builtFor = 0;
    const measure = () => {
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      const u = own.reduce((s, el) => s + el.getBoundingClientRect().width + gap, 0);
      if (!u || (u === unit && innerWidth <= builtFor)) return;
      [...track.children].slice(own.length).forEach(n => n.remove());
      unit = u; builtFor = innerWidth;
      const copies = Math.ceil((innerWidth * 1.5) / unit);
      for (let k = 0; k < copies; k++) own.forEach(el => {
        const c = el.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
        c.querySelectorAll('img').forEach(i => { i.alt = ''; });
        track.append(c);
      });
      observe(track);
    };
    new ResizeObserver(measure).observe(own[0]);
    addEventListener('resize', measure);

    let x = 0, vel = 0, drag = null, visible = false, sy = scrollY;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; sy = scrollY; }).observe(root);
    root.addEventListener('pointerdown', e => {
      if (e.button) return;
      drag = { x: e.clientX, t: performance.now() }; vel = 0;
      root.setPointerCapture(e.pointerId); root.classList.add('is-dragging');
    });
    root.addEventListener('pointermove', e => {
      const r = root.getBoundingClientRect();
      if (canHover) cursor.style.translate = `${e.clientX - r.left}px ${e.clientY - r.top}px`;
      if (!drag) return;
      const now = performance.now(), dx = e.clientX - drag.x;
      x -= dx; vel = -dx / Math.max(1, now - drag.t) * 1000; drag = { x: e.clientX, t: now };
    });
    const end = () => { drag = null; root.classList.remove('is-dragging'); };
    root.addEventListener('pointerup', end);
    root.addEventListener('pointercancel', end);
    if (canHover) {
      root.addEventListener('pointerenter', () => root.classList.add('is-hover'));
      root.addEventListener('pointerleave', () => root.classList.remove('is-hover'));
    }
    root.addEventListener('keydown', e => {
      const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!dir) return;
      e.preventDefault();
      if (reduced) x += dir * innerWidth * 0.5; else vel = dir * 1600;
    });
    const auto = reduced ? 0 : 36 * (+root.dataset.dir || 1);
    onTick(dt => {
      if (!visible || !unit) return;
      if (!drag) {
        if (root.dataset.carousel === 'scroll' && !reduced) x += (scrollY - sy) * 0.6;
        x += ((root.matches(':focus-visible') ? 0 : auto) + vel) * dt;
        vel = Math.abs(vel) < 1 ? 0 : vel * Math.pow(0.04, dt);
      }
      sy = scrollY;
      track.style.transform = `translate3d(${(-(((x % unit) + unit) % unit)).toFixed(2)}px, 0, 0)`;
    });
  });
})();
