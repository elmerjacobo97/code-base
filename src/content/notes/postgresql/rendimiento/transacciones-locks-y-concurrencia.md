---
title: Transacciones, locks y concurrencia
description: MVCC, niveles de aislamiento, FOR UPDATE, SKIP LOCKED para colas, prevención de deadlocks y timeouts de seguridad.
level: avanzado
tags: [postgresql, transacciones, locks, mvcc, deadlocks, skip-locked]
updatedOn: 2026-12-19
order: 3
---

## Qué es

En PostgreSQL el control de concurrencia funciona mediante **MVCC** (_Multi-Version Concurrency Control_): **los lectores nunca bloquean a los escritores y los escritores nunca bloquean a los lectores**. Sin embargo, cuando dos transacciones intentan modificar las mismas filas a la vez (saldos, inventario, cupones), sin el bloqueo o nivel de aislamiento adecuado aparecen condiciones de carrera y **deadlocks**.

## Cómo funciona

El nivel por defecto es **`READ COMMITTED`**: cada sentencia ve los datos confirmados justo antes de empezar. Si lees un saldo en una query y lo actualizas en otra sin `FOR UPDATE` (o sin un `UPDATE` atómico con condición), dos peticiones concurrentes pueden leer el mismo saldo y gastar el doble.

```mermaid
flowchart TD
  O["Dos peticiones concurrentes sobre el mismo saldo/stock"] --> S{"¿Cómo proteges la escritura?"}
  S -- "SELECT y luego UPDATE sin lock" --> ERR["Lost update / doble gasto"]:::err
  S -- "UPDATE ... WHERE balance &gt;= $1 (atómico)<br/>o BEGIN + SELECT ... FOR UPDATE" --> OK["Consistencia garantizada"]:::ok
  S -- "Workers leyendo una cola en BD" --> Q["SELECT ... FOR UPDATE SKIP LOCKED"]:::info
```

## Uso correcto

**Opción 1 (la más rápida cuando basta una sentencia):** actualización condicional atómica en una sola query sin mantener locks abiertos:

```sql
UPDATE wallets
SET balance_cents = balance_cents - $1
WHERE user_id = $2
  AND balance_cents >= $1
RETURNING balance_cents;
```

**Opción 2 (múltiples tablas):** transacción corta con `FOR UPDATE` y bloqueo siempre en el mismo orden de IDs (previene deadlocks):

```sql
BEGIN;
SET LOCAL lock_timeout = '2s';

SELECT id, balance_cents
FROM wallets
WHERE id IN ($1, $2)
ORDER BY id ASC
FOR UPDATE;

-- Perform debit, credit, and ledger insert here
COMMIT;
```

## Ejemplo real

Procesar trabajos en paralelo desde PostgreSQL sin que dos workers tomen la misma fila ni se bloqueen esperando unos a otros usando **`FOR UPDATE SKIP LOCKED`**:

```sql
WITH next_job AS (
	SELECT id
	FROM jobs
	WHERE status = 'queued'
	  AND run_at <= now()
	ORDER BY run_at ASC, id ASC
	FOR UPDATE SKIP LOCKED
	LIMIT 1
)
UPDATE jobs
SET status = 'processing', started_at = now()
FROM next_job
WHERE jobs.id = next_job.id
RETURNING jobs.id, jobs.payload;
```

## Buenas prácticas

- **Mantén las transacciones lo más cortas posible**: nunca hagas llamadas HTTP externas (`fetch`, Stripe, envío de emails) ni esperes entrada de usuario dentro de `BEGIN ... COMMIT` (retiene locks y agota conexiones del pool).
- Prefiere un **`UPDATE ... WHERE condición RETURNING`** atómico antes de abrir una transacción multi-paso cuando solo actualices una fila.
- Cuando bloquees varias filas con `FOR UPDATE`, adquiérelas siempre en un **orden determinista** (`ORDER BY id ASC`) para eliminar deadlocks por cruce de locks.
- Usa **`FOR UPDATE SKIP LOCKED`** para implementar colas o asignación de tareas entre múltiples workers sin contención.
- Configura **`statement_timeout`**, **`lock_timeout`** e **`idle_in_transaction_session_timeout`** para que ninguna transacción colgada bloquee el sistema indefinidamente.

## Errores comunes

```sql
-- Bad: check-then-act without locking allows concurrent double spending
SELECT stock FROM products WHERE id = 10; -- sees 1
-- (another request also sees 1 and decrements it)
UPDATE products SET stock = stock - 1 WHERE id = 10; -- stock becomes -1

-- Good: atomic conditional update (plus CHECK (stock >= 0) on the table)
UPDATE products
SET stock = stock - 1
WHERE id = 10 AND stock >= 1
RETURNING stock;
```

```sql
-- Bad: transaction left open across external network calls ("idle in transaction")
BEGIN;
SELECT * FROM orders WHERE id = $1 FOR UPDATE;
-- app calls Stripe API (takes 4s)...
UPDATE orders SET status = 'paid' WHERE id = $1;
COMMIT;

-- Good: do external call outside the transaction (with idempotency key), then commit fast
```

## Seguridad y rendimiento

- Una sesión **`idle in transaction`** abierta durante minutos impide que `autovacuum` limpie tuplas muertas en toda la base de datos, disparando el _bloat_ y degradando el rendimiento global. Define `idle_in_transaction_session_timeout = '30s'` (o menos).
- Si usas `REPEATABLE READ` o `SERIALIZABLE`, el código de aplicación **debe reintentar** la transacción cuando Postgres devuelva el error de serialización `SQLSTATE 40001` (o deadlock `40P01`).

## Al revisar código de IA

- [ ] ¿Lee saldo/stock/cupones con `SELECT` y luego hace `UPDATE` sin `FOR UPDATE` ni condición atómica en el `WHERE`?
- [ ] ¿Llama a APIs externas o envía correos dentro de una transacción abierta?
- [ ] ¿Bloquea múltiples filas con `FOR UPDATE` sin `ORDER BY id ASC`, arriesgando deadlocks?
- [ ] ¿Implementa un worker sobre tabla SQL sin `FOR UPDATE SKIP LOCKED`?
- [ ] ¿Faltan `lock_timeout` / `statement_timeout` en procesos batch o críticos?

## Referencias

- [PostgreSQL Documentation: Concurrency Control (MVCC)](https://www.postgresql.org/docs/current/mvcc.html)
- [PostgreSQL Documentation: Explicit Locking](https://www.postgresql.org/docs/current/explicit-locking.html)
