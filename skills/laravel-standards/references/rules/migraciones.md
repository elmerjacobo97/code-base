# Migraciones

Referencia: https://codebase.elmerjacobo.dev/laravel/base-de-datos/migraciones/

## Buenas prácticas

- Una migración = un cambio lógico. Nombres descriptivos: `add_currency_to_orders_table`.
- Usa `foreignId()->constrained()` para que la base de datos garantice la integridad, no solo el código.
- Indexa las columnas que usas en `where`, `orderBy` y joins.
- Guarda importes en enteros (céntimos) o `decimal`, nunca en `float`.

## Seguridad y rendimiento

- `migrate:fresh`, `migrate:refresh` y `db:wipe` **borran datos**: nunca contra una base de datos real.
- En tablas grandes, añadir índices o cambiar columnas puede bloquear la tabla: planifica ventanas o usa herramientas de migración online.
- En producción ejecuta `php artisan migrate --force` como paso del deploy y revisa antes con `migrate --pretend`.

## Checklist de revisión

- [ ] ¿Edita una migración existente en lugar de crear una nueva?
- [ ] ¿Las claves foráneas usan `constrained()`?
- [ ] ¿Añade columnas obligatorias sin `default` a tablas con datos?
- [ ] ¿`down()` revierte exactamente lo que hace `up()`?
- [ ] ¿Sugiere `migrate:fresh` fuera de un entorno de pruebas?
