# Eskala Book — Índice de reglas de PostgreSQL

> Generado automáticamente desde `src/content/notes/postgresql/`. Abre solo los temas relacionados con el código que vas a tocar.

- [Índices y claves](rules/indices-y-claves.md): B-tree, orden de columnas en índices compuestos, índices parciales, covering (INCLUDE) e índices obligatorios en claves foráneas.
- [Migraciones sin downtime](rules/migraciones-sin-downtime.md): Lock queues, CREATE INDEX CONCURRENTLY, NOT VALID + VALIDATE CONSTRAINT, Expand-Contract y lock_timeout seguro.
- [Tipos de datos y modelado](rules/tipos-de-datos-y-modelado.md): bigint identity, UUIDv7 vs v4, text vs varchar, timestamptz, dinero exacto y constraints que protegen tus datos.
- [Consultas, joins y paginación](rules/consultas-joins-y-paginacion.md): JOINs claros, CTEs, agregaciones con FILTER, window functions, UPSERT con ON CONFLICT y keyset pagination frente a OFFSET.
- [EXPLAIN ANALYZE y optimización](rules/explain-analyze-y-optimizacion.md): Cómo leer EXPLAIN (ANALYZE, BUFFERS), detectar Seq Scans, expresiones que rompen índices y estadísticas con ANALYZE/VACUUM.
- [Seguridad y Row Level Security (RLS)](rules/seguridad-y-rls.md): Consultas parametrizadas, mínimo privilegio, políticas RLS multi-tenant, optimización con (SELECT ...) y trampas comunes.
- [Conexiones, backups y operación](rules/conexiones-backups-y-operacion.md): Por qué las conexiones son caras en Postgres, connection pooling (PgBouncer/Supavisor), pg_stat_statements y backups probados.
- [JSONB y búsqueda de texto completo](rules/jsonb-y-busqueda.md): Cuándo usar JSONB frente a columnas relacionales, índices GIN (jsonb_path_ops) y full-text search nativo con tsvector.
- [Transacciones, locks y concurrencia](rules/transacciones-locks-y-concurrencia.md): MVCC, niveles de aislamiento, FOR UPDATE, SKIP LOCKED para colas, prevención de deadlocks y timeouts de seguridad.
