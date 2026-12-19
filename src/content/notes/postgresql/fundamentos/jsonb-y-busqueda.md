---
title: JSONB y búsqueda de texto completo
description: Cuándo usar JSONB frente a columnas relacionales, índices GIN (jsonb_path_ops) y full-text search nativo con tsvector.
level: intermedio
tags: [postgresql, jsonb, gin, full-text-search, tsvector]
updatedOn: 2026-12-19
order: 3
---

## Qué es

PostgreSQL soporta datos semiestructurados en binario (**`JSONB`**) y **búsqueda de texto completo (`tsvector` / `tsquery`)** de forma nativa. Bien usados, evitan levantar una base NoSQL o un servidor de búsqueda aparte antes de necesitarlo; mal usados, destruyen la integridad del esquema y el rendimiento.

## Cómo funciona

`JSONB` almacena JSON ya parseado en formato binario (permite indexación con **GIN** y búsquedas rápidas con `@>`), mientras que `json` guarda el texto crudo sin indexar.

```mermaid
flowchart TD
  D["¿Dónde guardar este atributo?"] --> Q{"¿Es fijo, relacional o necesita FK/CHECK?"}
  Q -- "Sí (user_id, status, total_cents)" --> COL["Columna relacional tipada"]:::ok
  Q -- "No (metadatos variables, payloads webhook, preferencias)" --> JB["Columna JSONB + índice GIN si se filtra"]:::info
  Q -- "Todo el modelo metido en una columna data JSONB" --> ERR["Pierdes constraints, estadísticas y joins rápidos"]:::err
```

## Uso correcto

Guardar metadatos extensibles en `JSONB` e indexarlos con `GIN` (`jsonb_path_ops` es más pequeño y rápido cuando solo filtras con `@>`):

```sql
CREATE TABLE events (
	id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	type text NOT NULL,
	payload jsonb NOT NULL DEFAULT '{}'::jsonb,
	created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX events_payload_gin_idx ON events USING gin (payload jsonb_path_ops);

-- Uses the GIN index directly
SELECT id, created_at
FROM events
WHERE payload @> '{"provider": "stripe", "paid": true}';
```

## Ejemplo real

Búsqueda de texto completo nativa en español sin servicios externos usando una columna generada `tsvector` + índice GIN:

```sql
ALTER TABLE articles
	ADD COLUMN search_vector tsvector
	GENERATED ALWAYS AS (
		setweight(to_tsvector('spanish', coalesce(title, '')), 'A') ||
		setweight(to_tsvector('spanish', coalesce(body, '')), 'B')
	) STORED;

CREATE INDEX articles_search_gin_idx ON articles USING gin (search_vector);

SELECT id, title, ts_rank(search_vector, query) AS rank
FROM articles, websearch_to_tsquery('spanish', $1) AS query
WHERE search_vector @@ query
ORDER BY rank DESC
LIMIT 20;
```

## Buenas prácticas

- Usa **`JSONB`** (nunca `json`) cuando necesites consultar o indexar campos semiestructurados; reserva columnas relacionales normales para claves foráneas, montos, estados y filtros principales.
- Usa el operador de contención **`@>`** con un índice **GIN** (`jsonb_path_ops`); si solo filtras por una clave específica (`payload->>'external_id'`), un **índice B-tree funcional** sobre `(payload->>'external_id')` es mucho más pequeño y rápido que GIN.
- Para búsquedas de texto en decenas o cientos de miles de registros, usa **`tsvector` (columna generada `STORED`) + `GIN` + `websearch_to_tsquery()`** antes de añadir Elasticsearch o Meilisearch.
- Para coincidencias parciales tipo autocompletado (`ILIKE '%term%'`), usa la extensión **`pg_trgm`** con un índice GIN (`gin_trgm_ops`), nunca un `ILIKE '%...%'` sin índice sobre tablas grandes.

## Errores comunes

```sql
-- Bad: leading wildcard ILIKE without pg_trgm forces a full sequential scan on every search
SELECT id, title FROM articles
WHERE title ILIKE '%' || $1 || '%';

-- Good: tsvector + GIN (or pg_trgm index for substring matching)
SELECT id, title FROM articles
WHERE search_vector @@ websearch_to_tsquery('spanish', $1);
```

```sql
-- Bad: storing core relational columns inside JSONB loses NOT NULL, FKs and planner stats
CREATE TABLE orders (
	id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	data jsonb NOT NULL -- holds user_id, total_cents, status...
);

-- Good: relational columns for core fields, JSONB only for variable metadata
CREATE TABLE orders (
	id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	user_id bigint NOT NULL REFERENCES users (id),
	total_cents bigint NOT NULL CHECK (total_cents >= 0),
	metadata jsonb NOT NULL DEFAULT '{}'::jsonb
);
```

## Seguridad y rendimiento

- Los índices **GIN** aceleran mucho las lecturas pero son más costosos de mantener en tablas con escrituras intensas (`UPDATE`/`INSERT` constantes); no pongas GIN en una columna `JSONB` que nunca consultas en `WHERE`.
- Usa `websearch_to_tsquery()` (no `to_tsquery()`) para entrada de usuarios: acepta texto libre con comillas y `-` sin lanzar errores de sintaxis por caracteres especiales.

## Al revisar código de IA

- [ ] ¿Usa tipo `json` en lugar de `jsonb`?
- [ ] ¿Usa `ILIKE '%texto%'` sobre tablas grandes sin `tsvector` ni `pg_trgm`?
- [ ] ¿Pasa entrada directa del usuario a `to_tsquery()` en lugar de `websearch_to_tsquery()` / `plainto_tsquery()`?
- [ ] ¿Mete claves foráneas, estados o importes dentro de una columna `JSONB` en vez de columnas relacionales tipadas?
- [ ] ¿Añade un índice GIN genérico donde bastaría un índice B-tree funcional sobre una sola clave?

## Referencias

- [PostgreSQL Documentation: JSON Types](https://www.postgresql.org/docs/current/datatype-json.html)
- [PostgreSQL Documentation: Full Text Search](https://www.postgresql.org/docs/current/textsearch.html)
