---
title: Refs y contexto
description: Cuándo usar useRef, ref como prop y cleanup en React 19, y cómo compartir datos con Context sin prop drilling.
level: intermedio
tags: [useRef, refs, context, use, react-19]
updatedOn: 2026-12-21
order: 4
---

## Qué es

- Una **ref** guarda un valor mutable que **no dispara re-render**: típicamente un nodo del DOM, un timer o un valor que el render no necesita mostrar.
- **Context** hace llegar un valor a cualquier descendiente sin pasarlo por props en cada nivel. Cuando el valor cambia, **todos los consumidores se re-renderizan**.

## Cómo funciona

```mermaid
flowchart TD
  P["ThemeContext value=dark"] --> A["Layout"]
  A --> B["Sidebar"]
  A --> C["Page"]
  C --> D["Button: use(ThemeContext)"]
  P -.->|"salta niveles"| D
```

- `useRef(initial)` devuelve `{ current }`. Cambiar `ref.current` **no** renderiza.
- React asigna `ref.current` al nodo DOM en el commit. Por eso se lee en Efectos y manejadores, **no durante el render**.
- En React 19, `ref` es una **prop normal** en componentes de función. `forwardRef` ya no hace falta en código nuevo y está planificado para deprecarse.
- Una *ref callback* puede **devolver una función de cleanup**: React la ejecuta al desmontar (y deja de llamar a la ref con `null`).
- `<Context value={...}>` se usa directamente como proveedor; `<Context.Provider>` está planificado para deprecarse. `use(Context)` lee el contexto y, a diferencia de `useContext`, puede llamarse dentro de `if` o bucles.

## Uso correcto

```tsx
import { useRef } from 'react';

function SearchBox() {
	const inputRef = useRef<HTMLInputElement>(null);

	return (
		<>
			<input ref={inputRef} />
			<button type="button" onClick={() => inputRef.current?.focus()}>
				Buscar
			</button>
		</>
	);
}
```

`ref` como prop y ref callback con cleanup (React 19):

```tsx
function TextField({ ref, ...props }: React.ComponentProps<'input'>) {
	return <input ref={ref} {...props} />;
}

<input
	ref={(node) => {
		const observer = new ResizeObserver(() => {});
		if (node) observer.observe(node);
		return () => observer.disconnect(); // runs on unmount
	}}
/>;
```

## Ejemplo real

Un contexto de tema tipado, con valor por defecto seguro y un hook que falla rápido si falta el proveedor:

```tsx
import { createContext, use, useState } from 'react';

type Theme = 'light' | 'dark';
type ThemeContextValue = { theme: Theme; toggle: () => void };

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
	const [theme, setTheme] = useState<Theme>('dark');
	const value = { theme, toggle: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')) };

	return <ThemeContext value={value}>{children}</ThemeContext>;
}

export function useTheme() {
	const context = use(ThemeContext);
	if (!context) throw new Error('useTheme must be used inside <ThemeProvider>');
	return context;
}
```

## Buenas prácticas

- **Usa refs para el DOM y para valores que no se pintan** (ids de timer, instancias de librerías). Si el valor se muestra, es estado.
- **Divide contextos** por frecuencia de cambio (tema vs. usuario vs. estado de UI) para limitar re-renders.
- **Prefiere pasar props o `children`** cuando solo hay 2-3 niveles. Context es para datos realmente transversales.
- **Envuelve el acceso en un hook** (`useTheme`) con validación, en vez de exportar el contexto crudo.
- **Para Next.js**: los proveedores que usan estado son Client Components (`'use client'`); pásales `children` desde el layout del servidor.

## Errores comunes

```tsx
// Bad: reading or writing ref.current during render
function Counter() {
	const renders = useRef(0);
	renders.current += 1; // impure render
	return <p>{renders.current}</p>;
}

// Good: if it must be shown, it is state; if not, touch it in an Effect or handler
```

```tsx
// Bad: new object on every render, all consumers re-render each time
<ThemeContext value={{ theme, toggle }}>{children}</ThemeContext>

// Good: stabilize the value (useMemo, or let React Compiler do it)
const value = useMemo(() => ({ theme, toggle }), [theme, toggle]);
<ThemeContext value={value}>{children}</ThemeContext>
```

```tsx
// Bad: ref callback that returns something other than a cleanup (TypeScript rejects it)
<div ref={(node) => (elementRef.current = node)} />

// Good: block body
<div ref={(node) => { elementRef.current = node; }} />
```

## Seguridad y rendimiento

- Cada cambio del `value` re-renderiza a **todos** los consumidores. Contextos con estado de alta frecuencia (posición del mouse, scroll) escalan mal: usa una librería de estado con selectores o `useSyncExternalStore`.
- No guardes datos sensibles en Context pensando que están "protegidos": es memoria del cliente.
- Manipular el DOM con refs (`innerHTML`, `style`) rompe la garantía de React sobre ese nodo. Limítalo a lo que React no gestiona (foco, scroll, medición, librerías externas).

## Al revisar código de IA

- [ ] ¿Se lee o escribe `ref.current` durante el render?
- [ ] ¿Usa `forwardRef` o `Context.Provider` en código nuevo de React 19?
- [ ] ¿El `value` del Provider es un objeto literal recreado en cada render?
- [ ] ¿Hay un contexto "dios" con estado de todo, en lugar de contextos pequeños?
- [ ] ¿Las refs callback devuelven algo que no es una función de cleanup?

## Referencias

- [Referencing Values with Refs](https://react.dev/learn/referencing-values-with-refs)
- [Manipulating the DOM with Refs](https://react.dev/learn/manipulating-the-dom-with-refs)
- [Passing Data Deeply with Context](https://react.dev/learn/passing-data-deeply-with-context)
- [React v19: ref as a prop](https://react.dev/blog/2024/12/05/react-19)
