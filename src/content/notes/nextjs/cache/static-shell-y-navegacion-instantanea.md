---
title: Static shell, PPR y navegación instantánea
description: Qué entra en el static shell, cómo empujar los accesos dinámicos hacia abajo, qué validan los insights de navegación instantánea y cómo funciona el prefetch parcial.
level: avanzado
tags: [ppr, static-shell, instant, prefetch, suspense, activity]
updatedOn: 2026-12-21
order: 3
---

## Qué es

- El **static shell** es el HTML (y su RSC Payload) que Next.js genera en el build con todo lo estático y lo cacheado, más los _fallbacks_ de lo dinámico. Se sirve desde un CDN, así que las **visitas directas** son casi instantáneas. Esta técnica es el **Partial Prerendering (PPR)**.
- Una navegación es **instantánea** cuando el navegador pinta la nueva página al hacer clic con contenido estático, cacheado o _fallbacks_, mientras el servidor envía por streaming lo que falta.
- Esta nota supone [Cache Components](/nextjs/cache/cache-components/) activado. Es la parte más nueva y cambiante del framework: comprueba la versión instalada.

## Cómo funciona

Una visita directa y una navegación en cliente **no producen la misma UI inicial**:

- En una visita directa se renderiza todo desde la raíz y cualquier `<Suspense>` del árbol captura lo que se suspende.
- En una navegación solo se re-renderiza lo que está **debajo del layout compartido**. Un `<Suspense>` en el layout raíz no se activa, porque queda por encima de lo que se re-renderiza.

Por eso importa **dónde** colocas el `await` y el `<Suspense>`. Si el layout espera `params`, `cookies()` o datos, no puede prerenderizarse; si el `await` ocurre más abajo, dentro de un límite, el resto entra en el shell.

```mermaid
flowchart TD
  subgraph Malo["await en el layout"]
    A1["Layout: await params"] --> A2["Todo espera"]
  end
  subgraph Bueno["await más abajo"]
    B1["Layout sin await"] --> B2["Sidebar y children: en el shell"]
    B1 --> B3["Suspense: slug llega por streaming"]
  end
```

Con **Partial Prefetching**, cada `<Link>` visible prefetchea el **App Shell** de su destino (la parte reutilizable que no depende de la URL). Con `prefetch={true}` el enlace también resuelve el contenido cacheado que depende de sus `params` y `searchParams`, a costa de una invocación al servidor por enlace.

## Uso correcto

Pasa la Promise de `params` hacia abajo y espérala **dentro** de un `<Suspense>`:

```tsx
// app/shop/[slug]/layout.tsx
import { Suspense } from 'react';

// Not async: the layout never awaits params
export default function Layout({ children, params }: LayoutProps<'/shop/[slug]'>) {
	return (
		<div>
			<Sidebar />
			<Suspense fallback={<h1>Cargando...</h1>}>
				{params.then(({ slug }) => (
					<SlugHeading slug={slug} />
				))}
			</Suspense>
			{children}
		</div>
	);
}

function SlugHeading({ slug }: { slug: string }) {
	return <h1>{slug}</h1>;
}
```

Valida que la ruta navega al instante con `instant` (solo funciona con `cacheComponents`; no en Client Components):

```tsx
// app/products/page.tsx
export const instant = true;
```

## Ejemplo real

Una búsqueda que lee `searchParams`. En la visita directa el resultado llega tras el _fallback_; con `prefetch` el resultado cacheado de esa consulta puede estar listo antes del clic:

```tsx
// app/search/page.tsx
import { Suspense } from 'react';

export default function SearchPage(props: PageProps<'/search'>) {
	return (
		<Suspense fallback={<p>Cargando resultados...</p>}>
			<Results searchParams={props.searchParams} />
		</Suspense>
	);
}

async function Results({ searchParams }: Pick<PageProps<'/search'>, 'searchParams'>) {
	const { q } = await searchParams;
	const results = await search(q);
	return <ul>{results.map((result) => <li key={result.id}>{result.title}</li>)}</ul>;
}

async function search(query: string | string[] | undefined) {
	'use cache';
	cacheLife('minutes');
	return db.search(query);
}
```

