---
title: Cache Components y use cache
description: El modelo de caché de Next.js 16, dinámico por defecto y caché explícito con use cache, cacheLife y Suspense, más la equivalencia con el modelo anterior.
level: avanzado
tags: [cache-components, use-cache, cachelife, suspense, ppr]
updatedOn: 2026-12-21
order: 1
---

## Qué es

**Cache Components** es el modelo de caché de Next.js 16. Se activa con `cacheComponents: true` y cambia el punto de partida:

- **Todo es dinámico por defecto.** Los datos se piden en cada petición salvo que decidas lo contrario.
- **El caché es explícito y granular.** La directiva `use cache` guarda el resultado de una función o componente `async`; `cacheLife` fija cuánto dura.
- **El contenido dinámico se aísla con `<Suspense>`.** Next.js prerenderiza un **static shell** (lo estático y lo cacheado) y hace streaming del resto. Ese modelo se llama **Partial Prerendering (PPR)** y es el comportamiento por defecto con Cache Components.

Los proyectos nuevos de `create-next-app` ya lo traen activado.

```ts
// next.config.ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
	cacheComponents: true,
	partialPrefetching: true, // set it explicitly, unset logs a warning (16.3+)
};

export default nextConfig;
```

## Cómo funciona

Durante el prerender, cada componente cae en uno de estos cuatro casos:

```mermaid
flowchart TD
  C["Componente en el prerender"] --> Q{"¿Qué usa?"}
  Q -->|"use cache"| A["Resultado cacheado<br/>entra en el static shell"]
  Q -->|"Suspense + datos o cookies"| B["Fallback en el shell<br/>el contenido llega por streaming"]
  Q -->|"imports, cálculo puro, fs síncrono"| D["Se prerenderiza solo<br/>entra en el shell"]
  Q -->|"Math.random, Date.now"| E["Error: cachéalo con use cache<br/>o difiere con io() + Suspense"]
```

- **Clave de caché**: la función, sus argumentos serializables y las variables que captura de su ámbito. Argumentos distintos generan entradas distintas.
- **Vida útil (`cacheLife`)** con tres tiempos: `stale` (cuánto puede el cliente usar el dato sin preguntar), `revalidate` (tras cuánto se refresca en segundo plano) y `expire` (tras cuánto se obliga a regenerar).

| Perfil | `stale` | `revalidate` | `expire` |
| --- | --- | --- | --- |
| `seconds` | 30 s | 1 s | 1 min |
| `minutes` | 5 min | 1 min | 1 h |
| `hours` | 5 min | 1 h | 1 día |
| `days` | 5 min | 1 día | 1 semana |
| `weeks` | 5 min | 1 semana | 30 días |
| `max` | 5 min | 30 días | 1 año |
| `default` | 5 min | 15 min | nunca |

Un caché **demasiado corto** (`revalidate: 0`, `expire` por debajo de 5 minutos o `stale` bajo 30 s) **sale del prerender** y se resuelve en cada petición. Entre los perfiles predefinidos, solo `seconds` cae en ese caso.

## Uso correcto

Caché a nivel de **dato** (una función) y a nivel de **UI** (un componente), siempre con `cacheLife` explícito:

```ts
// lib/products.ts
import { cacheLife, cacheTag } from 'next/cache';
import { db } from '@/lib/db';

export async function getProducts() {
	'use cache';
	cacheLife('hours');
	cacheTag('products');

	return db.product.findMany();
}
```

Datos por petición con `<Suspense>`, sin `use cache`:

```tsx
import { Suspense } from 'react';

export default function Page() {
	return (
		<>
			<h1>Panel</h1>
			<Suspense fallback={<p>Cargando actividad...</p>}>
				<LatestActivity />
			</Suspense>
		</>
	);
}
```

## Ejemplo real

Una página con las tres capas: estático, cacheado y por petición. Para usar cookies **dentro** de algo cacheable, se leen fuera y se pasan como argumento:

```tsx
import { cookies } from 'next/headers';
import { cacheLife, cacheTag } from 'next/cache';
import { Suspense } from 'react';

export default function BlogPage() {
	return (
		<>
			<header>
				<h1>Blog</h1> {/* static: prerendered automatically */}
			</header>

			<BlogPosts /> {/* cached: part of the static shell */}

			<Suspense fallback={<p>Cargando tus preferencias...</p>}>
				<UserPreferences /> {/* request time: streams in */}
			</Suspense>
		</>
	);
}

async function BlogPosts() {
	'use cache';
	cacheLife('hours');
	cacheTag('posts');

	const posts = await db.post.findMany();
	return <ul>{posts.map((post) => <li key={post.id}>{post.title}</li>)}</ul>;
}

async function UserPreferences() {
	const theme = (await cookies()).get('theme')?.value ?? 'light';
	return <CachedPreferences theme={theme} />; // the value becomes part of the cache key
}

async function CachedPreferences({ theme }: { theme: string }) {
	'use cache';
	cacheLife('minutes');
	return <p>Tema: {theme}</p>;
}
```

### Si el proyecto no usa Cache Components

Sin el flag (Next.js 14/15, o 16 sin activarlo) rige el **modelo anterior**, que sigue funcionando también con Cache Components activado:

