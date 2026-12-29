/* ACC 06 — GRUPO ACC: la marca abierta tiñe la página mientras está a la vista */
(() => {
  'use strict';
  const items = [...document.querySelectorAll('.acc__item[data-color]')];
  items.forEach(it => {
    let near = false;
    const paint = () => {
      if (it.open && near) window.accTint.set(it.id, it.dataset.color, window.accTint.OPEN); else window.accTint.clear(it.id);
    };
    it.addEventListener('toggle', paint);
    new IntersectionObserver(([e]) => { near = e.isIntersecting; paint(); }, { rootMargin: '-30% 0px -10% 0px' }).observe(it);
  });
})();
