---
title: Datos y streaming
description: Cómo obtener datos en Server Components, evitar cascadas con peticiones en paralelo y React.cache, y mostrar la página por partes con loading.tsx y Suspense.
level: intermedio
tags: [fetch, streaming, suspense, loading, react-cache, paralelo]
updatedOn: 2026-12-21
order: 3
---

## Qué es

- En Next.js obtienes datos **en el Server Component que los necesita**, con `fetch` o con un ORM o base de datos, sin API intermedia.
- Con **streaming**, el servidor envía la página por trozos: lo estático llega al instante y lo lento aparece cuando está listo, en lugar de bloquear toda la ruta.
- Las peticiones **no se cachean por defecto**; el caché se decide explícitamente (ver [Cache Components](/nextjs/cache/cache-components/)).

## Cómo funciona

```mermaid
sequenceDiagram
  participant B as Navegador
  participant S as Servidor
  B->>S: GET /blog
  S-->>B: HTML inicial (layout + cabecera + fallback)
  Note over S: consulta lenta en curso
  S-->>B: chunk con la lista de posts
  B->>B: sustituye el fallback por el contenido
```

- **`fetch` idénticos** dentro de un mismo árbol de render se **memoizan**: puedes pedir el dato en el componente que lo usa en lugar de pasarlo por props.
- Para datos que **no** usan `fetch` (ORM, SQL), envuelve la función en `React.cache`: varias llamadas con los mismos argumentos en una petición comparten un resultado. El alcance es **una sola petición**.
- `loading.tsx` envuelve la página en un `<Suspense>` automático. Un `<Suspense>` manual es más granular: lo que queda fuera del límite se envía de inmediato.
- A **bots y crawlers** Next.js les envía la página completa en lugar de hacer streaming, para que vean todo el contenido y los metadatos.

## Uso correcto

Datos independientes en **paralelo**: inicia las peticiones y espéralas juntas.

```tsx
async function getArtist(username: string) {
	const res = await fetch(`https://api.example.com/artist/${username}`);
	return res.json();
}

async function getAlbums(username: string) {
	const res = await fetch(`https://api.example.com/artist/${username}/albums`);
	return res.json();
}

export default async function Page({ params }: { params: Promise<{ username: string }> }) {
	const { username } = await params;

	const artistRequest = getArtist(username); // starts now
	const albumsRequest = getAlbums(username); // starts now

	const [artist, albums] = await Promise.all([artistRequest, albumsRequest]);

	return (
		<>
			<h1>{artist.name}</h1>
			<AlbumList albums={albums} />
		</>
	);
}
```

Dato dependiente: la parte lenta va dentro de un `<Suspense>` para no bloquear el resto:

```tsx
import { Suspense } from 'react';

export default async function Page({ params }: { params: Promise<{ username: string }> }) {
	const { username } = await params;
	const artist = await getArtist(username); // blocks: needed to continue

	return (
		<>
			<h1>{artist.name}</h1>
			<Suspense fallback={<PlaylistsSkeleton />}>
				<Playlists artistId={artist.id} />
			</Suspense>
		</>
	);
}
```

## Ejemplo real

Una función de acceso a datos con `React.cache`, reutilizada por la página y por `generateMetadata` sin duplicar la consulta:

```ts
// lib/posts.ts
import { cache } from 'react';
import { db } from '@/lib/db';

export const getPost = cache(async (slug: string) => {
	return db.query.posts.findFirst({ where: (post, { eq }) => eq(post.slug, slug) });
});
```

```tsx
// app/blog/[slug]/page.tsx
import { notFound } from 'next/navigation';
import { getPost } from '@/lib/posts';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
	const { slug } = await params;
	const post = await getPost(slug);
	return { title: post?.title ?? 'No encontrado' };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
	const { slug } = await params;
	const post = await getPost(slug); // same call, one query
	if (!post) notFound();

	return <h1>{post.title}</h1>;
}
```

Para empezar una petición antes de un trabajo bloqueante, llámala **sin `await`** (preload) y vuelve a llamarla en el componente que la consume; la deduplicación la sirve `fetch`, `React.cache` o `use cache`.

## Buenas prácticas

- **Pide los datos donde se usan** y deja que la memoización evite duplicados.
- **Lanza en paralelo lo independiente** con `Promise.all`; usa `Promise.allSettled` si un fallo no debe tumbar al resto.
- **Pon el `<Suspense>` lo más cerca posible del dato lento**; `loading.tsx` cubre la página entera y es el recurso grueso.
- **Diseña fallbacks con sentido**: esqueletos o una parte útil de la pantalla futura (título, portada), no solo un spinner.
- **Para datos en Client Components**, pasa una Promise desde el servidor y léela con `use`, o usa SWR o TanStack Query si necesitas caché en el cliente (ver [Datos y estado del servidor](/react/calidad/datos-y-estado-del-servidor/)).
- **No llames a tus propios Route Handlers desde un Server Component**: añade una petición de servidor innecesaria; llama directamente a la función de datos.

## Errores comunes

```tsx
// Bad: sequential awaits, the second request waits for the first for no reason
const artist = await getArtist(username);
const albums = await getAlbums(username);

// Good: start both, await together
const [artist, albums] = await Promise.all([getArtist(username), getAlbums(username)]);
```

```tsx
// Bad: a layout that awaits slow or per-request data blocks every page below it
export default async function Layout({ children }: { children: React.ReactNode }) {
	const user = await getUser();
	return <Shell user={user}>{children}</Shell>;
}

// Good: move the await into a nested component wrapped in <Suspense>
```

```tsx
// Bad: a Server Component calling its own API route
const res = await fetch('http://localhost:3000/api/posts');

// Good: call the data function directly
const posts = await getPosts();
```

## Seguridad y rendimiento

- **Consultar la base de datos desde un Server Component no te exime de autorizar**: comprueba sesión y permisos en la función de acceso a datos (ver [Seguridad y autenticación](/nextjs/servidor/seguridad-y-autenticacion/)).
- Una **cascada** de `await` en serie suma las latencias; mídela en lugar de suponerla.
- `React.cache` **no persiste entre peticiones**: no sustituye al caché de datos.
- Un `await` de datos lentos en el layout retrasa el primer chunk de todo el segmento.

## Al revisar código de IA

- [ ] ¿Hay `await` consecutivos de peticiones independientes?
- [ ] ¿Un layout espera datos lentos o por petición sin `<Suspense>`?
- [ ] ¿Se llama a un Route Handler propio desde un Server Component?
- [ ] ¿Las consultas con ORM repetidas en página y metadata usan `React.cache`?
- [ ] ¿Los fallbacks son útiles o hay `loading.tsx` genérico en todo?
- [ ] ¿Se usa `useEffect` + `fetch` donde bastaba un Server Component?

## Referencias

- [Fetching data](https://nextjs.org/docs/app/getting-started/fetching-data)
- [Streaming](https://nextjs.org/docs/app/guides/streaming)
- [Client-side data fetching](https://nextjs.org/docs/app/guides/client-side-data-fetching)
- [React: cache](https://react.dev/reference/react/cache)
