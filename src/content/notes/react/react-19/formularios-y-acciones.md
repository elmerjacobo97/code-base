---
title: Formularios y acciones
description: Cómo funcionan las Actions de React 19 con useActionState, useFormStatus y useOptimistic, y cómo hacer formularios accesibles y seguros.
level: intermedio
tags: [formularios, actions, useActionState, useOptimistic, accesibilidad]
updatedOn: 2026-12-21
order: 1
---

## Qué es

En React 19, `<form action={fn}>` acepta **una función** en lugar de una URL. Esa función (una **Action**) corre dentro de una transición: React gestiona el estado `pending`, los errores y el reinicio del formulario. Tres hooks la acompañan: `useActionState` (resultado), `useFormStatus` (pending desde un hijo) y `useOptimistic` (UI optimista).

## Cómo funciona

```mermaid
sequenceDiagram
  participant U as Usuario
  participant F as form action
  participant A as Action (servidor o cliente)
  U->>F: Envía el formulario
  F->>A: action(prevState, formData)
  Note over F: isPending = true
  A-->>F: Devuelve el nuevo estado
  F->>F: Reinicia los campos no controlados
```

- La Action recibe `(prevState, formData)` cuando se usa con `useActionState`; solo `formData` si va directa a `<form action>`.
- Tras una Action **exitosa**, React **reinicia** los campos no controlados. Si devuelves un error de validación, también se reinician: devuelve los valores en el estado y úsalos como `defaultValue`.
- Los errores **esperados** (validación) se devuelven como estado. Si la Action **lanza**, React cancela las acciones en cola y el error llega al Error Boundary más cercano.
- Las acciones llamadas con `dispatchAction` se **encolan y ejecutan en orden**.

## Uso correcto

```tsx
'use client';

import { useActionState } from 'react';
import { subscribe } from './actions';

type SubscribeState = { ok: boolean; error?: string; email?: string };
const initialState: SubscribeState = { ok: false };

export function SubscribeForm() {
	const [state, formAction, isPending] = useActionState(subscribe, initialState);

	return (
		<form action={formAction}>
			<label htmlFor="email">Email</label>
			<input
				id="email"
				name="email"
				type="email"
				autoComplete="email"
				defaultValue={state.email}
				required
				aria-invalid={state.error ? true : undefined}
				aria-describedby={state.error ? 'email-error' : undefined}
			/>
			{state.error && (
				<p id="email-error" role="alert">
					{state.error}
				</p>
			)}
			<button type="submit" disabled={isPending}>
				{isPending ? 'Enviando...' : 'Suscribirme'}
			</button>
			{state.ok && <p role="status">Listo, revisa tu correo.</p>}
		</form>
	);
}
```

`useFormStatus` lee el estado del `<form>` padre desde un componente hijo (sin pasar props):

```tsx
import { useFormStatus } from 'react-dom';

function SubmitButton({ children }: { children: React.ReactNode }) {
	const { pending } = useFormStatus();
	return (
		<button type="submit" disabled={pending}>
			{children}
		</button>
	);
}
```

## Ejemplo real

Un formulario de contacto con validación en servidor. El estado devuelve **errores por campo** y los **valores enviados** para repoblar el formulario (React 19 reinicia los campos tras la Action):

```ts
// contact-state.ts (separate module: a 'use server' file can only export async functions)
export type ContactState = {
	ok: boolean;
	errors?: Partial<Record<'name' | 'email' | 'message', string>>;
	values?: { name: string; email: string; message: string };
};
```

```ts
// contact.ts
'use server';

import { z } from 'zod';
import type { ContactState } from './contact-state';

const contactSchema = z.object({
	name: z.string().trim().min(2, 'Escribe tu nombre.'),
	email: z.email('Email no válido.'),
	message: z.string().trim().min(20, 'Cuéntame un poco más.').max(5000),
});

export async function submitContact(
	_prevState: ContactState,
	formData: FormData,
): Promise<ContactState> {
	const values = {
		name: String(formData.get('name') ?? ''),
		email: String(formData.get('email') ?? ''),
		message: String(formData.get('message') ?? ''),
	};

	const parsed = contactSchema.safeParse(values);
	if (!parsed.success) {
		const errors: ContactState['errors'] = {};
		for (const issue of parsed.error.issues) {
			const field = issue.path[0];
			if (field === 'name' || field === 'email' || field === 'message') {
				errors[field] ??= issue.message;
			}
		}
		return { ok: false, errors, values };
	}

	await sendEmail(parsed.data);
	return { ok: true };
}
```

