# Diálogos y anuncios dinámicos

Referencia: https://codebase.elmerjacobo.dev/accesibilidad/interaccion/dialogos-y-anuncios/

## Buenas prácticas

- **Usa `<dialog>` con `showModal()`** para modales; evita reconstruir la trampa de foco a mano.
- **Nombra el diálogo** con `aria-labelledby` apuntando a su título visible, y ofrece un botón visible de cerrar o cancelar.
- **Foco inicial prudente**: en acciones destructivas, enfoca el botón menos peligroso (`autofocus` en "Cancelar").
- **Al cerrar, el foco vuelve al botón que lo abrió**; compruébalo con el teclado.
- **`polite` por defecto**; `assertive`/`role="alert"` solo para lo crítico (pérdida de datos, sesión, fallo de red).
- **No anuncies estados intermedios** como "Cargando..." en bucle; para progreso usa `<progress>` o `role="progressbar"`.
- **Debounce** las regiones que cambian muchas veces por segundo (por ejemplo, el contador de resultados al teclear).
- **Cuando el foco se mueve a un diálogo, no es un "status message"**: el cambio de contexto ya lo anuncia.

## Seguridad y rendimiento

- Un `assertive` abusivo hace inutilizable la página para un lector de pantalla: es el equivalente de gritar.
- Comprueba `dialog.open` antes de llamar a `showModal()` (llamarlo sobre un diálogo ya abierto de forma no modal lanza un error) y asegúrate de que el elemento está en el DOM.
- Las regiones vivas dentro de contenido `inert` no se anuncian: coordina los mensajes con el estado del diálogo.

## Checklist de revisión

- [ ] ¿Los modales usan `<dialog>`/`showModal()` o implementan foco, Esc e `inert` correctamente?
- [ ] ¿El foco vuelve al disparador al cerrar?
- [ ] ¿Las regiones `role="status"` ya están en el DOM antes de cambiar su texto?
- [ ] ¿Se usa `role="alert"` para cosas que no son críticas?
- [ ] ¿Hay "Cargando..." anunciándose en bucle?
