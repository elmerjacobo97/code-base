---
title: Custom Properties, tokens y temas
description: Variables CSS en cascada, tokens semánticos frente a escalas raw, oklch(), color-mix(), color-scheme y light-dark().
level: intermedio
tags: [custom-properties, tokens, dark-mode, oklch, color-mix, light-dark]
updatedOn: 2026-12-18
order: 1
---

## Qué es

Las **Custom Properties** (`--nombre`) son variables nativas de CSS que participan en la cascada y se resuelven en **runtime** en el navegador (a diferencia de las variables de Sass). Permiten separar la **paleta cruda** de los **tokens semánticos** (`--color-surface`, `--color-text`) para cambiar temas, estados o variantes sin duplicar reglas.

## Cómo funciona

Los componentes consumen únicamente **tokens semánticos**; al cambiar de tema (`[data-theme="light"]` o `color-scheme`), solo reasignas el mapeo semántico en `:root` y toda la interfaz se actualiza al instante.

```mermaid
flowchart LR
  R["Escala raw<br/>--ink-950, --bone-100"]:::info --> S["Tokens semánticos<br/>--color-bg, --color-text"]:::ok
  S --> C["Componentes<br/>.card, .button, .badge"]
  T["Tema / color-scheme"] -. "Reasigna solo la capa semántica" .-> S
```

Además, `color-scheme: light dark` indica al navegador que adapte controles nativos (scrollbars, inputs, selects) y habilita la función `light-dark(valorClaro, valorOscuro)`.

## Uso correcto

Arquitectura de dos capas (primitivos → semánticos) con `oklch()` y `color-mix()` para estados _hover_ y superficies tintadas sin inventar colores nuevos a mano:

```css
:root {
	color-scheme: dark light;

	/* Raw palette */
	--ink-950: oklch(0.14 0.004 95);
	--ink-900: oklch(0.19 0.005 95);
	--bone-100: oklch(0.95 0.01 95);
	--green-500: oklch(0.68 0.16 150);

	/* Semantic tokens */
	--color-bg: var(--ink-950);
	--color-surface: var(--ink-900);
	--color-text: var(--bone-100);
	--color-success: var(--green-500);
	--color-success-soft: color-mix(in oklch, var(--color-success) 14%, transparent);
}

[data-theme='light'] {
	color-scheme: light;
	--color-bg: var(--bone-100);
	--color-surface: oklch(0.99 0.003 95);
	--color-text: var(--ink-950);
}
```

## Ejemplo real

Usar `light-dark()` para un botón de tema automático y `color-mix()` para derivar un estado `:hover` consistente en cualquier paleta:

```css
:root {
	color-scheme: light dark;
	--color-surface: light-dark(#ffffff, #141413);
	--color-text: light-dark(#141413, #f3f1ea);
	--color-border: color-mix(in oklch, var(--color-text) 14%, transparent);
}

.button {
	background: var(--color-surface);
	color: var(--color-text);
	border: 1px solid var(--color-border);
}

.button:hover {
	background: color-mix(in oklch, var(--color-surface) 88%, var(--color-text));
}
```

## Buenas prácticas

- Mantén dos capas de tokens: **paleta base** en `:root` y **tokens semánticos** (`--color-bg`, `--color-surface`, `--color-text`, `--color-danger`) que son los únicos que consumen los componentes.
- Declara siempre `color-scheme` en `:root` (y en el selector del tema activo) para que scrollbars, checkboxes, inputs y autofill respeten el modo oscuro/claro.
- Usa `oklch()` para escalas de color perceptualmente uniformes y `color-mix(in oklch, ...)` para derivar transparencias, bordes y estados `hover`/`active`.
- Proporciona valores de fallback en `var(--token, fallback)` solo cuando una variable sea opcional de un componente (por ejemplo `--card-padding`), no para ocultar tokens rotos del sistema de diseño.
- Si el usuario puede alternar tema manualmente, aplica el atributo de tema con un script bloqueante mínimo en `<head>` antes del primer pintado para evitar el parpadeo blanco (FOUC).

## Errores comunes

```css
/* Bad: components reference raw hex/palette values directly and break in dark/light mode */
.alert {
	background: #1a1a18;
	color: #f5f5f0;
	border: 1px solid #333330;
}

/* Good: components consume semantic tokens only */
.alert {
	background: var(--color-surface);
	color: var(--color-text);
	border: 1px solid var(--color-border);
}
```

```css
/* Bad: duplicating every component selector for dark mode */
.card {
	background: #fff;
}
[data-theme='dark'] .card {
	background: #141413;
}

/* Good: switch the semantic token once at the theme boundary */
.card {
	background: var(--color-surface);
}
```

## Seguridad y rendimiento

- Cambiar una Custom Property en `:root` dispara recálculo de estilos en todos los descendientes que la hereden; para valores que cambian en cada frame (como coordenadas del ratón), asígnalos en el contenedor más específico posible, nunca en `:root`.
- Nunca interpoles entrada de usuario sin validar dentro de atributos `style="--bg: ..."` (riesgo de CSS injection / exfiltración vía `url(...)`).

## Al revisar código de IA

- [ ] ¿Los componentes usan valores hexadecimales o escalas crudas (`--gray-800`, `#1f2937`) en lugar de tokens semánticos (`--color-surface`)?
- [ ] ¿Falta `color-scheme` en un sitio con tema oscuro, dejando scrollbars o inputs nativos en blanco?
- [ ] ¿Duplica reglas `[data-theme="dark"] .componente` por toda la hoja en lugar de reasignar variables semánticas?
- [ ] ¿Actualiza variables CSS en `:root` en eventos de `mousemove` o `scroll` en lugar de acotarlas al elemento local?

## Referencias

- [MDN: Using CSS custom properties](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_cascading_variables/Using_CSS_custom_properties)
- [MDN: light-dark()](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/light-dark)
- [MDN: color-mix()](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/color-mix)
