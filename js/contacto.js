/* =========================================================================
   ACC 06 — CONTACTO
   MAQUETA: valida en el navegador y enseña la confirmación; no envía nada.
   En producción, el envío y el antispam los gestiona el servidor.
   ========================================================================= */
(() => {
  'use strict';
  const form = document.querySelector('[data-form]'), done = document.querySelector('[data-done]');
  const goTo = el => window.acc.scrollTo(el.getBoundingClientRect().top + scrollY - 140);
  const norm = s => s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const check = i => {
    if (i.type === 'checkbox') return i.checked ? '' : i.dataset.error;
    if (!i.value.trim()) return i.dataset.error;
    if (i.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.value.trim())) return i.dataset.format;
    if (i.dataset.answer && norm(i.value) !== i.dataset.answer) return i.dataset.format;
    return '';
  };
  const show = i => {
    const msg = check(i), field = i.closest('.field'), out = field.querySelector('.field__error');
    field.classList.toggle('is-invalid', !!msg);
    out.textContent = msg; out.hidden = !msg;
    i.setAttribute('aria-invalid', !!msg);
    if (msg) i.setAttribute('aria-describedby', out.id); else i.removeAttribute('aria-describedby');
    return !msg;
  };
  const required = [...form.querySelectorAll('[required]')];
  let tried = false;
  required.forEach(i => i.addEventListener(i.type === 'checkbox' ? 'change' : 'blur', () => { if (tried) show(i); }));
  form.addEventListener('submit', e => {
    e.preventDefault();
    tried = true;
    const bad = required.filter(i => !show(i))[0];
    if (bad) { goTo(bad.closest('.field')); bad.focus({ preventScroll: true }); return; }
    form.hidden = true; done.hidden = false;
    goTo(done); done.focus({ preventScroll: true });
  });
})();
