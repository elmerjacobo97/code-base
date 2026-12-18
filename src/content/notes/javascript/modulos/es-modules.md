---
title: Módulos (ES Modules)
description: Cómo funcionan import y export, y en qué se diferencian de CommonJS.
level: fundamento
tags: [modulos, esm, import, export]
updatedOn: 2026-12-18
order: 1
---

## Qué es

Un **módulo** es un archivo con su propio scope que expone lo que quiere con `export` y consume otros módulos con `import`. ES Modules (ESM) es el estándar del lenguaje; CommonJS (`require`) es el sistema antiguo de Node.js.

## Cómo funciona

```mermaid
flowchart LR
  A["main.js<br/>import { formatPrice }"] --> B["format.js<br/>export function formatPrice"]
  A --> C["api.js<br/>export default client"]
  C --> B
```

- Los imports se resuelven **antes** de ejecutar el código (son estáticos), lo que permite el **tree shaking**: el bundler elimina exports que nadie usa.
- Cada módulo se evalúa **una sola vez**; todos los que lo importan comparten la misma instancia.
- Los módulos están siempre en strict mode.

## Uso correcto

```js
// format.js
export function formatPrice(cents, currency = 'EUR') {
	return new Intl.NumberFormat('es-ES', { style: 'currency', currency }).format(cents / 100);
}

// main.js
import { formatPrice } from './format.js';
```

| ESM                            | CommonJS                         |
| ------------------------------ | -------------------------------- |
| `import x from './x.js'`       | `const x = require('./x')`       |
| `export const y = 1`           | `module.exports.y = 1`           |
| Estático, permite tree shaking | Dinámico, se resuelve en runtime |
| `"type": "module"` en Node     | Por defecto en Node              |

## Ejemplo real

Carga diferida de código pesado con `import()` dinámico (devuelve una promesa):

```js
exportButton.addEventListener('click', async () => {
	const { exportToPdf } = await import('./pdf-export.js'); // loaded only when needed
	exportToPdf(report);
});
```

## Buenas prácticas

- Prefiere **named exports**: permiten autocompletado y renombrado seguro. Usa `default` solo si el framework lo exige (p. ej. páginas de Next.js).
- Un módulo, una responsabilidad.
- Evita archivos "barrel" (`index.js` que reexporta todo) en carpetas grandes: dificultan el tree shaking y crean ciclos.

## Errores comunes

```js
// Bad: circular dependency: a.js imports b.js and b.js imports a.js
// one of them sees the other's exports as undefined during initialization

// Good: extract the shared code to a third module
```

```js
// Bad: side effects on import (hard to test, run even if unused)
// analytics.js
initAnalytics();

// Good: export a function and call it explicitly at startup
export function initAnalytics() {
	/* ... */
}
```

## Seguridad y rendimiento

- `import()` dinámico reduce el bundle inicial y mejora el LCP.
- Nunca construyas la ruta de un `import()` con datos del usuario.
- Importa solo lo que usas (`import { debounce } from 'lodash-es'`) para que el tree shaking funcione.

## Al revisar código de IA

- [ ] ¿Mezcla `require` e `import` en el mismo proyecto?
- [ ] ¿Importa librerías enteras para usar una función?
- [ ] ¿Ejecuta lógica al importar el módulo?
- [ ] ¿Introduce dependencias circulares?

## Referencias

- [MDN: Módulos JavaScript](https://developer.mozilla.org/es/docs/Web/JavaScript/Guide/Modules)
- [Node.js: ECMAScript modules](https://nodejs.org/api/esm.html)
