# ACC · Planteamiento 06 — Sistema de diseño

Web completa: 24 páginas, HTML + CSS + JS sin compilación. Se abre con doble clic en `index.html` o desde cualquier servidor. El 05 queda como referencia; el 06 no depende de él.

## 1. CSS

`@layer tokens, base, components, page;` (se declara en `css/tokens.css`)

| Hoja | Capa | Contenido |
|---|---|---|
| `tokens.css` | tokens | Fuentes, color, tinta, escala, espacio, rejilla, movimiento |
| `base.css` | base | Reinicio, foco, aparición al hacer scroll, movimiento reducido |
| `components.css` | components | Todo lo que sale en más de una página |
| `home` `proyectos` `caso` `nosotros` `grupo` `servicios` `noticias` `talento` `contacto` `radar` | page | Solo lo propio de esa página |

- Cada página carga las tres comunes y la suya. Una página nueva se hace igual.
- La capa posterior gana siempre: sin `!important` (solo en movimiento reducido y `[hidden]`), sin selectores largos, sin hojas de parches.
- Si un estilo se necesita en una segunda página, sube a `components.css`.

### Tinta
Un componente nunca escribe `--c-black` para un texto: usa `--ink`, `--ink-soft`, `--ink-dim`, `--line`, `--line-strong`, `--fill`. Sobre una página negra o navy se invierten solos. Una superficie con tinta propia (menú, pie, caso protegido) se añade a la lista «Derivados de la tinta» de `tokens.css`.

### Escala
Serif: `--fs-hero` > `--fs-page` > `--fs-section` > frase, en ese orden en cualquier pantalla. Sans: `--fs-title-l`, `--fs-title`, `--fs-lead`, `--fs-text`, `--fs-ui`, `--fs-small`, `--fs-label`.

### Pantallas
Móvil < 810 · tablet 810–1199 · escritorio ≥ 1200 · grande ≥ 1680.

## 2. Componentes

| Clase | Uso |
|---|---|
| `.sec` + `.sec-head` | Sección con filete, titular centrado y enlace a la derecha (debajo en móvil) |
| `.page-hero` | Titular de página interior y frase |
| `.cases` + `.case-card` | Cuadrícula de proyectos del 05: 3 columnas, alturas libres y desplazamiento por columna. `--4` y `--2` para relacionados |
| `[data-scroller]` + `.news-card` | Franja horizontal (scroll nativo, con dedo, rueda y flechas) |
| `.acc` | Acordeón `<details name>`: uno abierto a la vez. `data-color` tiñe la página. Un enlace a su `#id` lo abre |
| `.hl` | Palabra subrayada con imagen o vídeo al señalarla |
| `.carousel` | Carrusel que se arrastra; `data-carousel="scroll"` lo liga al scroll |
| `.filters` + `.filter` | Filtros en texto (proyectos); en móvil, una línea deslizable |
| `.sec-more` + `.circle-link` | Cierre de sección: texto con flecha; con ratón nace un círculo detrás (`--circle` cambia el color) |
| `.btn` `.circle-btn` `.round-btn` `.link-arrow` `.pill` | Acciones |
| `<dialog>` `.menu` `.reel` `.lock` | Capas: foco y Escape son del navegador |

## 3. Color de página

Solo lo cambia `js/tint.js`. En una sección: `data-tint="var(--c-cream)"`. Prioridad: sección < elemento abierto < elemento señalado.

## 4. JS

| Archivo | Qué hace |
|---|---|
| `core.js` | Cabecera, menú, apariciones, vídeos en bucle, anclas |
| `tint.js` | Color de página |
| `hl` `peek` `carousel` `scroller` `grid` `count` `video` | Un componente cada uno; se cargan donde hacen falta |
| `hero` `home` `proyectos` `caso` `nosotros` `grupo` `servicios` `noticias` `noticia` `contacto` `radar` | Lo propio de una página |
| `proyectos-data` `noticias-data` `radar-data` | Contenido |

Sin JavaScript se leen todas las páginas menos los listados (proyectos, noticias, radar), que se pintan desde los datos.

## 5. Tareas habituales

- **Proyecto nuevo**: una entrada en `js/proyectos-data.js` y su imagen en `assets/cases/` (WebP, 1200 px de ancho).
- **Caso nuevo**: duplicar `brutus.html`, cambiar `data-case` por el id del proyecto y poner `access: 'public'` y `url` en los datos. `--em` del titular = ancho del nombre dividido por su cuerpo de letra.
- **Noticia nueva**: una entrada en `js/noticias-data.js`. La destacada es la primera de la lista o la que lleve `featured: true`. La franja de la home lleva las 8 últimas escritas en `index.html`: hay que actualizarla.
- **Vídeo**: H.264, sin audio si va en bucle, 1280 px, `preload="none"` y `data-loop`.

## 6. Pendiente

- Formulario de contacto y contraseña de casos protegidos: son maqueta, no envían ni comprueban nada.
- Fichas del resto de casos.
- Logos de cliente que faltan (en el listado salen con el nombre escrito).
