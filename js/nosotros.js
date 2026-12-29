/* =========================================================================
   ACC 06 — NOSOTROS: foto pequeña de cada valor · personas · clientes
   ========================================================================= */
(() => {
  'use strict';
  const { reduced, canHover, onTick, clamp } = window.acc;

  /* Valores: la foto pequeña baja de la cabecera al pie de la grande */
  const duos = [...document.querySelectorAll('.value__media')].map(m => {
    const [small, big] = m.children;
    return { m, small, big };
  });
  if (!reduced) onTick(() => duos.forEach(({ m, small, big }) => {
    const r = m.getBoundingClientRect();
    if (r.bottom < -100 || r.top > innerHeight + 100) return;
    const p = clamp((innerHeight - r.top) / (innerHeight * 0.75 + r.height), 0, 1);
    small.style.transform = `translateY(${((big.offsetHeight - small.offsetHeight) * (1 - (1 - p) ** 2)).toFixed(1)}px)`;
  }));

  /* Personas: su retrato en el panel fijo */
  const team = document.querySelector('.team');
  if (team && canHover) {
    const peek = window.accPeek(team), photo = new Image();
    let leave = 0;
    team.querySelectorAll('li').forEach(li => {
      li.addEventListener('pointerenter', () => {
        clearTimeout(leave);
        team.querySelector('.is-on')?.classList.remove('is-on');
        li.classList.add('is-on'); team.classList.add('is-active');
        photo.src = li.querySelector('img').src;
        peek.show(photo);
      });
      li.addEventListener('pointerleave', () => {
        clearTimeout(leave);
        leave = setTimeout(() => { li.classList.remove('is-on'); team.classList.remove('is-active'); peek.hide(); }, 100);
      });
    });
  }

  /* Clientes: cada poco, una celda al azar (nunca una de las últimas) cede su sitio
     al siguiente de la cola; el que sale vuelve al final. El número de celdas visibles lo pone el CSS */
  const grid = document.querySelector('.clients');
  if (!grid || reduced) return;
  const EVERY = 1000, items = [...grid.children], shown = li => li.offsetParent !== null;
  let queue = [], recent = [], count = 0, timer = 0;
  const setup = () => {
    const n = items.filter(shown).length;
    if (n === count) return;
    count = n; recent = [];
    queue = items.filter(li => !shown(li)).map(li => [Math.random(), li]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  };
  const swap = async () => {
    setup();
    const free = items.filter(li => shown(li) && !recent.includes(li)), next = queue[0];
    if (!free.length || !next) return;
    const cell = free[Math.floor(Math.random() * free.length)], inn = next.firstElementChild, out = cell.firstElementChild;
    if (inn.tagName === 'IMG') { inn.loading = 'eager'; try { await inn.decode(); } catch { queue.push(queue.shift()); return; } }
    queue.shift();
    recent = [...recent, cell].slice(-Math.floor(count / 2));
    cell.append(inn);
    const o = { duration: 700, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'both' };
    const enter = inn.animate([{ transform: 'translateY(60%)', opacity: 0 }, { transform: 'none', opacity: 1 }], o);
    const leave = out.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-60%)', opacity: 0 }], o);
    await Promise.allSettled([enter.finished, leave.finished]);
    next.append(out); queue.push(next);
    enter.cancel(); leave.cancel();
  };
  new IntersectionObserver(([e]) => {
    clearInterval(timer);
    if (e.isIntersecting) timer = setInterval(() => { if (!document.hidden) swap(); }, EVERY);
  }).observe(grid);
})();
