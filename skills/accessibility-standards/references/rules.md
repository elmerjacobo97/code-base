# Code Base — Reglas de Accesibilidad

> Estándares, riesgos y checklists destilados automáticamente desde `src/content/notes/accesibilidad/`.
> Manual completo para humanos: https://codebase.elmerjacobo.dev/accesibilidad/

---

## Auditoría y pruebas

Referencia: https://codebase.elmerjacobo.dev/accesibilidad/calidad/auditoria-y-pruebas/

### Buenas prácticas

- **Automatiza lo automatizable** (lint y axe en CI) y **no te fíes solo de eso**.
- **Prueba solo con teclado** cada flujo nuevo antes de integrarlo.
- **Prueba con un lector de pantalla real** al menos los flujos críticos (registro, pago, formulario principal).
- **Usa las herramientas de accesibilidad del navegador** (árbol de accesibilidad en DevTools) para ver el nombre y el rol que recibe una asistiva.
- **Incluye accesibilidad en la definición de "terminado"** de cada tarea o spec: criterios de aceptación como "se puede completar solo con teclado".
- **Prueba con personas** con discapacidad cuando sea posible; revela lo que ninguna herramienta ve.

### Seguridad y rendimiento

- Lighthouse en el navegador mide una sola página en un estado concreto: revisa también estados (errores, modales abiertos, menús desplegados).
- Las pruebas con lectores de pantalla difieren entre combinaciones de navegador y lector; usa pares estándar.
- No subas capturas o grabaciones de pruebas con datos reales de usuarios.

### Checklist de revisión

- [ ] ¿Existen reglas de `jsx-a11y` activas y el CI las ejecuta?
- [ ] ¿Los tests usan consultas por rol y etiqueta?
- [ ] ¿El cambio se probó con teclado, zoom y al menos un lector de pantalla?
- [ ] ¿Los criterios de aceptación incluyen accesibilidad?
- [ ] ¿Se revisaron los estados que Lighthouse no ve (errores, modales, estados vacíos)?

---

## Color, contraste y movimiento

Referencia: https://codebase.elmerjacobo.dev/accesibilidad/diseno/color-contraste-y-movimiento/

### Buenas prácticas

- **Comprueba el contraste en el diseño**, no al final; incluye `placeholder`, estados hover, foco y deshabilitado cuando transmiten información.
- **Dos canales para todo estado**: color + texto, ícono, forma o patrón. Los enlaces dentro de texto deben distinguirse más que por el color.
- **Define objetivos de al menos 24 px** con `min-block-size`/`padding` (no con `height` fijo) y mayores con `pointer: coarse`.
- **Usa unidades relativas** (`rem`, `em`) para texto y permite zoom; no deshabilites el escalado del viewport.
- **Respeta `prefers-reduced-motion`**, y deja una versión estática por defecto cuando el movimiento no aporta información.
- **Ofrece un botón de pausa** para cualquier movimiento automático de más de 5 s; `prefers-reduced-motion` no lo sustituye.
- **Soporta modo oscuro y alto contraste**: `prefers-color-scheme`, `prefers-contrast` y `forced-colors` (en ese modo las sombras y fondos degradados desaparecen: no los uses para transmitir bordes o estados).
- **Al desactivar una animación, el elemento queda en su estado final**, no oculto a `opacity: 0`.

### Seguridad y rendimiento

- Las animaciones que parpadean más de tres veces por segundo pueden provocar convulsiones: no las uses, **aunque el usuario no haya pedido reducir el movimiento**.
- Anima `transform` y `opacity` (compositor) en lugar de propiedades que fuerzan layout; mejora el rendimiento y reduce el mareo.
- `forced-color-adjust: none` solo donde el color sea información esencial (un selector de color), no por estética.

### Checklist de revisión

- [ ] ¿Hay grises claros (`text-gray-400`, `#aaa`) sobre fondo blanco o textos pequeños con poco contraste?
- [ ] ¿Algún estado (error, éxito, activo) se comunica **solo** con color?
- [ ] ¿Los botones e íconos clicables miden al menos 24×24 px?
- [ ] ¿Las animaciones automáticas respetan `prefers-reduced-motion` y tienen pausa si duran más de 5 s?
- [ ] ¿El viewport o el CSS impiden hacer zoom?

---

## Principios y WCAG 2.2

Referencia: https://codebase.elmerjacobo.dev/accesibilidad/fundamentos/principios-y-wcag/

### Buenas prácticas

