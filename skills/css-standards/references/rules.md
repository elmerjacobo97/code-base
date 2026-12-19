# Code Base — Reglas de CSS

> Estándares, riesgos y checklists destilados automáticamente desde `src/content/notes/css/`.
> Manual completo para humanos: https://codebase.elmerjacobo.dev/css/

---

## Box model y unidades modernas

Referencia: https://codebase.elmerjacobo.dev/css/fundamentos/box-model-y-unidades/

### Buenas prácticas

- Aplica `box-sizing: border-box` globalmente en tu capa base (`*, *::before, *::after`).
- Usa `rem` para tipografía y espaciados; reserva `px` para bordes (`1px`), radios muy pequeños o sombras.
- Usa `100svh` o `100dvh` en lugar de `100vh` para layouts de pantalla completa y modales en móvil.
- Prefiere `gap` en Flexbox/Grid sobre márgenes entre hermanos para evitar el **colapso de márgenes** y reglas `:last-child`.
- Usa propiedades lógicas (`margin-inline`, `padding-block`, `inset-inline-start`) cuando el componente pueda convivir con distintos modos de escritura o para expresar eje horizontal/vertical de forma concisa.

### Seguridad y rendimiento

- `100dvh` recalcula el layout al mostrarse u ocultarse la barra de direcciones al hacer scroll; para secciones grandes de fondo o héroes estáticos prefiere `100svh` para evitar saltos visuales (CLS) y repintados innecesarios.
- Usa `min-height` / `min-block-size` en lugar de `height` fijo en contenedores con texto: si el usuario aumenta el tamaño de fuente al 200 %, el texto no se desborda ni se corta.

### Checklist de revisión

- [ ] ¿Usa `height: 100vh` en lugar de `min-height: 100svh` o `100dvh`?
- [ ] ¿Define tamaños de fuente o breakpoints críticos en `px` rígidos en lugar de `rem`?
- [ ] ¿Fija `width: 500px` o `height: 300px` rígidos en contenedores con texto dinámico que pueden desbordarse?
- [ ] ¿Reparte `margin-bottom` y `:last-child { margin-bottom: 0 }` donde bastaría `gap`?

---

## Custom Properties, tokens y temas

Referencia: https://codebase.elmerjacobo.dev/css/moderno/custom-properties-y-tokens/

### Buenas prácticas

- Mantén dos capas de tokens: **paleta base** en `:root` y **tokens semánticos** (`--color-bg`, `--color-surface`, `--color-text`, `--color-danger`) que son los únicos que consumen los componentes.
- Declara siempre `color-scheme` en `:root` (y en el selector del tema activo) para que scrollbars, checkboxes, inputs y autofill respeten el modo oscuro/claro.
- Usa `oklch()` para escalas de color perceptualmente uniformes y `color-mix(in oklch, ...)` para derivar transparencias, bordes y estados `hover`/`active`.
- Proporciona valores de fallback en `var(--token, fallback)` solo cuando una variable sea opcional de un componente (por ejemplo `--card-padding`), no para ocultar tokens rotos del sistema de diseño.
- Si el usuario puede alternar tema manualmente, aplica el atributo de tema con un script bloqueante mínimo en `<head>` antes del primer pintado para evitar el parpadeo blanco (FOUC).

### Seguridad y rendimiento

- Cambiar una Custom Property en `:root` dispara recálculo de estilos en todos los descendientes que la hereden; para valores que cambian en cada frame (como coordenadas del ratón), asígnalos en el contenedor más específico posible, nunca en `:root`.
- Nunca interpoles entrada de usuario sin validar dentro de atributos `style="--bg: ..."` (riesgo de CSS injection / exfiltración vía `url(...)`).

### Checklist de revisión

