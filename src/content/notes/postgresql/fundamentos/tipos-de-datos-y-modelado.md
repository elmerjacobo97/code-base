---
title: Tipos de datos y modelado
description: bigint identity, UUIDv7 vs v4, text vs varchar, timestamptz, dinero exacto y constraints que protegen tus datos.
level: fundamento
tags: [postgresql, tipos, modelado, constraints, timestamptz, uuid]
updatedOn: 2026-12-19
order: 1
---

## Qué es

Elegir bien los **tipos de datos** y **constraints** (`NOT NULL`, `UNIQUE`, `CHECK`, `FOREIGN KEY`) en PostgreSQL convierte la base de datos en tu última línea de defensa: aunque un bug en el backend o un script manual intente guardar datos corruptos, el motor lo rechaza antes de escribir en disco.

## Cómo funciona

```mermaid
flowchart TD
  D["Dato entrante al esquema"] --> T{"¿Tipo y constraints estrictos?"}
  T -- "bigint identity / timestamptz / numeric / CHECK" --> OK["Integridad garantizada en disco<br/>y consultas más rápidas"]:::ok
  T -- "int4 / timestamp sin TZ / float / sin FK" --> ERR["Desbordamientos, bugs de zona horaria<br/>y filas huérfanas"]:::err
  OK --> I["text + CHECK(length) rinde igual que varchar(N)"]:::info
```

| Necesidad        | Tipo recomendado en PostgreSQL                                 | Qué evitar                                   |
| ---------------- | -------------------------------------------------------------- | -------------------------------------------- |
| Clave primaria   | `bigint generated always as identity` o `uuid` (UUIDv7)        | `serial` (legacy) o `int` (se agota en 2.1B) |
| Texto            | `text` (+ `CHECK (char_length(...) <= N)` si necesitas límite) | `varchar(255)` arbitrario                    |
| Fechas con hora  | `timestamptz` (siempre guarda UTC)                             | `timestamp` sin zona horaria                 |
| Solo fecha       | `date`                                                         | `varchar` `'2026-12-19'`                     |
| Dinero           | `bigint` en céntimos o `numeric(12, 2)`                        | `real` / `double precision` (`float`)        |
| Estados cerrados | `text` + `CHECK (status IN (...))` o tabla catálogo            | `ENUM` difícil de modificar en producción    |

## Uso correcto

Tabla moderna con claves `bigint identity`, `timestamptz`, importe exacto en céntimos, clave foránea con acción explícita y `CHECK` constraints:

```sql
CREATE TABLE orders (
	id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	user_id bigint NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
	status text NOT NULL CHECK (status IN ('pending', 'paid', 'failed', 'refunded')),
	total_cents bigint NOT NULL CHECK (total_cents >= 0),
	currency char(3) NOT NULL DEFAULT 'USD',
	created_at timestamptz NOT NULL DEFAULT now(),
	updated_at timestamptz NOT NULL DEFAULT now()
);
```

## Ejemplo real

Para evitar que dos usuarios se registren con el mismo correo cambiando mayúsculas (`Ana@ejemplo.com` vs `ana@ejemplo.com`), crea un índice único funcional sobre `lower(email)` y valida formato mínimo:

```sql
CREATE TABLE users (
	id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	email text NOT NULL CHECK (position('@' IN email) > 1),
	name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120),
	created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX users_email_lower_uidx ON users (lower(email));
```

## Buenas prácticas

- Usa `bigint GENERATED ALWAYS AS IDENTITY` para IDs numéricos (nunca `serial` ni `integer` de 32 bits en tablas que puedan crecer). Si necesitas IDs públicos no secuenciales, usa **UUIDv7** (ordenables por tiempo, no fragmentan el índice B-tree como UUIDv4).
- Usa siempre **`timestamptz`** para instantes (`created_at`, `paid_at`) y **`date`** para fechas puras de calendario; nunca `timestamp` sin zona horaria.
- Guarda dinero como **`bigint` en céntimos** o **`numeric(p, s)`**, jamás como `real`/`double precision`.
- Prefiere `text` (con `CHECK (char_length(col) <= N)` cuando haya un límite de negocio) frente a `varchar(255)`: internamente en Postgres usan el mismo almacenamiento y `CHECK` se cambia sin reescribir la tabla.
- Declara siempre `NOT NULL` por defecto (haz una columna nullable solo cuando la ausencia tenga sentido real) y define claves foráneas (`REFERENCES`) con `ON DELETE` explícito (`RESTRICT`, `CASCADE` o `SET NULL`).
- Prefiere `text` + `CHECK (status IN (...))` (o tabla de referencia) sobre `CREATE TYPE ... AS ENUM` si los estados pueden cambiar o eliminarse con el tiempo.

## Errores comunes

```sql
-- Bad: float loses precision on money, timestamp drops timezone, int overflows, no constraints
CREATE TABLE invoices (
	id serial PRIMARY KEY,
	user_id int,
	amount double precision,
	created_at timestamp
);

-- Good: exact types, non-null constraints, foreign key, and timestamptz
CREATE TABLE invoices (
	id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	user_id bigint NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
	amount_cents bigint NOT NULL CHECK (amount_cents >= 0),
	created_at timestamptz NOT NULL DEFAULT now()
);
```

## Seguridad y rendimiento

- Los **UUIDv4 aleatorios** como clave primaria insertan en páginas al azar del índice B-tree, provocando fragmentación y más I/O en disco en tablas grandes; usa `bigint identity` internamente (o **UUIDv7** si expones UUIDs).
- Poner `NOT NULL` y `CHECK` en la base de datos impide inconsistencias silenciosas cuando múltiples servicios, jobs o migraciones escriben sobre la misma tabla.

## Al revisar código de IA

- [ ] ¿Usa `serial` o `int` en lugar de `bigint GENERATED ALWAYS AS IDENTITY`?
- [ ] ¿Usa `timestamp` (sin zona horaria) en lugar de `timestamptz`?
- [ ] ¿Guarda importes de dinero con `float` / `real` / `double precision`?
- [ ] ¿Omite `NOT NULL`, `REFERENCES` o `CHECK` dejando toda la integridad solo en el código de aplicación?
- [ ] ¿Usa `varchar(255)` sin motivo o UUIDv4 como clave primaria en tablas de alto volumen?

## Referencias

- [PostgreSQL Documentation: Data Types](https://www.postgresql.org/docs/current/datatype.html)
- [PostgreSQL Wiki: Don't Do This](https://wiki.postgresql.org/wiki/Don%27t_Do_This)