- **Apunta a WCAG 2.2 nivel AA** como objetivo por defecto; el W3C recomienda adoptar 2.2 como objetivo de conformidad.
- **Accesibilidad desde el diseño**, no al final: arreglar contraste y estructura después cuesta mucho más.
- **Usa HTML nativo primero.** Resuelve por sí solo muchos criterios de nivel A.
- **Prueba con personas reales** cuando puedas; ningún checklist lo sustituye.
- **Trata WCAG como el suelo, no el techo.** Cumplir un criterio no garantiza que algo sea usable.

### Seguridad y rendimiento

- Muchas normativas y contratos referencian WCAG; el nivel exigido es una decisión de política. Confirma qué aplica a tu cliente o país.
- La accesibilidad mejora el SEO y la usabilidad general: encabezados claros, texto alternativo y títulos únicos benefician a todos.
- Las animaciones y el contenido móvil sin control pueden causar mareo o convulsiones: respeta las preferencias del usuario.

### Checklist de revisión

- [ ] ¿La interfaz se puede completar **solo con teclado**?
- [ ] ¿El texto y los componentes de UI cumplen contraste (4.5:1 y 3:1)?
- [ ] ¿Los objetivos táctiles o de clic miden al menos 24×24 px (idealmente más en móvil)?
- [ ] ¿Hay acciones que solo se pueden hacer arrastrando?
- [ ] ¿El proceso pide al usuario repetir datos o recordar contraseñas sin permitir pegar o gestor de contraseñas?

---

## Teclado y foco

Referencia: https://codebase.elmerjacobo.dev/accesibilidad/interaccion/teclado-y-foco/

### Buenas prácticas

- **Todo lo que se hace con ratón se hace con teclado**: Tab, Shift+Tab, Enter, Espacio, flechas y Esc.
- **Usa elementos nativos**: ya traen foco y teclado. Solo en controles sin equivalente nativo añade `role`, `tabindex` y manejadores.
- **Foco siempre visible** con `:focus-visible` y contraste de al menos 3:1; si quitas el `outline`, pon uno propio.
- **Orden lógico**: DOM igual al orden de lectura; nunca `tabindex` positivo.
- **Gestiona el foco en cambios dinámicos**: al abrir un diálogo, entra; al cerrarlo, vuelve al disparador; al borrar un elemento, lleva el foco a un lugar lógico.
- **El foco no queda tapado** por cabeceras fijas ni banners (criterio 2.4.11 de WCAG 2.2).
- **Sin trampas de foco**: el usuario siempre puede salir con el teclado.

### Seguridad y rendimiento

- `touch-action: none` desactiva el desplazamiento: limítalo al eje que necesites (`pan-y`/`pan-x`).
- Un cambio de foco **no** debe disparar acciones destructivas ni enviar formularios (criterios 3.2.1 y 3.2.2).
- Las cabeceras `sticky` altas tapan el foco al tabular: usa `scroll-padding-top` en el contenedor que se desplaza.

### Checklist de revisión

- [ ] ¿Puedo recorrer toda la pantalla con Tab y activar cada control con Enter o Espacio?
- [ ] ¿Hay `outline: none` o `outline: 0` sin un indicador de reemplazo?
- [ ] ¿Hay `onClick` en elementos no enfocables (`div`, `span`, `li`)?
- [ ] ¿Hay `tabIndex` positivo o `tabIndex={0}` en elementos no interactivos?
- [ ] ¿Tras abrir o cerrar un diálogo, o cambiar de vista, el foco queda en un lugar lógico?

---

## Formularios y errores

Referencia: https://codebase.elmerjacobo.dev/accesibilidad/interaccion/formularios-y-errores/

### Buenas prácticas

- **Una etiqueta visible por campo**, siempre asociada con `for`/`id` (o `useId` en React). El `placeholder` es solo una pista de ejemplo.
- **Ayuda con `aria-describedby`**, y no metas instrucciones largas en la etiqueta.
- **Errores en texto claro**, junto al campo, que digan qué pasó y cómo corregirlo. Nunca solo color, ícono o borde rojo.
- **Valida al salir del campo o al enviar**, no en cada tecla; limpia el error en cuanto se corrige.
- **Mueve el foco** al resumen de errores (o al primer campo inválido) tras un envío fallido.
- **No borres la entrada** al mostrar errores y no pidas lo mismo dos veces en el mismo proceso (3.3.7).
- **Previene errores graves**: en pagos, borrados y datos importantes, ofrece revisar, confirmar o deshacer.
- **Usa `autocomplete` correcto** y permite **pegar** en campos de contraseña o código.
- **Valida siempre también en el servidor**; la validación del navegador es solo experiencia de usuario.

### Seguridad y rendimiento

