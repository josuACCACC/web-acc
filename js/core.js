/* =========================================================================
   ACC 06 — COMÚN A TODAS LAS PÁGINAS (window.acc)
   Scroll suave · cabecera · menú · [data-reveal] · [data-loop] · [data-tint] ·
   acordeones con #ancla · utilidades
   ========================================================================= */
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const lenis = !reduced && window.Lenis ? new window.Lenis({ lerp: 0.16, anchors: { offset: -96 } }) : null;

  /* ---- Bucle único ---------------------------------------------------------- */
  const ticks = [];
  let last = performance.now();
  const frame = now => {
    lenis?.raf(now);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    ticks.forEach(fn => fn(dt));
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  /* ---- Entradas y vídeos perezosos ------------------------------------------- */
  const revealIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); revealIO.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  const videoIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting && !reduced) e.target.play().catch(() => {}); else e.target.pause();
  }), { rootMargin: '100px 0px' });
  /* Se vuelve a llamar con lo que pinta cada página desde sus datos */
  const observe = (scope = document) => {
    scope.querySelectorAll('[data-reveal]:not(.is-in)').forEach(el => revealIO.observe(el));
    scope.querySelectorAll('video[data-loop]').forEach(v => videoIO.observe(v));
  };

  /* Con el ahorro de batería el móvil no arranca vídeos solo: lo hace al primer toque */
  if (!reduced) addEventListener('touchend', () => document.querySelectorAll('video[data-loop], .acc__item[open] .svc__clip video').forEach(v => {
    const r = v.getBoundingClientRect();
    if (v.paused && r.height && r.bottom > 0 && r.top < innerHeight) v.play().catch(() => {});
  }), { passive: true });

  window.acc = {
    reduced, canHover, lenis, observe,
    onTick: fn => ticks.push(fn),
    clamp: (v, a, b) => Math.min(b, Math.max(a, v)),
    esc: s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])),
    icon: (name, cls = '') => `<svg class="icon ${cls}" aria-hidden="true"><use href="#i-${name}" /></svg>`,
    /* Un diálogo abierto para el scroll suave */
    lock: on => { if (lenis) on ? lenis.stop() : lenis.start(); },
    scrollTo: (y, opts = {}) => (lenis ? lenis.scrollTo(y, { force: true, ...opts }) : scrollTo({ top: y, behavior: opts.immediate || reduced ? 'auto' : 'smooth' })),
    /* Puntero y foco de teclado con el mismo efecto */
    point: (el, on, off) => {
      if (canHover) { el.addEventListener('pointerenter', on); el.addEventListener('pointerleave', off); }
      el.addEventListener('focus', () => { if (el.matches(':focus-visible')) on(); });
      el.addEventListener('blur', off);
    },
  };
  observe();

  /* ---- Cabecera: se compacta, se retira al bajar y vuelve al subir ------------- */
  const nav = document.querySelector('[data-nav]');
  if (nav) {
    let y0 = scrollY;
    const onScroll = () => {
      const y = Math.max(0, scrollY);
      nav.classList.toggle('is-compact', y > 40);
      if (Math.abs(y - y0) < 6) return;
      nav.classList.toggle('is-hidden', y > y0 && y > 160);
      y0 = y;
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---- Menú --------------------------------------------------------------------- */
  const menu = document.querySelector('[data-menu]');
  const opener = document.querySelector('[data-menu-open]');
  if (menu && opener) {
    opener.addEventListener('click', () => { menu.showModal(); window.acc.lock(true); opener.setAttribute('aria-expanded', 'true'); });
    menu.addEventListener('close', () => { window.acc.lock(false); opener.setAttribute('aria-expanded', 'false'); });
    menu.addEventListener('click', e => {
      if (e.target === menu ? e.clientX < menu.getBoundingClientRect().left : e.target.closest('[data-menu-close], a')) menu.close();
    });
  }

  /* ---- Tinte por sección: data-tint="var(--c-…)" mientras cruza el centro --------- */
  document.querySelectorAll('[data-tint]').forEach((el, i) => {
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) window.accTint.set('sec' + i, el.dataset.tint, window.accTint.SECTION);
      else window.accTint.clear('sec' + i);
    }, { rootMargin: '-50% 0px' }).observe(el);
  });

  /* ---- Acordeones: el #ancla de una fila la abre; al abrir se recalcula el scroll --- */
  const openFromHash = () => {
    const el = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (el && el.matches('details')) { el.open = true; setTimeout(() => window.acc.scrollTo(el.getBoundingClientRect().top + scrollY - 96), 500); }
  };
  document.querySelectorAll('.acc__item').forEach(d => d.addEventListener('toggle', () => setTimeout(() => lenis?.resize(), 500)));
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (a && document.querySelector(a.hash)?.matches('details')) { e.preventDefault(); history.replaceState(null, '', a.hash); openFromHash(); }
  }, true);
  addEventListener('hashchange', openFromHash);
  openFromHash();

  /* ---- Atrás / Adelante: la página vuelve sin restos de estado ------------------------ */
  addEventListener('pageshow', e => { if (e.persisted) { if (menu?.open) menu.close(); window.accTint.reset(); lenis?.resize(); } });
})();
