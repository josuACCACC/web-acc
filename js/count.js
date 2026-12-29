/* ACC 06 — CIFRAS ([data-count]): cuentan hasta su valor al entrar en pantalla.
   El HTML ya lleva el valor final; data-count es el de partida, con el mismo
   formato. Sin js o con «reducir movimiento» no cambian. */
(() => {
  'use strict';
  if (window.acc.reduced) return;
  const NUM = /\d[\d.]*(?:,\d+)?/g;
  const parse = t => (t.match(NUM) || []).map(n => ({ v: parseFloat(n.replace(/\./g, '').replace(',', '.')), dec: (n.split(',')[1] || '').length, dots: n.includes('.') }));
  const fmt = (v, { dec, dots }) => {
    const [a, b] = v.toFixed(dec).split('.');
    return (dots ? a.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : a) + (b ? ',' + b : '');
  };
  document.querySelectorAll('[data-count]').forEach(el => {
    const end = el.textContent, to = parse(end), from = parse(el.dataset.count);
    const paint = k => { let i = 0; el.textContent = end.replace(NUM, () => { const t = to[i], f = from[i]?.v || 0; i++; return fmt(f + (t.v - f) * k, t); }); };
    el.style.minWidth = el.offsetWidth + 'px';
    el.setAttribute('aria-label', end);
    paint(0);
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      (function step() {
        const p = Math.min(1, (performance.now() - t0) / 1600);
        if (p < 1) { paint(1 - Math.pow(1 - p, 4)); requestAnimationFrame(step); } else el.textContent = end;
      })();
    }, { rootMargin: '0px 0px -12% 0px' });
    io.observe(el);
  });
})();