| Modelo anterior | Con Cache Components |
| --- | --- |
| `fetch(url, { cache: 'force-cache' })` | Función con `use cache` y `cacheLife` |
| `next: { revalidate, tags }` en `fetch` | `cacheLife` y `cacheTag` |
| `unstable_cache(fn, keys, { tags, revalidate })` | `use cache` (migrar es opcional) |
| `export const dynamic = 'force-dynamic'` | Se elimina: es dinámico por defecto |
| `export const revalidate = 3600` | `cacheLife` |
| `export const fetchCache = ...` | Se elimina |
| `export const runtime = 'edge'` | No se admite: requiere runtime Node.js |

En el modelo anterior, **leer `cookies()` o `headers()` convierte la ruta entera en dinámica** (o toda la app, si ocurre en el layout raíz). Con Cache Components solo afecta al componente envuelto en `<Suspense>`. Para migrar poco a poco, `export const instant = false` en un segmento permite que siga bloqueando mientras conviertes el resto.

## Buenas prácticas

- **Pon `cacheLife` en cada `use cache`**: la vida útil queda visible en el sitio de uso en lugar de depender del perfil `default`.
- **Cachea lo que no depende de la petición** y puedes servir algo desactualizado un rato; lo personal, por petición dentro de `<Suspense>`.
- **Lee `cookies()`, `headers()` y `searchParams` fuera del ámbito cacheado** y pasa el valor como argumento: pasa a formar parte de la clave.
- **Empuja los accesos dinámicos hacia abajo en el árbol** para que más página entre en el static shell (ver [Static shell y navegación instantánea](/nextjs/cache/static-shell-y-navegacion-instantanea/)).
- **Combina `cacheTag` con un `cacheLife` largo (`max`)** para contenido de un CMS y revalida por etiqueta cuando cambie.
- **Devuelve un valor serializable para los fallos esperados** (`{ ok: false, code: 'NOT_FOUND' }`): un error lanzado dentro de una función cacheada pierde su clase y propiedades personalizadas.
- **Argumentos y retorno deben ser serializables**: nada de instancias de clase, funciones sueltas ni `URL`. `children` y Server Actions se pueden pasar sin leerlos.
- **Para un valor distinto por petición** (`Math.random()`, `Date.now()`, `crypto.randomUUID()`) llama a `await io()` antes y envuelve en `<Suspense>`; o cachea el valor si todos deben ver el mismo.

## Errores comunes

```tsx
// Bad: reading cookies inside a cached scope, throws next-request-in-use-cache
async function getUser() {
	'use cache';
	const session = (await cookies()).get('session')?.value;
	return fetchUser(session);
}

// Good: read outside, pass the value in
async function getUser(session: string) {
	'use cache';
	cacheLife('minutes');
	return fetchUser(session);
}
```

```tsx
// Bad: passing a Promise of runtime data into a cached function, the build hangs
async function Dynamic() {
	return <Cached promise={cookies()} />;
}

// Good: await outside, pass the resolved value
async function Dynamic() {
	const store = await cookies();
	return <Cached theme={store.get('theme')?.value ?? 'light'} />;
}
```

```tsx
// Bad: uncached async data without Suspense, dev overlay reports a blocking route
export default async function Page() {
	const data = await fetch('https://api.example.com/feed');
	return <Feed items={await data.json()} />;
}

// Good: stream it behind a fallback, or cache it with use cache
```

## Seguridad y rendimiento

- **No cachees datos por usuario en el servidor sin que la identidad forme parte de la clave.** Si lees la sesión, pasa el `userId` como argumento; para caché solo en el navegador existe `use cache: private`.
- **`use cache` en memoria no persiste entre peticiones en serverless**: cada instancia es efímera y un deploy nuevo la vacía. Para un caché compartido y duradero existe `use cache: remote`, a cambio de una ida y vuelta de red que solo compensa con una tasa de aciertos alta.
- **Cada deploy invalida** las entradas cuyo código cambió: la clave incluye un hash de la implementación.
- **Con Draft Mode activo**, las funciones cacheadas se ejecutan en cada petición sin guardar el resultado.
- `generateStaticParams` debe devolver **al menos un parámetro** con Cache Components, y `dynamicParams` no está soportado.
- Para depurar: `NEXT_PRIVATE_DEBUG_CACHE=1` muestra el comportamiento de caché en desarrollo y producción.

## Al revisar código de IA

- [ ] ¿Cada `use cache` tiene `cacheLife` explícito?
- [ ] ¿Se lee `cookies()`, `headers()` o `searchParams` dentro de un ámbito cacheado?
- [ ] ¿Hay datos por petición sin `<Suspense>` o cacheados sin que la identidad esté en la clave?
- [ ] ¿Se usan `dynamic`, `revalidate` o `fetchCache` con Cache Components activado?
- [ ] ¿Se pasan instancias de clase o funciones como argumentos de una función cacheada?
- [ ] ¿Hay `Math.random()` o `Date.now()` sin `io()` ni `use cache`?

## Referencias

- [Caching](https://nextjs.org/docs/app/getting-started/caching)
- [use cache](https://nextjs.org/docs/app/api-reference/directives/use-cache)
- [cacheLife](https://nextjs.org/docs/app/api-reference/functions/cacheLife)
- [cacheComponents](https://nextjs.org/docs/app/api-reference/config/next-config-js/cacheComponents)
- [Migrating to Cache Components](https://nextjs.org/docs/app/guides/migrating-to-cache-components)
- [Caching (modelo anterior)](https://nextjs.org/docs/app/guides/caching-without-cache-components)
