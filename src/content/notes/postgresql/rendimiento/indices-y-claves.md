---
title: Índices y claves
description: B-tree, orden de columnas en índices compuestos, índices parciales, covering (INCLUDE) e índices obligatorios en claves foráneas.
level: intermedio
tags: [postgresql, indices, btree, indices-parciales, foreign-key, include]
updatedOn: 2026-12-19
order: 1
---

## Qué es

Un **índice** es una estructura ordenada auxiliar que permite a PostgreSQL localizar filas en milisegundos sin leer la tabla entera (_Sequential Scan_). Pero cada índice tiene coste en disco y en cada `INSERT`/`UPDATE`/`DELETE`: indexar bien importa tanto como no sobre-indexar.

## Cómo funciona

En un índice **B-tree compuesto `(a, b)`**, el orden de las columnas es decisivo (regla del prefijo izquierdo): sirve para filtrar por `a` y por `(a, b)`, pero **no** eficientemente solo por `b`. Además, la columna de **igualdad (`=`) va antes** que la columna de **rango (`>`, `<`, `BETWEEN`, `ORDER BY`)**.

```mermaid
flowchart TD
  Q["WHERE tenant_id = $1 AND created_at &gt;= $2<br/>ORDER BY created_at DESC"] --> O{"Orden del índice compuesto"}
  O -- "(tenant_id, created_at DESC)" --> OK["Igualdad primero, rango/orden después<br/>→ Index Scan directo sin sort"]:::ok
  O -- "(created_at DESC, tenant_id)" --> ERR["Rango primero impide acotar por tenant_id"]:::err
  O -. "Solo filas activas" .-> P["Índice parcial: WHERE deleted_at IS NULL"]:::info
```

## Uso correcto

Índice compuesto en el orden correcto (igualdad → rango/orden), índice parcial para filas activas e índice explícito en una clave foránea:

```sql
-- Equality (user_id, status) first, sort/range (created_at DESC) last
CREATE INDEX orders_user_status_created_idx
	ON orders (user_id, status, created_at DESC);

-- Partial index: tiny index covering only pending jobs/orders
CREATE INDEX orders_pending_created_idx
	ON orders (created_at)
	WHERE status = 'pending';

-- Covering index: enables Index Only Scan without touching the heap table
CREATE INDEX users_email_covering_idx
	ON users (email) INCLUDE (id, name);
```

## Ejemplo real

**PostgreSQL NO crea índices automáticamente en claves foráneas** (a diferencia de las claves primarias y `UNIQUE`). Si borras un usuario o haces un `JOIN` por `orders.user_id` sin índice en `user_id`, Postgres hace un _Sequential Scan_ de toda la tabla `orders`:

```sql
CREATE TABLE order_items (
	id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	order_id bigint NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
	product_id bigint NOT NULL REFERENCES products (id) ON DELETE RESTRICT,
	quantity integer NOT NULL CHECK (quantity > 0)
);

-- Essential: index every FK column used in JOINs or parent DELETE/UPDATE
CREATE INDEX order_items_order_id_idx ON order_items (order_id);
CREATE INDEX order_items_product_id_idx ON order_items (product_id);
```

## Buenas prácticas

- **Crea siempre índices en columnas de claves foráneas** (`order_id`, `user_id`, `tenant_id`): PostgreSQL no lo hace automáticamente y sin ellos tanto los `JOIN` como los `DELETE` en la tabla padre se vuelven lentos y bloqueantes.
- En índices compuestos B-tree, pon las columnas de **igualdad (`=`) primero** y las de **rango (`>`, `<`, `BETWEEN`) u `ORDER BY` al final**.
- Usa **índices parciales (`WHERE ...`)** cuando tus consultas filtren siempre un subconjunto pequeño (por ejemplo `WHERE deleted_at IS NULL` o `WHERE status = 'pending'`): ocupan una fracción del espacio y caben enteros en RAM.
- Usa **`INCLUDE (col1, col2)`** (covering indexes) en consultas críticas muy repetidas para lograr un _Index Only Scan_ sin ir a leer la tabla principal.
- En tablas gigantes de series temporales/logs insertadas siempre en orden cronológico (`created_at`), evalúa un índice **BRIN**: ocupa kilobytes en lugar de gigabytes.

## Errores comunes

```sql
-- Bad: two separate single-column indexes rarely beat one composite index, and status alone has low cardinality
CREATE INDEX orders_status_idx ON orders (status);
CREATE INDEX orders_created_idx ON orders (created_at);

-- Good: one composite index matching the real query pattern
CREATE INDEX orders_status_created_idx ON orders (status, created_at DESC);
```

```sql
-- Bad: redundant index (a) when (a, b) already exists
CREATE INDEX orders_user_idx ON orders (user_id);
CREATE INDEX orders_user_created_idx ON orders (user_id, created_at DESC);

-- Good: (user_id, created_at DESC) already serves queries filtering only by user_id
CREATE INDEX orders_user_created_idx ON orders (user_id, created_at DESC);
```

## Seguridad y rendimiento

- Cada índice extra penaliza todos los `INSERT`/`UPDATE` e impide la optimización **HOT (Heap-Only Tuple)** si modificas una columna indexada. Audita periódicamente índices sin uso en `pg_stat_user_indexes` (`idx_scan = 0`) y elimínalos.
- En producción sobre tablas con tráfico, crea y elimina índices siempre con **`CONCURRENTLY`** para no bloquear escrituras.

## Al revisar código de IA

- [ ] ¿Crea tablas con `REFERENCES ...` sin crear un índice en la columna de clave foránea?
- [ ] ¿Pone la columna de rango (`created_at`) antes que la columna de igualdad (`tenant_id` / `user_id`) en un índice compuesto?
- [ ] ¿Crea índices redundantes (`(a)` cuando ya existe `(a, b)`) o un índice suelto en una columna booleana sin `WHERE` parcial?
- [ ] ¿Olvida `CONCURRENTLY` al proponer un `CREATE INDEX` en una tabla de producción?

## Referencias

- [PostgreSQL Documentation: Indexes](https://www.postgresql.org/docs/current/indexes.html)
- [PostgreSQL Documentation: Multicolumn Indexes](https://www.postgresql.org/docs/current/indexes-multicolumn.html)
