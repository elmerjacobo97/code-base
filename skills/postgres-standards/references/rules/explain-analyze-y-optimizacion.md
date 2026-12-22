# EXPLAIN ANALYZE y optimización

Referencia: https://codebase.elmerjacobo.dev/postgresql/rendimiento/explain-analyze-y-optimizacion/

## Buenas prácticas

- Usa siempre **`EXPLAIN (ANALYZE, BUFFERS)`** (no solo `EXPLAIN`): los `BUFFERS` revelan el coste real de I/O incluso cuando todo está en caché local.
- Mantén tus predicados `WHERE` **sargables**: aplica funciones o conversiones al parámetro (`$1`), nunca a la columna indexada (`WHERE created_at >= ...`, no `WHERE EXTRACT(YEAR FROM created_at) = 2026`).
- Evita desajustes de tipos silenciosos (`WHERE phone_text = 12345`): obligan a castear la columna fila por fila y anulan el índice.
- Deja **`autovacuum`** activado siempre (y ajústalo en tablas con muchos `UPDATE`/`DELETE` para evitar _bloat_ y estadísticas viejas). Ejecuta `ANALYZE tabla;` tras cargas masivas de datos.
- Verifica el plan con **volumen realista de datos**: con 20 filas en local Postgres siempre elige `Seq Scan` y oculta problemas de índices.

## Seguridad y rendimiento

- `EXPLAIN ANALYZE` **ejecuta realmente la consulta** y adquiere locks: nunca lo lances sobre un `UPDATE`/`DELETE` sin `BEGIN ... ROLLBACK`, ni en una tabla crítica en hora pico sin `statement_timeout`.
- Si `rows` estimadas y `actual rows` difieren en más de un orden de magnitud (por ejemplo estimó 10 y devolvió 50 000), Postgres puede elegir un `Nested Loop` catastrófico en lugar de un `Hash Join`; ejecuta `ANALYZE` o revisa estadísticas extendidas (`CREATE STATISTICS`) para columnas correlacionadas.

## Checklist de revisión

- [ ] ¿Envuelve columnas indexadas en funciones (`DATE(created_at)`, `LOWER(col)`, `col + 1 = $1`) rompiendo el índice?
- [ ] ¿Propone crear un índice nuevo sin comprobar con `EXPLAIN (ANALYZE, BUFFERS)` si la consulta realmente lo usará?
- [ ] ¿Ejecuta `EXPLAIN ANALYZE` directamente sobre un `UPDATE`/`DELETE` sin `BEGIN`/`ROLLBACK`?
- [ ] ¿Compara tipos distintos (`text` contra `integer`) provocando casts implícitos por fila?
