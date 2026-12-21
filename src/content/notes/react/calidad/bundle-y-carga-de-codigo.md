---
title: Bundle y carga de código
description: Cómo reducir el JavaScript que se envía con code splitting, imports directos y carga diferida de terceros.
level: intermedio
tags: [bundle, lazy, code-splitting, rendimiento, imports]
updatedOn: 2026-12-21
order: 2
---

## Qué es

Todo el JavaScript que descarga el navegador tiene que **descargarse, parsearse y ejecutarse** antes de que la página sea interactiva. Reducir el **bundle** (y cargar el resto cuando hace falta) suele mejorar más la experiencia que cualquier micro-optimización de render.

## Cómo funciona

```mermaid
flowchart TD
  A["Carga inicial"] --> B["Bundle de la ruta"]
  B --> C["Página interactiva"]
  C --> D{"¿El usuario abre el editor?"}
  D -- Sí --> E["import() dinámico"]
  E --> F["Chunk del editor"]
```

- Un `import()` dinámico crea un **chunk** aparte que se descarga solo cuando se ejecuta.
- `React.lazy(() => import('./Editor'))` carga un componente bajo demanda. React llama a la función **una sola vez** y cachea la promesa y el resultado. Debe renderizarse dentro de `<Suspense>`.
- Los frameworks (Next.js, React Router, TanStack Router) hacen **code splitting por ruta** automáticamente. Tú decides qué más carga a demanda.
- Un **barrel file** (`index.ts` que reexporta todo) puede arrastrar módulos que no usas si el bundler no logra eliminarlos (tree shaking).

## Uso correcto

```tsx
import { lazy, Suspense, useState } from 'react';

const MarkdownEditor = lazy(() => import('./markdown-editor'));

export function NoteForm() {
	const [isEditing, setIsEditing] = useState(false);

	return (
		<>
			<button type="button" onClick={() => setIsEditing(true)}>
				Editar
			</button>
			{isEditing && (
				<Suspense fallback={<p>Cargando editor...</p>}>
					<MarkdownEditor />
				</Suspense>
			)}
		</>
	);
}
```

Precargar al mostrar la intención del usuario (hover o foco):

```tsx
const loadEditor = () => import('./markdown-editor');
const MarkdownEditor = lazy(loadEditor);

<button type="button" onPointerEnter={loadEditor} onFocus={loadEditor}>
	Editar
</button>;
```

## Ejemplo real

Un panel con gráficas pesadas que casi nadie abre. La librería de gráficas solo se descarga cuando la pestaña se activa:

```tsx
const RevenueChart = lazy(() => import('./revenue-chart'));

function Dashboard({ tab }: { tab: 'summary' | 'revenue' }) {
	return tab === 'revenue' ? (
		<Suspense fallback={<ChartSkeleton />}>
			<RevenueChart />
		</Suspense>
	) : (
		<Summary />
	);
}
```

Import directo en lugar de barrel:

```ts
// Bad: loads the whole barrel and depends on tree shaking
import { Button } from '@/components';

// Good: import only what you use
import { Button } from '@/components/button';
```

## Buenas prácticas

- **Mide antes de dividir.** Usa el analizador de bundle de tu herramienta para ver qué pesa.
- **Carga a demanda lo pesado y poco usado**: editores, gráficas, mapas, modales complejos, librerías de PDF.
- **Importa directo**, sin pasar por `index.ts` que reexporta todo, sobre todo en librerías grandes de íconos o utilidades.
- **Carga analytics, chat y otros terceros después de hidratar**, no en el camino crítico.
- **No lo dividas todo**: demasiados chunks pequeños añaden peticiones y cascadas. Divide por ruta y por funcionalidad pesada.
- **Define dimensiones y carga diferida en imágenes** (`width`, `height`, `loading="lazy"` fuera del primer viewport) para no empeorar CLS ni LCP.

## Errores comunes

```tsx
// Bad: lazy() inside a component, a new component type on every render
function Page() {
	const Chart = lazy(() => import('./chart'));
	return <Chart />;
}

// Good: declare it at module level
const Chart = lazy(() => import('./chart'));
function Page() {
	return <Chart />;
}
```

```tsx
// Bad: lazy component with no Suspense boundary above it
<MarkdownEditor />

// Good
<Suspense fallback={<p>Cargando...</p>}>
	<MarkdownEditor />
</Suspense>
```

```ts
// Bad: importing a whole library for one function
import _ from 'lodash';
_.debounce(fn, 200);

// Good: import the single function (or use a native alternative)
import debounce from 'lodash/debounce';
```

## Seguridad y rendimiento

- Los scripts de terceros pueden ejecutar código arbitrario con acceso a tu página: cárgalos solo de orígenes de confianza y con `async`/`defer`.
- Un chunk que falla al cargar (red caída, despliegue nuevo) rechaza la promesa de `lazy`: usa un **Error Boundary** para ofrecer reintentar o recargar.
- Un fallback con dimensiones parecidas al contenido evita saltos de layout (CLS).
- No precargues todo "por si acaso": gastas ancho de banda del usuario.

## Al revisar código de IA

- [ ] ¿Se importa una librería completa para usar una función?
- [ ] ¿Hay `lazy()` declarado dentro de un componente o sin `<Suspense>`?
- [ ] ¿Los componentes pesados que no se ven al inicio se cargan a demanda?
- [ ] ¿Hay barrel files que reexportan módulos grandes?
- [ ] ¿Los scripts de terceros se cargan fuera del camino crítico?

## Referencias

- [React: lazy](https://react.dev/reference/react/lazy)
- [React: Suspense](https://react.dev/reference/react/Suspense)
- [web.dev: Code splitting](https://web.dev/articles/reduce-javascript-payloads-with-code-splitting)
