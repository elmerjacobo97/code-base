---
title: Teclado y foco
description: Cómo asegurar que toda la interfaz se maneje solo con teclado, con un orden lógico y un foco siempre visible.
level: intermedio
tags: [teclado, foco, tabindex, focus-visible, skip-link]
updatedOn: 2026-12-21
order: 1
---

## Qué es

Muchas personas no usan ratón: usuarios de lector de pantalla, con movilidad reducida, o simplemente quien prefiere el teclado. El **foco** es el elemento que recibe el teclado en cada momento. Una interfaz accesible permite **llegar a todo, activarlo y ver dónde estás**.

## Cómo funciona

```mermaid
flowchart LR
  A["Tab"] --> B["Siguiente elemento enfocable"]
  B --> C["Enter o Espacio: activar"]
  B --> D["Esc: cerrar o cancelar"]
  B --> E["Shift+Tab: volver"]
```

- Son enfocables por defecto: `<a href>`, `<button>`, `<input>`, `<select>`, `<textarea>`. Nada más.
- `tabindex="0"` mete un elemento en el orden natural; `tabindex="-1"` permite enfocarlo por código (`.focus()`) sin que sea parada de Tab; **un valor positivo rompe el orden** y no debe usarse.
- El orden del foco sigue el **orden del DOM**, no el visual: reordenar con CSS (`order`, `grid`) puede desincronizarlos.
- Si un elemento enfocado se elimina o se oculta, el foco cae al `body` y el usuario se pierde.

## Uso correcto

Indicador de foco visible, solo para teclado, con contraste suficiente:

```css
:where(a:any-link, button, input, select, textarea, [tabindex]):focus-visible {
	outline: 3px solid #0b57d0;
	outline-offset: 3px;
}
```

Enlace "saltar al contenido" para no recorrer la navegación en cada página:

```html
<a href="#contenido" class="skip-link">Saltar al contenido</a>
<main id="contenido">...</main>
```

Mover el foco a propósito tras un cambio de vista en una SPA:

```tsx
function Page({ title }: { title: string }) {
	const headingRef = useRef<HTMLHeadingElement>(null);

	useEffect(() => {
		headingRef.current?.focus(); // announces the new view and starts navigation here
	}, [title]);

	return <h1 ref={headingRef} tabIndex={-1}>{title}</h1>;
}
```

## Ejemplo real

Un control personalizado que no tiene equivalente nativo (por ejemplo una pestaña) usa **roving tabindex**: solo un elemento está en el orden de Tab y las flechas mueven entre los demás.

```tsx
function Tabs({ tabs }: { tabs: { id: string; label: string }[] }) {
	const [active, setActive] = useState(0);
	const refs = useRef<(HTMLButtonElement | null)[]>([]);

	function onKeyDown(event: React.KeyboardEvent, index: number) {
		const last = tabs.length - 1;
		const next =
			event.key === 'ArrowRight' ? (index === last ? 0 : index + 1)
			: event.key === 'ArrowLeft' ? (index === 0 ? last : index - 1)
			: null;
		if (next === null) return;
		setActive(next);
		refs.current[next]?.focus();
	}

	return (
		<div role="tablist">
			{tabs.map((tab, index) => (
				<button
					key={tab.id}
					ref={(node) => { refs.current[index] = node; }}
					role="tab"
					aria-selected={index === active}
					tabIndex={index === active ? 0 : -1}
					onClick={() => setActive(index)}
					onKeyDown={(event) => onKeyDown(event, index)}
				>
					{tab.label}
				</button>
			))}
		</div>
	);
}
```

## Buenas prácticas

- **Todo lo que se hace con ratón se hace con teclado**: Tab, Shift+Tab, Enter, Espacio, flechas y Esc.
- **Usa elementos nativos**: ya traen foco y teclado. Solo en controles sin equivalente nativo añade `role`, `tabindex` y manejadores.
- **Foco siempre visible** con `:focus-visible` y contraste de al menos 3:1; si quitas el `outline`, pon uno propio.
- **Orden lógico**: DOM igual al orden de lectura; nunca `tabindex` positivo.
- **Gestiona el foco en cambios dinámicos**: al abrir un diálogo, entra; al cerrarlo, vuelve al disparador; al borrar un elemento, lleva el foco a un lugar lógico.
- **El foco no queda tapado** por cabeceras fijas ni banners (criterio 2.4.11 de WCAG 2.2).
- **Sin trampas de foco**: el usuario siempre puede salir con el teclado.

## Errores comunes

```css
/* Bad: removes the only indicator for keyboard users */
button:focus { outline: none; }

/* Good: custom indicator with contrast, only when focus-visible applies */
button:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; }
```

```tsx
// Bad: positive tabindex forces an order that does not match the page
<input tabIndex={3} />

// Bad: div that looks clickable but is not focusable
<div onClick={open}>Abrir</div>
```

```tsx
// Bad: tabIndex=0 on non-interactive elements fills the tab order with useless stops
<p tabIndex={0}>Texto informativo</p>
```

## Seguridad y rendimiento

- `touch-action: none` desactiva el desplazamiento: limítalo al eje que necesites (`pan-y`/`pan-x`).
- Un cambio de foco **no** debe disparar acciones destructivas ni enviar formularios (criterios 3.2.1 y 3.2.2).
- Las cabeceras `sticky` altas tapan el foco al tabular: usa `scroll-padding-top` en el contenedor que se desplaza.

## Al revisar código de IA

- [ ] ¿Puedo recorrer toda la pantalla con Tab y activar cada control con Enter o Espacio?
- [ ] ¿Hay `outline: none` o `outline: 0` sin un indicador de reemplazo?
- [ ] ¿Hay `onClick` en elementos no enfocables (`div`, `span`, `li`)?
- [ ] ¿Hay `tabIndex` positivo o `tabIndex={0}` en elementos no interactivos?
- [ ] ¿Tras abrir o cerrar un diálogo, o cambiar de vista, el foco queda en un lugar lógico?

## Referencias

- [APG: Keyboard Interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/)
- [WCAG 2.4.7 Foco visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html)
- [MDN: Keyboard accessibility](https://developer.mozilla.org/en-US/docs/Web/Accessibility/Guides/Understanding_WCAG/Keyboard)
