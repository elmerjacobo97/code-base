# HTML semántico y estructura

Referencia: https://codebase.elmerjacobo.dev/accesibilidad/fundamentos/html-semantico-y-estructura/

## Buenas prácticas

- **Elige el elemento por lo que es**: `button` para acciones, `a href` para navegar, `input`/`select`/`textarea` para datos.
- **Un `<main>` por página** y landmarks (`header`, `nav`, `aside`, `footer`); si hay varios `nav`, nómbralos con `aria-label`.
- **Encabezados en orden**: un `<h1>`, sin saltar niveles (`h1` → `h4`). Nunca uses `div` con estilo de título.
- **Listas para contenido repetido, tablas para datos** (con `caption`, `th` y `scope`); nunca tablas para maquetar.
- **Texto de enlace con sentido** ("Ver factura 1024"), no "Haz clic aquí"; si dos enlaces van a destinos distintos, que no se llamen igual.
- **`lang` en `<html>`** y `lang` en fragmentos de otro idioma; **`<title>` único** por página y actualizado en las SPA al cambiar de vista.
- **Skip link** antes de la navegación repetida.

## Seguridad y rendimiento

- Los textos ocultos solo para lectores de pantalla (`.visually-hidden`) deben ser el **último recurso**: si el contenido importa, que sea visible para todos.
- Un `<title>` vacío o repetido en todas las páginas perjudica a lectores de pantalla y SEO.
- Evita `alt` con palabras clave de SEO: describe la imagen para una persona.

## Checklist de revisión

- [ ] ¿Hay `div`/`span` con `onClick` donde corresponde `button` o `a`?
- [ ] ¿Hay botones o enlaces **sin texto ni nombre accesible** (solo ícono)?
- [ ] ¿Todas las `<img>` tienen `alt` (vacío si es decorativa)?
- [ ] ¿Hay un único `h1` y los niveles de encabezado no se saltan?
- [ ] ¿Está `lang` en `<html>` y cada página tiene `<title>` propio?
