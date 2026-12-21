---
title: Testing y accesibilidad
description: Cómo probar componentes como los usa una persona con Testing Library y construir interfaces accesibles con HTML semántico.
level: intermedio
tags: [testing, testing-library, accesibilidad, a11y, msw]
updatedOn: 2026-12-21
order: 3
---

## Qué es

Un buen test comprueba **lo que ve y hace el usuario**, no cómo está escrito el componente por dentro. Testing Library parte de ese principio: cuanto más se parezcan tus tests a cómo se usa el software, más confianza dan. Y como las consultas se hacen por rol y etiqueta, **un test difícil de escribir suele indicar una interfaz poco accesible**.

## Cómo funciona

```mermaid
flowchart LR
  A["render(Form)"] --> B["screen.getByRole('textbox', name)"]
  B --> C["await user.type(...)"]
  C --> D["await user.click(botón)"]
  D --> E["expect(...).toBeInTheDocument()"]
```

- **Prioridad de consultas** (de la documentación oficial): `getByRole` (con `name`) → `getByLabelText` → `getByPlaceholderText` → `getByText` → `getByDisplayValue` → `getByAltText` / `getByTitle` → `getByTestId` solo como último recurso.
- `getBy*` lanza error si no encuentra el elemento. `queryBy*` devuelve `null`: úsalo para comprobar que algo **no** está. `findBy*` espera a que aparezca (asíncrono).
- `userEvent` simula interacciones realistas (teclear, hacer clic, tabular) y es preferible a `fireEvent`.

## Uso correcto

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SubscribeForm } from './subscribe-form';

test('shows a confirmation after subscribing', async () => {
	const user = userEvent.setup();
	render(<SubscribeForm />);

	await user.type(screen.getByLabelText(/email/i), 'ada@example.com');
	await user.click(screen.getByRole('button', { name: /suscribirme/i }));

	expect(await screen.findByRole('status')).toHaveTextContent(/revisa tu correo/i);
});
```

Comprobar ausencia:

```tsx
expect(screen.queryByRole('alert')).not.toBeInTheDocument();
```

## Ejemplo real

Simula la red con **MSW** en lugar de sustituir `fetch` a mano: el componente hace su petición real y recibe una respuesta controlada.

```ts
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';

const server = setupServer(
	http.get('/api/todos', () => HttpResponse.json([{ id: '1', title: 'Escribir tests' }])),
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
```

Un formulario accesible, que además es fácil de probar:

```tsx
import { useId } from 'react';

function EmailField({ error }: { error?: string }) {
	const id = useId();
	const errorId = `${id}-error`;

	return (
		<div>
			<label htmlFor={id}>Email</label>
			<input
				id={id}
				name="email"
				type="email"
				autoComplete="email"
				aria-invalid={error ? true : undefined}
				aria-describedby={error ? errorId : undefined}
			/>
			{error && (
				<p id={errorId} role="alert">
					{error}
				</p>
			)}
		</div>
	);
}
```

## Buenas prácticas

- **Prueba comportamiento, no implementación.** No compruebes estado interno ni nombres de funciones.
- **Prioriza tests de integración** (varios componentes juntos con red simulada) y deja los unitarios para utilidades y lógica compleja.
- **Usa `screen`** y consultas por rol y etiqueta; `getByTestId` solo cuando nada más sirve.
- **`findBy*` para lo asíncrono**, no `waitFor` con un `getBy*` dentro.
- **HTML semántico primero**: `<button>`, `<a href>`, `<label>`, `<nav>`, `<dialog>`. Un `<div onClick>` no es enfocable ni anuncia su rol.
- **Genera ids con `useId`** para enlazar `label`, `aria-describedby` y errores. En JSX se escribe `htmlFor`.
- **Añade `eslint-plugin-jsx-a11y`** (y `eslint-plugin-testing-library`): atrapan errores comunes antes de ejecutar nada.

## Errores comunes

```tsx
// Bad: clickable div, not focusable, no role, no keyboard support
<div onClick={save}>Guardar</div>

// Good
<button type="button" onClick={save}>
	Guardar
</button>
```

```tsx
// Bad: querying by implementation details
const input = container.querySelector('#email');
screen.getByTestId('submit-button');

// Good: how the user finds it
screen.getByLabelText(/email/i);
screen.getByRole('button', { name: /enviar/i });
```

```tsx
// Bad: testing internal state
expect(component.state.isOpen).toBe(true);

// Good: test what the user sees
expect(screen.getByRole('dialog')).toBeVisible();
```

```tsx
// Bad: placeholder as the only label
<input placeholder="Email" />
```

## Seguridad y rendimiento

- Los tests con red real o datos reales pueden filtrar información sensible o ser lentos y frágiles: simula la red.
- Las pruebas automáticas de accesibilidad (axe) detectan solo una parte de los problemas; completa con teclado y lector de pantalla.
- Un `data-testid` llega al HTML de producción: no pongas información sensible en él.
- Mueve el foco de forma deliberada al abrir un diálogo o cambiar de vista, y devuélvelo al cerrar.

## Al revisar código de IA

- [ ] ¿Los tests usan `getByRole`/`getByLabelText` en lugar de `container.querySelector` o `getByTestId`?
- [ ] ¿Se usa `userEvent` y `findBy*` para interacciones y esperas?
- [ ] ¿Hay `div`/`span` con `onClick` en lugar de `button` o `a`?
- [ ] ¿Cada input tiene un `<label>` (no solo `placeholder`) y sus errores enlazados con `aria-describedby`?
- [ ] ¿Se mockea `fetch` directamente en lugar de usar MSW o la capa de red?

## Referencias

- [Testing Library: Guiding principles](https://testing-library.com/docs/guiding-principles)
- [Testing Library: About queries](https://testing-library.com/docs/queries/about)
- [React: Accessibility](https://react.dev/learn/accessibility)
- [web.dev: Accessibility auditing](https://web.dev/articles/accessibility-auditing-react)
- [Sección de Accesibilidad: auditoría y pruebas](/accesibilidad/calidad/auditoria-y-pruebas/)
