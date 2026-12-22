# Índices y claves

Referencia: https://codebase.elmerjacobo.dev/postgresql/rendimiento/indices-y-claves/

## Buenas prácticas

- **Crea siempre índices en columnas de claves foráneas** (`order_id`, `user_id`, `tenant_id`): PostgreSQL no lo hace automáticamente y sin ellos tanto los `JOIN` como los `DELETE` en la tabla padre se vuelven lentos y bloqueantes.
- En índices compuestos B-tree, pon las columnas de **igualdad (`=`) primero** y las de **rango (`>`, `<`, `BETWEEN`) u `ORDER BY` al final**.
- Usa **índices parciales (`WHERE ...`)** cuando tus consultas filtren siempre un subconjunto pequeño (por ejemplo `WHERE deleted_at IS NULL` o `WHERE status = 'pending'`): ocupan una fracción del espacio y caben enteros en RAM.
- Usa **`INCLUDE (col1, col2)`** (covering indexes) en consultas críticas muy repetidas para lograr un _Index Only Scan_ sin ir a leer la tabla principal.
- En tablas gigantes de series temporales/logs insertadas siempre en orden cronológico (`created_at`), evalúa un índice **BRIN**: ocupa kilobytes en lugar de gigabytes.

## Seguridad y rendimiento

- Cada índice extra penaliza todos los `INSERT`/`UPDATE` e impide la optimización **HOT (Heap-Only Tuple)** si modificas una columna indexada. Audita periódicamente índices sin uso en `pg_stat_user_indexes` (`idx_scan = 0`) y elimínalos.
- En producción sobre tablas con tráfico, crea y elimina índices siempre con **`CONCURRENTLY`** para no bloquear escrituras.

## Checklist de revisión

- [ ] ¿Crea tablas con `REFERENCES ...` sin crear un índice en la columna de clave foránea?
- [ ] ¿Pone la columna de rango (`created_at`) antes que la columna de igualdad (`tenant_id` / `user_id`) en un índice compuesto?
- [ ] ¿Crea índices redundantes (`(a)` cuando ya existe `(a, b)`) o un índice suelto en una columna booleana sin `WHERE` parcial?
- [ ] ¿Olvida `CONCURRENTLY` al proponer un `CREATE INDEX` en una tabla de producción?