- [ ] ¿Los componentes usan valores hexadecimales o escalas crudas (`--gray-800`, `#1f2937`) en lugar de tokens semánticos (`--color-surface`)?
- [ ] ¿Falta `color-scheme` en un sitio con tema oscuro, dejando scrollbars o inputs nativos en blanco?
- [ ] ¿Duplica reglas `[data-theme="dark"] .componente` por toda la hoja en lugar de reasignar variables semánticas?
- [ ] ¿Actualiza variables CSS en `:root` en eventos de `mousemove` o `scroll` en lugar de acotarlas al elemento local?

---

## Flexbox

Referencia: https://codebase.elmerjacobo.dev/css/layout/flexbox/

### Buenas prácticas

- Usa Flexbox para distribución **en un solo eje** guiada por el contenido; si necesitas filas y columnas alineadas entre sí, usa **CSS Grid**.
- Usa `gap` (y `row-gap` / `column-gap`) en lugar de márgenes entre elementos hijos.
- Añade `min-inline-size: 0` (o `min-width: 0`) en cualquier flex item que contenga texto truncable, bloques de código o tablas con scroll horizontal.
- Marca con `flex-shrink: 0` iconos, avatares y botones fijos para que un texto largo adyacente no los aplaste.
- Prefiere `flex: 1` (`1 1 0%`) cuando quieras columnas iguales, o `flex: 1 1 auto` cuando deban partir del tamaño natural de su contenido.

### Seguridad y rendimiento

- Evita reordenar contenido interactivo con `order` cuando cambie el orden visual respecto al DOM: rompe la navegación por teclado (`Tab`) y la lectura en lectores de pantalla (WCAG).
- Evita `justify-content: center` sin `safe center` en contenedores con scroll: cuando el contenido supera al contenedor, el inicio queda inaccesible fuera del borde izquierdo/superior.

### Checklist de revisión

- [ ] ¿Falta `min-width: 0` en un flex item con `text-overflow: ellipsis` o contenido ancho (`<pre>`, tablas)?
- [ ] ¿Usa `display: flex; flex-wrap: wrap` + `width: calc(...)` para montar una cuadrícula donde Grid sería más limpio?
- [ ] ¿Olvida `flex-shrink: 0` en iconos o avatares junto a textos largos?
- [ ] ¿Usa `order` alterando el orden de tabulación respecto al orden visual?

---

## Cascada, especificidad y @layer

Referencia: https://codebase.elmerjacobo.dev/css/fundamentos/cascada-especificidad-y-layers/

### Buenas prácticas

- Declara el orden de `@layer` en una sola línea al principio de tu CSS principal (`@layer reset, base, components, utilities;`).
- Mantén la especificidad plana: **una sola clase semántica** (`.card-title`) en lugar de cadenas largas (`.sidebar ul li a span`).
- Nunca uses selectores de ID (`#nav`) para dar estilos; reserva `id` para anclas, formularios (`for`) y atributos ARIA.
- Usa `:where()` en resets y estilos base para que cualquier clase de componente los sobreescriba sin pelear con la especificidad.
- Evita `!important` en código de aplicación: suele tapar un problema de orden de capas o de especificidad inflada (solo se justifica en utilidades muy concretas como `.sr-only` o `prefers-reduced-motion`).

### Seguridad y rendimiento

- Los estilos sin `@layer` siempre vencen a los estilos con `@layer`: al importar librerías de terceros, envuélvelas en `@import url('lib.css') layer(vendor);` para controlarlas sin `!important`.
- Recuerda que `!important` **invierte** el orden de `@layer`: un `!important` en una capa temprana (`reset`) gana a un `!important` en una capa tardía (`utilities`).

### Checklist de revisión

- [ ] ¿La IA metió `!important` para "arreglar" una propiedad que no se aplicaba?
- [ ] ¿Usa selectores de ID (`#header .btn`) o anidaciones de 4+ niveles?
- [ ] ¿Mezcla reglas sin `@layer` con `@layer utilities`, impidiendo que las utilidades sobreescriban componentes?
- [ ] ¿Duplica selectores complejos en vez de usar `@layer` o `:where()`?

---

## Grid y subgrid

