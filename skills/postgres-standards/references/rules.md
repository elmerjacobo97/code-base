# Code Base — Reglas de PostgreSQL

> Estándares, riesgos y checklists destilados automáticamente desde `src/content/notes/postgresql/`.
> Manual completo para humanos: https://codebase.elmerjacobo.dev/postgresql/

---

## Índices y claves

Referencia: https://codebase.elmerjacobo.dev/postgresql/rendimiento/indices-y-claves/

### Buenas prácticas

- **Crea siempre índices en columnas de claves foráneas** (`order_id`, `user_id`, `tenant_id`): PostgreSQL no lo hace automáticamente y sin ellos tanto los `JOIN` como los `DELETE` en la tabla padre se vuelven lentos y bloqueantes.
- En índices compuestos B-tree, pon las columnas de **igualdad (`=`) primero** y las de **rango (`>`, `<`, `BETWEEN`) u `ORDER BY` al final**.
- Usa **índices parciales (`WHERE ...`)** cuando tus consultas filtren siempre un subconjunto pequeño (por ejemplo `WHERE deleted_at IS NULL` o `WHERE status = 'pending'`): ocupan una fracción del espacio y caben enteros en RAM.
- Usa **`INCLUDE (col1, col2)`** (covering indexes) en consultas críticas muy repetidas para lograr un _Index Only Scan_ sin ir a leer la tabla principal.
- En tablas gigantes de series temporales/logs insertadas siempre en orden cronológico (`created_at`), evalúa un índice **BRIN**: ocupa kilobytes en lugar de gigabytes.

### Seguridad y rendimiento

- Cada índice extra penaliza todos los `INSERT`/`UPDATE` e impide la optimización **HOT (Heap-Only Tuple)** si modificas una columna indexada. Audita periódicamente índices sin uso en `pg_stat_user_indexes` (`idx_scan = 0`) y elimínalos.
- En producción sobre tablas con tráfico, crea y elimina índices siempre con **`CONCURRENTLY`** para no bloquear escrituras.

### Checklist de revisión

- [ ] ¿Crea tablas con `REFERENCES ...` sin crear un índice en la columna de clave foránea?
- [ ] ¿Pone la columna de rango (`created_at`) antes que la columna de igualdad (`tenant_id` / `user_id`) en un índice compuesto?
- [ ] ¿Crea índices redundantes (`(a)` cuando ya existe `(a, b)`) o un índice suelto en una columna booleana sin `WHERE` parcial?
- [ ] ¿Olvida `CONCURRENTLY` al proponer un `CREATE INDEX` en una tabla de producción?

---

## Migraciones sin downtime

Referencia: https://codebase.elmerjacobo.dev/postgresql/operacion/migraciones-sin-downtime/

### Buenas prácticas

- Pon siempre **`SET lock_timeout = '2s'`** (o `5s`) al principio de toda migración DDL: si hay una consulta larga bloqueando la tabla, es mil veces mejor que la migración aborte rápido a que tumbe toda la aplicación esperando un lock.
- Crea y elimina índices en tablas con tráfico siempre con **`CREATE INDEX CONCURRENTLY`** / **`DROP INDEX CONCURRENTLY`** (requiere ejecutarse fuera de un bloque `BEGIN ... COMMIT`).
- Añade restricciones (`CHECK`, `FOREIGN KEY`) en tablas grandes en dos pasos: **`NOT VALID`** primero (milisegundos) y **`VALIDATE CONSTRAINT`** después (no bloquea lecturas ni escrituras).
- Para añadir `NOT NULL` a una tabla grande sin bloquear: añade primero un `CHECK (col IS NOT NULL) NOT VALID`, valídalo y recién después ejecuta `SET NOT NULL` (Postgres 12+ reutiliza el check validado sin reescanear la tabla).
- Nunca renombres ni borres columnas en uso en un solo deploy: aplica **Expand → Migrate → Contract** y haz el _backfill_ en lotes pequeños con pausas (nunca un solo `UPDATE` sobre millones de filas).

### Seguridad y rendimiento

- Si `CREATE INDEX CONCURRENTLY` falla a mitad de camino (por ejemplo por un duplicado en un `UNIQUE INDEX`), deja un índice marcado como **`INVALID`** (`pg_index.indisvalid = false`) que ocupa espacio sin servir para lecturas: bórralo con `DROP INDEX CONCURRENTLY` antes de reintentar.
- Nunca edites una migración ya aplicada en producción ni ejecutes un `UPDATE` masivo sin lotes (llena el WAL, satura réplicas y genera _bloat_ masivo).

