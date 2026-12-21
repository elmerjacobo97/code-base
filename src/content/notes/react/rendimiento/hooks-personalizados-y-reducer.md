---
title: Hooks personalizados y useReducer
description: Cómo extraer lógica reutilizable en hooks propios y cuándo useReducer ordena mejor el estado que varios useState.
level: intermedio
tags: [hooks, custom-hooks, useReducer, estado]
updatedOn: 2026-12-21
order: 1
---

## Qué es

Un **hook personalizado** es una función cuyo nombre empieza por `use` y que llama a otros hooks. Reutiliza **lógica con estado**, no estado: cada componente que lo llama obtiene su propia copia. `useReducer` concentra las transiciones de estado en una función pura `reducer(state, action)`.

## Cómo funciona

```mermaid
flowchart LR
  A["Evento"] --> B["dispatch(action)"]
  B --> C["reducer(state, action)"]
  C --> D["Nuevo estado"]
  D --> E["Re-render"]
```

- Las **reglas de los hooks** aplican igual: se llaman en el nivel superior, en el mismo orden, solo desde componentes u otros hooks. Por eso el prefijo `use` importa: el linter lo usa para verificarlas.
- El reducer debe ser **puro**: sin fetch, sin `Date.now()`, sin mutar. En desarrollo React lo ejecuta dos veces para detectarlo.
- Un hook que devuelve funciones o valores nuevos en cada render hace que sus consumidores los traten como cambiados.

## Uso correcto

```tsx
import { useState } from 'react';

// One responsibility: remember a value in localStorage
export function useLocalStorage<T>(key: string, initialValue: T) {
	const [value, setValue] = useState<T>(() => {
		const stored = localStorage.getItem(key);
		return stored ? (JSON.parse(stored) as T) : initialValue;
	});

	function update(next: T) {
		setValue(next);
		localStorage.setItem(key, JSON.stringify(next));
	}

	return [value, update] as const;
}
```

> Si el componente se renderiza también en el servidor (SSR), `localStorage` no existe allí: lee el valor en un Efecto o con `useSyncExternalStore`.

## Ejemplo real

Un carrito con varias acciones relacionadas: `useReducer` con acciones tipadas como unión discriminada.

```tsx
type CartItem = { id: string; name: string; quantity: number };

type CartAction =
	| { type: 'added'; item: Omit<CartItem, 'quantity'> }
	| { type: 'quantityChanged'; id: string; quantity: number }
	| { type: 'removed'; id: string };

function cartReducer(items: CartItem[], action: CartAction): CartItem[] {
	switch (action.type) {
		case 'added': {
			const existing = items.find((item) => item.id === action.item.id);
			if (existing) {
				return items.map((item) =>
					item.id === existing.id ? { ...item, quantity: item.quantity + 1 } : item,
				);
			}
			return [...items, { ...action.item, quantity: 1 }];
		}
		case 'quantityChanged':
			return items.map((item) =>
				item.id === action.id ? { ...item, quantity: action.quantity } : item,
			);
		case 'removed':
			return items.filter((item) => item.id !== action.id);
		default: {
			const unhandled: never = action;
			throw new Error(`Unhandled action: ${JSON.stringify(unhandled)}`);
		}
	}
}

export function useCart() {
	const [items, dispatch] = useReducer(cartReducer, []);
	const total = items.reduce((sum, item) => sum + item.quantity, 0);
	return { items, total, dispatch };
}
```

## Buenas prácticas

- **Extrae un hook cuando haya lógica con estado repetida**, no por estética. Tres líneas que solo usa un componente no necesitan hook.
- **Nombra por intención**: `useOnlineStatus`, `useDebouncedValue`; evita `useData` o `useStuff`.
- **Un hook, una responsabilidad.** Si devuelve diez cosas, es un componente disfrazado.
- **Usa `useReducer`** cuando varias acciones modifican el mismo estado o la siguiente depende de reglas. Con un valor simple, `useState` basta.
- **Nombra las acciones por lo que pasó** (`added`, `removed`), no por la mutación (`setItems`).

## Errores comunes

```tsx
// Bad: a hook called conditionally
function Profile({ user }: { user: User | null }) {
	if (!user) return null;
	const [tab, setTab] = useState('info'); // order changes between renders
}

// Good: hooks first, early return after
function Profile({ user }: { user: User | null }) {
	const [tab, setTab] = useState('info');
	if (!user) return null;
}
```

```tsx
// Bad: side effects inside the reducer
function reducer(state: State, action: Action) {
	fetch('/api/log', { method: 'POST' }); // runs twice in dev, impure
	return { ...state };
}
```

```tsx
// Bad: a hook that is "just a function with a name" (no hooks inside)
function useFormatPrice(value: number) {
	return `$${value.toFixed(2)}`;
}

// Good: a plain function
function formatPrice(value: number) {
	return `$${value.toFixed(2)}`;
}
```

## Seguridad y rendimiento

- Un hook que lee `localStorage`/`sessionStorage` expone esos datos a cualquier script de la página (XSS): no guardes tokens de sesión ahí; usa cookies `HttpOnly`.
- `JSON.parse` sobre datos del almacenamiento puede fallar o devolver una forma inesperada: envuélvelo en `try/catch` y valida con un schema (Zod).
- Si un hook crea suscripciones (listeners, timers), debe limpiarlas en el cleanup del Efecto.

## Al revisar código de IA

- [ ] ¿Los hooks se llaman siempre en el mismo orden (sin `if`, bucles ni `return` previos)?
- [ ] ¿El reducer es puro y devuelve estado nuevo sin mutar?
- [ ] ¿Hay `useXxx` que no llaman a ningún hook (debería ser una función normal)?
- [ ] ¿El hook limpia sus suscripciones y no depende de `window` durante el render?
- [ ] ¿Se usa `useReducer` para algo que es un solo valor booleano?

## Referencias

- [Reusing Logic with Custom Hooks](https://react.dev/learn/reusing-logic-with-custom-hooks)
- [Extracting State Logic into a Reducer](https://react.dev/learn/extracting-state-logic-into-a-reducer)
- [Rules of Hooks](https://react.dev/reference/rules/rules-of-hooks)
