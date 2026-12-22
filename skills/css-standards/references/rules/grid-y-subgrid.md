# Grid y subgrid

Referencia: https://codebase.elmerjacobo.dev/css/layout/grid-y-subgrid/

## Buenas prácticas

- Usa **Grid** para la estructura de página, dashboards y cuadrículas de tarjetas; usa **Flexbox** para barras y alineaciones en un eje.
- Usa `minmax(0, 1fr)` en columnas fluidas que puedan alojar bloques de código, tablas o URLs largas.
- Envuelve el mínimo de `minmax()` con `min(18rem, 100%)` dentro de `repeat(auto-fit, ...)` para evitar scroll horizontal en móviles muy estrechos.
- Usa `subgrid` para alinear encabezados, contenidos y pies entre tarjetas hermanas en lugar de fijar `min-height` a ojo.
- Usa `auto-fit` cuando quieras que las columnas existentes se estiren para llenar la fila; usa `auto-fill` cuando quieras conservar columnas vacías y mantener el ancho uniforme.

## Seguridad y rendimiento

- Al igual que `order` en Flexbox, recolocar elementos con `grid-row`/`grid-column` en un orden distinto al del HTML desconecta el orden visual del orden de tabulación y lectura en lectores de pantalla.
- Evita usar `grid-template-rows` con miles de filas explícitas o animar `grid-template-columns` de forma continua en listas largas: fuerza recalcular el layout en cada frame.

## Checklist de revisión

- [ ] ¿Usa `1fr` sin `minmax(0, 1fr)` en una columna principal que contiene código o tablas?
- [ ] ¿Usa `repeat(auto-fit, minmax(300px, 1fr))` sin `min(300px, 100%)`, causando overflow horizontal en móvil?
- [ ] ¿Fija `min-height` arbitrarios en tarjetas para alinear botones donde bastaría `subgrid`?
- [ ] ¿Escribe 4 media queries manuales para cambiar de 1 → 2 → 3 → 4 columnas cuando `auto-fit` lo resuelve en una línea?