### Checklist de revisión

- [ ] ¿Ejecuta `CREATE INDEX` o `DROP INDEX` sin `CONCURRENTLY` sobre una tabla existente en producción?
- [ ] ¿Falta `SET lock_timeout` en migraciones `ALTER TABLE`?
- [ ] ¿Añade `NOT NULL`, `CHECK` o `FOREIGN KEY` directamente sobre tablas con datos sin usar `NOT VALID` + `VALIDATE CONSTRAINT`?
- [ ] ¿Renombra o borra una columna activa sin patrón Expand → Migrate → Contract?
- [ ] ¿Hace un `UPDATE` de backfill sobre toda la tabla en una sola transacción en lugar de lotes por ID?

---

## Tipos de datos y modelado

Referencia: https://codebase.elmerjacobo.dev/postgresql/fundamentos/tipos-de-datos-y-modelado/

### Buenas prácticas

- Usa `bigint GENERATED ALWAYS AS IDENTITY` para IDs numéricos (nunca `serial` ni `integer` de 32 bits en tablas que puedan crecer). Si necesitas IDs públicos no secuenciales, usa **UUIDv7** (ordenables por tiempo, no fragmentan el índice B-tree como UUIDv4).
- Usa siempre **`timestamptz`** para instantes (`created_at`, `paid_at`) y **`date`** para fechas puras de calendario; nunca `timestamp` sin zona horaria.
- Guarda dinero como **`bigint` en céntimos** o **`numeric(p, s)`**, jamás como `real`/`double precision`.
- Prefiere `text` (con `CHECK (char_length(col) <= N)` cuando haya un límite de negocio) frente a `varchar(255)`: internamente en Postgres usan el mismo almacenamiento y `CHECK` se cambia sin reescribir la tabla.
- Declara siempre `NOT NULL` por defecto (haz una columna nullable solo cuando la ausencia tenga sentido real) y define claves foráneas (`REFERENCES`) con `ON DELETE` explícito (`RESTRICT`, `CASCADE` o `SET NULL`).
- Prefiere `text` + `CHECK (status IN (...))` (o tabla de referencia) sobre `CREATE TYPE ... AS ENUM` si los estados pueden cambiar o eliminarse con el tiempo.

### Seguridad y rendimiento

- Los **UUIDv4 aleatorios** como clave primaria insertan en páginas al azar del índice B-tree, provocando fragmentación y más I/O en disco en tablas grandes; usa `bigint identity` internamente (o **UUIDv7** si expones UUIDs).
- Poner `NOT NULL` y `CHECK` en la base de datos impide inconsistencias silenciosas cuando múltiples servicios, jobs o migraciones escriben sobre la misma tabla.

### Checklist de revisión

- [ ] ¿Usa `serial` o `int` en lugar de `bigint GENERATED ALWAYS AS IDENTITY`?
- [ ] ¿Usa `timestamp` (sin zona horaria) en lugar de `timestamptz`?
- [ ] ¿Guarda importes de dinero con `float` / `real` / `double precision`?
- [ ] ¿Omite `NOT NULL`, `REFERENCES` o `CHECK` dejando toda la integridad solo en el código de aplicación?
- [ ] ¿Usa `varchar(255)` sin motivo o UUIDv4 como clave primaria en tablas de alto volumen?

---

## Consultas, joins y paginación

Referencia: https://codebase.elmerjacobo.dev/postgresql/fundamentos/consultas-joins-y-paginacion/

### Buenas prácticas

- Lista explícitamente las columnas en `SELECT` (nunca `SELECT *` en consultas de aplicación): evita transferir columnas pesadas (`JSONB`, textos largos) y protege contra fugas accidentales si se añade una columna sensible.
- Usa **keyset / cursor pagination** en listados profundos o infinitos; reserva `OFFSET` solo para tablas pequeñas o páginas de administración acotadas.
- Usa `NOT EXISTS` (o `LEFT JOIN ... WHERE right.id IS NULL`) en lugar de `NOT IN (SELECT ...)` — si la subconsulta devuelve un solo `NULL`, `NOT IN` devuelve **0 filas** silenciosamente.
- Usa `INSERT ... ON CONFLICT DO UPDATE / DO NOTHING` para upserts atómicos en lugar de un `SELECT` seguido de `INSERT` (que falla bajo concurrencia).
- Aprovecha `FILTER (WHERE ...)`, `RETURNING` y funciones de ventana (`ROW_NUMBER() OVER (...)`) para resolver en una sola consulta lo que requeriría múltiples queries desde la aplicación.

