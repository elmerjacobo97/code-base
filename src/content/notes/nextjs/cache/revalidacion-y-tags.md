---
title: Revalidación y etiquetas de caché
description: Cómo invalidar datos cacheados por tiempo o bajo demanda con cacheTag, updateTag, revalidateTag, revalidatePath y refresh, y cuál elegir en cada caso.
level: intermedio
tags: [revalidate, cachetag, updatetag, revalidatetag, revalidatepath]
updatedOn: 2026-12-21
order: 2
---

## Qué es

Revalidar es **actualizar datos cacheados** sin redesplegar. Hay dos estrategias que se suelen combinar:

- **Por tiempo**: `cacheLife` refresca el dato cuando pasa su ventana de vida.
- **Bajo demanda**: tras una mutación (o un aviso externo) invalidas por **etiqueta** (`cacheTag` + `updateTag` o `revalidateTag`) o por **ruta** (`revalidatePath`).

## Cómo funciona

```mermaid
flowchart LR
  M["Mutación<br/>(Server Action o webhook)"] --> Q{"¿Dónde estás<br/>y qué necesitas?"}
  Q -->|"Server Action, el usuario debe ver su cambio ya"| U["updateTag"]
  Q -->|"Webhook o puede esperar un poco"| R["revalidateTag(tag, 'max')"]
  Q -->|"Una ruta concreta, sin etiquetas"| P["revalidatePath"]
  Q -->|"Estado fuera del caché"| F["refresh"]
```

| API | Dónde | Comportamiento |
| --- | --- | --- |
| `updateTag(tag)` | Solo Server Actions | Expira la etiqueta **ya**; la siguiente lectura espera datos nuevos (_read-your-own-writes_) |
| `revalidateTag(tag, 'max')` | Server Actions y Route Handlers | _Stale-while-revalidate_: sirve lo viejo y refresca en segundo plano |
| `revalidatePath(path)` | Server Actions y Route Handlers | Invalida todo lo cacheado de esa ruta |
| `refresh()` | Server Actions | Vuelve a pedir el RSC Payload de la ruta actual sin invalidar caché |

- `updateTag`, `revalidatePath` y `refresh` **re-renderizan la ruta actual en la misma respuesta** de la acción: no hace falta una segunda petición para ver el cambio.
- `revalidateTag` con un perfil de vida (`'max'`) **no** re-renderiza al momento: la página refleja el cambio en una lectura posterior.
- `updateTag` también **limpia las rutas prefetcheadas** del cliente, no solo las que usan la etiqueta.

## Uso correcto

Etiqueta al leer, invalida al escribir:

```ts
// lib/posts.ts
import { cacheLife, cacheTag } from 'next/cache';

export async function getPosts() {
	'use cache';
	cacheLife('max');
	cacheTag('posts');

	return db.post.findMany();
}

export async function getPost(id: string) {
	'use cache';
	cacheLife('max');
	cacheTag('posts', `post-${id}`);

	return db.post.findUnique({ where: { id } });
}
```

```ts
// app/posts/actions.ts
'use server';

import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';

export async function createPost(formData: FormData) {
	const post = await db.post.create({ data: { title: String(formData.get('title')) } });

	updateTag('posts'); // the list shows the new post right away
	redirect(`/posts/${post.id}`); // after the revalidation: redirect throws
}
```

## Ejemplo real

Un CMS avisa por webhook cuando cambia el contenido. El Route Handler comprueba un secreto y revalida con _stale-while-revalidate_ (`updateTag` no está disponible fuera de Server Actions):

```ts
// app/api/revalidate/route.ts
import { timingSafeEqual } from 'node:crypto';
import { revalidateTag } from 'next/cache';

function isValidSecret(received: string | null) {
	const expected = Buffer.from(process.env.REVALIDATE_SECRET ?? '');
	const actual = Buffer.from(received ?? '');
	return expected.length > 0 && expected.length === actual.length && timingSafeEqual(expected, actual);
}

export async function POST(request: Request) {
	if (!isValidSecret(request.headers.get('x-revalidate-secret'))) {
		return Response.json({ message: 'Unauthorized' }, { status: 401 });
	}

	revalidateTag('posts', 'max');
	return Response.json({ revalidated: true });
}
```

## Buenas prácticas

- **Prefiere etiquetas a rutas**: `revalidateTag`/`updateTag` apuntan a los datos exactos; `revalidatePath` puede invalidar de más.
- **Usa `updateTag` en formularios y ajustes** donde el usuario espera ver su cambio al instante; `revalidateTag(tag, 'max')` para contenido que tolera un pequeño retraso (blog, catálogo).
- **Nombra las etiquetas con un patrón estable** (`posts`, `post-${id}`): son sensibles a mayúsculas y admiten hasta 256 caracteres. Una misma etiqueta en varias funciones las revalida a la vez.
- **Combina `cacheLife('max')` con una etiqueta** para contenido de CMS, y deja que el webhook dispare la revalidación en lugar de refrescar por reloj.
- **Revalida antes de `redirect`**: `redirect` lanza una excepción y el código posterior no se ejecuta.
- **Protege los endpoints de revalidación** con un secreto comparado en tiempo constante o con la firma del proveedor.

## Errores comunes

```ts
// Bad: revalidateTag with a single argument, deprecated and a TypeScript error in Next.js 16
revalidateTag('posts');

// Good: pass a cacheLife profile
revalidateTag('posts', 'max');
```

```ts
// Bad: updateTag in a Route Handler, throws outside Server Actions
export async function POST() {
	updateTag('posts');
}

// Good: revalidateTag in Route Handlers and webhooks
export async function POST() {
	revalidateTag('posts', 'max');
	return Response.json({ revalidated: true });
}
```

```ts
// Bad: revalidating after redirect, never runs
redirect('/posts');
updateTag('posts');

// Good
updateTag('posts');
redirect('/posts');
```

## Seguridad y rendimiento

- **Un endpoint de revalidación sin autenticar permite a cualquiera vaciar tu caché**: exige un secreto.
- **Invalidar una ruta entera con `revalidatePath` en un sitio grande** regenera mucho más de lo necesario.
- **Con varias instancias** (autoalojado), la invalidación por etiqueta necesita un _cache handler_ compartido; en serverless, el caché en memoria no persiste entre peticiones.
- Una acción que no llama a ninguna de estas APIs devuelve solo su valor: **la ruta actual no se re-renderiza**.

## Al revisar código de IA

- [ ] ¿`revalidateTag` lleva el segundo argumento (`'max'`)?
- [ ] ¿Se usa `updateTag` fuera de una Server Action?
- [ ] ¿La revalidación va antes de `redirect`?
- [ ] ¿Cada función cacheada de la que depende una mutación tiene su `cacheTag`?
- [ ] ¿El webhook de revalidación valida un secreto o una firma?
- [ ] ¿Se usa `revalidatePath('/')` o rutas amplias donde bastaba una etiqueta?

## Referencias

- [Revalidating](https://nextjs.org/docs/app/getting-started/revalidating)
- [updateTag](https://nextjs.org/docs/app/api-reference/functions/updateTag)
- [revalidateTag](https://nextjs.org/docs/app/api-reference/functions/revalidateTag)
- [How revalidation works](https://nextjs.org/docs/app/guides/how-revalidation-works)
