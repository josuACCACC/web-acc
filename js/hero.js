/* =========================================================================
   ACC 06 — Hero
   1) Frase: el claim avanza palabra a palabra y SE QUEDA en la pregunta (unos
      5 s). Vuelve a contarse solo al regresar arriba.
   2) Reel: miniatura ligera; al abrirlo se carga la versión en alta, con sonido.
   Los tamaños son todos de CSS (css/home.css).
   ========================================================================= */
(() => {
  'use strict';
  const root = document.documentElement;
  const { reduced, lock } = window.acc;
  const hero = document.querySelector('[data-hero]');
  const mobile = matchMedia('(max-width: 809px)');

  /* ---- 1 · Frase --------------------------------------------------------- */
  const box = hero.querySelector('[data-hero-lines]');
  const CLAIM = {
    desk: [['Si cambian', 'las tecnologías,'], ['Si cambian', 'los canales,'], ['Si cambian', 'los comportamientos,'], ['Si cambian', 'las reglas,'], ['¿Por qué seguir', 'haciendo lo mismo?']],
    mob: [['Si cambian', 'las', 'tecnologías,'], ['Si cambian', 'los', 'canales,'], ['Si cambian', 'los', 'comportamientos,'], ['Si cambian', 'las', 'reglas,'], ['¿Por qué', 'seguir haciendo', 'lo mismo?']],
  };
  const LAST = 4, SWAP = 520, STAGGER = 30, HOLD = 420, HOLD_LAST = 620;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const claim = () => (mobile.matches ? CLAIM.mob : CLAIM.desk);
  let run = 0;   // cada pasada invalida la anterior

  const slot = (text, cls = '') => {
    const s = document.createElement('span');
    s.className = 'hero__slot ' + cls;
    s.dataset.text = text;
    text.split(' ').forEach((w, i) => {
      if (i) s.append(' ');
      const el = document.createElement('span');
      el.className = 'hero__w'; el.textContent = w; el.style.transitionDelay = i * STAGGER + 'ms';
      s.append(el);
    });
    return s;
  };
  const build = (i, cls) => box.replaceChildren(...claim()[i].map(t => {
    const l = document.createElement('span');
    l.className = 'hero__line'; l.append(slot(t, cls));
    return l;
  }));
  const enter = s => { s.offsetWidth; s.classList.remove('is-below'); };
  const swapTo = async (i, id) => {
    const changes = [...box.children].map((line, li) => ({ line, old: line.lastElementChild, text: claim()[i][li] })).filter(c => c.old.dataset.text !== c.text);
    changes.forEach(c => c.old.classList.add('is-above'));
    if (i === LAST) await wait(SWAP - 120);   // la frase sale entera antes de la pregunta
    if (id !== run) return;
    changes.forEach(c => { const s = slot(c.text, 'is-below'); c.line.append(s); enter(s); });
    await wait(SWAP + 60);
    changes.forEach(c => c.old.remove());
  };
  const play = async () => {
    const id = ++run;
    build(0, 'is-below');
    root.classList.remove('is-intro');
    box.querySelectorAll('.hero__slot').forEach(enter);
    await wait(SWAP + HOLD);
    for (let i = 1; i <= LAST; i++) {
      if (id !== run) return;
      await swapTo(i, id);
      if (i < LAST) await wait(i === LAST - 1 ? HOLD_LAST : HOLD);
    }
  };
  if (!reduced) {
    if (root.classList.contains('is-intro')) Promise.race([document.fonts.ready, wait(700)]).then(play);
    // Al volver arriba después de haber bajado, se cuenta otra vez
    let left = false;
    new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) left = true;
      else if (left) { left = false; play(); }
    }).observe(hero.querySelector('[data-hero-reel]'));
  }
  mobile.addEventListener('change', () => { run++; build(LAST, ''); });
  if (reduced || !root.classList.contains('is-intro')) build(LAST, '');

  /* ---- 2 · Reel ----------------------------------------------------------- */
  const thumb = hero.querySelector('[data-hero-reel]');
  const mini = thumb.querySelector('video');
  const dialog = document.querySelector('[data-reel]');
  const frame = dialog.querySelector('[data-reel-box]');
  const still = frame.querySelector('canvas');
  const full = frame.querySelector('video');

  // Al cruzar el corte móvil/escritorio cambia de versión (4:5 ↔ 16:9) por el mismo segundo
  const reelSrc = () => (mobile.matches ? full.dataset.mobile : full.dataset.desktop);
  const swap = (v, set) => {
    const at = v.currentTime, playing = !v.paused;
    v.addEventListener('loadedmetadata', () => { v.currentTime = at; if (playing) v.play().catch(() => {}); }, { once: true });
    set(); v.load();
  };
  mobile.addEventListener('change', () => {
    swap(mini, () => {});   // load() vuelve a elegir <source> según su media
    if (full.getAttribute('src')) swap(full, () => { full.src = reelSrc(); });
  });

  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const tag = thumb.querySelector('.play-tag');
    thumb.addEventListener('pointermove', e => {
      const r = thumb.getBoundingClientRect();
      const x = Math.min(Math.max(e.clientX - r.left - tag.offsetWidth / 2, 8), r.width - tag.offsetWidth - 8);
      const y = Math.min(Math.max(e.clientY - r.top - 22, 8), r.height - 52);
      tag.style.setProperty('--cx', x + 'px'); tag.style.setProperty('--cy', y + 'px');
    });
    thumb.addEventListener('pointerleave', () => { tag.style.removeProperty('--cx'); tag.style.removeProperty('--cy'); });
  }

  const px = r => ({ left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  const target = () => {
    const ar = mobile.matches ? 4 / 5 : 16 / 9, pad = mobile.matches ? 16 : 40, bar = mobile.matches ? 76 : 100;
    const w = Math.min(innerWidth - 2 * pad, (innerHeight - bar - pad) * ar), h = w / ar;
    return { left: (innerWidth - w) / 2, top: bar + (innerHeight - bar - pad - h) / 2, width: w, height: h };
  };
  const move = (from, to) => frame.animate([px(from), px(to)], { duration: reduced ? 0 : 750, easing: 'cubic-bezier(0.77, 0, 0.175, 1)', fill: 'forwards' }).finished;

  thumb.addEventListener('click', async () => {
    // El fotograma actual cubre la espera mientras llega la versión en alta
    if (mini.videoWidth) { still.width = mini.videoWidth; still.height = mini.videoHeight; still.getContext('2d').drawImage(mini, 0, 0); }
    const at = mini.currentTime;
    if (!full.getAttribute('src')) full.src = reelSrc();
    full.addEventListener('playing', () => full.classList.add('is-ready'), { once: true });
    const from = thumb.getBoundingClientRect();
    mini.pause(); dialog.showModal(); lock(true);
    full.currentTime = at;
    full.play().catch(() => { full.classList.add('is-ready'); });
    await move(from, target());
  });
  const close = async () => {
    full.pause();
    await move(frame.getBoundingClientRect(), thumb.getBoundingClientRect());
    dialog.close();
  };
  dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
  dialog.addEventListener('close', () => { full.classList.remove('is-ready'); lock(false); if (!reduced) mini.play().catch(() => {}); });
  dialog.addEventListener('click', e => { if (!e.target.closest('[data-reel-box]')) close(); });
  addEventListener('resize', () => { if (dialog.open) { frame.getAnimations().forEach(a => a.cancel()); Object.assign(frame.style, px(target())); } });
})();
