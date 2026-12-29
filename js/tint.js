/* =========================================================================
   ACC 06 — COLOR DE PÁGINA: un único controlador
   Nadie más escribe --page-tint. Cada pieza pide su color con un nombre y una
   prioridad; se ve el de mayor prioridad y, al soltarlo, vuelve el siguiente.
     accTint.set('sectores', 'var(--c-yellow)', accTint.POINTER)
     accTint.clear('sectores')
   Con negro o navy la tinta de toda la página pasa a blanco (data-ink).
   ========================================================================= */
window.accTint = (() => {
  const root = document.documentElement;
  const DARK = ['var(--c-black)', 'var(--c-navy)'];
  const claims = new Map();
  const paint = () => {
    const top = [...claims.values()].sort((a, b) => b.priority - a.priority)[0];
    if (top) root.style.setProperty('--page-tint', top.color); else root.style.removeProperty('--page-tint');
    if (top && DARK.includes(top.color)) root.dataset.ink = 'light'; else delete root.dataset.ink;
  };
  return {
    SECTION: 1,   // por scroll: una sección cruza el centro ([data-tint])
    OPEN: 2,      // algo abierto: un servicio, una marca
    POINTER: 3,   // puntero o foco: palabra destacada, sector, proyecto
    set(name, color, priority) { claims.delete(name); claims.set(name, { color, priority }); paint(); },
    clear(name) { if (claims.delete(name)) paint(); },
    reset() { claims.clear(); paint(); },
  };
})();
