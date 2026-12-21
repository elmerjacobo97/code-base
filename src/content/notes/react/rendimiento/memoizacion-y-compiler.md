---
title: Memoización y React Compiler
description: Cuándo memo, useMemo y useCallback sirven de verdad, y cómo el React Compiler 1.0 los hace innecesarios en la mayoría de casos.
level: intermedio
tags: [rendimiento, memo, useMemo, useCallback, react-compiler]
updatedOn: 2026-12-21
order: 2
---

## Qué es

**Memoizar** es guardar el resultado de un cálculo (o un componente renderizado) para reutilizarlo mientras sus entradas no cambien. En React existen `memo`, `useMemo` y `useCallback`. El **React Compiler** (1.0 estable) hace esa memoización **automáticamente** en tiempo de compilación, por lo que en código nuevo casi nunca la escribes a mano.

## Cómo funciona

```mermaid
flowchart TD
  A["El padre se re-renderiza"] --> B{"¿Hijo con memo?"}
  B -- No --> C["El hijo se vuelve a ejecutar"]
  B -- Sí --> D{"¿Props iguales con Object.is?"}
  D -- Sí --> E["Se omite el render del hijo"]
  D -- No --> C
```

- Por defecto, cuando un componente se re-renderiza, **todos sus hijos también**, aunque sus props no hayan cambiado.
- `memo(Component)` compara cada prop con `Object.is`. Un objeto o función creados en el render del padre son **nuevos en cada render**, así que `memo` no sirve sin estabilizarlos.
- `useMemo(fn, deps)` cachea un valor; `useCallback(fn, deps)` cachea una función. Son una optimización: React puede descartar la caché.
- El **compilador** analiza el flujo de datos de cada componente y memoiza valores y funciones por sí mismo, incluso donde un hook no podría (por ejemplo, después de un `return` temprano).

## Uso correcto

Activar el compilador en Next.js (opción de nivel superior desde Next 16):

```bash
pnpm add -D babel-plugin-react-compiler
```

```ts
// next.config.ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
	reactCompiler: true,
};

export default nextConfig;
```

Para adoptarlo de forma gradual, usa el modo `annotation` y marca componentes concretos:

```ts
const nextConfig: NextConfig = {
	reactCompiler: { compilationMode: 'annotation' },
};
```

```tsx
export default function Page() {
	'use memo';
	// ...
}
```

Con Vite, usa `babel-plugin-react-compiler` (el plugin debe ir **primero** en la lista de Babel). Para excluir un componente: `'use no memo';` como primera línea de la función.

## Ejemplo real

Sin compilador, `memo` solo funciona si las props del hijo son estables:

```tsx
import { memo, useCallback, useMemo } from 'react';

const ExpensiveChart = memo(function ExpensiveChart({
	data,
	onSelect,
}: {
	data: Point[];
	onSelect: (id: string) => void;
}) {
	// heavy render
	return <canvas />;
});

function Dashboard({ rawData, filter }: { rawData: Point[]; filter: string }) {
	const data = useMemo(() => rawData.filter((point) => point.group === filter), [rawData, filter]);
	const handleSelect = useCallback((id: string) => console.log(id), []);

	return <ExpensiveChart data={data} onSelect={handleSelect} />;
}
```

Con el compilador activo, el mismo código se escribe sin `useMemo` ni `useCallback`:

```tsx
function Dashboard({ rawData, filter }: { rawData: Point[]; filter: string }) {
	const data = rawData.filter((point) => point.group === filter);
	return <ExpensiveChart data={data} onSelect={(id) => console.log(id)} />;
}
```

## Buenas prácticas

- **Mide antes de optimizar** con el Profiler de React DevTools. La mayoría de renders "lentos" no lo son.
- **Mueve el estado hacia abajo** o pasa `children` desde el padre: evita re-renders sin memoizar nada.
- **Con el compilador, no añadas memoización manual en código nuevo.** Mantén la existente: quitarla puede cambiar la salida del compilador.
- **Conserva `useMemo`/`useCallback` solo si necesitas control exacto**, por ejemplo un valor que es dependencia de un Efecto y no debe dispararlo de más.
- **Instala `eslint-plugin-react-hooks`** (preset `recommended-latest`): sus reglas detectan código que el compilador no puede optimizar. En DevTools verás el badge "Memo ✨" en los componentes compilados.

## Errores comunes

```tsx
// Bad: memo with an unstable prop, it re-renders anyway
<MemoizedRow style={{ color: 'red' }} onClick={() => select(id)} />

// Good (without Compiler): stable references
const style = useMemo(() => ({ color: 'red' }), []);
```

```tsx
// Bad: useMemo for a trivial operation, the cost of memoizing > the cost of computing
const fullName = useMemo(() => `${first} ${last}`, [first, last]);

// Good
const fullName = `${first} ${last}`;
```

```tsx
// Bad: custom memo comparison that ignores a function prop (stale closure)
memo(Row, (prev, next) => prev.id === next.id);
```

```tsx
// Bad: incomplete dependency array, also blocks the Compiler's analysis
const total = useMemo(() => price * quantity, [price]);

// Good
const total = useMemo(() => price * quantity, [price, quantity]);
```

## Seguridad y rendimiento

- La memoización **no es una garantía semántica**: React puede descartar la caché. Nunca pongas lógica de negocio que dependa de que se ejecute (o no) una vez.
- El compilador asume que respetas las **reglas de React** (render puro, sin mutar props ni estado). Si no las respetas, puede producir comportamientos inesperados: arregla el código o aísla el componente con `'use no memo'`.
- Cada `useMemo` tiene coste (comparar dependencias, retener memoria). Úsalo donde ahorre trabajo medible.

## Al revisar código de IA

- [ ] ¿Se envuelve todo en `useMemo`/`useCallback` "por si acaso"? Pide la medición que lo justifique.
- [ ] ¿Hay `memo` con props que son objetos o funciones literales (no sirve)?
- [ ] ¿Los arrays de dependencias están completos?
- [ ] ¿El proyecto tiene el compilador activo? Si sí, ¿se añadió memoización innecesaria?
- [ ] ¿Se muta algo durante el render (puede romper el compilador)?

## Referencias

- [React Compiler](https://react.dev/learn/react-compiler)
- [React Compiler v1.0](https://react.dev/blog/2025/10/07/react-compiler-1)
- [Installation](https://react.dev/learn/react-compiler/installation)
- [Next.js: reactCompiler](https://nextjs.org/docs/app/api-reference/config/next-config-js/reactCompiler)
- [memo](https://react.dev/reference/react/memo) · [useMemo](https://react.dev/reference/react/useMemo)