```tsx
// Link that also prefetches the cached results for this URL
<Link href="/search?q=zapatos" prefetch>
	Zapatos
</Link>
```

## Buenas prácticas

- **Empuja el `await` de `params`, `cookies()`, `headers()` y datos lo más abajo posible**, y rodéalo de `<Suspense>`: cuanto más profundo, más página entra en el shell.
- **Sigue los insights del overlay de desarrollo** (_blocking route_, _blocking-prerender_): nombran la ruta y proponen el arreglo (cachear, mover a Suspense o excluir).
- **Declara `instant = true`** en las rutas clave y bloquea el comportamiento con pruebas E2E.
- **Usa `use cache: private`** para datos que leen `cookies()` o `headers()` directamente y se cachean solo en el navegador; no entra en el static shell.
- **Usa `prefetch={true}` con criterio**: cada enlace prefetcheable cuesta una invocación al servidor.
- **Migra por rutas**: `export const instant = false` deja que un segmento siga bloqueando mientras conviertes el resto.

## Errores comunes

```tsx
// Bad: the layout awaits params, nothing below it can be prerendered
export default async function Layout({ children, params }: LayoutProps<'/shop/[slug]'>) {
	const { slug } = await params;
	return <Shell slug={slug}>{children}</Shell>;
}

// Good: pass the promise down and await inside <Suspense>
```

```tsx
// Bad: assuming a <Suspense> in the root layout covers client navigations
// It sits above the re-render scope and never triggers

// Good: place a boundary below the shared layout, next to the dynamic access
```

```tsx
// Bad: a dropdown or dialog that must start closed, but state is preserved
// Cache Components keeps recent routes mounted with <Activity mode="hidden">

// Good: reset the UI state when the route becomes visible, or drive it from the URL
```

## Seguridad y rendimiento

- Con Cache Components, **Next.js conserva en el DOM algunas rutas recientes** (`<Activity mode="hidden">`): el estado de componentes (formularios, secciones abiertas) se mantiene al volver, y los Efectos se limpian y recrean al ocultarse y mostrarse.
- **A los bots y crawlers que necesitan los metadatos en `<head>` no se les sirve el shell**: se renderiza la página dinámicamente. Los datos disponibles en el prerender deben estarlo también en la petición o el render puede lanzar un 500.
- Una **página con datos por usuario no es estática**: protege con una comprobación junto a los datos, no solo con el shell.
- `instant` valida en **desarrollo**: Next.js no hace prefetch en `next dev`, así que la sensación real se mide con `next build` y `next start`.

## Al revisar código de IA

- [ ] ¿Algún layout hace `await` de `params`, `cookies()` o datos en lo alto del árbol?
- [ ] ¿Cada acceso dinámico tiene un `<Suspense>` cerca, con un _fallback_ útil?
- [ ] ¿Se usa `prefetch` en cientos de enlaces?
- [ ] ¿Hay UI con estado (diálogos, menús) que asume que se desmonta al navegar?
- [ ] ¿Se declara `instant` en un Client Component?
- [ ] ¿Las rutas con datos de sesión usan `use cache: private` o `<Suspense>` en lugar de cachear en el servidor?

## Referencias

- [Instant navigation](https://nextjs.org/docs/app/guides/instant-navigation)
- [Optimizing the static shell](https://nextjs.org/docs/app/guides/optimizing-the-static-shell)
- [Adopting Partial Prefetching](https://nextjs.org/docs/app/guides/adopting-partial-prefetching)
- [instant (route segment config)](https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config/instant)
- [Preserving UI state](https://nextjs.org/docs/app/guides/preserving-ui-state)
