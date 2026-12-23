---
title: Migraciones sin downtime
description: Lock queues, CREATE INDEX CONCURRENTLY, NOT VALID + VALIDATE CONSTRAINT, Expand-Contract y lock_timeout seguro.
level: avanzado
tags: [postgresql, migraciones, locks, concurrently, expand-contract, zero-downtime]
updatedOn: 2026-12-22
order: 1
---

## Qué es

En una base de datos con tráfico real, muchas sentencias `ALTER TABLE` adquieren un **`ACCESS EXCLUSIVE LOCK`**: bloquean todas las lecturas y escrituras sobre esa tabla hasta terminar. Y peor aún, mientras esperan que termine una consulta lenta previa, **encolan detrás a todas las peticiones nuevas** tumbando el sitio aunque el `ALTER` en sí solo tarde 5 milisegundos.

## Cómo funciona

```mermaid
flowchart TD
  M["Migración en producción"] --> L{"¿Usa lock_timeout + pasos seguros?"}
  L -- "CREATE INDEX sin CONCURRENTLY<br/>o ADD CONSTRAINT directo" --> ERR["Bloquea escrituras o toda la tabla<br/>(cola de locks → downtime)"]:::err
  L -- "SET lock_timeout + CONCURRENTLY<br/>+ NOT VALID → VALIDATE" --> OK["Despliegue sin cortes de tráfico"]:::ok
  OK -. "Renombrar o borrar columnas" .-> EC["Expand → Migrate → Contract"]:::info
```

## Uso correcto

Crear un índice y añadir un constraint `CHECK` / `FOREIGN KEY` sobre una tabla grande en producción sin bloquear tráfico:

```sql
-- 1. Create index outside a transaction block without blocking writes.
-- No timeouts here: it waits for open transactions, and aborting leaves an INVALID index
SET lock_timeout = 0;
SET statement_timeout = 0;
CREATE INDEX CONCURRENTLY orders_customer_created_idx
	ON orders (customer_id, created_at DESC);

-- 2. ALTER TABLE must never wait long for a lock: fail fast and retry safely
SET lock_timeout = '2s';

-- 3. Add constraint as NOT VALID (fast metadata-only lock), then validate with ShareUpdateExclusiveLock
ALTER TABLE orders
	ADD CONSTRAINT orders_total_non_negative
	CHECK (total_cents >= 0) NOT VALID;

ALTER TABLE orders
	VALIDATE CONSTRAINT orders_total_non_negative;
```

## Ejemplo real

Cómo cambiar el nombre o tipo de una columna en producción sin romper los servidores que aún ejecutan la versión anterior del código (**Expand → Migrate → Contract**):

```sql
-- Phase 1 (Expand): add the new column as nullable (instant metadata change)
SET lock_timeout = '2s';
ALTER TABLE users ADD COLUMN full_name text;

-- Deploy app that writes to BOTH `name` and `full_name`, and reads `full_name ?? name`
-- Phase 2 (Migrate): backfill in small batches by id (outside a giant transaction)
UPDATE users
SET full_name = name
WHERE id BETWEEN 1 AND 10000
  AND full_name IS NULL;

-- Phase 3 (Contract): once app only uses `full_name`, enforce NOT NULL safely and drop `name`
ALTER TABLE users ADD CONSTRAINT users_full_name_not_null CHECK (full_name IS NOT NULL) NOT VALID;
ALTER TABLE users VALIDATE CONSTRAINT users_full_name_not_null;
ALTER TABLE users ALTER COLUMN full_name SET NOT NULL;
ALTER TABLE users DROP CONSTRAINT users_full_name_not_null;
ALTER TABLE users DROP COLUMN name;
```

## Buenas prácticas

