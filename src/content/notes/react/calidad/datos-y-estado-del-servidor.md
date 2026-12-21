---
title: Datos y estado del servidor
description: Cómo cargar datos sin waterfalls, separar estado de servidor de estado de UI y usar TanStack Query como se espera.
level: intermedio
tags: [datos, waterfalls, tanstack-query, suspense, cache]
updatedOn: 2026-12-21
order: 1
---

## Qué es

Los datos que vienen de una API o base de datos son **estado del servidor**: el servidor es su dueño, tu app solo guarda una copia que puede quedar vieja. Es distinto del **estado de UI** (un modal abierto, un input), que es tuyo y síncrono. Mezclarlos en un `useState` o en un store global es la fuente de la mayoría de bugs de datos.

El mayor coste de rendimiento al cargar datos son los **waterfalls**: peticiones que esperan a otras sin necesidad.

## Cómo funciona

```mermaid
flowchart LR
  subgraph Waterfall
    A1["await user"] --> A2["await posts"] --> A3["await stats"]
  end
  subgraph Paralelo
    B1["user"]
    B2["posts"]
    B3["stats"]
  end
  Waterfall -- "Promise.all" --> Paralelo
```

- **Orden de preferencia** para cargar datos: Server Component o loader del framework → librería de datos (TanStack Query, SWR) → `fetch` en un Efecto (último recurso).
- Un `await` detiene la función. Si dos peticiones son independientes y las esperas en serie, el tiempo total es la **suma**; en paralelo, el **máximo**.
- En Server Components, `cache()` de React deduplica el mismo cálculo o fetch **dentro de una petición**, así varios componentes pueden pedir el mismo dato sin repetirlo.
- En TanStack Query, la `queryKey` funciona como el array de dependencias de un Efecto: si cambia, se vuelve a pedir.

## Uso correcto

Paralelizar lo independiente, y empezar pronto lo que se usará después:

```ts
// Good: independent requests run together
const [user, posts] = await Promise.all([getUser(id), getPosts(id)]);

// Good: start early, await late
const statsPromise = getStats(id); // starts now
const user = await getUser(id);
const stats = await statsPromise;
```

Comprobar condiciones baratas **antes** de esperar:

```ts
// Bad: always waits for the flag, even when the result is unused
async function handle(skip: boolean) {
	const flags = await loadFlags();
	if (skip) return null;
	return render(flags);
}

// Good
async function handle(skip: boolean) {
	if (skip) return null;
	const flags = await loadFlags();
	return render(flags);
}
```

Deduplicar en una petición con `cache()` (Server Components):

```tsx
import { cache } from 'react';

export const getUser = cache(async (id: string) => db.users.get(id));

// Layout and Page can both call getUser(id): one query per request
```

## Ejemplo real

Con TanStack Query v5, define la consulta una vez con `queryOptions` (la clave y la función quedan juntas) y reutilízala:

```tsx
import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export function todosOptions(filter: 'all' | 'done') {
	return queryOptions({
		queryKey: ['todos', filter], // every variable used by queryFn goes in the key
		queryFn: () => fetchTodos(filter),
		staleTime: 30_000,
	});
}

export function TodoList({ filter }: { filter: 'all' | 'done' }) {
	const { data, isPending, error } = useQuery(todosOptions(filter));

	if (isPending) return <p>Cargando...</p>;
	if (error) return <p role="alert">No se pudo cargar.</p>;
	return <ul>{data.map((todo) => <li key={todo.id}>{todo.title}</li>)}</ul>;
}

export function useAddTodo() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: addTodo,
		onSettled: () => queryClient.invalidateQueries({ queryKey: ['todos'] }),
	});
}
```

Cambiar `filter` cambia la `queryKey` y React Query vuelve a pedir; no hace falta ningún Efecto.

## Buenas prácticas

- **Separa estado de servidor y de UI.** Los datos del servidor viven en una caché (TanStack Query, SWR o el framework); el estado de UI, en `useState`.
- **Paraleliza lo independiente** con `Promise.all` y usa `Suspense` para hacer streaming de las partes lentas sin bloquear el resto.
- **Espera tarde:** haz el `await` solo en la rama donde se usa el valor.
- **La `queryKey` lleva todas las variables** que usa `queryFn`, igual que un array de dependencias.
- **Centraliza cada consulta** (`queryOptions` o un hook por consulta) para compartir clave y configuración.
- **Ajusta `staleTime` primero**: controla cuándo un dato se considera viejo. `gcTime` (antes `cacheTime`) solo controla cuánto se conserva la caché inactiva.

## Errores comunes

```tsx
// Bad: copying query data into state, you lose background updates
const { data } = useQuery(todosOptions('all'));
const [todos, setTodos] = useState(data);

// Good: use the data from the query directly
const { data: todos } = useQuery(todosOptions('all'));
```

```tsx
// Bad: a request in an Effect, no cancellation, and it starts after hydration
useEffect(() => {
	fetch(`/api/search?q=${query}`).then((r) => r.json()).then(setResults);
}, [query]);
```

```ts
// Bad: sequential awaits for independent data
const user = await getUser(id);
const posts = await getPosts(id);
```

```ts
// Bad: key that does not include the filter, every filter shares one cache entry
useQuery({ queryKey: ['todos'], queryFn: () => fetchTodos(filter) });
```

## Seguridad y rendimiento

- Los waterfalls en el servidor retrasan el **primer byte**; en el cliente, el **primer contenido útil**. Es lo primero que conviene revisar al medir.
- No pongas datos sensibles en la `queryKey` (aparecen en DevTools y logs).
- Invalida la caché tras una mutación (`invalidateQueries`) o la UI muestra datos viejos.
- Los datos de una caché de cliente son visibles para el usuario: la autorización real se hace en el servidor.

## Al revisar código de IA

- [ ] ¿Hay `await` en serie sobre peticiones independientes?
- [ ] ¿Se hace `fetch` en un Efecto para datos que podrían venir del servidor o de una librería de datos?
- [ ] ¿Los datos de una query se copian a `useState`?
- [ ] ¿La `queryKey` incluye todas las variables que usa `queryFn`?
- [ ] ¿Se usa `cacheTime` en TanStack Query v5 (ahora es `gcTime`)?

## Referencias

- [TanStack Query: queryOptions](https://tanstack.com/query/latest/docs/framework/react/guides/query-options)
- [TkDodo: Practical React Query](https://tkdodo.eu/blog/practical-react-query)
- [React: cache](https://react.dev/reference/react/cache)
- [React: Suspense](https://react.dev/reference/react/Suspense)
