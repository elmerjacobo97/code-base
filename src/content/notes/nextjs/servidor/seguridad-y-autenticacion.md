---
title: Seguridad y autenticación
description: Dónde comprobar la sesión en Next.js, cómo estructurar una capa de acceso a datos con DTOs, qué protege el framework y qué debes hacer tú, y cómo manejar variables de entorno y CSP.
level: avanzado
tags: [seguridad, autenticacion, dal, dto, server-only, csrf, env]
updatedOn: 2026-12-21
order: 3
---

## Qué es

Con Server Components cambian las suposiciones clásicas de seguridad del frontend: el código de servidor y el de cliente comparten módulos, las Server Actions son endpoints públicos y los datos cruzan la frontera por props. La regla de fondo es **tratar cada entrada como no confiable y comprobar identidad y permisos junto a los datos**, no en la UI.

## Cómo funciona

La documentación de Next.js propone tres formas de acceder a datos y pide **elegir una y no mezclarlas**:

- **APIs HTTP externas**: para proyectos grandes con backend propio; modelo de confianza cero.
- **Capa de acceso a datos (DAL)**: para proyectos nuevos; una biblioteca interna solo de servidor que autoriza y devuelve DTOs mínimos.
- **Acceso en el componente**: solo para prototipos; es fácil exponer datos privados sin querer.

```mermaid
flowchart LR
  A["Server Component<br/>o Server Action"] --> D["DAL (server-only)"]
  D --> V["verifySession()"]
  V -->|"sesión válida"| Q["consulta + comprobación de permisos"]
  V -->|"sin sesión"| X["redirect / error"]
  Q --> T["DTO mínimo"]
  T --> A
```

## Uso correcto

La DAL verifica la sesión (memoizada por render con `React.cache`) y devuelve **solo lo que el usuario puede ver**:

```ts
// lib/dal.ts
import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export const verifySession = cache(async () => {
	const token = (await cookies()).get('session')?.value;
	const session = await decryptSession(token);

	if (!session?.userId) redirect('/login');
	return { userId: session.userId };
});

export async function getProfileDto(slug: string) {
	const { userId } = await verifySession();
	const user = await db.user.findUnique({ where: { slug } });
	if (!user) return null;

	return {
		username: user.username,
		phoneNumber: user.id === userId ? user.phoneNumber : null, // privacy rule lives here
	};
}
```

La Server Action queda delgada y delega la autorización en la DAL:

```ts
// lib/posts.ts (server-only)
import 'server-only';

export async function deletePost(postId: string) {
	const { userId } = await verifySession();
	const post = await db.post.findUnique({ where: { id: postId } });

	if (!post) throw new Error('Not found');
	if (post.authorId !== userId) throw new Error('Forbidden'); // authorization, not just authentication

	await db.post.delete({ where: { id: postId } });
}
```

```ts
// app/posts/actions.ts
'use server';

import { revalidatePath } from 'next/cache';
import { deletePost } from '@/lib/posts';

export async function deletePostAction(postId: string) {
	await deletePost(postId); // auth and ownership are checked inside
	revalidatePath('/posts');
}
```

## Ejemplo real

Una página que **no** confía en un parámetro del cliente para decidir permisos:

```tsx
// Bad: trusting searchParams
export default async function Page({ searchParams }: { searchParams: Promise<{ isAdmin?: string }> }) {
	if ((await searchParams).isAdmin === 'true') return <AdminPanel />;
}

// Good: verify on every request, from the session
export default async function Page() {
	const session = await verifySession();
	if (await isAdmin(session.userId)) return <AdminPanel />;
	notFound();
}
```

## Buenas prácticas

