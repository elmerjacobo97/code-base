# Relaciones y el problema N+1

Referencia: https://codebase.elmerjacobo.dev/laravel/base-de-datos/relaciones-y-n-mas-1/

## Buenas prácticas

- Carga con `with()` toda relación que uses dentro de un bucle o una vista de listado.
- Usa `withCount`, `withSum`, `withExists` cuando solo necesitas un agregado.
- Selecciona columnas en relaciones grandes (`'author:id,name'`), incluyendo siempre la clave.
- Si ya tienes la colección, usa `$posts->load('author')` o `loadMissing()`.

## Seguridad y rendimiento

- El N+1 no se nota con 10 filas en local y tumba la base de datos con 10 000 en producción.
- Los API Resources que acceden a relaciones también provocan N+1: usa `whenLoaded('author')`.
- Herramientas como Laravel Debugbar o Telescope muestran el número de consultas por petición.

## Checklist de revisión

- [ ] ¿Hay accesos a relaciones dentro de `foreach` o en vistas de listado sin `with()`?
- [ ] ¿Cuenta o suma cargando la colección completa?
- [ ] ¿Está activado `preventLazyLoading` en desarrollo?
- [ ] ¿Los Resources usan `whenLoaded` para relaciones opcionales?