UI optimista para un "me gusta" (revierte solo si la Action falla):

```tsx
import { useOptimistic, startTransition } from 'react';

function LikeButton({ likes, onLike }: { likes: number; onLike: () => Promise<void> }) {
	const [optimisticLikes, addLike] = useOptimistic(likes, (current, delta: number) => current + delta);

	function handleClick() {
		startTransition(async () => {
			addLike(1);
			await onLike();
		});
	}

	return <button onClick={handleClick}>{optimisticLikes} me gusta</button>;
}
```

## Buenas prácticas

- **Valida siempre en el servidor** (Zod) aunque el cliente valide: la validación del navegador es UX, no seguridad.
- **Errores esperados como estado**, errores inesperados como excepción hacia un Error Boundary.
- **Usa HTML nativo primero**: `required`, `type="email"`, `autocomplete`, `<label for>`. Es accesible y funciona antes de que cargue JS.
- **Accesibilidad**: enlaza el error con `aria-describedby`, marca `aria-invalid`, anuncia resultados con `role="status"`/`role="alert"` y mueve el foco al primer campo inválido.
- **No desactives el submit para "forzar" validación**; desactívalo solo mientras `isPending` para evitar envíos dobles.
- **Valida al salir del campo (`blur`) o al enviar**, no en cada tecla.

## Errores comunes

```tsx
// Bad: onSubmit + preventDefault + manual pending state for something an Action already does
<form onSubmit={async (event) => {
	event.preventDefault();
	setPending(true);
	await save(new FormData(event.currentTarget));
	setPending(false);
}}>

// Good
<form action={formAction}>
```

```tsx
// Bad: the form clears after a validation error and the user loses everything
return { ok: false, error: 'Email no válido' };

// Good: return the submitted values and use them as defaultValue
return { ok: false, errors, values };
```

```ts
// Bad: exporting a non-function value from a 'use server' module
'use server';
export const initialState = { ok: false }; // fails at runtime

// Good: keep constants and types in a separate module
```

```tsx
// Bad: useOptimistic outside an Action, the value flashes and reverts
<button onClick={() => addLike(1)}>

// Good: call it inside startTransition or a form action
```

## Seguridad y rendimiento

- Una Server Function es un **endpoint público**: valida los argumentos, **autoriza al usuario** en cada mutación y limita la tasa de peticiones (honeypot, rate limit, CAPTCHA) en formularios abiertos.
- Limita el tamaño del cuerpo (en Next.js: `experimental.serverActions.bodySizeLimit`) si el formulario es solo texto.
- Nunca confíes en campos ocultos para decisiones de seguridad (precios, ids de usuario): el cliente los controla.
- Escapa el contenido que reenvías por correo o HTML; React escapa JSX, pero no las plantillas de email manuales.
- Con `permalink` en `useActionState` y Server Functions, el formulario funciona **antes de hidratar** (mejora progresiva).

## Al revisar código de IA

- [ ] ¿Valida en el servidor con un schema, o solo con `required` del navegador?
- [ ] ¿La Action devuelve los valores enviados para no vaciar el formulario tras un error?
- [ ] ¿Hay `onSubmit` con `preventDefault` y `useState` de loading donde bastaba `action` + `isPending`?
- [ ] ¿La Server Function comprueba autenticación y autorización?
- [ ] ¿Los errores tienen `aria-describedby`/`aria-invalid` y el estado final se anuncia (`role="status"`)?
- [ ] ¿El módulo `'use server'` exporta solo funciones async?

## Referencias

- [React 19: Actions](https://react.dev/blog/2024/12/05/react-19)
- [useActionState](https://react.dev/reference/react/useActionState)
- [useOptimistic](https://react.dev/reference/react/useOptimistic)
- [`<form>`](https://react.dev/reference/react-dom/components/form)
- [MDN: Client-side form validation](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Form_validation)
- [Accesibilidad: formularios y errores](/accesibilidad/interaccion/formularios-y-errores/)
