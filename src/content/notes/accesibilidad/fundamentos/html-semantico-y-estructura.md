---
title: HTML semántico y estructura
description: Cómo usar el elemento correcto, landmarks, encabezados, listas, tablas, imágenes y metadatos para que la página sea navegable sin ratón ni vista.
level: fundamento
tags: [html-semantico, landmarks, encabezados, alt, lang]
updatedOn: 2026-12-21
order: 2
---

## Qué es

El **HTML semántico** usa el elemento que describe lo que algo *es* (`button`, `nav`, `h2`, `label`) en lugar de `div` y `span` genéricos. El navegador y los lectores de pantalla deducen de ahí el **rol**, el **nombre** y el **comportamiento** (foco, teclado) sin que escribas nada más.

## Cómo funciona

```mermaid
flowchart LR
  A["Elemento nativo"] --> B["Árbol de accesibilidad"]
  B --> C["Lector de pantalla: rol, nombre, estado"]
  A --> D["Teclado: foco y activación gratis"]
```

- Un lector de pantalla no ve el diseño: recorre el **árbol de accesibilidad**. Los landmarks y encabezados son sus "atajos" para saltar por la página.
- `<button>` ya es focusable, responde a Enter y Espacio y anuncia "botón". Un `<div onClick>` no hace nada de eso.
- `<img>` sin `alt` hace que algunos lectores lean el nombre del archivo.

## Uso correcto

Estructura base de una página:

```html
<html lang="es">
<head>
	<title>Facturas | Mi App</title>
</head>
<body>
	<a href="#contenido" class="skip-link">Saltar al contenido</a>
	<header>
		<nav aria-label="Principal">
			<ul>
				<li><a href="/">Inicio</a></li>
				<li><a href="/facturas" aria-current="page">Facturas</a></li>
			</ul>
		</nav>
	</header>
	<main id="contenido">
		<h1>Facturas</h1>
		<section>
			<h2>Pendientes</h2>
		</section>
	</main>
	<footer>...</footer>
</body>
</html>
```

Texto alternativo según el caso (árbol de decisión del W3C):

```html
<!-- Decorative: empty alt, the screen reader skips it -->
<img src="divider.svg" alt="">

<!-- Functional: describe the action, not the picture -->
<a href="/buscar"><img src="lupa.svg" alt="Buscar"></a>

<!-- Informative -->
<img src="grafico-ventas.png" alt="Las ventas crecieron un 20 % en el tercer trimestre">
```

## Ejemplo real

Un botón de solo ícono, como suele generarlo la IA, y su versión correcta en React:

```tsx
// Bad: no accessible name, not focusable, no keyboard activation
<div className="icon" onClick={onClose}>
	<XIcon />
</div>
```

```tsx
// Good: native button + name for the icon-only control, decorative icon hidden
<button type="button" onClick={onClose} aria-label="Cerrar">
	<XIcon aria-hidden="true" />
</button>
```

## Buenas prácticas

- **Elige el elemento por lo que es**: `button` para acciones, `a href` para navegar, `input`/`select`/`textarea` para datos.
- **Un `<main>` por página** y landmarks (`header`, `nav`, `aside`, `footer`); si hay varios `nav`, nómbralos con `aria-label`.
- **Encabezados en orden**: un `<h1>`, sin saltar niveles (`h1` → `h4`). Nunca uses `div` con estilo de título.
- **Listas para contenido repetido, tablas para datos** (con `caption`, `th` y `scope`); nunca tablas para maquetar.
- **Texto de enlace con sentido** ("Ver factura 1024"), no "Haz clic aquí"; si dos enlaces van a destinos distintos, que no se llamen igual.
- **`lang` en `<html>`** y `lang` en fragmentos de otro idioma; **`<title>` único** por página y actualizado en las SPA al cambiar de vista.
- **Skip link** antes de la navegación repetida.

## Errores comunes

```html
<!-- Bad: fake heading, only looks like a title -->
<div class="titulo-grande">Facturas</div>

<!-- Good -->
<h1>Facturas</h1>
```

```html
<!-- Bad: filename or "image of" as alt -->
<img src="IMG_2034.jpg" alt="imagen de una persona">

<!-- Good -->
<img src="equipo.jpg" alt="El equipo de desarrollo en la oficina">
```

```html
<!-- Bad: empty link (no accessible name) -->
<a href="/perfil"><svg>...</svg></a>

<!-- Good -->
<a href="/perfil"><svg aria-hidden="true">...</svg><span class="visually-hidden">Perfil</span></a>
```

## Seguridad y rendimiento

- Los textos ocultos solo para lectores de pantalla (`.visually-hidden`) deben ser el **último recurso**: si el contenido importa, que sea visible para todos.
- Un `<title>` vacío o repetido en todas las páginas perjudica a lectores de pantalla y SEO.
- Evita `alt` con palabras clave de SEO: describe la imagen para una persona.

## Al revisar código de IA

- [ ] ¿Hay `div`/`span` con `onClick` donde corresponde `button` o `a`?
- [ ] ¿Hay botones o enlaces **sin texto ni nombre accesible** (solo ícono)?
- [ ] ¿Todas las `<img>` tienen `alt` (vacío si es decorativa)?
- [ ] ¿Hay un único `h1` y los niveles de encabezado no se saltan?
- [ ] ¿Está `lang` en `<html>` y cada página tiene `<title>` propio?

## Referencias

- [MDN: HTML y accesibilidad](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Accessibility/HTML)
- [W3C: Árbol de decisión de imágenes](https://www.w3.org/WAI/tutorials/images/decision-tree/)
- [WebAIM Million](https://webaim.org/projects/million/)
