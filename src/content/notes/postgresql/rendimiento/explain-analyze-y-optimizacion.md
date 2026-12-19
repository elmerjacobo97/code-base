---
title: EXPLAIN ANALYZE y optimización
description: Cómo leer EXPLAIN (ANALYZE, BUFFERS), detectar Seq Scans, expresiones que rompen índices y estadísticas con ANALYZE/VACUUM.
level: intermedio
tags: [postgresql, explain, rendimiento, optimizacion, vacuum, buffers]
updatedOn: 2026-12-19
order: 2
---

## Qué es

Optimizar una consulta a ciegas casi siempre lleva a crear índices que PostgreSQL ni siquiera usa. **`EXPLAIN (ANALYZE, BUFFERS)`** muestra el plan real que eligió el optimizador, cuántas filas estimó frente a las reales, cuánto tiempo tardó cada nodo y cuántas páginas de disco/RAM leyó.

## Cómo funciona

```mermaid
flowchart TD
  Q["EXPLAIN (ANALYZE, BUFFERS) SELECT ..."] --> C{"¿Qué muestra el plan?"}
  C -- "Index Only Scan / Index Scan + pocos Buffers" --> OK["Consulta óptima"]:::ok
  C -- "Seq Scan sobre tabla grande o Filter descartando 99%" --> ERR["Falta índice o expresión rompe el índice"]:::err
  C -- "rows estimadas muy lejos de actual rows" --> ST["Estadísticas obsoletas → ANALYZE"]:::info
```

Fíjate en tres señales clave al leer la salida:

1. **`Seq Scan` en tablas grandes** (en tablas de 50 filas es normal y más rápido que un índice).
2. **`Rows Removed by Filter`** alto: Postgres leyó miles de filas solo para descartarlas.
3. **`Buffers: shared hit` (RAM) vs `shared read` (disco)**: el número total de bloques leídos es más fiable que los milisegundos (que varían con la caché).

## Uso correcto

Medir una consulta real de lectura (y si pruebas una escritura `UPDATE`/`DELETE`, envuélvela en `BEGIN; ... ROLLBACK;` porque `ANALYZE` **sí ejecuta** la query):

```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, total_cents, created_at
FROM orders
WHERE user_id = 42
  AND status = 'paid'
ORDER BY created_at DESC
LIMIT 20;
```

## Ejemplo real

Aplicar una función sobre una columna indexada impide usar un índice B-tree normal (**consulta no sargable**). Reescribir la condición como un rango de fechas permite usar el índice al instante:

```sql
-- Bad: wrapping created_at in date_trunc() disables the index on created_at
SELECT id, total_cents
FROM orders
WHERE date_trunc('day', created_at) = timestamptz '2026-12-19 00:00:00+00';

-- Good: sargable range comparison uses the B-tree index directly
SELECT id, total_cents
FROM orders
WHERE created_at >= timestamptz '2026-12-19 00:00:00+00'
  AND created_at <  timestamptz '2026-12-20 00:00:00+00';
```

Si realmente necesitas filtrar por `lower(email)`, crea un **índice funcional** exacto:

```sql
CREATE INDEX CONCURRENTLY users_lower_email_idx ON users (lower(email));
```

## Buenas prácticas

- Usa siempre **`EXPLAIN (ANALYZE, BUFFERS)`** (no solo `EXPLAIN`): los `BUFFERS` revelan el coste real de I/O incluso cuando todo está en caché local.
- Mantén tus predicados `WHERE` **sargables**: aplica funciones o conversiones al parámetro (`$1`), nunca a la columna indexada (`WHERE created_at >= ...`, no `WHERE EXTRACT(YEAR FROM created_at) = 2026`).
- Evita desajustes de tipos silenciosos (`WHERE phone_text = 12345`): obligan a castear la columna fila por fila y anulan el índice.
- Deja **`autovacuum`** activado siempre (y ajústalo en tablas con muchos `UPDATE`/`DELETE` para evitar _bloat_ y estadísticas viejas). Ejecuta `ANALYZE tabla;` tras cargas masivas de datos.
- Verifica el plan con **volumen realista de datos**: con 20 filas en local Postgres siempre elige `Seq Scan` y oculta problemas de índices.

## Errores comunes

```sql
-- Bad: implicit cast or function on indexed column forces a sequential scan
SELECT id FROM users WHERE LOWER(email) = 'ana@ejemplo.com'; -- without functional index
SELECT id FROM orders WHERE id::text = '42';

-- Good: match the column type or create a matching expression index
SELECT id FROM orders WHERE id = 42;
```

```sql
-- Bad: running EXPLAIN ANALYZE on a DELETE/UPDATE in production without ROLLBACK deletes real data
EXPLAIN ANALYZE DELETE FROM sessions WHERE expired_at < now();

-- Good: wrap write queries in a rolled-back transaction (or omit ANALYZE)
BEGIN;
EXPLAIN (ANALYZE, BUFFERS) DELETE FROM sessions WHERE expired_at < now();
ROLLBACK;
```

## Seguridad y rendimiento

- `EXPLAIN ANALYZE` **ejecuta realmente la consulta** y adquiere locks: nunca lo lances sobre un `UPDATE`/`DELETE` sin `BEGIN ... ROLLBACK`, ni en una tabla crítica en hora pico sin `statement_timeout`.
- Si `rows` estimadas y `actual rows` difieren en más de un orden de magnitud (por ejemplo estimó 10 y devolvió 50 000), Postgres puede elegir un `Nested Loop` catastrófico en lugar de un `Hash Join`; ejecuta `ANALYZE` o revisa estadísticas extendidas (`CREATE STATISTICS`) para columnas correlacionadas.

## Al revisar código de IA

- [ ] ¿Envuelve columnas indexadas en funciones (`DATE(created_at)`, `LOWER(col)`, `col + 1 = $1`) rompiendo el índice?
- [ ] ¿Propone crear un índice nuevo sin comprobar con `EXPLAIN (ANALYZE, BUFFERS)` si la consulta realmente lo usará?
- [ ] ¿Ejecuta `EXPLAIN ANALYZE` directamente sobre un `UPDATE`/`DELETE` sin `BEGIN`/`ROLLBACK`?
- [ ] ¿Compara tipos distintos (`text` contra `integer`) provocando casts implícitos por fila?

## Referencias

- [PostgreSQL Documentation: Using EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html)
- [Explain Dalibo (visualizador de planes)](https://explain.dalibo.com)
