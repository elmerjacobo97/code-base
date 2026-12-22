# Bundle y carga de código

Referencia: https://codebase.elmerjacobo.dev/react/calidad/bundle-y-carga-de-codigo/

## Buenas prácticas

- **Mide antes de dividir.** Usa el analizador de bundle de tu herramienta para ver qué pesa.
- **Carga a demanda lo pesado y poco usado**: editores, gráficas, mapas, modales complejos, librerías de PDF.
- **Importa directo**, sin pasar por `index.ts` que reexporta todo, sobre todo en librerías grandes de íconos o utilidades.
- **Carga analytics, chat y otros terceros después de hidratar**, no en el camino crítico.
- **No lo dividas todo**: demasiados chunks pequeños añaden peticiones y cascadas. Divide por ruta y por funcionalidad pesada.
- **Define dimensiones y carga diferida en imágenes** (`width`, `height`, `loading="lazy"` fuera del primer viewport) para no empeorar CLS ni LCP.

## Seguridad y rendimiento

- Los scripts de terceros pueden ejecutar código arbitrario con acceso a tu página: cárgalos solo de orígenes de confianza y con `async`/`defer`.
- Un chunk que falla al cargar (red caída, despliegue nuevo) rechaza la promesa de `lazy`: usa un **Error Boundary** para ofrecer reintentar o recargar.
- Un fallback con dimensiones parecidas al contenido evita saltos de layout (CLS).
- No precargues todo "por si acaso": gastas ancho de banda del usuario.

## Checklist de revisión

- [ ] ¿Se importa una librería completa para usar una función?
- [ ] ¿Hay `lazy()` declarado dentro de un componente o sin `<Suspense>`?
- [ ] ¿Los componentes pesados que no se ven al inicio se cargan a demanda?
- [ ] ¿Hay barrel files que reexportan módulos grandes?
- [ ] ¿Los scripts de terceros se cargan fuera del camino crítico?
