/* =========================================================================
   ACC 06 — FICHA DE CASO · datos: js/proyectos-data.js
   1) Cabecera: la imagen crece desde la columna derecha hasta llenar la pantalla
   2) Proyectos relacionados: mismo sector o servicio, con ficha primero
   ========================================================================= */
(() => {
  'use strict';
  const { reduced, clamp, esc, observe } = window.acc;

  /* ---- 1 ---- */
  const hero = document.querySelector('[data-case-hero]');
  if (hero && !reduced) {
    const pin = hero.querySelector('.case-hero__pin'), slot = hero.querySelector('.case-hero__slot'), media = hero.querySelector('.case-hero__media');
    const wide = matchMedia('(min-width: 810px)');
    const PROPS = ['left', 'top', 'width', 'height'];
    const RISE = 0.3;   /* los textos suben al 30 % del scroll: la imagen los alcanza y pasa por encima */
    let from = null;
    const update = () => {
      hero.classList.toggle('is-live', wide.matches);
      if (!wide.matches) { PROPS.forEach(k => media.style.removeProperty(k)); return; }
      if (!from) {
        const p = pin.getBoundingClientRect(), s = slot.getBoundingClientRect();
        from = { left: s.left - p.left, top: s.top - p.top, width: s.width, height: s.height };
      }
      const y = Math.max(0, -hero.getBoundingClientRect().top);
      const t = clamp(y / (hero.offsetHeight - innerHeight), 0, 1);
      pin.style.setProperty('--rise', `${(-y * RISE).toFixed(1)}px`);
      const e = t < 0.5 ? 2 * t ** 2 : 1 - (-2 * t + 2) ** 2 / 2;
      const to = { left: 0, top: 0, width: pin.clientWidth, height: innerHeight };
      PROPS.forEach(k => { media.style[k] = (from[k] + (to[k] - from[k]) * e).toFixed(1) + 'px'; });
    };
    const remeasure = () => { from = null; update(); };
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', remeasure);
    document.fonts.ready.then(remeasure);
    update();
  }

  /* ---- 2 ---- */
  const box = document.querySelector('[data-related]');
  const all = window.ACC_PROJECTS?.cases || [];
  const cur = all.find(c => c.id === document.body.dataset.case);
  if (!box || !cur) return;
  const score = c => (c.sector === cur.sector ? 2 : 0) + (c.categories.some(k => cur.categories.includes(k)) ? 1 : 0) + (c.url ? 0.5 : 0);
  const seen = new Set([cur.client]);
  box.innerHTML = all.filter(c => c !== cur && c.access === 'public').sort((a, b) => score(b) - score(a))
    .filter(c => !seen.has(c.client) && seen.add(c.client)).slice(0, 4)
    .map(c => `<a class="case-card" href="${c.url || `./proyectos.html?vista=index#sector-${c.sector}`}" data-reveal>
      <div class="media">${c.video ? `<video src="${c.video}" poster="${c.image}" muted loop playsinline preload="none" data-loop></video>` : `<img src="${c.image}" alt="" loading="lazy" decoding="async" />`}</div>
      <div class="case-card__meta"><h3>${esc(c.client)}</h3><p class="case-card__project">${esc(c.project)}</p></div>
    </a>`).join('');
  observe(box);
})();