### Seguridad y rendimiento

- `COUNT(*)` sobre millones de filas sin filtro escanea toda la tabla o el índice completo: para mostrar "hay más páginas", pide `LIMIT N + 1` en lugar de lanzar una segunda query `COUNT(*)`.
- En PostgreSQL 12+, las CTEs (`WITH ... AS (...)`) se _inlinean_ automáticamente salvo que tengan efectos secundarios o se referencien múltiples veces (o pongas `AS MATERIALIZED`).

### Checklist de revisión

- [ ] ¿Usa `SELECT *` en queries de endpoints o reportes en lugar de listar columnas explícitas?
- [ ] ¿Usa `OFFSET` para paginar listados que pueden crecer a miles de filas?
- [ ] ¿Usa `NOT IN (SELECT ...)` sobre columnas potencialmente nullables en lugar de `NOT EXISTS`?
- [ ] ¿Hace `SELECT` + `if (!row) INSERT` en lugar de `INSERT ... ON CONFLICT` atómico?
- [ ] ¿Ejecuta `COUNT(*)` pesado en cada petición solo para saber si existe una página siguiente?

---

## EXPLAIN ANALYZE y optimización

Referencia: https://codebase.elmerjacobo.dev/postgresql/rendimiento/explain-analyze-y-optimizacion/

### Buenas prácticas

- Usa siempre **`EXPLAIN (ANALYZE, BUFFERS)`** (no solo `EXPLAIN`): los `BUFFERS` revelan el coste real de I/O incluso cuando todo está en caché local.
- Mantén tus predicados `WHERE` **sargables**: aplica funciones o conversiones al parámetro (`$1`), nunca a la columna indexada (`WHERE created_at >= ...`, no `WHERE EXTRACT(YEAR FROM created_at) = 2026`).
- Evita desajustes de tipos silenciosos (`WHERE phone_text = 12345`): obligan a castear la columna fila por fila y anulan el índice.
- Deja **`autovacuum`** activado siempre (y ajústalo en tablas con muchos `UPDATE`/`DELETE` para evitar _bloat_ y estadísticas viejas). Ejecuta `ANALYZE tabla;` tras cargas masivas de datos.
- Verifica el plan con **volumen realista de datos**: con 20 filas en local Postgres siempre elige `Seq Scan` y oculta problemas de índices.

### Seguridad y rendimiento

- `EXPLAIN ANALYZE` **ejecuta realmente la consulta** y adquiere locks: nunca lo lances sobre un `UPDATE`/`DELETE` sin `BEGIN ... ROLLBACK`, ni en una tabla crítica en hora pico sin `statement_timeout`.
- Si `rows` estimadas y `actual rows` difieren en más de un orden de magnitud (por ejemplo estimó 10 y devolvió 50 000), Postgres puede elegir un `Nested Loop` catastrófico en lugar de un `Hash Join`; ejecuta `ANALYZE` o revisa estadísticas extendidas (`CREATE STATISTICS`) para columnas correlacionadas.

### Checklist de revisión

- [ ] ¿Envuelve columnas indexadas en funciones (`DATE(created_at)`, `LOWER(col)`, `col + 1 = $1`) rompiendo el índice?
- [ ] ¿Propone crear un índice nuevo sin comprobar con `EXPLAIN (ANALYZE, BUFFERS)` si la consulta realmente lo usará?
- [ ] ¿Ejecuta `EXPLAIN ANALYZE` directamente sobre un `UPDATE`/`DELETE` sin `BEGIN`/`ROLLBACK`?
- [ ] ¿Compara tipos distintos (`text` contra `integer`) provocando casts implícitos por fila?

---

## Seguridad y Row Level Security (RLS)

Referencia: https://codebase.elmerjacobo.dev/postgresql/operacion/seguridad-y-rls/

### Buenas prácticas

