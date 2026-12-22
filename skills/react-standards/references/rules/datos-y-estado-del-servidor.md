# Datos y estado del servidor

Referencia: https://codebase.elmerjacobo.dev/react/calidad/datos-y-estado-del-servidor/

## Buenas prácticas

- **Separa estado de servidor y de UI.** Los datos del servidor viven en una caché (TanStack Query, SWR o el framework); el estado de UI, en `useState`.
- **Paraleliza lo independiente** con `Promise.all` y usa `Suspense` para hacer streaming de las partes lentas sin bloquear el resto.
- **Espera tarde:** haz el `await` solo en la rama donde se usa el valor.
- **La `queryKey` lleva todas las variables** que usa `queryFn`, igual que un array de dependencias.
- **Centraliza cada consulta** (`queryOptions` o un hook por consulta) para compartir clave y configuración.
- **Ajusta `staleTime` primero**: controla cuándo un dato se considera viejo. `gcTime` (antes `cacheTime`) solo controla cuánto se conserva la caché inactiva.

## Seguridad y rendimiento

- Los waterfalls en el servidor retrasan el **primer byte**; en el cliente, el **primer contenido útil**. Es lo primero que conviene revisar al medir.
- No pongas datos sensibles en la `queryKey` (aparecen en DevTools y logs).
- Invalida la caché tras una mutación (`invalidateQueries`) o la UI muestra datos viejos.
- Los datos de una caché de cliente son visibles para el usuario: la autorización real se hace en el servidor.

## Checklist de revisión

- [ ] ¿Hay `await` en serie sobre peticiones independientes?
- [ ] ¿Se hace `fetch` en un Efecto para datos que podrían venir del servidor o de una librería de datos?
- [ ] ¿Los datos de una query se copian a `useState`?
- [ ] ¿La `queryKey` incluye todas las variables que usa `queryFn`?
- [ ] ¿Se usa `cacheTime` en TanStack Query v5 (ahora es `gcTime`)?