Referencia: https://codebase.elmerjacobo.dev/css/layout/grid-y-subgrid/

### Buenas prácticas

- Usa **Grid** para la estructura de página, dashboards y cuadrículas de tarjetas; usa **Flexbox** para barras y alineaciones en un eje.
- Usa `minmax(0, 1fr)` en columnas fluidas que puedan alojar bloques de código, tablas o URLs largas.
- Envuelve el mínimo de `minmax()` con `min(18rem, 100%)` dentro de `repeat(auto-fit, ...)` para evitar scroll horizontal en móviles muy estrechos.
- Usa `subgrid` para alinear encabezados, contenidos y pies entre tarjetas hermanas en lugar de fijar `min-height` a ojo.
- Usa `auto-fit` cuando quieras que las columnas existentes se estiren para llenar la fila; usa `auto-fill` cuando quieras conservar columnas vacías y mantener el ancho uniforme.

### Seguridad y rendimiento

- Al igual que `order` en Flexbox, recolocar elementos con `grid-row`/`grid-column` en un orden distinto al del HTML desconecta el orden visual del orden de tabulación y lectura en lectores de pantalla.
- Evita usar `grid-template-rows` con miles de filas explícitas o animar `grid-template-columns` de forma continua en listas largas: fuerza recalcular el layout en cada frame.

### Checklist de revisión

- [ ] ¿Usa `1fr` sin `minmax(0, 1fr)` en una columna principal que contiene código o tablas?
- [ ] ¿Usa `repeat(auto-fit, minmax(300px, 1fr))` sin `min(300px, 100%)`, causando overflow horizontal en móvil?
- [ ] ¿Fija `min-height` arbitrarios en tarjetas para alinear botones donde bastaría `subgrid`?
- [ ] ¿Escribe 4 media queries manuales para cambiar de 1 → 2 → 3 → 4 columnas cuando `auto-fit` lo resuelve en una línea?

---

## Selectores modernos y nesting

Referencia: https://codebase.elmerjacobo.dev/css/moderno/selectores-modernos-y-nesting/

### Buenas prácticas

- Usa `:has()` para adaptar contenedores al estado o presencia de sus hijos (formularios, tarjetas con/sin imagen, cabeceras con menús abiertos) en lugar de sincronizar clases con JavaScript.
- Limita el **CSS Nesting nativo a máximo 2–3 niveles** (principalmente estados `&:hover`, `&:focus-visible`, `@media` y `@container`): anidar más profundo acopla el CSS a la estructura HTML y dispara la especificidad.
- Usa atributos de estado semánticos (`[aria-expanded="true"]`, `[aria-current="page"]`, `[data-state="open"]`) en lugar de clases arbitrarias `.is-open` que duplican accesibilidad y estilo.
- Prefiere `:user-invalid` frente a `:invalid` para no pintar formularios en rojo en cuanto carga la página.
- Usa `accent-color` para teñir checkboxes, radios y sliders nativos con el color de tu marca sin reescribirlos desde cero.

### Seguridad y rendimiento

- `:has()` es muy rápido en navegadores modernos, pero aplicarlo en `:root` o `body` combinado con selectores muy amplios (`*`) obliga a reevaluar subárboles grandes en cada mutación del DOM o `hover`. Acótalo siempre al componente más cercano.
- Recuerda que `&` en CSS Nesting adopta la especificidad más alta del selector padre (como `:is()`): si el padre tiene `#id, .clase`, toda la regla anidada hereda especificidad de ID.

### Checklist de revisión

- [ ] ¿Anida CSS 4+ niveles replicando toda la jerarquía HTML (`div > ul > li > a`)?
- [ ] ¿Usa JavaScript para añadir clases `.has-error` o `.has-image` donde `:has()` lo resuelve nativamente?
- [ ] ¿Usa `:invalid` (marcando errores antes de escribir) en lugar de `:user-invalid`?
- [ ] ¿Aplica un `:has()` global en `body` o `:root` sobre eventos frecuentes como `:hover`?

