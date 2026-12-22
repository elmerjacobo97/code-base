# Teclado y foco

Referencia: https://codebase.elmerjacobo.dev/accesibilidad/interaccion/teclado-y-foco/

## Buenas prácticas

- **Todo lo que se hace con ratón se hace con teclado**: Tab, Shift+Tab, Enter, Espacio, flechas y Esc.
- **Usa elementos nativos**: ya traen foco y teclado. Solo en controles sin equivalente nativo añade `role`, `tabindex` y manejadores.
- **Foco siempre visible** con `:focus-visible` y contraste de al menos 3:1; si quitas el `outline`, pon uno propio.
- **Orden lógico**: DOM igual al orden de lectura; nunca `tabindex` positivo.
- **Gestiona el foco en cambios dinámicos**: al abrir un diálogo, entra; al cerrarlo, vuelve al disparador; al borrar un elemento, lleva el foco a un lugar lógico.
- **El foco no queda tapado** por cabeceras fijas ni banners (criterio 2.4.11 de WCAG 2.2).
- **Sin trampas de foco**: el usuario siempre puede salir con el teclado.

## Seguridad y rendimiento

- `touch-action: none` desactiva el desplazamiento: limítalo al eje que necesites (`pan-y`/`pan-x`).
- Un cambio de foco **no** debe disparar acciones destructivas ni enviar formularios (criterios 3.2.1 y 3.2.2).
- Las cabeceras `sticky` altas tapan el foco al tabular: usa `scroll-padding-top` en el contenedor que se desplaza.

## Checklist de revisión

- [ ] ¿Puedo recorrer toda la pantalla con Tab y activar cada control con Enter o Espacio?
- [ ] ¿Hay `outline: none` o `outline: 0` sin un indicador de reemplazo?
- [ ] ¿Hay `onClick` en elementos no enfocables (`div`, `span`, `li`)?
- [ ] ¿Hay `tabIndex` positivo o `tabIndex={0}` en elementos no interactivos?
- [ ] ¿Tras abrir o cerrar un diálogo, o cambiar de vista, el foco queda en un lugar lógico?
