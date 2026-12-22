# JSONB y búsqueda de texto completo

Referencia: https://codebase.elmerjacobo.dev/postgresql/fundamentos/jsonb-y-busqueda/

## Buenas prácticas

- Usa **`JSONB`** (nunca `json`) cuando necesites consultar o indexar campos semiestructurados; reserva columnas relacionales normales para claves foráneas, montos, estados y filtros principales.
- Usa el operador de contención **`@>`** con un índice **GIN** (`jsonb_path_ops`); si solo filtras por una clave específica (`payload->>'external_id'`), un **índice B-tree funcional** sobre `(payload->>'external_id')` es mucho más pequeño y rápido que GIN.
- Para búsquedas de texto en decenas o cientos de miles de registros, usa **`tsvector` (columna generada `STORED`) + `GIN` + `websearch_to_tsquery()`** antes de añadir Elasticsearch o Meilisearch.
- Para coincidencias parciales tipo autocompletado (`ILIKE '%term%'`), usa la extensión **`pg_trgm`** con un índice GIN (`gin_trgm_ops`), nunca un `ILIKE '%...%'` sin índice sobre tablas grandes.

## Seguridad y rendimiento

- Los índices **GIN** aceleran mucho las lecturas pero son más costosos de mantener en tablas con escrituras intensas (`UPDATE`/`INSERT` constantes); no pongas GIN en una columna `JSONB` que nunca consultas en `WHERE`.
- Usa `websearch_to_tsquery()` (no `to_tsquery()`) para entrada de usuarios: acepta texto libre con comillas y `-` sin lanzar errores de sintaxis por caracteres especiales.

## Checklist de revisión

- [ ] ¿Usa tipo `json` en lugar de `jsonb`?
- [ ] ¿Usa `ILIKE '%texto%'` sobre tablas grandes sin `tsvector` ni `pg_trgm`?
- [ ] ¿Pasa entrada directa del usuario a `to_tsquery()` en lugar de `websearch_to_tsquery()` / `plainto_tsquery()`?
- [ ] ¿Mete claves foráneas, estados o importes dentro de una columna `JSONB` en vez de columnas relacionales tipadas?
- [ ] ¿Añade un índice GIN genérico donde bastaría un índice B-tree funcional sobre una sola clave?
