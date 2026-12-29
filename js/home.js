/* Sectores: tinta y tarjeta de clientes con ratón o teclado.
   En pantallas estrechas queda una miniatura estática y se mantiene el enlace. */
(() => {
  'use strict';
  const { reduced, canHover, point } = window.acc;
  const tint = window.accTint;
  const list = document.querySelector('[data-sectors]');
  if (!list) return;
  const links = [...list.querySelectorAll('a')];

  const mark = active => {
    links.forEach(link => link.classList.toggle('is-on', link === active));
    list.classList.toggle('is-active', !!active);
    if (active) tint.set('sectores', `var(--c-${active.dataset.color})`, tint.POINTER);
    else tint.clear('sectores');
  };
  const clientsOf = link => JSON.parse(link.dataset.clients);
  const label = name => {
    const text = document.createElement('span');
    text.textContent = name;
    return text;
  };
  const markOf = ([name, logo]) => {
    if (!logo) return label(name);
    const image = new Image();
    image.alt = '';
    image.src = `./assets/clients/${logo}`;
    return image;
  };

  if (canHover && innerWidth >= 1024) {
    const peek = window.accPeek(list);
    const card = document.createElement('div');
    card.className = 'sector-card';
    let run = 0;
    let timer = 0;
    let leave = 0;
    links.forEach(link => {
      const clients = clientsOf(link);
      point(link, () => {
        const session = ++run;
        clearTimeout(leave);
        clearTimeout(timer);
        mark(link);
        card.replaceChildren();
        peek.show(card, `var(--c-${link.dataset.color}-deep)`);

        const showClient = async index => {
          const client = clients[index];
          let next = markOf(client);
          if (next instanceof HTMLImageElement) {
            try { await next.decode(); }
            catch { next = label(client[0]); }
          }
          if (session !== run) return;

          const previous = card.lastElementChild;
          card.append(next);
          if (previous) {
            const duration = 160;
            next.animate([{ opacity: 0 }, { opacity: 1 }], duration);
            previous.animate([{ opacity: 1 }, { opacity: 0 }], duration).finished
              .then(() => previous.remove());
          }
          if (!reduced && clients.length > 1) {
            timer = setTimeout(() => showClient((index + 1) % clients.length), 800);
          }
        };
        showClient(0);
      }, () => {
        if (!link.classList.contains('is-on')) return;
        ++run;
        clearTimeout(timer);
        clearTimeout(leave);
        leave = setTimeout(() => { mark(null); peek.hide(); }, 140);
      });
    });
    return;
  }

  links.forEach(link => {
    const clients = clientsOf(link);
    const thumb = document.createElement('span');
    thumb.className = 'sectors__thumb';
    thumb.setAttribute('aria-hidden', 'true');
    thumb.style.background = `var(--c-${link.dataset.color}-deep)`;
    thumb.append(markOf(clients.find(([, logo]) => logo) || clients[0]));
    link.prepend(thumb);
  });
  const centre = new Set();
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) centre.add(entry.target);
      else centre.delete(entry.target);
    });
    mark(links.find(link => centre.has(link)) || null);
  }, { rootMargin: '-50% 0px' });
  links.forEach(link => observer.observe(link));
})();
