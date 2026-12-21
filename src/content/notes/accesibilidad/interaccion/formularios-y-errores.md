---
title: Formularios y errores
description: Cómo etiquetar campos, asociar ayudas y mostrar errores claros, para que cualquier persona complete un formulario sin frustrarse.
level: intermedio
tags: [formularios, label, errores, aria-describedby, autocomplete]
updatedOn: 2026-12-21
order: 2
---

## Qué es

Un formulario accesible deja claro **qué se pide**, **cómo** y, cuando algo falla, **qué pasó y cómo arreglarlo**. Es la parte donde la accesibilidad y la experiencia de usuario se tocan más: un error confuso frustra a todos, y a quien usa lector de pantalla puede dejarlo sin salida.

## Cómo funciona

```mermaid
sequenceDiagram
  participant U as Usuario
  participant F as Formulario
  U->>F: Envía con un campo inválido
  F->>F: Valida y construye mensajes
  F-->>U: Resumen de errores (foco aquí)
  U->>F: Activa un enlace del resumen
  F-->>U: Foco en el campo, con su mensaje enlazado
```

- La **etiqueta** (`<label for>`) es el nombre del campo; aumenta además el área de clic y es necesaria para el control por voz.
- `aria-describedby` enlaza la **ayuda** y el **mensaje de error** con el campo para que se anuncien al enfocarlo.
- `aria-invalid="true"` indica error, pero **no dice cuál**: debe acompañarse de un mensaje.
- Criterios relacionados: 3.3.1 Identificación de errores (A), 3.3.2 Etiquetas o instrucciones (A), 3.3.3 Sugerencia ante errores (AA), 3.3.4 Prevención de errores en acciones legales, financieras o de datos (AA), 1.3.5 Propósito de la entrada (AA).

## Uso correcto

```tsx
import { useId } from 'react';

type FieldProps = { label: string; name: string; hint?: string; error?: string } & React.ComponentProps<'input'>;

export function TextField({ label, name, hint, error, ...inputProps }: FieldProps) {
	const id = useId();
	const hintId = hint ? `${id}-hint` : undefined;
	const errorId = error ? `${id}-error` : undefined;

	return (
		<div>
			<label htmlFor={id}>{label}</label>
			{hint && <p id={hintId}>{hint}</p>}
			<input
				id={id}
				name={name}
				aria-invalid={error ? true : undefined}
				aria-describedby={[hintId, errorId].filter(Boolean).join(' ') || undefined}
				{...inputProps}
			/>
			{error && <p id={errorId}>{error}</p>}
		</div>
	);
}
```

Autocompletado para los datos personales (criterio 1.3.5):

```html
<input name="email" type="email" autocomplete="email" />
<input name="nombre" autocomplete="given-name" />
```

## Ejemplo real

Al enviar con errores, muestra un **resumen** arriba, mueve el foco a él y enlaza cada error con su campo. No borres lo que el usuario escribió.

```tsx
function ErrorSummary({ errors }: { errors: { field: string; message: string }[] }) {
	const ref = useRef<HTMLDivElement>(null);
	useEffect(() => ref.current?.focus(), [errors]);

	if (errors.length === 0) return null;

	return (
		<div ref={ref} tabIndex={-1} role="alert">
			<h2>Hay un problema</h2>
			<ul>
				{errors.map((error) => (
					<li key={error.field}>
						<a href={`#${error.field}`}>{error.message}</a>
					</li>
				))}
			</ul>
		</div>
	);
}
```

Mensajes que explican y ayudan, no que acusan:

```text
Bad:  "Campo inválido"        "Error"        "Te olvidaste del email"
Good: "Escribe tu correo, por ejemplo nombre@ejemplo.com"
```

## Buenas prácticas

- **Una etiqueta visible por campo**, siempre asociada con `for`/`id` (o `useId` en React). El `placeholder` es solo una pista de ejemplo.
- **Ayuda con `aria-describedby`**, y no metas instrucciones largas en la etiqueta.
- **Errores en texto claro**, junto al campo, que digan qué pasó y cómo corregirlo. Nunca solo color, ícono o borde rojo.
- **Valida al salir del campo o al enviar**, no en cada tecla; limpia el error en cuanto se corrige.
- **Mueve el foco** al resumen de errores (o al primer campo inválido) tras un envío fallido.
- **No borres la entrada** al mostrar errores y no pidas lo mismo dos veces en el mismo proceso (3.3.7).
- **Previene errores graves**: en pagos, borrados y datos importantes, ofrece revisar, confirmar o deshacer.
- **Usa `autocomplete` correcto** y permite **pegar** en campos de contraseña o código.
- **Valida siempre también en el servidor**; la validación del navegador es solo experiencia de usuario.

## Errores comunes

```tsx
// Bad: placeholder as the only label, vanishes when typing and has low contrast
<input placeholder="Correo electrónico" />

// Good
<label htmlFor="email">Correo electrónico</label>
<input id="email" name="email" type="email" autoComplete="email" />
```

```tsx
// Bad: error shown only with a red border, nothing linked to the field
<input style={{ borderColor: 'red' }} />

// Good: text, linked and announced
<input aria-invalid="true" aria-describedby="email-error" />
<p id="email-error">Escribe un correo válido, por ejemplo nombre@ejemplo.com</p>
```

```tsx
// Bad: blocks pasting, hurts password managers and people with motor difficulties
<input type="password" onPaste={(event) => event.preventDefault()} />
```

## Seguridad y rendimiento

- Bloquear el pegado o el autocompletado en contraseñas y códigos **perjudica a la seguridad y a la accesibilidad**.
- Los mensajes de error no deben revelar si un usuario existe ("este correo no está registrado" en el login).
- La validación del cliente se puede saltar: valida y autoriza siempre en el servidor.

## Al revisar código de IA

- [ ] ¿Cada `input` tiene un `<label>` asociado (no solo `placeholder` o `aria-label`)?
- [ ] ¿Los errores son texto, están junto al campo y enlazados con `aria-describedby`?
- [ ] ¿Tras un envío fallido el foco va al resumen o al primer error, sin borrar lo escrito?
- [ ] ¿Se usa `autoComplete` y se permite pegar?
- [ ] ¿Las acciones destructivas o de pago piden confirmación o permiten deshacer?

## Referencias

- [WCAG 3.3.1 Identificación de errores](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html)
- [GOV.UK: Error message](https://design-system.service.gov.uk/components/error-message/)
- [GOV.UK: Error summary](https://design-system.service.gov.uk/components/error-summary/)
- [React: Accessibility](https://react.dev/learn/accessibility)
