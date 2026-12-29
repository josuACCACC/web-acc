/* =========================================================================
   ACC 06 — PROYECTOS (proyectos.html) · datos: js/proyectos-data.js
   Estado en la URL: ?categoria=branding&vista=index#sector-cultura
   ========================================================================= */
(() => {
  'use strict';
  const { reduced, canHover, esc, observe, point, scrollTo: goTo, lenis } = window.acc;
  const { categories, sectors, cases } = window.ACC_PROJECTS;
  const $ = s => document.querySelector(s);
  const section = $('[data-projects]'), grid = $('[data-cases]'), list = $('[data-list]');
  const stage = $('[data-stage]'), empty = $('[data-empty]');

  /* ---- Caso protegido ---- */
  const lock = $('[data-lock]'), input = lock.querySelector('input'), feedback = lock.querySelector('.lock__feedback');
  const LOCK = '<svg class="case-card__lock" viewBox="0 0 14 16" fill="none" stroke="currentColor" stroke-width="1.5" role="img" aria-label="Caso protegido"><rect x="2" y="7" width="10" height="7.5" rx="1.5" /><path d="M4.25 7V4.75a2.75 2.75 0 0 1 5.5 0V7" stroke-linecap="round" /></svg>';
  const openLock = c => {
    lock.querySelector('h2').textContent = `${c.client} — ${c.project}`;
    input.value = ''; feedback.hidden = true;
    lock.showModal(); window.acc.lock(true);
  };
  lock.addEventListener('close', () => window.acc.lock(false));
  lock.addEventListener('click', e => { if (e.target === lock || e.target.closest('[data-lock-close]')) lock.close(); });
  lock.querySelector('form').addEventListener('submit', e => {
    e.preventDefault();
    feedback.textContent = input.value.trim() ? 'Contraseña incorrecta. Puedes pedirla en acc@acc.com.es.' : 'Introduce la contraseña.';
    feedback.hidden = false;
    input.focus();
  });
  const shell = (c, cls) => {   // enlace, botón (protegido) o pieza sin ficha
    const el = document.createElement(c.access === 'locked' ? 'button' : c.url && c.access === 'public' ? 'a' : 'div');
    el.className = cls;
    if (el.tagName === 'A') el.href = c.url;
    if (el.tagName === 'BUTTON') { el.type = 'button'; el.addEventListener('click', () => openLock(c)); }
    return el;
  };
  const media = c => (c.video
    ? `<video src="${c.video}" poster="${c.image}" muted loop playsinline preload="none" data-loop></video>`
    : `<img src="${c.image}" alt="" loading="lazy" decoding="async" />`);

  /* ---- Filtros (solo categorías con proyectos) ---- */
  $('[data-cats]').insertAdjacentHTML('beforeend', Object.entries(categories).filter(([k]) => cases.some(c => c.categories.includes(k)))
    .map(([k, name]) => `<li><button class="filter" type="button" data-cat="${k}">${esc(name)}</button></li>`).join(''));

  /* ---- Cuadrícula: tres columnas; cada fila combina formatos ---- */
  const RATIO = { h: '3 / 2', s: '1', v: '3 / 4' };
  const ROWS = ['hvs', 'shv', 'shh', 'vsv', 'hsv', 'ssv', 'vhs', 'hvh', 'svh', 'vhh', 'hss', 'vvh', 'shs'].join('');
  const cards = new Map();
  cases.filter(c => c.access !== 'none').forEach(c => {
    const el = shell(c, 'case-card');
    el.dataset.reveal = '';
    el.innerHTML = `<div class="media">${media(c)}</div>
      <div class="case-card__meta"><h2>${esc(c.client)}</h2><p class="case-card__project">${esc(c.project)}${c.access === 'locked' ? LOCK : ''}</p></div>`;
    grid.append(el);
    cards.set(c, el);
  });

  /* ---- Listado por sectores, con la imagen en el panel fijo ---- */
  const peek = canHover ? window.accPeek(list) : null;
  const thumbs = new Map();
  const thumb = c => {
    if (!thumbs.has(c)) {
      const n = document.createElement(c.video ? 'video' : 'img');
      n.src = c.video || c.image;
      if (c.video) Object.assign(n, { poster: c.image, muted: true, loop: true, playsInline: true }); else n.alt = '';
      thumbs.set(c, n);
    }
    return thumbs.get(c);
  };
  const rows = new Map();
  let leave = 0;
  sectors.forEach(s => {
    const own = cases.filter(c => c.sector === s.id).sort((a, b) => a.client.localeCompare(b.client, 'es') || a.project.localeCompare(b.project, 'es'));
    if (!own.length) return;
    const sec = document.createElement('section');
    sec.className = 'sector'; sec.id = 'sector-' + s.id;
    sec.innerHTML = `<h2 class="title">${esc(s.label)}</h2><ul></ul>`;
    own.forEach(c => {
      const li = document.createElement('li'), row = shell(c, 'row');
      row.innerHTML = `<span>${esc(c.client)}</span><span>${esc(c.project)}${c.access === 'locked' ? LOCK : ''}</span>`;
      point(row, () => {
        clearTimeout(leave);
        list.querySelector('.is-on')?.classList.remove('is-on');
        row.classList.add('is-on'); list.classList.add('is-active');
        window.accTint.set('listado', `var(--c-${s.color})`, window.accTint.POINTER);
        peek?.show(thumb(c));
      }, () => {
        clearTimeout(leave);
        leave = setTimeout(() => { row.classList.remove('is-on'); list.classList.remove('is-active'); window.accTint.clear('listado'); peek?.hide(); }, 120);
      });
      li.append(row); sec.querySelector('ul').append(li);
      rows.set(c, li);
    });
    list.append(sec);
  });

  /* ---- Estado: categoría + vista, en la URL ---- */
  const q = new URLSearchParams(location.search);
  const cat0 = q.get('categoria') || q.get('servicio');
  let state = { cat: categories[cat0] ? cat0 : 'todos', view: q.get('vista') === 'index' || location.hash.startsWith('#sector-') ? 'index' : 'grid' };
  const apply = () => {
    const { cat, view } = state, match = c => cat === 'todos' || c.categories.includes(cat);
    let i = 0, n = 0;
    cards.forEach((el, c) => {
      el.hidden = !match(c);
      if (!el.hidden) el.querySelector('.media').style.setProperty('--ratio', RATIO[ROWS[i++ % ROWS.length]]);
    });
    rows.forEach((li, c) => { li.hidden = !match(c); if (!li.hidden) n++; });
    list.querySelectorAll('.sector').forEach(s => { s.hidden = !s.querySelector('li:not([hidden])'); });
    empty.hidden = (view === 'grid' ? i : n) > 0;
    grid.hidden = view !== 'grid'; list.hidden = view !== 'index';
    document.querySelectorAll('.filters [data-cat]').forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === cat));
    document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === view));
    const p = new URLSearchParams();
    if (cat !== 'todos') p.set('categoria', cat);
    if (view !== 'grid') p.set('vista', view);
    history.replaceState(null, '', location.pathname + (p.size ? '?' + p : '') + location.hash);
    observe(stage);
    requestAnimationFrame(() => lenis?.resize());
  };
  const change = next => {
    if (Object.entries(next).every(([k, v]) => state[k] === v)) return;
    stage.classList.add('is-swapping');
    setTimeout(() => {
      state = { ...state, ...next };
      apply();
      const top = $('.filters').getBoundingClientRect().top;
      if (top < 0) goTo(scrollY + top - 96, { immediate: true });
      stage.classList.remove('is-swapping');
    }, reduced ? 0 : 230);
  };
  section.addEventListener('click', e => {
    const b = e.target.closest('[data-cat], [data-view]');
    if (b) change(b.dataset.cat ? { cat: b.dataset.cat === state.cat ? 'todos' : b.dataset.cat } : { view: b.dataset.view });
  });

  apply();
  const target = location.hash.startsWith('#sector-') && document.getElementById(location.hash.slice(1));
  if (target) requestAnimationFrame(() => { lenis?.resize(); goTo(target.getBoundingClientRect().top + scrollY - 110, { immediate: true }); });
})();
