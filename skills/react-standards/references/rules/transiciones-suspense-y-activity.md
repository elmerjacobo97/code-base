# Transiciones, Suspense y Activity

Referencia: https://codebase.elmerjacobo.dev/react/rendimiento/transiciones-suspense-y-activity/

## Buenas prácticas

- **Marca como transición la navegación y los cambios de vista**, no el `setState` de un input de texto (las transiciones **no** pueden controlar inputs).
- **Coloca los límites de Suspense donde quieras ver un estado de carga** (una tarjeta, un panel), no uno por componente.
- **Combina Suspense con Error Boundaries**: una promesa rechazada llega al boundary de errores más cercano.
- **Usa varios Error Boundaries** alrededor de regiones independientes en lugar de uno global: un fallo en una tarjeta no debe tumbar toda la página. Reporta los errores de producción a un servicio de seguimiento.
- **Usa `<Activity>`** para pestañas o paneles cuyo estado interno quieres conservar (formularios a medias, scroll), en lugar de ocultarlos con CSS manual.
- **Respeta `prefers-reduced-motion`** en cualquier animación de `ViewTransition` (ver nota de CSS sobre animaciones).

## Seguridad y rendimiento

- Una `fetch` dentro de un Efecto o manejador **no activa Suspense**. Solo lo hacen `use(promise)`, `lazy`, frameworks con soporte y streaming.
- La promesa que pasas a `use` debe estar **cacheada** (creada fuera del render o por una librería/Server Component); crearla en el render provoca recargas en bucle.
- Un `<Activity>` oculto sigue renderizando (con baja prioridad): no lo uses para montar cientos de paneles.
- Reveal throttling: React revela contenido de Suspense como mucho cada ~300 ms para evitar parpadeos.

## Checklist de revisión

- [ ] ¿Se usa `startTransition` alrededor del `setState` de un input controlado?
- [ ] ¿Hay `setState` tras un `await` dentro de `startTransition` sin su propio `startTransition`?
- [ ] ¿Los límites de Suspense tienen su Error Boundary y un `fallback` con dimensiones similares (evitar CLS)?
- [ ] ¿Se renderiza `<Activity>` con medios o conexiones que siguen activos al ocultarse?
- [ ] ¿La animación de `ViewTransition` respeta `prefers-reduced-motion`?