- **Comprueba la identidad y los permisos cerca de los datos** (en la DAL), no solo en un layout o en Proxy: los layouts no se re-renderizan en cada navegación y el router renderiza cada segmento por separado. Un `return null` en el layout no impide acceder a las rutas hijas ni a las acciones.
- **Comprueba autorización, no solo autenticación**: ¿este usuario puede actuar sobre **este** recurso? Es lo que evita las vulnerabilidades IDOR.
- **Valida toda entrada**: `FormData`, `params`, `searchParams`, cabeceras. Un esquema comprueba la **forma**, no la **propiedad** del recurso.
- **Devuelve DTOs mínimos**: solo los campos que el cliente usa, con las reglas de privacidad aplicadas en la DAL.
- **Marca la DAL con `import 'server-only'`** y deja que solo ella lea `process.env` y la base de datos.
- **Sesiones en cookies `HttpOnly`, `Secure` y `SameSite`**, creadas en el servidor y con el mínimo de datos (id y rol; nada de email ni datos sensibles). Considera una librería de sesiones (iron-session, Jose) o de autenticación antes de implementarlo a mano.
- **Si usas Cache Components**, la lectura de sesión es de petición: va tras `<Suspense>`, y la identidad debe formar parte de la clave de cualquier caché por usuario.
- **Aplica límites de frecuencia** a operaciones costosas o abusables (login, envío de emails).
- **Audita lo que más poder tiene**: `proxy.ts` y `route.ts`.

## Errores comunes

```tsx
// Bad: authorization only in the page, the inline action has no check of its own
export default async function AdminPage() {
	const session = await auth();
	if (!session?.user?.isAdmin) redirect('/login');

	return (
		<form
			action={async () => {
				'use server';
				await db.record.deleteMany(); // anyone can POST to this action
			}}
		>
			<button>Borrar</button>
		</form>
	);
}

// Good: re-verify inside the action
```

```tsx
// Bad: the whole row reaches the Client Component
<Profile user={userRow} />

// Good: a DTO with only the fields the UI renders
<Profile user={await getProfileDto(slug)} />
```

```tsx
// Bad: mutating during render (logout from a query param), Next.js forbids cookies and revalidation in render
if ((await searchParams).logout) (await cookies()).delete('session');

// Good: a Server Action behind a <form action={logout}>
```

## Seguridad y rendimiento

- **Variables de entorno**: los `.env*` deben ir en `.gitignore`. Solo las `NEXT_PUBLIC_` llegan al navegador y se **inlinean en el build**. Deja que solo la DAL lea secretos.
- **CSRF**: las acciones solo aceptan POST y Next.js compara `Origin` con `Host`; con proxies o CDN, añade los orígenes fiables a `experimental.serverActions.allowedOrigins`.
- **Cifrado de closures**: las variables capturadas por una acción inline se cifran; con varias instancias autoalojadas, comparte `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` (base64 de 16, 24 o 32 bytes; por ejemplo `openssl rand -base64 32`). No conviertas el cifrado en tu única defensa.
- **Taint** (`experimental.taint`): capa extra que impide pasar objetos o valores marcados al cliente; no sustituye a filtrar en la DAL.
- **Content Security Policy con nonce**: lo genera Proxy por petición y exige **renderizado dinámico**; las páginas estáticas no pueden llevarlo.
- **Un `use client` con props amplias** o un esquema que acepta de más son los puntos que la propia documentación recomienda revisar primero.

## Al revisar código de IA

- [ ] ¿Cada Server Action y Route Handler verifica sesión y propiedad del recurso por sí mismo?
- [ ] ¿La autorización vive en un layout o en Proxy en lugar de junto a los datos?
- [ ] ¿Hay acceso a base de datos o `process.env` fuera de una capa `server-only`?
- [ ] ¿Se pasan filas completas a Client Components en lugar de DTOs?
- [ ] ¿Se decide un permiso a partir de `searchParams`, `params` o campos del formulario?
- [ ] ¿Hay secretos en variables `NEXT_PUBLIC_`?

## Referencias

- [Data security](https://nextjs.org/docs/app/guides/data-security)
- [Authentication](https://nextjs.org/docs/app/guides/authentication)
- [Authentication with Cache Components](https://nextjs.org/docs/app/guides/authentication-with-cache-components)
- [Content Security Policy](https://nextjs.org/docs/app/guides/content-security-policy)
- [Security in Next.js Server Components and Actions](https://nextjs.org/blog/security-nextjs-server-components-actions)
- [Seguridad web y OWASP](/conceptos/seguridad-web/)
