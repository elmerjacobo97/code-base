# Tipos de datos y modelado

Referencia: https://codebase.elmerjacobo.dev/postgresql/fundamentos/tipos-de-datos-y-modelado/

## Buenas prácticas

- Usa `bigint GENERATED ALWAYS AS IDENTITY` para IDs numéricos (nunca `serial` ni `integer` de 32 bits en tablas que puedan crecer). Si necesitas IDs públicos no secuenciales, usa **UUIDv7** (ordenables por tiempo, no fragmentan el índice B-tree como UUIDv4).
- Usa siempre **`timestamptz`** para instantes (`created_at`, `paid_at`) y **`date`** para fechas puras de calendario; nunca `timestamp` sin zona horaria.
- Guarda dinero como **`bigint` en céntimos** o **`numeric(p, s)`**, jamás como `real`/`double precision`.
- Prefiere `text` (con `CHECK (char_length(col) <= N)` cuando haya un límite de negocio) frente a `varchar(255)`: internamente en Postgres usan el mismo almacenamiento y `CHECK` se cambia sin reescribir la tabla.
- Declara siempre `NOT NULL` por defecto (haz una columna nullable solo cuando la ausencia tenga sentido real) y define claves foráneas (`REFERENCES`) con `ON DELETE` explícito (`RESTRICT`, `CASCADE` o `SET NULL`).
- Prefiere `text` + `CHECK (status IN (...))` (o tabla de referencia) sobre `CREATE TYPE ... AS ENUM` si los estados pueden cambiar o eliminarse con el tiempo.

## Seguridad y rendimiento

- Los **UUIDv4 aleatorios** como clave primaria insertan en páginas al azar del índice B-tree, provocando fragmentación y más I/O en disco en tablas grandes; usa `bigint identity` internamente (o **UUIDv7** si expones UUIDs).
- Poner `NOT NULL` y `CHECK` en la base de datos impide inconsistencias silenciosas cuando múltiples servicios, jobs o migraciones escriben sobre la misma tabla.

## Checklist de revisión

- [ ] ¿Usa `serial` o `int` en lugar de `bigint GENERATED ALWAYS AS IDENTITY`?
- [ ] ¿Usa `timestamp` (sin zona horaria) en lugar de `timestamptz`?
- [ ] ¿Guarda importes de dinero con `float` / `real` / `double precision`?
- [ ] ¿Omite `NOT NULL`, `REFERENCES` o `CHECK` dejando toda la integridad solo en el código de aplicación?
- [ ] ¿Usa `varchar(255)` sin motivo o UUIDv4 como clave primaria en tablas de alto volumen?