---

## Animaciones y rendimiento visual

Referencia: https://codebase.elmerjacobo.dev/css/moderno/animaciones-y-rendimiento/

### Buenas prácticas

- Anima siempre `transform` y `opacity`; evita animar `top`, `left`, `width`, `height`, `margin` o `padding`.
- Lista explícitamente las propiedades en `transition` (`transition: transform 150ms ease, opacity 150ms ease`); nunca uses `transition: all`.
- Mantén las micro-interacciones de UI cortas (`120ms`–`250ms`): animaciones lentas hacen que la app se sienta pesada.
- Usa `content-visibility: auto` acompañado de `contain-intrinsic-size` en listas largas de elementos pesados fuera del viewport.
- Respeta siempre `@media (prefers-reduced-motion: reduce)` eliminando o reduciendo desplazamientos y animaciones continuas.

### Seguridad y rendimiento

- Abusar de `will-change` o `backdrop-filter: blur(...)` en decenas de tarjetas simultáneas dispara el consumo de memoria GPU y calienta móviles de gama media.
- Las animaciones que cambian el tamaño o posición de elementos en el flujo normal generan **CLS** (Cumulative Layout Shift) y penalizan Core Web Vitals.

### Checklist de revisión

- [ ] ¿Usa `transition: all` en lugar de enumerar solo las propiedades necesarias?
- [ ] ¿Anima `top`/`left`/`margin`/`width`/`height` en lugar de `transform`?
- [ ] ¿Pone `will-change: transform` de forma permanente en clases genéricas o listas de tarjetas?
- [ ] ¿Falta el manejo de `@media (prefers-reduced-motion: reduce)` en animaciones o transiciones notables?

---

## Posicionamiento y stacking context

Referencia: https://codebase.elmerjacobo.dev/css/fundamentos/posicionamiento-y-stacking-context/

### Buenas prácticas

- Define una **escala pequeña y nombrada** de `z-index` en tokens (`10`, `20`, `30`, `40`); nunca inventes números mágicos (`9999`, `999999`).
- Usa `overflow: clip` en ancestros cuando solo quieres recortar desbordamiento horizontal sin romper `position: sticky`.
- Usa `isolation: isolate` en componentes con capas internas (`z-index: -1` o badges superpuestos) para que sus índices no se mezclen con el resto de la página.
- Usa `<dialog>` (`showModal()`) y la API `popover` para modales, menús y tooltips flotantes: el navegador gestiona el _top layer_, el foco y el cierre con `Escape`.
- Prefiere `inset` / `inset-block-start` en lugar de repetir `top: 0; right: 0; bottom: 0; left: 0;`.

### Seguridad y rendimiento

- `position: fixed` dentro de un ancestro con `transform`, `filter` o `perspective` **deja de fijarse al viewport** y pasa a posicionarse respecto a ese ancestro.
- En modales construidos con `div` + `fixed` + `z-index` es fácil olvidar atrapar el foco o bloquear el fondo (`inert`); `<dialog>.showModal()` resuelve foco, _top layer_ y accesibilidad de serie.

### Checklist de revisión

- [ ] ¿Aparecen `z-index: 9999` o números arbitrarios en lugar de una escala de tokens o `<dialog>`/`popover`?
- [ ] ¿Hay un `overflow: hidden` en un contenedor padre rompiendo un `position: sticky` hijo?
- [ ] ¿Coloca un elemento `position: fixed` dentro de un padre con `transform` o `filter`?
- [ ] ¿Escribe `top: 0; right: 0; bottom: 0; left: 0;` donde basta `inset: 0;`?

---

## Responsive y Container Queries

Referencia: https://codebase.elmerjacobo.dev/css/layout/responsive-y-container-queries/

### Buenas prácticas