- **Nunca conectes tu aplicación en runtime con `postgres` ni con un rol `SUPERUSER` o `BYPASSRLS`**: crea un rol dedicado (`app_user`) con solo `SELECT, INSERT, UPDATE, DELETE` sobre las tablas necesarias.
- Usa siempre **consultas parametrizadas** (`$1`, `$2`) para valores y una lista blanca explícita en el servidor si interpolas nombres de columnas o tablas (que PDO/`pg` no pueden parametrizar).
- En tablas con **RLS**, indexa siempre las columnas usadas en la política (`tenant_id`, `user_id`) y envuelve funciones de contexto en **`(SELECT auth.uid())` / `(SELECT current_setting(...))`** para evitar evaluarlas en cada fila.
- Define tanto **`USING`** (qué filas puedes leer/tocar) como **`WITH CHECK`** (qué filas puedes insertar o a qué estado puedes cambiarlas) para impedir que un usuario mueva un registro a otro `tenant_id`.
- Cuando uses **connection pooling**, establece contexto de sesión siempre con `SET LOCAL` (o `set_config(..., true)`) dentro de una transacción, nunca `SET` a nivel de sesión (se filtraría a la siguiente petición de otro usuario).
- Si usas `SECURITY DEFINER` en funciones SQL/PLpgSQL, fija siempre `SET search_path = ''` y califica nombres con el esquema (`public.orders`) para prevenir secuestro de `search_path`.

### Seguridad y rendimiento

- Recuerda que el **dueño de la tabla** se salta RLS por defecto salvo que actives `ALTER TABLE ... FORCE ROW LEVEL SECURITY` (o que la app use un rol distinto al dueño de las migraciones, que es la práctica recomendada).
- Exige **TLS (`sslmode=verify-full`)** en las conexiones entre aplicación y base de datos fuera de redes privadas completamente aisladas.

### Checklist de revisión

- [ ] ¿La app se conecta con el rol `postgres` / `SUPERUSER` o `service_role` saltándose RLS en código accesible al usuario?
- [ ] ¿Hay tablas multi-tenant o expuestas por API (Supabase/PostgREST) sin `ENABLE ROW LEVEL SECURITY`?
- [ ] ¿Falta `WITH CHECK` en políticas RLS de `INSERT`/`UPDATE` o falta el envoltorio `(SELECT ...)` en funciones de contexto?
- [ ] ¿Usa `SET app.tenant_id = ...` a nivel de sesión en vez de `SET LOCAL` con connection pooling?
- [ ] ¿Crea funciones `SECURITY DEFINER` sin `SET search_path = ''`?

---

## Conexiones, backups y operación

Referencia: https://codebase.elmerjacobo.dev/postgresql/operacion/conexiones-backups-y-operacion/

### Buenas prácticas

- Usa un **connection pooler** (PgBouncer / Supavisor en **transaction pooling**) siempre que conectes aplicaciones serverless (Vercel, Cloudflare Workers, Lambda) o múltiples réplicas de backend; en servidores persistentes, acota el tamaño del pool de tu ORM/driver.
- En modo **transaction pooling**, no dependas de estado de sesión entre queries (tablas temporales de sesión, `LISTEN/NOTIFY`, `SET` sin `LOCAL`, ni _prepared statements_ sin soporte explícito del pooler). Usa una conexión directa separada para **migraciones**.
- Mantén **`pg_stat_statements`** activado en producción y revisa regularmente el top de `total_exec_time` (consultas medianas llamadas 100 000 veces suelen doler más que una lenta llamada 2 veces).
- Combina **backups diarios automatizados + PITR** (_Point-in-Time Recovery_ con archivado de WAL) en bases de datos críticas, y **prueba la restauración** periódicamente en un entorno aislado.
- Configura timeouts defensivos por rol (`statement_timeout`, `idle_in_transaction_session_timeout`) para que una consulta descontrolada nunca bloquee al resto.

### Seguridad y rendimiento

- Cifra los archivos de backup en reposo y guárdalos en una cuenta o región distinta a la de producción (regla 3-2-1): un fallo de cuenta o ransomware en el mismo servidor borraría también los backups locales.
- Monitorea cuatro métricas básicas: uso de conexiones (`pg_stat_activity`), espacio en disco, lag de replicación y tasa de _cache hit_ (`shared_blks_hit` vs `shared_blks_read`).

### Checklist de revisión

- [ ] ¿Instancia un `new Pool()`, `new Client()` o `new PrismaClient()` dentro de cada petición HTTP en lugar de reutilizar una instancia compartida?
- [ ] ¿Recomienda subir `max_connections` a miles en lugar de usar un connection pooler?
- [ ] ¿Corre migraciones DDL a través de un pooler en modo transaction en lugar de usar la conexión directa?
- [ ] ¿Depende de variables `SET` de sesión o `LISTEN` a través de PgBouncer en modo transaction?
- [ ] ¿Faltan `statement_timeout` e `idle_in_transaction_session_timeout` en la configuración de producción?

---

## JSONB y búsqueda de texto completo

