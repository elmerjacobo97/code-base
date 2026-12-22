# Consultas, joins y paginación

Referencia: https://codebase.elmerjacobo.dev/postgresql/fundamentos/consultas-joins-y-paginacion/

## Buenas prácticas

- Lista explícitamente las columnas en `SELECT` (nunca `SELECT *` en consultas de aplicación): evita transferir columnas pesadas (`JSONB`, textos largos) y protege contra fugas accidentales si se añade una columna sensible.
- Usa **keyset / cursor pagination** en listados profundos o infinitos; reserva `OFFSET` solo para tablas pequeñas o páginas de administración acotadas.
- Usa `NOT EXISTS` (o `LEFT JOIN ... WHERE right.id IS NULL`) en lugar de `NOT IN (SELECT ...)` — si la subconsulta devuelve un solo `NULL`, `NOT IN` devuelve **0 filas** silenciosamente.
- Usa `INSERT ... ON CONFLICT DO UPDATE / DO NOTHING` para upserts atómicos en lugar de un `SELECT` seguido de `INSERT` (que falla bajo concurrencia).
- Aprovecha `FILTER (WHERE ...)`, `RETURNING` y funciones de ventana (`ROW_NUMBER() OVER (...)`) para resolver en una sola consulta lo que requeriría múltiples queries desde la aplicación.

## Seguridad y rendimiento

- `COUNT(*)` sobre millones de filas sin filtro escanea toda la tabla o el índice completo: para mostrar "hay más páginas", pide `LIMIT N + 1` en lugar de lanzar una segunda query `COUNT(*)`.
- En PostgreSQL 12+, las CTEs (`WITH ... AS (...)`) se _inlinean_ automáticamente salvo que tengan efectos secundarios o se referencien múltiples veces (o pongas `AS MATERIALIZED`).

## Checklist de revisión

- [ ] ¿Usa `SELECT *` en queries de endpoints o reportes en lugar de listar columnas explícitas?
- [ ] ¿Usa `OFFSET` para paginar listados que pueden crecer a miles de filas?
- [ ] ¿Usa `NOT IN (SELECT ...)` sobre columnas potencialmente nullables en lugar de `NOT EXISTS`?
- [ ] ¿Hace `SELECT` + `if (!row) INSERT` en lugar de `INSERT ... ON CONFLICT` atómico?
- [ ] ¿Ejecuta `COUNT(*)` pesado en cada petición solo para saber si existe una página siguiente?
