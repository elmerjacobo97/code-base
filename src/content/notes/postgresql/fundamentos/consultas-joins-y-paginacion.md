---
title: Consultas, joins y paginación
description: JOINs claros, CTEs, agregaciones con FILTER, window functions, UPSERT con ON CONFLICT y keyset pagination frente a OFFSET.
level: intermedio
tags: [postgresql, sql, joins, paginacion, cursor, upsert, window-functions]
updatedOn: 2026-12-19
order: 2
---

## Qué es

Escribir buen SQL en PostgreSQL significa pedir **exactamente los datos que necesitas** en un solo viaje a la base de datos, evitando `SELECT *`, `OFFSET` profundo que escanea miles de filas descartadas y lógica de agregación duplicada en el backend.

## Cómo funciona

`OFFSET 50000 LIMIT 20` obliga a PostgreSQL a leer y ordenar **50 020 filas** para descartar las primeras 50 000. La **paginación por cursor (keyset pagination)** salta directamente a la posición exacta usando un índice B-tree en tiempo constante O(log n).

```mermaid
flowchart TD
  Q["Listar página 500 de pedidos"] --> P{"¿Estrategia de paginación?"}
  P -- "OFFSET 10000 LIMIT 20" --> ERR["Lee y descarta 10 000 filas<br/>(cada página más lenta + duplicados si hay inserts)"]:::err
  P -- "WHERE (created_at, id) &lt; ($1, $2) LIMIT 20" --> OK["Salto directo por índice B-tree<br/>(coste constante y estable)"]:::ok
```

## Uso correcto

Paginación por cursor estable usando una tupla `(created_at, id)` como desempate determinista (respaldada por un índice en `(created_at DESC, id DESC)`):

```sql
SELECT id, status, total_cents, created_at
FROM orders
WHERE user_id = $1
  AND (created_at, id) < ($2, $3)
ORDER BY created_at DESC, id DESC
LIMIT 20;
```

**UPSERT** atómico sin condiciones de carrera usando `INSERT ... ON CONFLICT`:

```sql
INSERT INTO daily_metrics (day, user_id, requests)
VALUES ($1, $2, 1)
ON CONFLICT (day, user_id)
DO UPDATE SET requests = daily_metrics.requests + EXCLUDED.requests
RETURNING day, user_id, requests;
```

## Ejemplo real

Calcular múltiples métricas en un solo escaneo con `FILTER (WHERE ...)` y obtener el último pedido por cliente con `DISTINCT ON` (exclusivo y rapidísimo en PostgreSQL):

```sql
SELECT
	count(*) AS total_orders,
	count(*) FILTER (WHERE status = 'paid') AS paid_orders,
	coalesce(sum(total_cents) FILTER (WHERE status = 'paid'), 0) AS revenue_cents
FROM orders
WHERE created_at >= now() - interval '30 days';
```

```sql
SELECT DISTINCT ON (user_id)
	user_id, id AS last_order_id, total_cents, created_at
FROM orders
ORDER BY user_id, created_at DESC, id DESC;
```

## Buenas prácticas

- Lista explícitamente las columnas en `SELECT` (nunca `SELECT *` en consultas de aplicación): evita transferir columnas pesadas (`JSONB`, textos largos) y protege contra fugas accidentales si se añade una columna sensible.
- Usa **keyset / cursor pagination** en listados profundos o infinitos; reserva `OFFSET` solo para tablas pequeñas o páginas de administración acotadas.
- Usa `NOT EXISTS` (o `LEFT JOIN ... WHERE right.id IS NULL`) en lugar de `NOT IN (SELECT ...)` — si la subconsulta devuelve un solo `NULL`, `NOT IN` devuelve **0 filas** silenciosamente.
- Usa `INSERT ... ON CONFLICT DO UPDATE / DO NOTHING` para upserts atómicos en lugar de un `SELECT` seguido de `INSERT` (que falla bajo concurrencia).
- Aprovecha `FILTER (WHERE ...)`, `RETURNING` y funciones de ventana (`ROW_NUMBER() OVER (...)`) para resolver en una sola consulta lo que requeriría múltiples queries desde la aplicación.

## Errores comunes

```sql
-- Bad: NOT IN returns zero rows if any archived_orders.order_id is NULL
SELECT id FROM orders
WHERE id NOT IN (SELECT order_id FROM archived_orders);

-- Good: NOT EXISTS handles NULL safely and optimizes cleanly
SELECT o.id FROM orders o
WHERE NOT EXISTS (
	SELECT 1 FROM archived_orders a WHERE a.order_id = o.id
);
```

```sql
-- Bad: deep OFFSET degrades linearly and shifts rows when new records arrive
SELECT id, total_cents FROM orders
ORDER BY created_at DESC
LIMIT 20 OFFSET 50000;

-- Good: keyset pagination with deterministic tie-breaker
SELECT id, total_cents, created_at FROM orders
WHERE (created_at, id) < ($1, $2)
ORDER BY created_at DESC, id DESC
LIMIT 20;
```

## Seguridad y rendimiento

- `COUNT(*)` sobre millones de filas sin filtro escanea toda la tabla o el índice completo: para mostrar "hay más páginas", pide `LIMIT N + 1` en lugar de lanzar una segunda query `COUNT(*)`.
- En PostgreSQL 12+, las CTEs (`WITH ... AS (...)`) se _inlinean_ automáticamente salvo que tengan efectos secundarios o se referencien múltiples veces (o pongas `AS MATERIALIZED`).

## Al revisar código de IA

- [ ] ¿Usa `SELECT *` en queries de endpoints o reportes en lugar de listar columnas explícitas?
- [ ] ¿Usa `OFFSET` para paginar listados que pueden crecer a miles de filas?
- [ ] ¿Usa `NOT IN (SELECT ...)` sobre columnas potencialmente nullables en lugar de `NOT EXISTS`?
- [ ] ¿Hace `SELECT` + `if (!row) INSERT` en lugar de `INSERT ... ON CONFLICT` atómico?
- [ ] ¿Ejecuta `COUNT(*)` pesado en cada petición solo para saber si existe una página siguiente?

## Referencias

- [PostgreSQL Documentation: INSERT ON CONFLICT](https://www.postgresql.org/docs/current/sql-insert.html)
- [Use The Index, Luke: No Offset](https://use-the-index-luke.com/no-offset)
