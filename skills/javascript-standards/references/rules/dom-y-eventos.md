# DOM, eventos y delegación

Referencia: https://codebase.elmerjacobo.dev/javascript/fundamentos/dom-y-eventos/

## Buenas prácticas

- En delegación usa siempre `event.target.closest('button[data-action]')`: si el botón contiene un icono `<svg>`, `event.target` será el `<svg>`, no el `<button>`.
- Pasa `{ signal: controller.signal }` a `addEventListener` cuando registres listeners temporales: evita guardar referencias a cada función para llamar `removeEventListener`.
- Añade `{ passive: true }` a listeners de `scroll`, `wheel` o `touchstart` que no llamen `preventDefault()` para no bloquear el desplazamiento del navegador.
- Evita `stopPropagation()` salvo un motivo concreto: rompe silenciosamente analytics, cierres de menús al hacer clic fuera y delegación en `document`.

## Seguridad y rendimiento

- **Reflow / Layout thrashing**: leer propiedades geométricas (`offsetHeight`, `getBoundingClientRect()`) y escribir estilos alternadamente dentro de un bucle fuerza al navegador a recalcular el layout en cada iteración. Agrupa todas las lecturas primero y las escrituras después.
- **Fugas de memoria en SPAs**: registrar `document.addEventListener` dentro de un hook o evento que se dispara en cada navegación acumula listeners duplicados si no usas `{ signal }` o delegación registrada una sola vez.

## Checklist de revisión

- [ ] ¿Se usa `event.target === button` sin `closest()`, fallando al hacer clic en un icono o `<span>` interno?
- [ ] ¿Se registran listeners dentro de funciones repetitivas o eventos de navegación sin limpiarlos?
- [ ] ¿Se llama `stopPropagation()` cuando en realidad solo hacía falta `preventDefault()`?
- [ ] ¿Se inserta HTML dinámico con `innerHTML` en respuesta a eventos en lugar de `textContent` o `<template>`?
