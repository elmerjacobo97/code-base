# Posicionamiento y stacking context

Referencia: https://codebase.elmerjacobo.dev/css/fundamentos/posicionamiento-y-stacking-context/

## Buenas prácticas

- Define una **escala pequeña y nombrada** de `z-index` en tokens (`10`, `20`, `30`, `40`); nunca inventes números mágicos (`9999`, `999999`).
- Usa `overflow: clip` en ancestros cuando solo quieres recortar desbordamiento horizontal sin romper `position: sticky`.
- Usa `isolation: isolate` en componentes con capas internas (`z-index: -1` o badges superpuestos) para que sus índices no se mezclen con el resto de la página.
- Usa `<dialog>` (`showModal()`) y la API `popover` para modales, menús y tooltips flotantes: el navegador gestiona el _top layer_, el foco y el cierre con `Escape`.
- Prefiere `inset` / `inset-block-start` en lugar de repetir `top: 0; right: 0; bottom: 0; left: 0;`.

## Seguridad y rendimiento

- `position: fixed` dentro de un ancestro con `transform`, `filter` o `perspective` **deja de fijarse al viewport** y pasa a posicionarse respecto a ese ancestro.
- En modales construidos con `div` + `fixed` + `z-index` es fácil olvidar atrapar el foco o bloquear el fondo (`inert`); `<dialog>.showModal()` resuelve foco, _top layer_ y accesibilidad de serie.

## Checklist de revisión

- [ ] ¿Aparecen `z-index: 9999` o números arbitrarios en lugar de una escala de tokens o `<dialog>`/`popover`?
- [ ] ¿Hay un `overflow: hidden` en un contenedor padre rompiendo un `position: sticky` hijo?
- [ ] ¿Coloca un elemento `position: fixed` dentro de un padre con `transform` o `filter`?
- [ ] ¿Escribe `top: 0; right: 0; bottom: 0; left: 0;` donde basta `inset: 0;`?
