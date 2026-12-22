# Consultas y transacciones

Referencia: https://codebase.elmerjacobo.dev/laravel/base-de-datos/consultas-y-transacciones/

## Buenas prácticas

- Usa `DB::transaction()` siempre que dos o más escrituras deban triunfar o fallar juntas; pasa `attempts: 5` en rutas con alta concurrencia para reintentar deadlocks transitorios.
- Mantén las transacciones **cortas**: nunca hagas llamadas HTTP externas ni envíes correos dentro de `DB::transaction()` (mantienes locks abiertos y agotas conexiones).
- Cuando necesites expresiones SQL nativas (`whereRaw`, `selectRaw`, `orderByRaw`), pasa **siempre** los valores en el array de bindings (`?`) y valida nombres de columna contra una lista blanca.
- Prefiere `count()`, `exists()` y `sum()` en SQL frente a `$query->get()->count()` en PHP.

## Seguridad y rendimiento

- **SQL injection en ordenación dinámica**: PDO no puede parametrizar nombres de columna ni `ASC`/`DESC`. Si el cliente envía `?sort=created_at`, valida siempre contra una lista blanca (`in_array($sort, ['created_at', 'total'], true)`).
- **`chunk()` mientras mutas la condición**: si filtras por `where('processed', false)` y dentro del chunk pones `processed = true`, `chunk()` usa `OFFSET` y **saltará la mitad de los registros**. Usa `chunkById()` o `lazyById()`.

## Checklist de revisión

- [ ] ¿Hay variables interpoladas (`"$var"`) dentro de `DB::raw()`, `whereRaw()`, `selectRaw()` u `orderByRaw()`?
- [ ] ¿Acepta `orderBy($request->input('sort'))` sin una lista blanca de columnas permitidas?
- [ ] ¿Hay operaciones de saldo, inventario o cupones que leen y actualizan sin `DB::transaction()` + `lockForUpdate()`?
- [ ] ¿Se hacen llamadas a APIs externas (`Http::post`) dentro de una transacción abierta?
