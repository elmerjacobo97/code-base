# Migraciones sin downtime

Referencia: https://codebase.elmerjacobo.dev/postgresql/operacion/migraciones-sin-downtime/

## Buenas prácticas

- Pon siempre **`SET lock_timeout = '2s'`** (o `5s`) antes de cada `ALTER TABLE` y del resto de DDL que bloquea la tabla: si hay una consulta larga bloqueando la tabla, es mil veces mejor que la migración aborte rápido a que tumbe toda la aplicación esperando un lock.
- Crea y elimina índices en tablas con tráfico siempre con **`CREATE INDEX CONCURRENTLY`** / **`DROP INDEX CONCURRENTLY`** (requiere ejecutarse fuera de un bloque `BEGIN ... COMMIT`).
- **Excepción:** con `CONCURRENTLY` usa **`SET lock_timeout = 0`** y **`SET statement_timeout = 0`**. Espera a que terminen otras transacciones sin bloquear lecturas ni escrituras, y si un timeout lo aborta deja un índice `INVALID`.
- Añade restricciones (`CHECK`, `FOREIGN KEY`) en tablas grandes en dos pasos: **`NOT VALID`** primero (milisegundos) y **`VALIDATE CONSTRAINT`** después (no bloquea lecturas ni escrituras).
- Para añadir `NOT NULL` a una tabla grande sin bloquear: añade primero un `CHECK (col IS NOT NULL) NOT VALID`, valídalo y recién después ejecuta `SET NOT NULL` (Postgres 12+ reutiliza el check validado sin reescanear la tabla).
- Nunca renombres ni borres columnas en uso en un solo deploy: aplica **Expand → Migrate → Contract** y haz el _backfill_ en lotes pequeños con pausas (nunca un solo `UPDATE` sobre millones de filas).

## Seguridad y rendimiento

- Si `CREATE INDEX CONCURRENTLY` falla a mitad de camino (por ejemplo por un timeout o por un duplicado en un `UNIQUE INDEX`), deja un índice marcado como **`INVALID`** (`pg_index.indisvalid = false`) que ocupa espacio sin servir para lecturas: bórralo con `DROP INDEX CONCURRENTLY` antes de reintentar. No reintentes con `IF NOT EXISTS`: encuentra el índice inválido y lo da por creado.
- Nunca edites una migración ya aplicada en producción ni ejecutes un `UPDATE` masivo sin lotes (llena el WAL, satura réplicas y genera _bloat_ masivo).

## Checklist de revisión

- [ ] ¿Ejecuta `CREATE INDEX` o `DROP INDEX` sin `CONCURRENTLY` sobre una tabla existente en producción?
- [ ] ¿Falta `SET lock_timeout` en migraciones `ALTER TABLE`?
- [ ] ¿Ejecuta `CREATE INDEX CONCURRENTLY` con un `lock_timeout` o `statement_timeout` corto?
- [ ] ¿Añade `NOT NULL`, `CHECK` o `FOREIGN KEY` directamente sobre tablas con datos sin usar `NOT VALID` + `VALIDATE CONSTRAINT`?
- [ ] ¿Renombra o borra una columna activa sin patrón Expand → Migrate → Contract?
- [ ] ¿Hace un `UPDATE` de backfill sobre toda la tabla en una sola transacción en lugar de lotes por ID?
