# Testing y accesibilidad

Referencia: https://codebase.elmerjacobo.dev/react/calidad/testing-y-accesibilidad/

## Buenas prácticas

- **Prueba comportamiento, no implementación.** No compruebes estado interno ni nombres de funciones.
- **Prioriza tests de integración** (varios componentes juntos con red simulada) y deja los unitarios para utilidades y lógica compleja.
- **Usa `screen`** y consultas por rol y etiqueta; `getByTestId` solo cuando nada más sirve.
- **`findBy*` para lo asíncrono**, no `waitFor` con un `getBy*` dentro.
- **HTML semántico primero**: `<button>`, `<a href>`, `<label>`, `<nav>`, `<dialog>`. Un `<div onClick>` no es enfocable ni anuncia su rol.
- **Genera ids con `useId`** para enlazar `label`, `aria-describedby` y errores. En JSX se escribe `htmlFor`.
- **Añade `eslint-plugin-jsx-a11y`** (y `eslint-plugin-testing-library`): atrapan errores comunes antes de ejecutar nada.

## Seguridad y rendimiento

- Los tests con red real o datos reales pueden filtrar información sensible o ser lentos y frágiles: simula la red.
- Las pruebas automáticas de accesibilidad (axe) detectan solo una parte de los problemas; completa con teclado y lector de pantalla.
- Un `data-testid` llega al HTML de producción: no pongas información sensible en él.
- Mueve el foco de forma deliberada al abrir un diálogo o cambiar de vista, y devuélvelo al cerrar.

## Checklist de revisión

- [ ] ¿Los tests usan `getByRole`/`getByLabelText` en lugar de `container.querySelector` o `getByTestId`?
- [ ] ¿Se usa `userEvent` y `findBy*` para interacciones y esperas?
- [ ] ¿Hay `div`/`span` con `onClick` en lugar de `button` o `a`?
- [ ] ¿Cada input tiene un `<label>` (no solo `placeholder`) y sus errores enlazados con `aria-describedby`?
- [ ] ¿Se mockea `fetch` directamente en lugar de usar MSW o la capa de red?
