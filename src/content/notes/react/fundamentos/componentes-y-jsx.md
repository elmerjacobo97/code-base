---
title: Componentes y JSX
description: Cómo se define un componente, qué es JSX realmente, cómo pasar props y children y por qué las keys importan.
level: fundamento
tags: [componentes, jsx, props, keys, composicion]
updatedOn: 2026-12-22
order: 1
---

## Qué es

Un **componente** es una función que recibe `props` y devuelve JSX. **JSX** no es HTML: es azúcar sintáctico para llamadas que crean *elements*, objetos planos que describen qué quieres en pantalla. Si solo recuerdas una cosa: un componente debe ser una función **pura** respecto a sus props y su estado (mismos datos → mismo JSX).

## Cómo funciona

```mermaid
flowchart LR
  A["Props + estado"] --> B["Render: ejecuta el componente"]
  B --> C["Árbol de elements (JSX)"]
  C --> D["Diff contra el árbol anterior"]
  D --> E["Commit: actualiza solo el DOM que cambió"]
```

- Render y commit son fases distintas. En render **no** se toca el DOM ni se hacen efectos secundarios.
- React identifica cada elemento por **posición** y por **key**. Si el tipo y la posición coinciden, conserva su estado; si cambian, lo destruye.
- Los componentes se escriben con mayúscula inicial (`<Card />`). En minúscula, React lo trata como una etiqueta HTML.

## Uso correcto

```tsx
type ButtonProps = React.ComponentProps<'button'> & {
	variant?: 'primary' | 'ghost';
};

// In React 19, `ref` is a regular prop: no forwardRef needed.
export function Button({ variant = 'primary', className, ...rest }: ButtonProps) {
	return <button className={`btn btn-${variant} ${className ?? ''}`} {...rest} />;
}
```

Composición con `children` en lugar de configurar todo por props:

```tsx
function Card({ title, children }: { title: string; children: React.ReactNode }) {
	return (
		<section>
			<h2>{title}</h2>
			{children}
		</section>
	);
}
```

## Ejemplo real

Una lista renderizada con `key` estable (el id del dato, no el índice):

```tsx
type Project = { id: string; name: string };

export function ProjectList({ projects }: { projects: Project[] }) {
	if (projects.length === 0) return <p>No hay proyectos todavía.</p>;

	return (
		<ul>
			{projects.map((project) => (
				<li key={project.id}>{project.name}</li>
			))}
		</ul>
	);
}
```

## Buenas prácticas

- **Un componente, una responsabilidad.** Si necesitas un "y" para describirlo, divídelo.
- **Prefiere composición a configuración.** `children` y props que reciben JSX escalan mejor que diez props booleanas.
- **Tipa las props** extendiendo `React.ComponentProps<'button'>` en wrappers de elementos nativos: heredas `onClick`, `aria-*`, `ref`, etc.
- **Usa `key` con un id estable.** Además de optimizar el diff, controla cuándo se conserva o se reinicia el estado.
- **Declara los componentes en el nivel superior del módulo**, nunca dentro de otro componente.
- **No uses funciones `renderXxx()` anidadas**: extrae un componente (`<Items />`). Tiene su propia identidad, sus hooks y es más fácil de leer.
- **Limita las props**: si un componente recibe muchas, divídelo o usa composición con `children`.
- **Condicionales con booleano explícito**: `count > 0 && ...` o un ternario; nunca un número a la izquierda de `&&`.

## Errores comunes

```tsx
// Bad: a component defined inside another is a new type on every render,
// so React destroys and recreates it (and loses its state) each time
function Page() {
	function Row() {
		return <li>Row</li>;
	}
	return <Row />;
}
```

```tsx
// Good: define it at module level
function Row() {
	return <li>Row</li>;
}

function Page() {
	return <Row />;
}
```

```tsx
// Bad: the index as key breaks state when the list is reordered or filtered
{items.map((item, index) => <Item key={index} item={item} />)}

// Bad: Math.random() as key remounts every item on every render
{items.map((item) => <Item key={Math.random()} item={item} />)}
```

```tsx
// Bad: a number on the left of && renders "0" when the count is zero
{messageCount && <p>Nuevos mensajes</p>}

// Good: make the condition a boolean
{messageCount > 0 && <p>Nuevos mensajes</p>}
```

```tsx
// Bad: mutating props, a component must not modify what it receives
function Total({ items }: { items: number[] }) {
	items.sort(); // mutates the parent's array
	return <p>{items[0]}</p>;
}

// Good: copy first (or use toSorted)
function Total({ items }: { items: number[] }) {
	return <p>{items.toSorted((a, b) => a - b)[0]}</p>;
}
```

## Seguridad y rendimiento

- JSX **escapa** el texto interpolado, lo que previene XSS por defecto. El riesgo vuelve con `dangerouslySetInnerHTML`: sanitiza el HTML (por ejemplo con DOMPurify) o evítalo.
- Los valores de `href` y `src` que vienen de usuarios pueden ser `javascript:`. Valida el esquema antes de renderizarlos: permite solo `http:` y `https:` (y `mailto:` o `tel:` si los necesitas).
- Renderizar listas enormes completas es caro: pagina o virtualiza antes de optimizar con `memo`.

## Al revisar código de IA

- [ ] ¿Hay componentes declarados dentro de otros componentes?
- [ ] ¿Las listas usan `key={index}` sobre datos que se reordenan, filtran o borran?
- [ ] ¿Algún componente muta props o variables externas durante el render?
- [ ] ¿Usa `forwardRef` o `Context.Provider` en código nuevo de React 19 sin necesidad?
- [ ] ¿Hay `dangerouslySetInnerHTML` con contenido no sanitizado?
- [ ] ¿Hay `{count && <X />}` donde `count` puede ser `0`?
- [ ] ¿Hay funciones `renderXxx()` dentro del componente que deberían ser componentes?

## Referencias

- [Your First Component](https://react.dev/learn/your-first-component)
- [Keeping Components Pure](https://react.dev/learn/keeping-components-pure)
- [Rendering Lists](https://react.dev/learn/rendering-lists)
