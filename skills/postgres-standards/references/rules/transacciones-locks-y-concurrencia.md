# Transacciones, locks y concurrencia

Referencia: https://codebase.elmerjacobo.dev/postgresql/rendimiento/transacciones-locks-y-concurrencia/

## Buenas prácticas

- **Mantén las transacciones lo más cortas posible**: nunca hagas llamadas HTTP externas (`fetch`, Stripe, envío de emails) ni esperes entrada de usuario dentro de `BEGIN ... COMMIT` (retiene locks y agota conexiones del pool).
- Prefiere un **`UPDATE ... WHERE condición RETURNING`** atómico antes de abrir una transacción multi-paso cuando solo actualices una fila.
- Cuando bloquees varias filas con `FOR UPDATE`, adquiérelas siempre en un **orden determinista** (`ORDER BY id ASC`) para eliminar deadlocks por cruce de locks.
- Usa **`FOR UPDATE SKIP LOCKED`** para implementar colas o asignación de tareas entre múltiples workers sin contención.
- Configura **`statement_timeout`**, **`lock_timeout`** e **`idle_in_transaction_session_timeout`** para que ninguna transacción colgada bloquee el sistema indefinidamente.

## Seguridad y rendimiento

- Una sesión **`idle in transaction`** abierta durante minutos impide que `autovacuum` limpie tuplas muertas en toda la base de datos, disparando el _bloat_ y degradando el rendimiento global. Define `idle_in_transaction_session_timeout = '30s'` (o menos).
- Si usas `REPEATABLE READ` o `SERIALIZABLE`, el código de aplicación **debe reintentar** la transacción cuando Postgres devuelva el error de serialización `SQLSTATE 40001` (o deadlock `40P01`).

## Checklist de revisión

- [ ] ¿Lee saldo/stock/cupones con `SELECT` y luego hace `UPDATE` sin `FOR UPDATE` ni condición atómica en el `WHERE`?
- [ ] ¿Llama a APIs externas o envía correos dentro de una transacción abierta?
- [ ] ¿Bloquea múltiples filas con `FOR UPDATE` sin `ORDER BY id ASC`, arriesgando deadlocks?
- [ ] ¿Implementa un worker sobre tabla SQL sin `FOR UPDATE SKIP LOCKED`?
- [ ] ¿Faltan `lock_timeout` / `statement_timeout` en procesos batch o críticos?
