---
title: Transiciones, Suspense y Activity
description: Cómo mantener la UI fluida con useTransition y useDeferredValue, mostrar cargas con Suspense, preservar estado con Activity y animar con ViewTransition.
level: avanzado
tags: [useTransition, useDeferredValue, suspense, activity, view-transition]
updatedOn: 2026-12-21
order: 3
---

## Qué es

Son herramientas para controlar **qué se actualiza primero** y **qué se muestra mientras algo carga**:

- **Transition**: marca una actualización como no urgente; React la interrumpe si llega algo más importante (escribir, hacer clic).
- **Suspense**: muestra un `fallback` mientras un hijo espera datos o código.
- **`<Activity>`** (19.2): oculta un subárbol conservando su estado y desmontando sus Efectos.
- **`<ViewTransition>`** (estable en 19.3): anima cambios de UI con la View Transitions API del navegador.

## Cómo funciona

```mermaid
flowchart TD
  A["Usuario cambia de pestaña"] --> B["startTransition(() => setTab(...))"]
  B --> C["La UI actual sigue visible e interactiva"]
  C --> D{"¿El nuevo contenido suspende?"}
  D -- Sí --> E["isPending = true, sin saltar al fallback"]
  D -- No --> F["Se muestra el nuevo contenido"]
  E --> F
```

- Dentro de una transición, si el contenido ya visible vuelve a suspender, React **mantiene la UI anterior** en lugar de mostrar el fallback.
- `useDeferredValue(value)` devuelve una copia del valor que "se retrasa" mientras React renderiza lo urgente. Sirve cuando no controlas el `setState`.
- `<Activity mode="hidden">` aplica `display: none`, **destruye los Efectos** (corre su cleanup) y conserva el estado. Al volver a `visible`, restaura el estado y recrea los Efectos. También pre-renderiza con baja prioridad.

## Uso correcto

```tsx
import { useState, useTransition } from 'react';

function Tabs() {
	const [tab, setTab] = useState<'posts' | 'about'>('posts');
	const [isPending, startTransition] = useTransition();

	return (
		<>
			<button
				type="button"
				onClick={() => startTransition(() => setTab('about'))}
				aria-busy={isPending}
			>
				Acerca de
			</button>
			<Suspense fallback={<Spinner />}>
				{tab === 'posts' ? <Posts /> : <About />}
			</Suspense>
		</>
	);
}
```

Mantener el estado de una pestaña oculta con `<Activity>`:

```tsx
import { Activity } from 'react';

<Activity mode={isSidebarOpen ? 'visible' : 'hidden'}>
	<Sidebar />
</Activity>;
```

## Ejemplo real

Filtrado fluido de una lista pesada mientras el usuario escribe, con `useDeferredValue`:

```tsx
import { Suspense, useDeferredValue, useState } from 'react';

export function SearchPage() {
	const [query, setQuery] = useState('');
	const deferredQuery = useDeferredValue(query);
	const isStale = query !== deferredQuery;

	return (
		<>
			<input value={query} onChange={(event) => setQuery(event.target.value)} />
			<Suspense fallback={<p>Cargando...</p>}>
				<div style={{ opacity: isStale ? 0.6 : 1 }}>
					<Results query={deferredQuery} />
				</div>
			</Suspense>
		</>
	);
}
```

Animar un cambio con `<ViewTransition>` (solo en transiciones, `<Suspense>` o `useDeferredValue`):

```tsx
import { ViewTransition, startTransition } from 'react';

<ViewTransition>
	<Gallery photo={photo} />
</ViewTransition>;

startTransition(() => setPhoto(nextPhoto));
```

## Buenas prácticas

- **Marca como transición la navegación y los cambios de vista**, no el `setState` de un input de texto (las transiciones **no** pueden controlar inputs).
- **Coloca los límites de Suspense donde quieras ver un estado de carga** (una tarjeta, un panel), no uno por componente.
- **Combina Suspense con Error Boundaries**: una promesa rechazada llega al boundary de errores más cercano.
- **Usa varios Error Boundaries** alrededor de regiones independientes en lugar de uno global: un fallo en una tarjeta no debe tumbar toda la página. Reporta los errores de producción a un servicio de seguimiento.
- **Usa `<Activity>`** para pestañas o paneles cuyo estado interno quieres conservar (formularios a medias, scroll), en lugar de ocultarlos con CSS manual.
- **Respeta `prefers-reduced-motion`** en cualquier animación de `ViewTransition` (ver nota de CSS sobre animaciones).

## Errores comunes

```tsx
// Bad: a controlled text input inside a transition (typing lags)
startTransition(() => setText(event.target.value));

// Good: urgent state for the input, deferred value for the heavy list
const [text, setText] = useState('');
const deferredText = useDeferredValue(text);
```

```tsx
// Bad: state update after an await is no longer part of the transition
startTransition(async () => {
	await saveProfile();
	setSaved(true); // outside the transition
});

// Good: wrap the update that follows the await
startTransition(async () => {
	await saveProfile();
	startTransition(() => setSaved(true));
});
```

```tsx
// Bad: media inside a hidden Activity keeps playing (the DOM is not destroyed)
<Activity mode="hidden"><video src="/intro.mp4" autoPlay /></Activity>
```

Con `<Activity>`, el DOM persiste: pausa `<video>`/`<audio>` y cierra `<iframe>` en un cleanup de `useLayoutEffect`.

## Seguridad y rendimiento

- Una `fetch` dentro de un Efecto o manejador **no activa Suspense**. Solo lo hacen `use(promise)`, `lazy`, frameworks con soporte y streaming.
- La promesa que pasas a `use` debe estar **cacheada** (creada fuera del render o por una librería/Server Component); crearla en el render provoca recargas en bucle.
- Un `<Activity>` oculto sigue renderizando (con baja prioridad): no lo uses para montar cientos de paneles.
- Reveal throttling: React revela contenido de Suspense como mucho cada ~300 ms para evitar parpadeos.

## Al revisar código de IA

- [ ] ¿Se usa `startTransition` alrededor del `setState` de un input controlado?
- [ ] ¿Hay `setState` tras un `await` dentro de `startTransition` sin su propio `startTransition`?
- [ ] ¿Los límites de Suspense tienen su Error Boundary y un `fallback` con dimensiones similares (evitar CLS)?
- [ ] ¿Se renderiza `<Activity>` con medios o conexiones que siguen activos al ocultarse?
- [ ] ¿La animación de `ViewTransition` respeta `prefers-reduced-motion`?

## Referencias

- [useTransition](https://react.dev/reference/react/useTransition)
- [useDeferredValue](https://react.dev/reference/react/useDeferredValue)
- [Suspense](https://react.dev/reference/react/Suspense)
- [Activity](https://react.dev/reference/react/Activity)
- [React 19.3](https://react.dev/blog/2026/09/09/react-19-3)
