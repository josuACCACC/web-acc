/* =========================================================================
   ACC 06 — REJILLA DE PROYECTOS ([data-cases]) y piezas con [data-par]
   Cada tarjeta se desplaza un poco a su velocidad mientras cruza la pantalla
   (--py). Tablet: una sí, una no. Móvil y «reducir movimiento»: quietas.
   ========================================================================= */
(() => {
  'use strict';
  const { reduced, onTick, clamp } = window.acc;
  if (reduced) return;
  const OFFSETS = [0, 92, 46, -68, 128, -32, -24, 82, -72, 48, 118, -28, -56, 92, 54];
  const grids = [...document.querySelectorAll('[data-cases]')];
  const free = [...document.querySelectorAll('[data-par]')];

  const shift = (el, off) => {
    const r = el.getBoundingClientRect(), top = r.top - (el._py || 0), vh = innerHeight;
    if (top > vh + 200 || top + r.height < -200) return;
    const p = clamp((vh * 0.75 - top) / (vh * 0.75 + r.height), 0, 1);
    const py = off * p;
    if (Math.abs(py - (el._py || 0)) < 0.1) return;
    el._py = py;
    el.style.setProperty('--py', py.toFixed(1) + 'px');
  };
  onTick(() => {
    if (innerWidth < 810) return;
    const tablet = innerWidth < 1200;
    grids.forEach(g => [...g.children].filter(c => !c.hidden).forEach((c, i) => shift(c, tablet ? (i % 2 ? 64 : 0) : OFFSETS[i % OFFSETS.length])));
    free.forEach(el => shift(el, +el.dataset.par));
  });
})();
