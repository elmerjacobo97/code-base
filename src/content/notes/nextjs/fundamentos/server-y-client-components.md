---
title: Server y Client Components en Next.js
description: Qué cambia en Next.js respecto al modelo de React, cómo viajan las props en el RSC Payload, dónde poner providers y qué variables de entorno llegan al navegador.
level: intermedio
tags: [server-components, client-components, use-client, server-only, env]
updatedOn: 2026-12-21
order: 2
---

## Qué es

En el App Router, **layouts y páginas son Server Components por defecto**. Añades `'use client'` solo en los archivos que necesitan estado, eventos, Efectos o APIs del navegador. Esta nota cubre lo que **Next.js añade** al modelo de React; la teoría de fondo está en [Server Components y Server Functions](/react/react-19/server-components-y-server-functions/).

## Cómo funciona

```mermaid
flowchart LR
  S["Servidor"] --> R["RSC Payload<br/>(Server Components + props)"]
  S --> H["HTML prerenderizado"]
  H --> B["Navegador: vista rápida"]
  R --> B
  J["JavaScript de Client Components"] --> B
  B --> I["Hidratación: página interactiva"]
```

- En el servidor, Next.js renderiza los Server Components a un **RSC Payload** y lo usa, junto con los Client Components, para prerenderizar el HTML.
- En el cliente, el HTML muestra una vista rápida, el RSC Payload reconcilia ambos árboles y el JavaScript **hidrata** los Client Components.
- En las navegaciones siguientes el RSC Payload se prefetchea y los Client Components se renderizan solo en el cliente.
- Las **props que pasas a un Client Component se serializan dentro del RSC Payload**, que va incrustado en el HTML. Todo lo que pasas es visible en el navegador.
- `'use client'` marca una frontera del **grafo de módulos**: todo lo que ese archivo importa y renderiza directamente va al bundle del cliente. Los Server Components pasados como `children` no se incluyen en ese grafo.

## Uso correcto

La página (servidor) lee los datos y pasa al cliente **solo los campos que necesita**:

```tsx
// app/posts/[id]/page.tsx
import { LikeButton } from '@/app/_components/like-button';
import { getPost } from '@/lib/posts';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
	const { id } = await params;
	const post = await getPost(id);

	return (
		<article>
			<h1>{post.title}</h1>
			<LikeButton likes={post.likes} />
		</article>
	);
}
```

```tsx
// app/_components/like-button.tsx
'use client';

import { useState } from 'react';

export function LikeButton({ likes }: { likes: number }) {
	const [count, setCount] = useState(likes);
	return <button onClick={() => setCount(count + 1)}>{count} me gusta</button>;
}
```

## Ejemplo real

Un provider de tema como Client Component, **lo más profundo posible** y recibiendo contenido del servidor como `children`:

```tsx
// app/theme-provider.tsx
'use client';

import { createContext, useState } from 'react';

export const ThemeContext = createContext<'light' | 'dark'>('dark');

export function ThemeProvider({ children }: { children: React.ReactNode }) {
	const [theme] = useState<'light' | 'dark'>('dark');
	return <ThemeContext value={theme}>{children}</ThemeContext>;
}
```

```tsx
// app/layout.tsx
import { ThemeProvider } from './theme-provider';

export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="es">
			<body>
				<ThemeProvider>{children}</ThemeProvider>
			</body>
		</html>
	);
}
```

Un componente de terceros que usa estado pero no declara `'use client'` se envuelve una vez en tu propio archivo cliente:

```tsx
// app/_components/carousel.tsx
'use client';

import { Carousel } from 'acme-carousel';

export default Carousel;
```

## Buenas prácticas

- **Server Component por defecto** y `'use client'` en el archivo más pequeño posible; no en layouts ni páginas enteras.
- **Pasa solo los campos que el cliente usa** (`post.likes`, no `post`): las props viajan en el RSC Payload y se ven en el navegador.
- **Renderiza los providers lo más abajo posible** y envolviendo `{children}`, no `<html>`: así Next.js puede optimizar las partes estáticas.
- **Marca los módulos del servidor con `import 'server-only'`** (y los del navegador con `client-only`): convierte un import equivocado en un error de build.
- **Envuelve librerías de terceros** que usan APIs de cliente sin `'use client'` en un archivo propio.
- **Para cargar un componente solo en el navegador** usa `next/dynamic` con `ssr: false` **dentro de un Client Component**; en un Server Component da error.

## Errores comunes

```tsx
// Bad: 'use client' on the page just to use one hook, the whole page goes to the client
'use client';
export default function Page() { /* ... */ }

// Good: extract the interactive piece and keep the page as a Server Component
```

```tsx
// Bad: sending the whole record, including fields the UI never renders
<Profile user={userRow} />

// Good: send only what the component displays
<Profile user={{ name: userRow.name }} />
```

```ts
// Bad: a secret read in a module that a Client Component can import
export const apiKey = process.env.API_KEY;

// Good: server-only turns that import into a build error
import 'server-only';
```

## Seguridad y rendimiento

- **Solo las variables con prefijo `NEXT_PUBLIC_` llegan al navegador.** Next.js las **sustituye en el build** por su valor: cambiarlas después del build no surte efecto. Las demás se reemplazan por una cadena vacía en el cliente, así que un secreto filtrado "falla en silencio" en lugar de romper: no dependas de eso.
- Los Client Components **también se ejecutan en el servidor** (prerender), pero deben seguir las mismas suposiciones de seguridad que el código del navegador: nada privilegiado.
- **Funciones y clases** no pueden cruzar la frontera; las Server Functions sí.
- Cada `'use client'` innecesario **aumenta el JavaScript** que se descarga y se hidrata.

## Al revisar código de IA

- [ ] ¿`'use client'` está en un layout o página entera?
- [ ] ¿Se pasa al cliente un registro completo en lugar de los campos que usa?
- [ ] ¿Hay módulos con secretos o acceso a base de datos sin `import 'server-only'`?
- [ ] ¿El provider envuelve `<html>` en lugar de `{children}`?
- [ ] ¿Se usa `ssr: false` en un Server Component?
- [ ] ¿Hay variables `NEXT_PUBLIC_` con valores que no deberían ser públicos?

## Referencias

- [Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [Server and Client Boundary](https://nextjs.org/docs/app/guides/server-and-client-boundary)
- [Environment variables](https://nextjs.org/docs/app/guides/environment-variables)
- [Lazy loading](https://nextjs.org/docs/app/guides/lazy-loading)