- Bloquear el pegado o el autocompletado en contraseñas y códigos **perjudica a la seguridad y a la accesibilidad**.
- Los mensajes de error no deben revelar si un usuario existe ("este correo no está registrado" en el login).
- La validación del cliente se puede saltar: valida y autoriza siempre en el servidor.

### Checklist de revisión

- [ ] ¿Cada `input` tiene un `<label>` asociado (no solo `placeholder` o `aria-label`)?
- [ ] ¿Los errores son texto, están junto al campo y enlazados con `aria-describedby`?
- [ ] ¿Tras un envío fallido el foco va al resumen o al primer error, sin borrar lo escrito?
- [ ] ¿Se usa `autoComplete` y se permite pegar?
- [ ] ¿Las acciones destructivas o de pago piden confirmación o permiten deshacer?

---

## HTML semántico y estructura

Referencia: https://codebase.elmerjacobo.dev/accesibilidad/fundamentos/html-semantico-y-estructura/

### Buenas prácticas

- **Elige el elemento por lo que es**: `button` para acciones, `a href` para navegar, `input`/`select`/`textarea` para datos.
- **Un `<main>` por página** y landmarks (`header`, `nav`, `aside`, `footer`); si hay varios `nav`, nómbralos con `aria-label`.
- **Encabezados en orden**: un `<h1>`, sin saltar niveles (`h1` → `h4`). Nunca uses `div` con estilo de título.
- **Listas para contenido repetido, tablas para datos** (con `caption`, `th` y `scope`); nunca tablas para maquetar.
- **Texto de enlace con sentido** ("Ver factura 1024"), no "Haz clic aquí"; si dos enlaces van a destinos distintos, que no se llamen igual.
- **`lang` en `<html>`** y `lang` en fragmentos de otro idioma; **`<title>` único** por página y actualizado en las SPA al cambiar de vista.
- **Skip link** antes de la navegación repetida.

### Seguridad y rendimiento

- Los textos ocultos solo para lectores de pantalla (`.visually-hidden`) deben ser el **último recurso**: si el contenido importa, que sea visible para todos.
- Un `<title>` vacío o repetido en todas las páginas perjudica a lectores de pantalla y SEO.
- Evita `alt` con palabras clave de SEO: describe la imagen para una persona.

### Checklist de revisión

- [ ] ¿Hay `div`/`span` con `onClick` donde corresponde `button` o `a`?
- [ ] ¿Hay botones o enlaces **sin texto ni nombre accesible** (solo ícono)?
- [ ] ¿Todas las `<img>` tienen `alt` (vacío si es decorativa)?
- [ ] ¿Hay un único `h1` y los niveles de encabezado no se saltan?
- [ ] ¿Está `lang` en `<html>` y cada página tiene `<title>` propio?

---

## UX para usuarios no técnicos

Referencia: https://codebase.elmerjacobo.dev/accesibilidad/diseno/ux-para-usuarios-no-tecnicos/

### Buenas prácticas

- **Lenguaje claro**: palabras comunes, frases cortas, una idea por frase, lo importante primero; explica el vocabulario técnico o evítalo.
- **Dile siempre dónde está y qué pasó**: títulos descriptivos, pasos numerados, confirmación visible tras cada acción.
- **Retroalimentación inmediata** a cada acción (guardado, error, carga) en un lugar y con un estilo consistentes.
- **Previene antes de corregir**: valores por defecto razonables, formatos de ejemplo, restricciones visibles, confirmación en acciones irreversibles.
- **Errores que se pueden reparar**: di qué falló, por qué y cómo arreglarlo; **no borres lo que el usuario escribió**.
- **Siempre una salida**: botón Volver, Cancelar y Deshacer; no atrapes al usuario en un flujo.
- **No dependas de la memoria**: cada paso muestra lo que necesita del anterior; evita pedir datos que ya diste.
- **Sin prisa artificial**: evita cuentas atrás y sesiones que caducan sin aviso; permite guardar el avance.
- **Consistencia**: lo mismo se llama igual y se ve igual en toda la aplicación; sigue las convenciones de la plataforma.
- **Menos es más**: quita lo irrelevante; una pantalla, una tarea principal.

### Seguridad y rendimiento

- Un mensaje demasiado claro puede revelar datos: en el inicio de sesión no digas si fue el correo o la contraseña lo que falló.
- Los dark patterns (opciones engañosas, botones de cancelar escondidos) son un fallo de accesibilidad **y** ético; evítalos.
- La claridad también es rendimiento: menos pasos y menos errores significan menos abandono.

### Checklist de revisión

