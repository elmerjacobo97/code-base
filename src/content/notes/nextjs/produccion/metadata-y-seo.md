---
title: Metadata, SEO y Open Graph
description: Cómo definir metadatos estáticos y dinámicos, evitar consultas duplicadas, generar imágenes Open Graph, sitemap y robots, y añadir datos estructurados JSON-LD de forma segura.
level: intermedio
tags: [metadata, seo, open-graph, sitemap, json-ld, generatemetadata]
updatedOn: 2026-12-21
order: 1
---

## Qué es

La **Metadata API** de Next.js define lo que va en `<head>` (título, descripción, Open Graph, iconos, canonical) con **código tipado** en lugar de escribir etiquetas a mano. Se declara en `layout.tsx` o `page.tsx` con un objeto `metadata` o una función `generateMetadata`, o con **archivos especiales** (`opengraph-image`, `icon`, `sitemap`, `robots`). Esta nota se apoya en [SEO técnico](/conceptos/seo-tecnico/).

## Cómo funciona

- Los metadatos se **fusionan** de los layouts hacia la página: el segmento más profundo sobrescribe los campos que repite.
- `metadata` es un objeto **estático**; `generateMetadata` es una función `async` que recibe `params` y `searchParams` (Promises) y puede pedir datos.
- En páginas **dinámicas**, Next.js hace streaming de los metadatos por separado y los inyecta cuando `generateMetadata` resuelve, sin bloquear la UI. Para bots y crawlers que esperan los metadatos en `<head>` (Twitterbot, Slackbot, Bingbot...) el streaming se **desactiva**, y se puede ajustar con `htmlLimitedBots`. Las páginas prerenderizadas resuelven los metadatos en el build.
- La **viewport** (zoom, `themeColor`) va aparte, en `viewport` o `generateViewport`.

## Uso correcto

Valores por defecto en el layout raíz, con plantilla de título:

```tsx
// app/layout.tsx
import type { Metadata } from 'next';

export const metadata: Metadata = {
	metadataBase: new URL('https://ejemplo.com'),
	title: { default: 'Mi sitio', template: '%s | Mi sitio' },
	description: 'Notas técnicas y proyectos.',
	openGraph: { siteName: 'Mi sitio', type: 'website' },
};
```

Metadatos que dependen de datos:

```tsx
// app/blog/[slug]/page.tsx
import type { Metadata } from 'next';
import { getPost } from '@/lib/posts';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
	const { slug } = await params;
	const post = await getPost(slug); // memoized with React.cache, shared with the page

	if (!post) return { title: 'No encontrado' };

	return {
		title: post.title,
		description: post.summary,
		alternates: { canonical: `/blog/${slug}` },
		openGraph: { title: post.title, description: post.summary, type: 'article' },
	};
}
```

## Ejemplo real

Imagen Open Graph **generada por ruta** y un sitemap desde la base de datos. Con Next.js 16, `params` es una Promise también en los archivos de imagen:

```tsx
// app/blog/[slug]/opengraph-image.tsx
import { ImageResponse } from 'next/og';
import { getPost } from '@/lib/posts';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
	const { slug } = await params;
	const post = await getPost(slug);

	return new ImageResponse(
		<div style={{ display: 'flex', width: '100%', height: '100%', alignItems: 'center', padding: 64, fontSize: 64 }}>
			{post?.title ?? 'Mi sitio'}
		</div>,
		size,
	);
}
```

```ts
// app/sitemap.ts
import type { MetadataRoute } from 'next';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const posts = await getAllPosts();

	return posts.map((post) => ({
		url: `https://ejemplo.com/blog/${post.slug}`,
		lastModified: post.updatedAt,
	}));
}
```

Datos estructurados JSON-LD, **escapando `<`** para evitar inyección de HTML:

```tsx
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
	const { slug } = await params;
	const post = await getPost(slug);

	const jsonLd = { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: post?.title };

	return (
		<article>
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
			/>
			{/* ... */}
		</article>
	);
}
```

## Buenas prácticas

- **Define `metadataBase`** en el layout raíz para que las URLs relativas de canonical y Open Graph se resuelvan bien.
- **Usa `title.template`** para un patrón común y deja que cada página aporte solo su título.
- **Memoiza la consulta** compartida entre `generateMetadata` y la página con `React.cache` (o `use cache`) para no repetirla.
- **Prefiere los archivos especiales** (`opengraph-image`, `icon`, `sitemap`, `robots`) a mantener URLs de imágenes a mano.
- **Escribe un título y una descripción únicos por página** y un `canonical` en las que tienen variantes de URL.
- **Valida el JSON-LD** con la prueba de resultados enriquecidos de Google o el validador de schema.org.
- **Con Cache Components**, cachea con `use cache` los datos externos de `generateMetadata`; si los metadatos necesitan datos de petición, la página debe marcarse como dinámica en lugar de envolver la función en `<Suspense>`.

## Errores comunes

```tsx
// Bad: duplicating the query in the page and in generateMetadata
const post = await db.post.findUnique({ where: { slug } });

// Good: one memoized function used by both
const post = await getPost(slug);
```

```tsx
// Bad: raw JSON.stringify of user content in JSON-LD, a "</script>" in the text breaks out
__html: JSON.stringify(jsonLd)

// Good: escape the "<" character
__html: JSON.stringify(jsonLd).replace(/</g, '\\u003c')
```

```ts
// Bad: sync params in a generated image or sitemap (removed in Next.js 16)
export default function Image({ params }: { params: { slug: string } }) {}

// Good: params and id are Promises
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {}
```

## Seguridad y rendimiento

- **El JSON-LD y cualquier HTML inyectado con `dangerouslySetInnerHTML` es superficie de XSS**: escapa o sanea el contenido que venga de usuarios o de un CMS.
- **`generateMetadata` con consultas lentas** retrasa los metadatos que ven los bots (que esperan al final); cachea o memoiza.
- **Imágenes OG generadas en cada petición** consumen CPU: cachéalas o hazlas estáticas si el contenido no cambia.
- **No filtres datos privados** en metadatos: son públicos y los indexan los buscadores.

## Al revisar código de IA

- [ ] ¿El layout raíz define `metadataBase` y una plantilla de título?
- [ ] ¿Cada página dinámica tiene `generateMetadata` con título y descripción propios?
- [ ] ¿La consulta de `generateMetadata` se repite en la página sin `React.cache`?
- [ ] ¿El JSON-LD escapa `<`?
- [ ] ¿Se accede a `params` o `id` de forma síncrona en imágenes, iconos o sitemaps?
- [ ] ¿Se escriben etiquetas `<meta>` a mano en lugar de usar la Metadata API?

## Referencias

- [Metadata and OG images](https://nextjs.org/docs/app/getting-started/metadata-and-og-images)
- [generateMetadata](https://nextjs.org/docs/app/api-reference/functions/generate-metadata)
- [JSON-LD](https://nextjs.org/docs/app/guides/json-ld)
- [Sitemap](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap)
- [SEO técnico](/conceptos/seo-tecnico/)
