---
title: DOM, eventos y delegación
description: Propagación de eventos (capture y bubbling), delegación en un contenedor, preventDefault frente a stopPropagation y limpieza con AbortController.
level: fundamento
tags: [dom, eventos, bubbling, delegacion, abort-controller]
updatedOn: 2026-12-18
order: 6
---

## Qué es

El **DOM** es el árbol de nodos que el navegador construye a partir del HTML. Los **eventos** viajan por ese árbol en dos fases (captura y burbujeo), lo que permite usar **delegación de eventos**: registrar un solo listener en un contenedor padre en lugar de cientos de listeners individuales.

## Cómo funciona

Cuando haces clic en un botón dentro de una lista, el evento primero baja desde `document` hasta el botón (**capture**), llega al objetivo (**target**) y luego sube de vuelta hasta `document` (**bubbling**). Por defecto `addEventListener` escucha en la fase de bubbling.

```mermaid
flowchart TD
  D["document"] -- "1. Capture (baja)" --> UL["ul.list"]
  UL --> BTN["button (event.target)"]:::info
  BTN -- "2. Bubbling (sube)" --> UL2["ul.list (event.currentTarget)"]:::ok
  UL2 --> D2["document"]
```

- `event.target`: el elemento más interno donde ocurrió el clic (puede ser un `<svg>` o `<span>` dentro del botón).
- `event.currentTarget`: el elemento donde se registró el listener.
- `preventDefault()`: cancela la acción nativa del navegador (enviar un formulario, seguir un enlace), pero el evento sigue subiendo.
- `stopPropagation()`: corta el viaje hacia los padres, pero **no** cancela la acción nativa.

## Uso correcto

Delegación con `closest()` y limpieza de múltiples listeners de una sola vez usando `AbortController`:

```js
const controller = new AbortController();
const { signal } = controller;

document.addEventListener(
	'click',
	(event) => {
		if (!(event.target instanceof Element)) return;
		const deleteBtn = event.target.closest('[data-delete-id]');
		if (!deleteBtn) return;

		deleteItem(deleteBtn.dataset.deleteId);
	},
	{ signal },
);

window.addEventListener('resize', recalculateLayout, { passive: true, signal });

// One call removes every listener registered with this signal
function teardown() {
	controller.abort();
}
```

## Ejemplo real

Interceptar el envío de un formulario y validar sin duplicar listeners al navegar en una SPA o con View Transitions:

```js
document.addEventListener('submit', (event) => {
	const form = event.target;
	if (!(form instanceof HTMLFormElement) || !form.matches('[data-contact-form]')) return;

	event.preventDefault();
	const formData = new FormData(form);
	submitContact(Object.fromEntries(formData));
});
```

## Buenas prácticas

- En delegación usa siempre `event.target.closest('button[data-action]')`: si el botón contiene un icono `<svg>`, `event.target` será el `<svg>`, no el `<button>`.
- Pasa `{ signal: controller.signal }` a `addEventListener` cuando registres listeners temporales: evita guardar referencias a cada función para llamar `removeEventListener`.
- Añade `{ passive: true }` a listeners de `scroll`, `wheel` o `touchstart` que no llamen `preventDefault()` para no bloquear el desplazamiento del navegador.
- Evita `stopPropagation()` salvo un motivo concreto: rompe silenciosamente analytics, cierres de menús al hacer clic fuera y delegación en `document`.

## Errores comunes

```js
// Bad: attaching a listener per list item misses dynamically added items and leaks memory
document.querySelectorAll('.todo-item button').forEach((btn) => {
	btn.addEventListener('click', () => removeTodo(btn.dataset.id));
});

// Good: single delegated listener handles existing and future items
todoList.addEventListener('click', (event) => {
	const btn = event.target instanceof Element ? event.target.closest('button[data-id]') : null;
	if (btn) removeTodo(btn.dataset.id);
});
```

```js
// Bad: comparing event.target directly fails when clicking an icon inside the button
if (event.target.matches('[data-close]')) closeModal();

// Good: closest() walks up from the clicked icon to the button
if (event.target instanceof Element && event.target.closest('[data-close]')) closeModal();
```

## Seguridad y rendimiento

- **Reflow / Layout thrashing**: leer propiedades geométricas (`offsetHeight`, `getBoundingClientRect()`) y escribir estilos alternadamente dentro de un bucle fuerza al navegador a recalcular el layout en cada iteración. Agrupa todas las lecturas primero y las escrituras después.
- **Fugas de memoria en SPAs**: registrar `document.addEventListener` dentro de un hook o evento que se dispara en cada navegación acumula listeners duplicados si no usas `{ signal }` o delegación registrada una sola vez.

## Al revisar código de IA

- [ ] ¿Se usa `event.target === button` sin `closest()`, fallando al hacer clic en un icono o `<span>` interno?
- [ ] ¿Se registran listeners dentro de funciones repetitivas o eventos de navegación sin limpiarlos?
- [ ] ¿Se llama `stopPropagation()` cuando en realidad solo hacía falta `preventDefault()`?
- [ ] ¿Se inserta HTML dinámico con `innerHTML` en respuesta a eventos en lugar de `textContent` o `<template>`?

## Referencias

- [MDN: EventTarget.addEventListener()](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener)
- [MDN: Event Bubbling](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Event_bubbling)
