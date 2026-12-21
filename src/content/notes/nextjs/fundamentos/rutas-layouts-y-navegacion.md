---
title: Rutas, layouts y navegación
description: Cómo las carpetas de app/ definen rutas, qué archivos especiales existen, cómo funcionan los layouts persistentes, params asíncronos, Link y el prefetch.
level: fundamento
tags: [app-router, rutas, layouts, link, navegacion]
updatedOn: 2026-12-21
order: 1
---

## Qué es

- En el **App Router** las carpetas dentro de `app/` definen los segmentos de la URL. Una ruta solo es pública cuando el segmento tiene un archivo `page` (o `route`).
- Los **archivos especiales** (`layout`, `page`, `loading`, `error`, `not-found`...) definen la UI de cada segmento. Cualquier otro archivo que pongas al lado **no es enrutable**, así que puedes colocar componentes y utilidades junto a la ruta.
- Un **layout** envuelve a sus hijos y **persiste** entre navegaciones: no se vuelve a renderizar cuando cambias de una página hija a otra.

## Cómo funciona

Los archivos especiales se anidan siempre en el mismo orden dentro de cada segmento:

```mermaid
flowchart TD
  L["layout.tsx"] --> T["template.tsx"]
  T --> E["error.tsx<br/>(error boundary)"]
  E --> S["loading.tsx<br/>(Suspense)"]
  S --> N["not-found.tsx<br/>(error boundary)"]
  N --> P["page.tsx o layout anidado"]
```

| Convención | Qué hace |
| --- | --- |
| `[slug]` | Segmento dinámico (`/blog/mi-post`) |
| `[...slug]` / `[[...slug]]` | Catch-all / catch-all opcional |
| `(grupo)` | Route group: organiza o comparte layouts **sin cambiar la URL** |
| `_carpeta` | Carpeta privada: queda fuera del enrutamiento |
| `@slot` + `default.tsx` | Rutas paralelas (desde Next.js 16, `default` es obligatorio o el build falla) |

La **navegación** con `<Link>` hace tres cosas: prefetch de la ruta cuando el enlace entra en el viewport, transición en el cliente (solo re-renderiza lo que está **debajo del layout compartido**) y streaming del contenido que falta. Desde Next.js 16 el prefetch deduplica layouts compartidos y solo descarga lo que no está en caché, a cambio de más peticiones pero mucho más pequeñas.

## Uso correcto

```tsx
// app/blog/[slug]/page.tsx
export default async function Page(props: PageProps<'/blog/[slug]'>) {
	const { slug } = await props.params;
	return <h1>{slug}</h1>;
}
```

- `params` y `searchParams` son **Promises**: en Next.js 16 el acceso síncrono se eliminó por completo.
- `PageProps`, `LayoutProps` y `RouteContext` son tipos globales que genera `next typegen` y dan tipado estricto de los parámetros de cada ruta.

## Ejemplo real

Layout raíz con un enlace de navegación que marca la página actual. Solo el enlace necesita ser Client Component, no el layout:

```tsx
// app/layout.tsx
import { SiteNav } from './_components/site-nav';

export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="es">
			<body>
				<SiteNav />
				<main>{children}</main>
			</body>
		</html>
	);
}
```

```tsx
// app/_components/site-nav.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
	{ href: '/', label: 'Inicio' },
	{ href: '/blog', label: 'Blog' },
];

export function SiteNav() {
	const pathname = usePathname();

	return (
		<nav aria-label="Principal">
			{links.map(({ href, label }) => (
				<Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined}>
					{label}
				</Link>
			))}
		</nav>
	);
}
```

## Buenas prácticas

- **Usa `<Link>` para navegar** entre páginas: da prefetch, transición sin recarga y enlaces reales (clic derecho, rastreo, teclado). `useRouter` queda para navegación programática dentro de manejadores de eventos.
- **`await params` y `await searchParams`** y tipa con `PageProps`/`LayoutProps` en lugar de escribir los tipos a mano.
- **Pon `lang` en `<html>` del layout raíz**: lo exige la accesibilidad y el SEO.
- **Organiza sin tocar la URL** con `(grupos)` y `_carpetas`, y coloca junto a la ruta lo que solo ella usa.
- **Declara `generateStaticParams`** en rutas dinámicas con contenido conocido para prerenderizarlas, y un `loading.tsx` o `<Suspense>` en las que no.
- **Crea `default.tsx` en cada slot paralelo**; sin él, el build de Next.js 16 falla.
- **Desactiva el prefetch (`prefetch={false}`) solo con motivo**, por ejemplo en listas enormes de enlaces.

## Errores comunes

```tsx
// Bad: <a> for internal navigation, full page reload and no prefetch
<a href="/blog">Blog</a>

// Good
<Link href="/blog">Blog</Link>
```

```tsx
// Bad: synchronous params, removed in Next.js 16
export default function Page({ params }: { params: { slug: string } }) {
	return <h1>{params.slug}</h1>;
}

// Good: params is a Promise
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
	const { slug } = await params;
	return <h1>{slug}</h1>;
}
```

```tsx
// Bad: redirect() throws a control-flow exception, the catch swallows it
try {
	redirect('/login');
} catch {
	// never reaches the redirect
}

// Good: call redirect() outside try/catch, after the work is done
```

## Seguridad y rendimiento

- **Las carpetas `[param]` son entrada del usuario**: valida `params` y `searchParams` antes de usarlos en consultas o rutas de archivos.
- **Un layout no protege las páginas hijas**: no se vuelve a renderizar al navegar entre ellas, y el router renderiza cada segmento por separado. Haz la comprobación de acceso donde se leen los datos (ver [Seguridad y autenticación](/nextjs/servidor/seguridad-y-autenticacion/)).
- Un layout que lee datos no cacheados o APIs de petición **bloquea la navegación** y no cae al `loading.tsx` de su mismo segmento. Mueve ese acceso a un `<Suspense>` más abajo.

## Al revisar código de IA

- [ ] ¿Se usa `<a href>` en lugar de `<Link>` para rutas internas?
- [ ] ¿`params` y `searchParams` se esperan con `await`, o se accede a ellos de forma síncrona?
- [ ] ¿Hay `redirect()` o `notFound()` dentro de un `try/catch`?
- [ ] ¿La autorización se hace en un layout en lugar de junto a los datos?
- [ ] ¿Los slots paralelos tienen `default.tsx`?
- [ ] ¿El layout raíz declara `lang` en `<html>`?

## Referencias

- [Project structure](https://nextjs.org/docs/app/getting-started/project-structure)
- [Layouts and pages](https://nextjs.org/docs/app/getting-started/layouts-and-pages)
- [Linking and navigating](https://nextjs.org/docs/app/getting-started/linking-and-navigating)
- [Upgrading to version 16](https://nextjs.org/docs/app/guides/upgrading/version-16)