- Pon siempre **`SET lock_timeout = '2s'`** (o `5s`) antes de cada `ALTER TABLE` y del resto de DDL que bloquea la tabla: si hay una consulta larga bloqueando la tabla, es mil veces mejor que la migración aborte rápido a que tumbe toda la aplicación esperando un lock.
- Crea y elimina índices en tablas con tráfico siempre con **`CREATE INDEX CONCURRENTLY`** / **`DROP INDEX CONCURRENTLY`** (requiere ejecutarse fuera de un bloque `BEGIN ... COMMIT`).
- **Excepción:** con `CONCURRENTLY` usa **`SET lock_timeout = 0`** y **`SET statement_timeout = 0`**. Espera a que terminen otras transacciones sin bloquear lecturas ni escrituras, y si un timeout lo aborta deja un índice `INVALID`.
- Añade restricciones (`CHECK`, `FOREIGN KEY`) en tablas grandes en dos pasos: **`NOT VALID`** primero (milisegundos) y **`VALIDATE CONSTRAINT`** después (no bloquea lecturas ni escrituras).
- Para añadir `NOT NULL` a una tabla grande sin bloquear: añade primero un `CHECK (col IS NOT NULL) NOT VALID`, valídalo y recién después ejecuta `SET NOT NULL` (Postgres 12+ reutiliza el check validado sin reescanear la tabla).
- Nunca renombres ni borres columnas en uso en un solo deploy: aplica **Expand → Migrate → Contract** y haz el _backfill_ en lotes pequeños con pausas (nunca un solo `UPDATE` sobre millones de filas).

## Errores comunes

```sql
-- Bad: plain CREATE INDEX blocks all INSERT/UPDATE/DELETE until the entire index is built
CREATE INDEX orders_status_idx ON orders (status);

-- Good: CONCURRENTLY builds the index while reads and writes continue normally
CREATE INDEX CONCURRENTLY orders_status_idx ON orders (status);
```

```sql
-- Bad: adding a column with a volatile DEFAULT (e.g. random()) or changing column type rewrites the whole table under ACCESS EXCLUSIVE lock
ALTER TABLE users ALTER COLUMN phone TYPE bigint USING phone::bigint;

-- Good: non-volatile DEFAULT (constants, now()?) — constants are instant in PG 11+; type changes use Expand → Migrate → Contract
ALTER TABLE users ADD COLUMN is_verified boolean NOT NULL DEFAULT false;
```

## Seguridad y rendimiento

- Si `CREATE INDEX CONCURRENTLY` falla a mitad de camino (por ejemplo por un timeout o por un duplicado en un `UNIQUE INDEX`), deja un índice marcado como **`INVALID`** (`pg_index.indisvalid = false`) que ocupa espacio sin servir para lecturas: bórralo con `DROP INDEX CONCURRENTLY` antes de reintentar. No reintentes con `IF NOT EXISTS`: encuentra el índice inválido y lo da por creado.
- Nunca edites una migración ya aplicada en producción ni ejecutes un `UPDATE` masivo sin lotes (llena el WAL, satura réplicas y genera _bloat_ masivo).

## Al revisar código de IA

- [ ] ¿Ejecuta `CREATE INDEX` o `DROP INDEX` sin `CONCURRENTLY` sobre una tabla existente en producción?
- [ ] ¿Falta `SET lock_timeout` en migraciones `ALTER TABLE`?
- [ ] ¿Ejecuta `CREATE INDEX CONCURRENTLY` con un `lock_timeout` o `statement_timeout` corto?
- [ ] ¿Añade `NOT NULL`, `CHECK` o `FOREIGN KEY` directamente sobre tablas con datos sin usar `NOT VALID` + `VALIDATE CONSTRAINT`?
- [ ] ¿Renombra o borra una columna activa sin patrón Expand → Migrate → Contract?
- [ ] ¿Hace un `UPDATE` de backfill sobre toda la tabla en una sola transacción en lugar de lotes por ID?

## Referencias

- [PostgreSQL Documentation: Building Indexes Concurrently](https://www.postgresql.org/docs/current/sql-createindex.html#SQL-CREATEINDEX-CONCURRENTLY)
- [Squawk: PostgreSQL Migration Linter Rules](https://squawkhq.com/docs/rules)
