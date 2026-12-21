---
title: Efectos
description: Cuándo usar useEffect (y cuándo no), limpieza, StrictMode, useEffectEvent y useSyncExternalStore.
level: intermedio
tags: [useEffect, useEffectEvent, cleanup, strictmode, sincronizacion]
updatedOn: 2026-12-21
order: 3
---

## Qué es

Un **Efecto** es la vía de escape para **sincronizar un componente con un sistema externo** (red, suscripciones, timers, APIs del navegador, librerías de terceros). Si no hay un sistema externo de por medio, probablemente **no necesitas un Efecto**.

## Cómo funciona

```mermaid
flowchart TD
  A["Render"] --> B["Commit al DOM"]
  B --> C["Se ejecuta el Efecto (setup)"]
  C --> D{"¿Cambió alguna dependencia?"}
  D -- Sí --> E["Cleanup del Efecto anterior"]
  E --> C
  D -- No, desmontaje --> F["Cleanup final"]
```

- El Efecto se ejecuta **después** del commit, en el cliente. Nunca en el servidor.
- Cada Efecto describe **una** sincronización con su `setup` y su `cleanup` (deshacer lo que hizo `setup`).
- Las dependencias no se "eligen": son **todos los valores reactivos** (props, estado, variables del componente) que el Efecto lee.
- En desarrollo con `<StrictMode>`, React ejecuta un ciclo extra *setup → cleanup → setup* al montar para comprobar que el cleanup está bien escrito.

## Uso correcto

```tsx
import { useEffect } from 'react';

function useDocumentTitle(title: string) {
	useEffect(() => {
		const previousTitle = document.title;
		document.title = title;
		return () => {
			document.title = previousTitle;
		};
	}, [title]);
}
```

Suscripción a un sistema externo con `AbortController` para peticiones:

```tsx
function UserName({ userId }: { userId: string }) {
	const [name, setName] = useState<string | null>(null);

	useEffect(() => {
		const controller = new AbortController();

		fetch(`/api/users/${userId}`, { signal: controller.signal })
			.then((response) => response.json())
			.then((user) => setName(user.name))
			.catch((error) => {
				if (error.name !== 'AbortError') console.error(error);
			});

		return () => controller.abort();
	}, [userId]);

	return <p>{name ?? '...'}</p>;
}
```

## Ejemplo real

Cuando el Efecto debe leer el valor **más reciente** de algo sin volver a ejecutarse cuando ese algo cambia, usa `useEffectEvent` (React 19.2):

```tsx
import { useEffect, useEffectEvent } from 'react';

function ChatRoom({ roomId, theme }: { roomId: string; theme: 'light' | 'dark' }) {
	// Reads the latest `theme` but is not a dependency: changing the theme
	// must not reconnect to the room
	const onConnected = useEffectEvent(() => {
		showNotification('Connected!', theme);
	});

	useEffect(() => {
		const connection = createConnection(roomId);
		connection.on('connected', onConnected);
		connection.connect();
		return () => connection.disconnect();
	}, [roomId]);

	return <h1>Sala {roomId}</h1>;
}
```

Para leer un valor externo mutable (por ejemplo `navigator.onLine`) sin Efecto, usa `useSyncExternalStore`:

```tsx
import { useSyncExternalStore } from 'react';

function subscribe(callback: () => void) {
	window.addEventListener('online', callback);
	window.addEventListener('offline', callback);
	return () => {
		window.removeEventListener('online', callback);
		window.removeEventListener('offline', callback);
	};
}

export function useOnlineStatus() {
	return useSyncExternalStore(
		subscribe,
		() => navigator.onLine, // client
		() => true, // server
	);
}
```

## Buenas prácticas

- **Pregúntate primero si necesitas un Efecto.** Transformar datos para renderizar y responder a eventos del usuario **no** son casos de Efecto.
- **Escribe siempre el cleanup** si el setup suscribe, abre una conexión, crea un timer o añade un listener.
- **No omitas dependencias.** Si una dependencia "molesta" porque dispara de más, cambia el diseño (`useEffectEvent`, mover lógica al evento), no apagues el lint.
- **Un Efecto por sincronización.** Dos responsabilidades distintas son dos Efectos.
- **Mutaciones en el manejador del evento**, no en un Efecto que reacciona al estado.

## Errores comunes

```tsx
// Bad: Effect to compute derived state, an extra render with a stale value
const [fullName, setFullName] = useState('');
useEffect(() => {
	setFullName(`${firstName} ${lastName}`);
}, [firstName, lastName]);

// Good: derive during render
const fullName = `${firstName} ${lastName}`;
```

```tsx
// Bad: reacting to state to run something that belongs to an event
useEffect(() => {
	if (submitted) postOrder(order);
}, [submitted, order]);

// Good: do it in the handler
function handleSubmit() {
	postOrder(order);
}
```

```tsx
// Bad: no cleanup, listeners pile up (StrictMode shows it on mount)
useEffect(() => {
	window.addEventListener('resize', handleResize);
}, []);

// Good
useEffect(() => {
	window.addEventListener('resize', handleResize);
	return () => window.removeEventListener('resize', handleResize);
}, []);
```

```tsx
// Bad: fetch without cancellation, an old response can overwrite a newer one
useEffect(() => {
	fetch(`/api/search?q=${query}`).then((r) => r.json()).then(setResults);
}, [query]);
```

## Seguridad y rendimiento

- Una petición lanzada en un Efecto arranca **tarde** (tras hidratar) y crea cascadas. Para datos de la página, prefiere Server Components, un loader del framework o una librería de datos (TanStack Query).
- `useEffectEvent` solo se llama **desde Efectos** (u otros Effect Events). No lo pases a hijos, no lo llames en render ni en manejadores, y **no** lo pongas en el array de dependencias.
- Nunca uses `useEffectEvent` para esconder dependencias: es una vía para leer valores "no reactivos", no para silenciar el lint.

## Al revisar código de IA

- [ ] ¿Hay `useEffect` que solo hace `setState` a partir de otro estado o props?
- [ ] ¿Cada Efecto con suscripción, timer o fetch devuelve su cleanup o `AbortController`?
- [ ] ¿Hay `// eslint-disable react-hooks/exhaustive-deps`? Casi siempre esconde un bug.
- [ ] ¿Se hace `fetch` en un Efecto para datos que podrían venir del servidor?
- [ ] ¿Funciona con `<StrictMode>` sin duplicar peticiones ni listeners?

## Referencias

- [Synchronizing with Effects](https://react.dev/learn/synchronizing-with-effects)
- [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)
- [Separating Events from Effects](https://react.dev/learn/separating-events-from-effects)
- [useEffectEvent](https://react.dev/reference/react/useEffectEvent)
- [useSyncExternalStore](https://react.dev/reference/react/useSyncExternalStore)