- Escribe estilos **mobile-first** (`@media (width >= ...)`): la base es el caso más simple y solo añades complejidad al haber más espacio.
- Usa **`@media`** para el esqueleto global de la página (sidebar, columnas principales) y **`@container`** para componentes reutilizables (tarjetas, widgets, tablas).
- Define breakpoints según **dónde se rompe el contenido** (y en `rem`), nunca por modelos concretos de teléfonos (`375px`, `414px`).
- En `clamp()` para `font-size`, combina siempre `rem` con `vw`/`cqi` (`1.2rem + 2.5vw`) y nunca pongas solo `vw` puro (`5vw`), porque impide que el usuario haga zoom al texto.
- Evita `container-type: size` (que exige altura explícita y suele colapsar la altura a `0`); usa `container-type: inline-size`.

### Seguridad y rendimiento

- Los `@container` queries no pueden consultar el propio elemento que declara `container-type`; siempre envuelve o aplica la regla a un hijo para evitar bucles de layout.
- Evita duplicar árboles enteros de HTML (`display: none` en móvil y otro bloque para escritorio): duplica DOM, memoria, peso HTML y enlaces para lectores de pantalla y SEO. Adapta un solo marcado con CSS Grid/Flexbox.

### Checklist de revisión

- [ ] ¿Usa `@media (max-width: ...)` desktop-first con breakpoints mágicos de dispositivos en vez de mobile-first en `rem`?
- [ ] ¿Duplica componentes en el DOM ocultando uno con `display: none` en lugar de reordenar el layout con CSS?
- [ ] ¿Usa `font-size: 4vw` sin `rem` ni `clamp()`, rompiendo el zoom de accesibilidad?
- [ ] ¿Pone `container-type: size` donde corresponde `inline-size`?

---

## Accesibilidad visual y tipografía

Referencia: https://codebase.elmerjacobo.dev/css/moderno/accesibilidad-y-tipografia/

### Buenas prácticas

- **Nunca elimines el foco** (`outline: none` / `outline: 0`) sin proporcionar un indicador visible equivalente con `:focus-visible`.
- Garantiza contraste **WCAG AA** como mínimo: **4.5:1** en texto normal, **3:1** en texto grande (≥ 18pt / 14pt negrita) y en bordes de inputs/iconos interactivos.
- Limita los bloques de texto corrido a **`60ch`–`70ch`** con `line-height` entre `1.5` y `1.7` (sin unidad, para que escale con el tamaño de fuente).
- Usa `text-wrap: balance` en títulos cortos (`h1`–`h3`) para evitar líneas huérfanas, y `font-variant-numeric: tabular-nums` en tablas, precios y contadores.
- Asegura un área clicable/táctil mínima de **`44px × 44px`** (`2.75rem`) en botones e iconos interactivos en móvil (al menos `24px × 24px` WCAG AA en escritorio denso).
- Incluye una regla global para `@media (prefers-reduced-motion: reduce)`.

### Seguridad y rendimiento

- Evita `text-wrap: balance` en párrafos largos (más de 6 líneas): el navegador limita su efecto y añade coste de cálculo tipográfico; resérvalo para encabezados y subtítulos cortos (`text-wrap: pretty` para párrafos).
- Usa `font-display: swap` (o `optional`) en `@font-face` para evitar texto invisible (FOIT) mientras descargan fuentes web, y evita cargar pesos de fuente que no usas.

### Checklist de revisión

- [ ] ¿Aparece `outline: none` o `outline: 0` sin un reemplazo claro con `:focus-visible`?
- [ ] ¿Hay texto secundario o placeholders con contraste inferior a 4.5:1 (por ejemplo gris claro sobre blanco)?
- [ ] ¿Los botones de solo icono tienen un área táctil menor a `44px × 44px` en móvil o carecen de texto accesible (`aria-label` / `.sr-only`)?
- [ ] ¿Se fija `line-height` en `px` o `user-scalable=no` en el viewport bloqueando el zoom?
- [ ] ¿Falta `@media (prefers-reduced-motion: reduce)` cuando el proyecto incluye animaciones?
