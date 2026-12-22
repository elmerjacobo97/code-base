# Tree-shaking, barrel files y code splitting

Referencia: https://codebase.elmerjacobo.dev/javascript/modulos/tree-shaking-y-bundling/

## Buenas prácticas

- Evita barrel files gigantes (`src/components/index.ts`) en aplicaciones; importa directo desde el archivo concreto (`@/components/Modal`).
- Usa **named exports** (`export function ...`) en librerías de utilidades: permiten importar solo lo necesario y facilitan el tree-shaking.
- Reserva `import()` dinámico para rutas, modales pesados, editores ricos o exportadores que la mayoría de visitas no abren.
- Evita ejecutar lógica con efectos secundarios en el nivel superior de un módulo (registrar listeners, mutar `window`, iniciar timers al importar).

## Seguridad y rendimiento

- **Tamaño de JS bloquea interactividad (INP / TTI)**: cada kilobyte de JavaScript tiene coste de descarga, parseo y ejecución en el hilo principal.
- **Rutas dinámicas en `import()`**: nunca pases entrada del usuario sin validar a `import(userPath)` — aparte de romper el análisis estático del bundler, puede exponer módulos internos inesperados.

## Checklist de revisión

- [ ] ¿La IA creó un `index.ts` con `export * from ...` por cada carpeta innecesariamente?
- [ ] ¿Importa toda una librería pesada (`import _ from 'lodash'`, `import * as icons`) en el bundle inicial en lugar de importar la función o icono concreto?
- [ ] ¿Ejecuta código con efectos secundarios (listeners, peticiones) al nivel superior de un módulo solo por importarlo?
- [ ] ¿Carga en el bundle inicial una librería pesada que solo se usa dentro de un modal o botón secundario?
