/* =========================================================================
   ACC 06 — PANEL FIJO a la derecha (.peek), centrado en la pantalla y sin
   salirse de la lista que lo llama.
     const peek = accPeek(lista); peek.show(nodo, fondo); peek.hide();
   ========================================================================= */
window.accPeek = list => {
  const box = document.createElement('div');
  box.className = 'peek';
  box.setAttribute('aria-hidden', 'true');
  document.body.append(box);
  const place = () => {
    if (!box.classList.contains('is-on')) return;
    const r = list.getBoundingClientRect(), h = box.offsetHeight;
    box.style.top = Math.max(r.top, Math.min((innerHeight - h) / 2, r.bottom - h)) + 'px';
  };
  addEventListener('scroll', place, { passive: true });
  addEventListener('resize', place);
  return {
    show(node, bg) {
      if (box.firstChild !== node) { box.querySelector('video')?.pause(); box.replaceChildren(node); }
      if (bg) box.style.setProperty('--peek-bg', bg);
      if (node.tagName === 'VIDEO' && !window.acc.reduced) node.play().catch(() => {});
      box.classList.add('is-on');
      place();
    },
    hide() { box.classList.remove('is-on'); box.querySelector('video')?.pause(); },
  };
};
