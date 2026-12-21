---
title: Server Components y Server Functions
description: El modelo servidor/cliente de React, qué marcan 'use client' y 'use server', qué se puede serializar, cómo usar use() y qué riesgos de seguridad evitar.
level: avanzado
tags: [server-components, use-client, use-server, server-functions, seguridad]
updatedOn: 2026-12-21
order: 2
---

## Qué es

- Un **Server Component** se ejecuta **solo en el servidor** (o en build). Puede ser `async`, leer la base de datos o el sistema de archivos y no envía su código al navegador.
- Un **Client Component** se ejecuta en el cliente (y se pre-renderiza en el servidor). Es el único que puede usar estado, Efectos y manejadores de eventos.
- Una **Server Function** es una función del servidor que el cliente puede invocar mediante una petición de red. Se marca con `'use server'`.

Necesitas un framework o bundler que soporte RSC (por ejemplo Next.js App Router).

## Cómo funciona

```mermaid
flowchart LR
  subgraph Servidor
    A["Server Component<br/>(async, DB, secretos)"]
    S["Server Function<br/>'use server'"]
  end
  subgraph Cliente
    C["Client Component<br/>'use client'"]
  end
  A -- "props serializables" --> C
  A -- "children (JSX)" --> C
  C -- "petición de red" --> S
  S -- "valor serializable" --> C
```

- `'use client'` marca el **módulo** (y lo que importa) como frontera hacia el cliente. Es una frontera del **grafo de módulos**, no del árbol de render.
- Debe ser la **primera sentencia** del archivo, antes de los imports.
- Un Server Component puede pasar **Server Components como `children`** a un Client Component: el servidor los ejecuta, el cliente no los importa.
- Los **props de servidor → cliente** deben ser serializables: primitivos, `Date`, `Map`, `Set`, arrays, objetos planos, JSX, **Promises** y Server Functions. **No** clases, instancias, funciones normales ni Symbols no registrados.
- `use(promise)` en un Client Component recibe una Promise creada en el servidor, la suspende y la **reanuda** en el cliente.

## Uso correcto

Server Component `async` que inicia una carga lenta sin bloquear el resto:

```tsx
import { Suspense } from 'react';
import { Comments } from './comments';

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
	const { id } = await params;
	const post = await db.posts.get(id); // blocks: important content

	// not awaited: starts here, resolved on the client with use()
	const commentsPromise = db.comments.forPost(post.id);

	return (
		<article>
			<h1>{post.title}</h1>
			<Suspense fallback={<p>Cargando comentarios...</p>}>
				<Comments commentsPromise={commentsPromise} />
			</Suspense>
		</article>
	);
}
```

```tsx
// comments.tsx
'use client';

import { use } from 'react';

export function Comments({ commentsPromise }: { commentsPromise: Promise<Comment[]> }) {
	const comments = use(commentsPromise);
	return comments.map((comment) => <p key={comment.id}>{comment.text}</p>);
}
```

Server Function llamada desde un formulario:

```ts
// actions.ts
'use server';

export async function createNote(formData: FormData) {
	await db.notes.create({ title: String(formData.get('title')) });
}
```

## Ejemplo real

Una Server Function que **valida, autoriza y limita** antes de mutar. Trátala como un endpoint HTTP público:

```ts
'use server';

import { z } from 'zod';
import { auth } from '@/lib/auth';

const deleteSchema = z.object({ postId: z.uuid() });

export async function deletePost(formData: FormData) {
	const session = await auth();
	if (!session) throw new Error('Unauthorized');

	const { postId } = deleteSchema.parse({ postId: formData.get('postId') });

	const post = await db.posts.get(postId);
	if (!post || post.authorId !== session.user.id) throw new Error('Forbidden');

	await db.posts.delete(postId);
}
```

Un Provider de contexto como Client Component que recibe contenido del servidor:

```tsx
// app/layout.tsx (Server Component)
import { ThemeProvider } from './theme-provider'; // 'use client'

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

## Buenas prácticas

- **Server Component por defecto**; añade `'use client'` solo donde haya estado, Efectos, eventos o APIs del navegador.
- **Empuja la frontera `'use client'` hacia las hojas** del árbol: menos JavaScript enviado.
- **Pasa Server Components como `children`** para mantener lo estático en el servidor dentro de un layout interactivo.
- **Inicia los datos en el servidor y no los esperes** si no son críticos; pásalos como Promise y léelos con `use` bajo `<Suspense>`.
- **Las Server Functions son para mutaciones**, no para leer datos: los frameworks suelen ejecutarlas una a una y sin caché.
- **Mantén los módulos `'use server'` solo con funciones `async` exportadas**; tipos y constantes, en otro archivo.

## Errores comunes

```tsx
// Bad: 'use client' at the top of a layout just to use one hook, the whole subtree goes to the client
'use client';
export default function Layout({ children }: { children: React.ReactNode }) { /* ... */ }

// Good: extract the interactive piece into its own Client Component
```

```tsx
// Bad: passing a class instance or a plain function from server to client
<ClientChart formatter={new Intl.NumberFormat('es')} onSelect={() => {}} />

// Good: pass serializable data, or a Server Function
<ClientChart locale="es" onSelectAction={selectAction} />
```

```tsx
// Bad: trusting the argument and skipping authorization
export async function deleteUser(id: string) {
	await db.users.delete(id); // anyone can call this endpoint with any id
}
```

```tsx
// Bad: a Promise created during render in a Client Component
function Page() {
	const data = use(fetch('/api/data').then((r) => r.json())); // new on every render
}

// Good: create it in the server, or use a cached source
```

## Seguridad y rendimiento

- **Todo argumento de una Server Function lo controla el cliente.** Valida (Zod), escapa y autoriza al usuario **en cada función**; no asumas que "solo mi botón la llama".
- **No devuelvas objetos completos de la base de datos** a un Client Component: solo los campos necesarios. Todo lo que cruza la frontera llega al navegador.
- **Secretos y tokens solo en el servidor**. Usa `import 'server-only'` en módulos que no deben empaquetarse al cliente.
- Variables de entorno con prefijo público (`NEXT_PUBLIC_`) acaban en el bundle del cliente.
- Cuidado con **cascadas** (`await` en serie): lanza las promesas en paralelo con `Promise.all` o pásalas sin esperar.
- Una Server Function `'use server'` solo puede llamarse con argumentos serializables (incluye `FormData`); no puede recibir JSX ni eventos.

## Al revisar código de IA

- [ ] ¿`'use client'` está en el archivo más pequeño posible, o en layouts y páginas enteras?
- [ ] ¿Cada Server Function valida entradas, comprueba la sesión y autoriza el recurso?
- [ ] ¿Se pasan clases, funciones o instancias como props de servidor a cliente?
- [ ] ¿Se devuelven filas completas (con campos privados) al cliente?
- [ ] ¿Hay secretos o `process.env` sensibles importados desde un Client Component?
- [ ] ¿Se usa una Server Function para obtener datos en lugar de un Server Component?

## Referencias

- [Server Components](https://react.dev/reference/rsc/server-components)
- [Server Functions](https://react.dev/reference/rsc/server-functions)
- [`'use client'`](https://react.dev/reference/rsc/use-client)
- [`'use server'`](https://react.dev/reference/rsc/use-server)
- [use](https://react.dev/reference/react/use)
- [Next.js: Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
