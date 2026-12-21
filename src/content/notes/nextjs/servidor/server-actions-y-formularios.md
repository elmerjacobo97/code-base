---
title: Server Actions y formularios
description: Cómo funcionan las Server Actions en Next.js, qué devuelve cada respuesta, el despacho secuencial, la validación con errores como valor y qué revalidar tras mutar.
level: intermedio
tags: [server-actions, formularios, use-server, useactionstate, validacion]
updatedOn: 2026-12-21
order: 1
---

## Qué es

- Una **Server Function** es una función `async` del servidor que el cliente invoca por red. Una **Server Action** es una Server Function usada para **mutar datos** desde un formulario o un manejador de eventos.
- Se declara con `'use server'`, en el archivo (todas sus exportaciones) o dentro de una función.
- Esta nota cubre lo específico de Next.js. Los hooks (`useActionState`, `useOptimistic`, `useFormStatus`) están en [Formularios y acciones](/react/react-19/formularios-y-acciones/).

## Cómo funciona

```mermaid
sequenceDiagram
  participant C as Cliente
  participant S as Servidor
  C->>S: POST a la página (referencia de acción + FormData)
  Note over S: comprueba Origin y Host, límite de 1 MB
  S->>S: ejecuta la acción (valida, autoriza, muta)
  S->>S: updateTag / revalidatePath / refresh / cookies / redirect
  S-->>C: valor de retorno + RSC Payload de la ruta actual
  C->>C: useActionState recibe el valor y la UI se actualiza
```

- **Una sola respuesta lleva los datos y la UI**: el valor que devuelve la acción y el RSC Payload re-renderizado de la ruta actual. No hace falta una segunda petición para ver el cambio.
- Eso ocurre si la acción llama a `updateTag`, `revalidatePath`, `refresh`, modifica `cookies()` o hace `redirect`. Una acción que no hace nada de eso devuelve solo su valor y la ruta no se re-renderiza.
- **El cliente despacha las acciones de una en una**: si el usuario dispara tres seguidas, la segunda espera a la primera. No uses `Promise.all` para paralelizar acciones; haz el trabajo paralelo dentro de una sola acción.
- Los formularios en Server Components funcionan **sin JavaScript** (mejora progresiva); en Client Components se encolan hasta hidratar.

## Uso correcto

La acción más simple, usada como `action` de un formulario:

```ts
// app/notes/actions.ts
'use server';

import { updateTag } from 'next/cache';
import { auth } from '@/lib/auth';

export async function createNote(formData: FormData) {
	const session = await auth();
	if (!session?.user) throw new Error('Unauthorized');

	await db.note.create({
		data: { title: String(formData.get('title')), authorId: session.user.id },
	});

	updateTag('notes');
}
```

```tsx
// app/notes/page.tsx (Server Component)
import { createNote } from './actions';

export default function Page() {
	return (
		<form action={createNote}>
			<label htmlFor="title">Título</label>
			<input id="title" name="title" required />
			<button type="submit">Crear</button>
		</form>
	);
}
```

## Ejemplo real

Un formulario con validación en el servidor: **errores esperados como valor de retorno** (no lanzados) y los valores enviados de vuelta para repoblar los campos:

```ts
// app/posts/types.ts
export type CreatePostState = {
	fieldErrors?: { title?: string[] };
	values?: { title: string };
};
```

```ts
// app/posts/actions.ts
'use server';

import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import type { CreatePostState } from './types';

const createPostSchema = z.object({
	title: z.string().trim().min(3, 'El título debe tener al menos 3 caracteres'),
});

export async function createPost(
	_previousState: CreatePostState,
	formData: FormData,
): Promise<CreatePostState> {
	const session = await auth();
	if (!session?.user) throw new Error('Unauthorized');

	const title = String(formData.get('title') ?? '');
	const parsed = createPostSchema.safeParse({ title });

	if (!parsed.success) {
		return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values: { title } };
	}

	const post = await db.post.create({ data: { title: parsed.data.title, authorId: session.user.id } });

	updateTag('posts');
	redirect(`/posts/${post.id}`); // throws: nothing after this line runs
}
```

```tsx
// app/posts/create-post-form.tsx
'use client';

import { useActionState } from 'react';
import { createPost } from './actions';

export function CreatePostForm() {
	const [state, formAction, pending] = useActionState(createPost, {});
	const titleError = state.fieldErrors?.title?.[0];

	return (
		<form action={formAction}>
			<label htmlFor="title">Título</label>
			<input
				id="title"
				name="title"
				defaultValue={state.values?.title}
				required
				aria-invalid={titleError ? true : undefined}
				aria-describedby={titleError ? 'title-error' : undefined}
			/>
			{titleError && (
				<p id="title-error" role="alert">
					{titleError}
				</p>
			)}
			<button type="submit" disabled={pending}>
				{pending ? 'Creando...' : 'Crear'}
			</button>
		</form>
	);
}
```

