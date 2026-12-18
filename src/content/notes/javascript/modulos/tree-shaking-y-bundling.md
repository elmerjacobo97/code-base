---
title: Tree-shaking, barrel files y code splitting
description: Cómo los bundlers eliminan código muerto, por qué los barrel files inflan el bundle y cuándo usar import().
level: intermedio
tags: [modulos, bundling, tree-shaking, rendimiento, code-splitting]
updatedOn: 2026-12-18
order: 2
---

## Qué es

**Tree-shaking** es la eliminación de exports no utilizados al empaquetar una aplicación con ES Modules (Vite, Rollup, esbuild, webpack). **Code splitting** divide el bundle en fragmentos cargados bajo demanda con `import()` dinámico para no enviar al usuario código que todavía no necesita.

## Cómo funciona

El tree-shaking solo funciona porque `import` y `export` en ES Modules son **estáticos**: el bundler construye el grafo de dependencias sin ejecutar el código y descarta lo que nadie importa — siempre que pueda probar que el módulo no tiene **efectos secundarios (side effects)** al importarse.

```mermaid
flowchart TD
  A["app.js importa { formatDate }"] --> B["Grafo estático de ESM"]
  B --> C{"¿Archivo con sideEffects?"}
  C -- "No (puro)" --> D["Incluye solo formatDate"]:::ok
  C -- "Sí / barrel re-exporta todo" --> E["Arrastra módulos no usados al bundle"]:::err
```

Un **barrel file** (`components/index.ts` que re-exporta 40 componentes) obliga al bundler y al editor/test runner a recorrer y evaluar los 40 archivos aunque solo importes uno, y si alguno tiene un efecto secundario global, puede impedir el tree-shaking.

## Uso correcto

Importaciones directas y carga diferida con `import()` para dependencias pesadas (editores, gráficos, PDFs):

```js
// Direct import: bundler only visits this module
import { formatCurrency } from '@/lib/currency';

// Dynamic import: splits heavy charting code into a separate chunk
async function openAnalyticsChart(container, data) {
	const { renderChart } = await import('@/lib/analytics-chart');
	renderChart(container, data);
}
```

## Ejemplo real

Cargar una librería pesada (como resaltado de sintaxis o exportación a PDF) únicamente cuando el usuario hace clic en el botón:

```js
const exportButton = document.querySelector('[data-export-pdf]');

exportButton?.addEventListener('click', async () => {
	exportButton.disabled = true;
	try {
		const { exportInvoicePdf } = await import('@/lib/pdf-exporter');
		await exportInvoicePdf(currentInvoice);
	} finally {
		exportButton.disabled = false;
	}
});
```

En librerías propias, declara `"sideEffects": false` en `package.json` (o una lista exacta como `["*.css"]`) para indicar al bundler que los módulos no utilizados son seguros de descartar.

## Buenas prácticas

- Evita barrel files gigantes (`src/components/index.ts`) en aplicaciones; importa directo desde el archivo concreto (`@/components/Modal`).
- Usa **named exports** (`export function ...`) en librerías de utilidades: permiten importar solo lo necesario y facilitan el tree-shaking.
- Reserva `import()` dinámico para rutas, modales pesados, editores ricos o exportadores que la mayoría de visitas no abren.
- Evita ejecutar lógica con efectos secundarios en el nivel superior de un módulo (registrar listeners, mutar `window`, iniciar timers al importar).

## Errores comunes

```js
// Bad: namespace import or default object prevents dropping unused helpers in many setups
import utils from './utils';
utils.formatDate(now);

// Good: static named import lets the bundler drop every other export
import { formatDate } from './date';
formatDate(now);
```

```js
// Bad: barrel file pulls dozens of icons/components into dev startup and test runs
// src/components/index.ts -> export * from './Chart'; export * from './Editor'; ...
import { Button } from '@/components';

// Good: direct module path
import { Button } from '@/components/Button';
```

## Seguridad y rendimiento

- **Tamaño de JS bloquea interactividad (INP / TTI)**: cada kilobyte de JavaScript tiene coste de descarga, parseo y ejecución en el hilo principal.
- **Rutas dinámicas en `import()`**: nunca pases entrada del usuario sin validar a `import(userPath)` — aparte de romper el análisis estático del bundler, puede exponer módulos internos inesperados.

## Al revisar código de IA

- [ ] ¿La IA creó un `index.ts` con `export * from ...` por cada carpeta innecesariamente?
- [ ] ¿Importa toda una librería pesada (`import _ from 'lodash'`, `import * as icons`) en el bundle inicial en lugar de importar la función o icono concreto?
- [ ] ¿Ejecuta código con efectos secundarios (listeners, peticiones) al nivel superior de un módulo solo por importarlo?
- [ ] ¿Carga en el bundle inicial una librería pesada que solo se usa dentro de un modal o botón secundario?

## Referencias

- [MDN: Dynamic import()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import)
- [webpack: Tree Shaking](https://webpack.js.org/guides/tree-shaking/)
- [Vite: Features & Code Splitting](https://vite.dev/guide/features.html)