Referencia: https://codebase.elmerjacobo.dev/postgresql/fundamentos/jsonb-y-busqueda/

### Buenas prácticas

- Usa **`JSONB`** (nunca `json`) cuando necesites consultar o indexar campos semiestructurados; reserva columnas relacionales normales para claves foráneas, montos, estados y filtros principales.
- Usa el operador de contención **`@>`** con un índice **GIN** (`jsonb_path_ops`); si solo filtras por una clave específica (`payload->>'external_id'`), un **índice B-tree funcional** sobre `(payload->>'external_id')` es mucho más pequeño y rápido que GIN.
- Para búsquedas de texto en decenas o cientos de miles de registros, usa **`tsvector` (columna generada `STORED`) + `GIN` + `websearch_to_tsquery()`** antes de añadir Elasticsearch o Meilisearch.
- Para coincidencias parciales tipo autocompletado (`ILIKE '%term%'`), usa la extensión **`pg_trgm`** con un índice GIN (`gin_trgm_ops`), nunca un `ILIKE '%...%'` sin índice sobre tablas grandes.

### Seguridad y rendimiento

- Los índices **GIN** aceleran mucho las lecturas pero son más costosos de mantener en tablas con escrituras intensas (`UPDATE`/`INSERT` constantes); no pongas GIN en una columna `JSONB` que nunca consultas en `WHERE`.
- Usa `websearch_to_tsquery()` (no `to_tsquery()`) para entrada de usuarios: acepta texto libre con comillas y `-` sin lanzar errores de sintaxis por caracteres especiales.

### Checklist de revisión

- [ ] ¿Usa tipo `json` en lugar de `jsonb`?
- [ ] ¿Usa `ILIKE '%texto%'` sobre tablas grandes sin `tsvector` ni `pg_trgm`?
- [ ] ¿Pasa entrada directa del usuario a `to_tsquery()` en lugar de `websearch_to_tsquery()` / `plainto_tsquery()`?
- [ ] ¿Mete claves foráneas, estados o importes dentro de una columna `JSONB` en vez de columnas relacionales tipadas?
- [ ] ¿Añade un índice GIN genérico donde bastaría un índice B-tree funcional sobre una sola clave?

---

## Transacciones, locks y concurrencia

Referencia: https://codebase.elmerjacobo.dev/postgresql/rendimiento/transacciones-locks-y-concurrencia/

### Buenas prácticas

- **Mantén las transacciones lo más cortas posible**: nunca hagas llamadas HTTP externas (`fetch`, Stripe, envío de emails) ni esperes entrada de usuario dentro de `BEGIN ... COMMIT` (retiene locks y agota conexiones del pool).
- Prefiere un **`UPDATE ... WHERE condición RETURNING`** atómico antes de abrir una transacción multi-paso cuando solo actualices una fila.
- Cuando bloquees varias filas con `FOR UPDATE`, adquiérelas siempre en un **orden determinista** (`ORDER BY id ASC`) para eliminar deadlocks por cruce de locks.
- Usa **`FOR UPDATE SKIP LOCKED`** para implementar colas o asignación de tareas entre múltiples workers sin contención.
- Configura **`statement_timeout`**, **`lock_timeout`** e **`idle_in_transaction_session_timeout`** para que ninguna transacción colgada bloquee el sistema indefinidamente.

### Seguridad y rendimiento

- Una sesión **`idle in transaction`** abierta durante minutos impide que `autovacuum` limpie tuplas muertas en toda la base de datos, disparando el _bloat_ y degradando el rendimiento global. Define `idle_in_transaction_session_timeout = '30s'` (o menos).
- Si usas `REPEATABLE READ` o `SERIALIZABLE`, el código de aplicación **debe reintentar** la transacción cuando Postgres devuelva el error de serialización `SQLSTATE 40001` (o deadlock `40P01`).

### Checklist de revisión

- [ ] ¿Lee saldo/stock/cupones con `SELECT` y luego hace `UPDATE` sin `FOR UPDATE` ni condición atómica en el `WHERE`?
- [ ] ¿Llama a APIs externas o envía correos dentro de una transacción abierta?
- [ ] ¿Bloquea múltiples filas con `FOR UPDATE` sin `ORDER BY id ASC`, arriesgando deadlocks?
- [ ] ¿Implementa un worker sobre tabla SQL sin `FOR UPDATE SKIP LOCKED`?
- [ ] ¿Faltan `lock_timeout` / `statement_timeout` en procesos batch o críticos?