## Buenas prácticas

- **Usa acciones para mutar, no para leer**: las lecturas van en Server Components (se despachan de una en una y sin caché).
- **Valida, autentica y autoriza dentro de cada acción**, aunque el formulario solo se renderice en una página protegida (ver [Seguridad y autenticación](/nextjs/servidor/seguridad-y-autenticacion/)).
- **Modela los errores esperados como valor** (`{ fieldErrors }`, `{ message }`) y lanza solo ante fallos inesperados, que irán al `error.tsx` más cercano.
- **Devuelve solo lo que la UI pinta** (`{ success: true }`), nunca el registro de la base de datos.
- **Elige la revalidación según la necesidad**: `updateTag` si el usuario debe ver su cambio ya, `revalidatePath` para una ruta concreta, `refresh` si el dato vive fuera del caché (ver [Revalidación y etiquetas](/nextjs/cache/revalidacion-y-tags/)).
- **Muestra el estado de envío** con `pending` de `useActionState` o `useFormStatus` en un componente hijo del formulario, y deja el HTML nativo (`required`, `type`, `autocomplete`, `<label>`).
- **Mantén la acción delgada** y delega la lógica y la autorización en una capa de datos `server-only`.
- **Ofrece un camino de reintento** ante "Failed to find Server Action": un cliente con la versión anterior puede invocar un ID que ya no existe tras un deploy.

## Errores comunes

```ts
// Bad: trusting the client with the whole record and its ownership
export async function completeItem(item: Item) {
	await db.item.update({ where: { id: item.id }, data: { completed: true } });
}

// Good: take only the reference, derive the user from the session
export async function completeItem(itemId: string) {
	const session = await auth();
	if (!session?.user) return;

	const item = await db.item.findFirst({ where: { id: itemId, ownerId: session.user.id } });
	if (!item) return;

	await db.item.update({ where: { id: item.id }, data: { completed: true } });
}
```

```ts
// Bad: revalidating after redirect, it never runs
redirect('/posts');
updateTag('posts');

// Good: revalidate first
updateTag('posts');
redirect('/posts');
```

```tsx
// Bad: firing actions in parallel from the client, they run one at a time anyway
await Promise.all([saveA(), saveB()]);

// Good: one action that does both pieces of work
await saveBoth();
```

## Seguridad y rendimiento

- **Una Server Action es un endpoint POST público**: cualquiera que pueda enviar la misma petición puede invocarla. El renderizado condicional del formulario **no** es una barrera de seguridad.
- **Protecciones del framework**: comprueba que `Origin` coincide con `Host` (o `X-Forwarded-Host`) y limita el cuerpo a 1 MB. Con proxies o CDN distintos del dominio público, configura `experimental.serverActions.allowedOrigins`; para cuerpos mayores, `bodySizeLimit`.
- **IDs cifrados y código muerto eliminado**: las referencias a acciones se cifran en el build y las acciones sin uso se quitan del bundle del cliente. Los IDs rotan como máximo cada 14 días.
- Las variables que una acción **inline captura de su ámbito** (closure) se cifran antes de ir al cliente. Con varias instancias autoalojadas fija `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` con la misma clave en todas. No cuentes con el cifrado para proteger secretos.
- **Limita la frecuencia** en acciones costosas (envío de emails, escrituras) para evitar abuso.

## Al revisar código de IA

- [ ] ¿Cada acción comprueba sesión y propiedad del recurso, o solo confía en el id recibido?
- [ ] ¿Las entradas se validan con un esquema en la acción?
- [ ] ¿Los errores esperados se devuelven como valor y no se lanzan?
- [ ] ¿La acción devuelve un registro completo en lugar de lo que la UI necesita?
- [ ] ¿La revalidación va antes de `redirect` y usa `updateTag` o `revalidatePath` según el caso?
- [ ] ¿Se llama a la acción con `Promise.all` o dentro de `useEffect` sin `startTransition`?

## Referencias

- [Mutating data](https://nextjs.org/docs/app/getting-started/mutating-data)
- [Server Actions](https://nextjs.org/docs/app/guides/server-actions)
- [Forms](https://nextjs.org/docs/app/guides/forms)
- [Data security](https://nextjs.org/docs/app/guides/data-security)
- [Zod: error formatting](https://zod.dev/error-formatting)
