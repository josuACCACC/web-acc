/* =========================================================================
   ACC 06 — FICHA DE NOTICIA (noticia.html?slug=…) · datos: js/noticias-data.js
   Sin slug: la más reciente. Slug desconocido: vuelve a Noticias.
   ========================================================================= */
(() => {
  'use strict';
  const { esc, observe } = window.acc;
  const NEWS = window.ACC_NEWS, $ = s => document.querySelector(s);
  const slug = new URLSearchParams(location.search).get('slug');
  const n = slug ? NEWS.items.find(x => x.slug === slug) : NEWS.items[0];
  if (!n) { location.replace('./noticias.html'); return; }

  document.title = `${n.title} — Noticias — ACC`;
  $('meta[name="description"]').content = n.lead;
  $('meta[property="og:title"]').content = `${n.title} — ACC`;
  $('meta[property="og:description"]').content = n.lead;
  const ld = document.createElement('script');
  ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'NewsArticle', headline: n.title, description: n.lead, datePublished: n.date, image: new URL(n.image, location.href).href, articleSection: NEWS.catName(n), publisher: { '@type': 'Organization', name: 'ACC' } });
  document.head.append(ld);

  $('[data-title]').textContent = n.title;
  $('[data-date]').textContent = `${NEWS.dateLabel(n)} · ${n.read} min de lectura`;
  $('[data-image]').innerHTML = `<img src="${n.image}" alt="${esc(n.alt || '')}" decoding="async" />`;

  const block = b => (typeof b === 'string' ? `<p>${esc(b)}</p>`
    : b.h2 ? `<h2 class="title">${esc(b.h2)}</h2>`
    : `<ul>${b.ul.map(li => `<li>${esc(li)}</li>`).join('')}</ul>`);
  const url = encodeURIComponent(location.href);
  $('[data-body]').innerHTML = `
    <p>${esc(n.lead)}</p>
    ${n.body.map(block).join('')}
    <p>Si quieres saber más sobre esto o crees que podemos ayudarte, <a href="mailto:acc@acc.com.es?subject=${encodeURIComponent('Re: ' + n.title)}">escríbenos</a>.</p>
    <dl class="post__foot">
      <dt>Tags</dt><dd>${n.tags.map(t => `<span>${esc(t)}</span>`).join('')}</dd>
      <dt>Compartir</dt><dd>
        <a href="https://www.linkedin.com/sharing/share-offsite/?url=${url}" target="_blank" rel="noopener">LinkedIn</a>
        <a href="https://twitter.com/intent/tweet?text=${encodeURIComponent(n.title)}&url=${url}" target="_blank" rel="noopener">X</a>
        <button type="button" data-copy>Copiar enlace</button>
      </dd>
    </dl>`;
  $('[data-copy]').addEventListener('click', async e => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText(location.href); b.textContent = 'Enlace copiado'; } catch { b.textContent = 'No se ha podido copiar'; }
    setTimeout(() => { b.textContent = 'Copiar enlace'; }, 2000);
  });
  const others = NEWS.items.filter(x => x !== n);
  const more = $('[data-more]');
  /* Relacionadas: primero las que comparten más tags; a igualdad, la misma categoría y la más reciente */
  const near = x => x.tags.filter(t => n.tags.includes(t)).length * 2 + (x.cat === n.cat);
  more.innerHTML = others.sort((a, b) => near(b) - near(a)).slice(0, 5).map(x => NEWS.card(x, 3, { cat: true })).join('');
  observe(more);
})();
