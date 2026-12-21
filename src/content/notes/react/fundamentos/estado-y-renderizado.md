---
title: Estado y renderizado
description: Cómo funciona useState, por qué el estado es una instantánea, cómo evitar estado derivado y cuándo reiniciar con key.
level: fundamento
tags: [estado, useState, renderizado, inmutabilidad, key]
updatedOn: 2026-12-21
order: 2
---

## Qué es

El **estado** es la memoria de un componente entre renders. Llamar a `setState` no cambia la variable al instante: **programa un nuevo render** en el que `state` vale lo nuevo. Cada render ve el estado como una *instantánea* fija.

## Cómo funciona

```mermaid
flowchart LR
  A["Evento (click)"] --> B["setState(valor)"]
  B --> C["React encola el render"]
  C --> D["Render: state = valor nuevo"]
  D --> E["Commit al DOM"]
```

- Las actualizaciones se **agrupan** (batching): varias llamadas a `setState` en un mismo evento producen un solo render.
- React compara el estado nuevo con el anterior usando `Object.is`. Si es el mismo objeto, **no re-renderiza**: por eso hay que crear copias, no mutar.
- El estado vive **en la posición del árbol**. Mismo componente en la misma posición → mismo estado. Distinto tipo o distinta `key` → estado nuevo.

## Uso correcto

```tsx
import { useState } from 'react';

function Counter() {
	const [count, setCount] = useState(0);

	return (
		<button onClick={() => setCount((current) => current + 1)}>
			Clicks: {count}
		</button>
	);
}
```

Usa la **forma funcional** (`current => ...`) cuando el valor nuevo depende del anterior: dentro de un mismo evento, `count` es una instantánea y varias llamadas con `count + 1` pisarían el mismo valor.

## Ejemplo real

Guardar el **id seleccionado** y derivar el objeto al renderizar, en lugar de duplicarlo en otro estado:

```tsx
type Task = { id: string; title: string; done: boolean };

export function TaskPanel({ tasks }: { tasks: Task[] }) {
	const [selectedId, setSelectedId] = useState<string | null>(null);

	// Derived during render: always in sync, no Effect needed
	const selectedTask = tasks.find((task) => task.id === selectedId) ?? null;
	const pendingCount = tasks.filter((task) => !task.done).length;

	return (
		<>
			<p>{pendingCount} pendientes</p>
			<TaskList tasks={tasks} onSelect={setSelectedId} />
			{selectedTask && <TaskDetail task={selectedTask} />}
		</>
	);
}
```

Reiniciar todo el estado de un subárbol cuando cambia la entidad, con `key`:

```tsx
// When userId changes, ProfileForm and all its state are recreated
<ProfileForm key={userId} userId={userId} />
```

## Buenas prácticas

- **Estado mínimo**: guarda solo lo que no puedes calcular. Lo derivable se calcula en el render.
- **Actualizaciones inmutables**: crea objetos y arrays nuevos (`{ ...user, name }`, `items.filter(...)`, `toSorted`).
- **Eleva el estado** al ancestro común más cercano cuando dos componentes lo comparten; no lo dupliques.
- **Una fuente de verdad**: si dos estados se actualizan siempre juntos, probablemente son uno (o usa `useReducer`).
- **Reinicia con `key`** en lugar de sincronizar con un Efecto cuando cambia la identidad de lo que muestras.
- **Evita estados contradictorios**: en vez de `isSending` e `isSent` (que pueden ser `true` a la vez), usa un único `status: 'typing' | 'sending' | 'sent'`.
- **Aplana el estado anidado**: guarda un mapa por id y arrays de ids, así una actualización toca un solo nivel.
- **Inicializa lo costoso de forma perezosa**: `useState(() => parse(raw))` ejecuta la función solo en el primer render.
- **Si inicializas desde una prop a propósito**, nómbrala `initialX` para dejar claro que los cambios posteriores se ignoran.

## Errores comunes

```tsx
// Bad: mutating state, React sees the same reference and does not re-render
function addTodo(text: string) {
	todos.push({ id: crypto.randomUUID(), text });
	setTodos(todos);
}

// Good: new array
function addTodo(text: string) {
	setTodos((current) => [...current, { id: crypto.randomUUID(), text }]);
}
```

```tsx
// Bad: duplicated state kept in sync by hand (or by an Effect)
const [items, setItems] = useState<Item[]>([]);
const [count, setCount] = useState(0);

// Good: derive it
const count = items.length;
```

```tsx
// Bad: booleans that can contradict each other
const [isSending, setIsSending] = useState(false);
const [isSent, setIsSent] = useState(false);

// Good: one status, impossible states cannot be represented
const [status, setStatus] = useState<'typing' | 'sending' | 'sent'>('typing');
```

```tsx
// Bad: runs the expensive function on every render (only the first result is used)
const [data, setData] = useState(parseLargeJson(raw));

// Good: lazy initializer
const [data, setData] = useState(() => parseLargeJson(raw));
```

```tsx
// Bad: reading the state right after setting it
setCount(count + 1);
console.log(count); // still the old value (snapshot)

// Good: use the value you computed
const nextCount = count + 1;
setCount(nextCount);
console.log(nextCount);
```

## Seguridad y rendimiento

- **No guardes secretos ni tokens** en estado de cliente si pueden acabar en logs, DevTools o serialización.
- Estado en un componente alto provoca re-renders de todo el subárbol. Baja el estado al componente que lo usa o pasa `children` desde el padre (los `children` ya creados no se re-renderizan).
- No estimes el rendimiento a ojo: mide con React DevTools Profiler antes de memoizar (ver [Memoización y React Compiler](/react/rendimiento/memoizacion-y-compiler/)).

## Al revisar código de IA

- [ ] ¿Hay `push`, `splice`, `sort` o asignaciones directas sobre estado o props?
- [ ] ¿Hay dos `useState` que siempre cambian juntos o uno que se puede calcular del otro?
- [ ] ¿Usa `useEffect` para copiar props a estado? Mejor derivar o usar `key`.
- [ ] ¿Las actualizaciones que dependen del valor anterior usan la forma funcional?
- [ ] ¿Se guardan objetos completos cuando bastaría un id?
- [ ] ¿Hay varios booleanos (`isLoading`, `isError`, `isDone`) que deberían ser un solo `status`?
- [ ] ¿Se llama a una función costosa directamente en `useState(fn())` en vez de `useState(() => fn())`?

## Referencias

- [State: A Component's Memory](https://react.dev/learn/state-a-components-memory)
- [Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure)
- [Thinking in React](https://react.dev/learn/thinking-in-react)
- [Preserving and Resetting State](https://react.dev/learn/preserving-and-resetting-state)