- [ ] ¿Los mensajes de error explican **qué pasó y cómo arreglarlo** (no "Error" o un código)?
- [ ] ¿Hay botones genéricos ("Aceptar", "OK") o solo íconos sin texto?
- [ ] ¿Los estados vacíos, de carga y de éxito están diseñados?
- [ ] ¿Las acciones destructivas piden confirmación o permiten deshacer?
- [ ] ¿El texto usa jerga interna o términos técnicos que un cliente no entendería?

---

## ARIA y nombres accesibles

Referencia: https://codebase.elmerjacobo.dev/accesibilidad/fundamentos/aria-y-nombres-accesibles/

### Buenas prácticas

- **HTML nativo antes que ARIA**: `<button>` en vez de `<div role="button">`, `required` en vez de `aria-required` redundante.
- **`aria-labelledby` si ya hay texto visible**; `aria-label` solo si no lo hay.
- **No incluyas el rol en el nombre** ("Cerrar botón"): el lector ya dice "botón".
- **Comunica estado** con `aria-expanded`, `aria-pressed`, `aria-current`, `aria-invalid` cuando el HTML no lo expresa.
- **Decorativo oculto, informativo nombrado**: ícono decorativo con `aria-hidden="true"`; SVG informativo con `role="img"` y `<title>` o `aria-label`.
- **`disabled` vs `aria-disabled`**: `disabled` saca el control del orden de tabulación; `aria-disabled="true"` lo mantiene enfocable (y tú debes bloquear la acción).

### Seguridad y rendimiento

- WebAIM encontró que las páginas **con** ARIA tenían más errores de media (59.1 frente a 42) que las que no lo usaban. No prueba causalidad, pero sí que el ARIA mal puesto es muy común.
- `aria-label` **no se traduce solo**: si tu sitio es multilingüe, tradúcelo como cualquier otro texto.
- Un nombre accesible repetido para acciones distintas (varios "Editar") es un fallo del criterio 4.1.2.

### Checklist de revisión

- [ ] ¿Hay `role="button"` en un `div`? Debería ser `<button>`.
- [ ] ¿Todo botón o enlace de solo ícono tiene `aria-label` (y el ícono `aria-hidden`)?
- [ ] ¿Hay `aria-label` que **sustituye** un texto visible distinto del que se ve?
- [ ] ¿Hay `aria-hidden="true"` sobre algo enfocable o que contiene enfocables?
- [ ] ¿Hay ARIA redundante (`role="navigation"` en `<nav>`, `aria-required` con `required`)?

---

## Diálogos y anuncios dinámicos

Referencia: https://codebase.elmerjacobo.dev/accesibilidad/interaccion/dialogos-y-anuncios/

### Buenas prácticas

- **Usa `<dialog>` con `showModal()`** para modales; evita reconstruir la trampa de foco a mano.
- **Nombra el diálogo** con `aria-labelledby` apuntando a su título visible, y ofrece un botón visible de cerrar o cancelar.
- **Foco inicial prudente**: en acciones destructivas, enfoca el botón menos peligroso (`autofocus` en "Cancelar").
- **Al cerrar, el foco vuelve al botón que lo abrió**; compruébalo con el teclado.
- **`polite` por defecto**; `assertive`/`role="alert"` solo para lo crítico (pérdida de datos, sesión, fallo de red).
- **No anuncies estados intermedios** como "Cargando..." en bucle; para progreso usa `<progress>` o `role="progressbar"`.
- **Debounce** las regiones que cambian muchas veces por segundo (por ejemplo, el contador de resultados al teclear).
- **Cuando el foco se mueve a un diálogo, no es un "status message"**: el cambio de contexto ya lo anuncia.

### Seguridad y rendimiento

- Un `assertive` abusivo hace inutilizable la página para un lector de pantalla: es el equivalente de gritar.
- Comprueba `dialog.open` antes de llamar a `showModal()` (llamarlo sobre un diálogo ya abierto de forma no modal lanza un error) y asegúrate de que el elemento está en el DOM.
- Las regiones vivas dentro de contenido `inert` no se anuncian: coordina los mensajes con el estado del diálogo.

### Checklist de revisión

- [ ] ¿Los modales usan `<dialog>`/`showModal()` o implementan foco, Esc e `inert` correctamente?
- [ ] ¿El foco vuelve al disparador al cerrar?
- [ ] ¿Las regiones `role="status"` ya están en el DOM antes de cambiar su texto?
- [ ] ¿Se usa `role="alert"` para cosas que no son críticas?
- [ ] ¿Hay "Cargando..." anunciándose en bucle?
