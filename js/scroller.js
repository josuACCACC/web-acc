/* =========================================================================
   ACC 06 — FRANJA HORIZONTAL ([data-scroller]): scroll nativo con flechas y,
   con ratón, arrastre.
   ========================================================================= */
(() => {
  'use strict';
  const { reduced, canHover } = window.acc;
  document.querySelectorAll('[data-scroller]').forEach(root => {
    const track = root.querySelector('.scroller__track');
    const [prev, next] = root.querySelectorAll('.scroller__nav button');
    const step = () => track.children[1].offsetLeft - track.children[0].offsetLeft;
    const go = dir => track.scrollBy({ left: dir * step() * Math.max(1, Math.floor(track.clientWidth / step()) - 1), behavior: reduced ? 'auto' : 'smooth' });
    const update = () => {
      const max = track.scrollWidth - track.clientWidth;
      prev.disabled = track.scrollLeft < 4;
      next.disabled = track.scrollLeft > max - 4;
      root.querySelector('.scroller__nav').hidden = max < 4;
    };
    prev.addEventListener('click', () => go(-1));
    next.addEventListener('click', () => go(1));
    track.addEventListener('scroll', update, { passive: true });
    new ResizeObserver(update).observe(track);

    if (!canHover) return;
    let from = null, moved = false;
    track.addEventListener('dragstart', e => e.preventDefault());
    track.addEventListener('pointerdown', e => { if (!e.button) { from = { x: e.clientX, left: track.scrollLeft }; moved = false; } });
    addEventListener('pointermove', e => {
      if (!from) return;
      const dx = e.clientX - from.x;
      if (Math.abs(dx) > 5) { moved = true; track.classList.add('is-dragging'); }
      if (moved) track.scrollLeft = from.left - dx;
    });
    addEventListener('pointerup', () => { from = null; track.classList.remove('is-dragging'); });
    track.addEventListener('click', e => { if (moved) { e.preventDefault(); moved = false; } }, true);
  });
})();
