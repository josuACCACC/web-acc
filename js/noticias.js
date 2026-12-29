/* =========================================================================
   ACC 06 — NOTICIAS (noticias.html) · datos: js/noticias-data.js
   Una destacada (featured: true o, si no hay, la última) y seguido el resto,
   de nueve en nueve. URL: ?page=
   ========================================================================= */
(() => {
  'use strict';
  const { reduced, esc, observe, lenis, scrollTo: goTo } = window.acc;
  const NEWS = window.ACC_NEWS, PER_PAGE = 9;
  const root = document.querySelector('[data-news]'), stage = root.querySelector('[data-stage]');
  const first = NEWS.items.find(n => n.featured) || NEWS.items[0];
  const rest = NEWS.items.filter(n => n !== first);
  const pages = Math.max(1, Math.ceil(rest.length / PER_PAGE));

  root.querySelector('[data-lead]').innerHTML = `
    <a class="news-lead" href="${NEWS.href(first)}">
      <div class="media"><img src="${first.image}" alt="" decoding="async" /></div>
      <div class="news-lead__copy">
        <h2 class="news-lead__title">${esc(first.title)}</h2>
        <p class="news-lead__text">${esc(first.lead)}</p>
        <p class="news-card__tags">${esc(NEWS.tagsLine(first))}</p>
      </div>
    </a>`;

  const pager = page => (pages < 2 ? '' : `
    <nav class="pager" aria-label="Páginas de noticias">
      <button type="button" data-page="${page - 1}"${page === 1 ? ' disabled' : ''}>Anterior</button>
      <ul>${Array.from({ length: pages }, (_, i) => `<li><button type="button" data-page="${i + 1}" aria-label="Página ${i + 1}"${i + 1 === page ? ' aria-current="page"' : ''}>${i + 1}</button></li>`).join('')}</ul>
      <button type="button" data-page="${page + 1}"${page === pages ? ' disabled' : ''}>Siguiente</button>
    </nav>`);
  const show = page => {
    stage.innerHTML = `<div class="news-grid">${rest.slice((page - 1) * PER_PAGE, page * PER_PAGE).map(n => NEWS.card(n)).join('')}</div>${pager(page)}`;
    history.replaceState(null, '', location.pathname + (page > 1 ? `?page=${page}` : ''));
    observe(stage);
    requestAnimationFrame(() => lenis?.resize());
  };
  const toStage = () => goTo(stage.getBoundingClientRect().top + scrollY - 100, { immediate: true });

  stage.addEventListener('click', e => {
    const b = e.target.closest('[data-page]');
    if (!b) return;
    stage.classList.add('is-swapping');
    setTimeout(() => { show(+b.dataset.page); toStage(); stage.classList.remove('is-swapping'); }, reduced ? 0 : 230);
  });
  const asked = parseInt(new URLSearchParams(location.search).get('page'), 10) || 1;
  const start = Math.min(pages, Math.max(1, asked));
  show(start);
  if (start > 1) requestAnimationFrame(toStage);
})();
