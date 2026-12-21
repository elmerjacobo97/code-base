---
title: Diálogos y anuncios dinámicos
description: Cómo construir modales con el elemento nativo dialog y anunciar cambios sin foco con regiones vivas, sin ruido para el lector de pantalla.
level: avanzado
tags: [dialog, modal, aria-live, role-status, inert]
updatedOn: 2026-12-21
order: 3
---

## Qué es

Cuando la interfaz cambia sin mover el foco (un modal que aparece, un "Guardado", un error de red), una persona con lector de pantalla **no se entera** a menos que lo anuncies. Hay dos herramientas: los **diálogos** (que capturan el foco) y las **regiones vivas** (que anuncian sin moverlo).

## Cómo funciona

```mermaid
flowchart TD
  A["Cambio en la UI"] --> B{"¿Requiere acción inmediata y bloquea el resto?"}
  B -- Sí --> C["dialog.showModal(): foco dentro, resto inerte"]
  B -- No --> D{"¿Es urgente?"}
  D -- Sí --> E["role=alert (assertive)"]
  D -- No --> F["role=status (polite)"]
```

- **`<dialog>` + `showModal()`**: el navegador deja el resto de la página **inerte** (sin foco ni clic ni árbol de accesibilidad), cierra con Esc y mueve el foco dentro. No necesitas una trampa de foco propia.
- `show()` o el atributo `open` abren un diálogo **no modal**: no capturan el foco.
- **Regiones vivas**: `aria-live="polite"` (espera a una pausa) o `assertive` (interrumpe). `role="status"` es polite y `role="alert"` es assertive.
- La región **debe existir en el DOM antes** de que cambie su contenido; si se inserta ya con el texto, muchos lectores no la anuncian.
- `inert` desactiva foco, clic, selección y árbol de accesibilidad de un subárbol; sirve para overlays propios cuando no puedes usar `<dialog>`.

## Uso correcto

```tsx
function ConfirmDialog({ open, onClose, onConfirm }: Props) {
	const ref = useRef<HTMLDialogElement>(null);

	useEffect(() => {
		const dialog = ref.current;
		if (!dialog) return;
		if (open && !dialog.open) dialog.showModal();
		if (!open && dialog.open) dialog.close();
	}, [open]);

	return (
		<dialog ref={ref} aria-labelledby="confirm-title" onClose={onClose}>
			<h2 id="confirm-title">¿Eliminar la factura?</h2>
			<p>Esta acción no se puede deshacer.</p>
			<button type="button" autoFocus onClick={onClose}>Cancelar</button>
			<button type="button" onClick={onConfirm}>Eliminar</button>
		</dialog>
	);
}
```

Región de estado presente desde el inicio:

```tsx
function SaveStatus({ message }: { message: string }) {
	// always rendered; only the text changes
	return <p role="status">{message}</p>;
}
```

## Ejemplo real

Una región central para anuncios, con una polite y una assertive, y un aviso crítico que sí interrumpe:

```tsx
export function Announcer({ polite, assertive }: { polite: string; assertive: string }) {
	return (
		<>
			<div role="status" className="visually-hidden">{polite}</div>
			<div role="alert" className="visually-hidden">{assertive}</div>
		</>
	);
}

// session about to expire: critical, interrupts
<div role="alert">
	Tu sesión caduca en 2 minutos.
	<button type="button" onClick={extendSession}>Extender sesión</button>
</div>
```

## Buenas prácticas

- **Usa `<dialog>` con `showModal()`** para modales; evita reconstruir la trampa de foco a mano.
- **Nombra el diálogo** con `aria-labelledby` apuntando a su título visible, y ofrece un botón visible de cerrar o cancelar.
- **Foco inicial prudente**: en acciones destructivas, enfoca el botón menos peligroso (`autofocus` en "Cancelar").
- **Al cerrar, el foco vuelve al botón que lo abrió**; compruébalo con el teclado.
- **`polite` por defecto**; `assertive`/`role="alert"` solo para lo crítico (pérdida de datos, sesión, fallo de red).
- **No anuncies estados intermedios** como "Cargando..." en bucle; para progreso usa `<progress>` o `role="progressbar"`.
- **Debounce** las regiones que cambian muchas veces por segundo (por ejemplo, el contador de resultados al teclear).
- **Cuando el foco se mueve a un diálogo, no es un "status message"**: el cambio de contexto ya lo anuncia.

## Errores comunes

```tsx
// Bad: region created together with its content, often not announced
{message && <p role="status">{message}</p>}

// Good: region always in the DOM, only the text changes
<p role="status">{message}</p>
```

```tsx
// Bad: both role="alert" and aria-live: some readers announce it twice
<div role="alert" aria-live="assertive">{error}</div>
```

```tsx
// Bad: custom overlay with no focus management, background stays operable
<div className="modal">...</div>

// Good: native dialog, or role="dialog" + focus inside + inert on the background
```

```tsx
// Bad: focus not restored, keyboard user lands at the top of the page when closing
function close() { setOpen(false); }
```

## Seguridad y rendimiento

- Un `assertive` abusivo hace inutilizable la página para un lector de pantalla: es el equivalente de gritar.
- Comprueba `dialog.open` antes de llamar a `showModal()` (llamarlo sobre un diálogo ya abierto de forma no modal lanza un error) y asegúrate de que el elemento está en el DOM.
- Las regiones vivas dentro de contenido `inert` no se anuncian: coordina los mensajes con el estado del diálogo.

## Al revisar código de IA

- [ ] ¿Los modales usan `<dialog>`/`showModal()` o implementan foco, Esc e `inert` correctamente?
- [ ] ¿El foco vuelve al disparador al cerrar?
- [ ] ¿Las regiones `role="status"` ya están en el DOM antes de cambiar su texto?
- [ ] ¿Se usa `role="alert"` para cosas que no son críticas?
- [ ] ¿Hay "Cargando..." anunciándose en bucle?

## Referencias

- [APG: Modal Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
- [MDN: dialog](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog)
- [MDN: Live regions](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions)
- [WCAG 4.1.3 Mensajes de estado](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)
