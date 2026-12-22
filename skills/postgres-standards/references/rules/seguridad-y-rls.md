# Seguridad y Row Level Security (RLS)

Referencia: https://codebase.elmerjacobo.dev/postgresql/operacion/seguridad-y-rls/

## Buenas prácticas

- **Nunca conectes tu aplicación en runtime con `postgres` ni con un rol `SUPERUSER` o `BYPASSRLS`**: crea un rol dedicado (`app_user`) con solo `SELECT, INSERT, UPDATE, DELETE` sobre las tablas necesarias.
- Usa siempre **consultas parametrizadas** (`$1`, `$2`) para valores y una lista blanca explícita en el servidor si interpolas nombres de columnas o tablas (que PDO/`pg` no pueden parametrizar).
- En tablas con **RLS**, indexa siempre las columnas usadas en la política (`tenant_id`, `user_id`) y envuelve funciones de contexto en **`(SELECT auth.uid())` / `(SELECT current_setting(...))`** para evitar evaluarlas en cada fila.
- Define tanto **`USING`** (qué filas puedes leer/tocar) como **`WITH CHECK`** (qué filas puedes insertar o a qué estado puedes cambiarlas) para impedir que un usuario mueva un registro a otro `tenant_id`.
- Cuando uses **connection pooling**, establece contexto de sesión siempre con `SET LOCAL` (o `set_config(..., true)`) dentro de una transacción, nunca `SET` a nivel de sesión (se filtraría a la siguiente petición de otro usuario).
- Si usas `SECURITY DEFINER` en funciones SQL/PLpgSQL, fija siempre `SET search_path = ''` y califica nombres con el esquema (`public.orders`) para prevenir secuestro de `search_path`.

## Seguridad y rendimiento

- Recuerda que el **dueño de la tabla** se salta RLS por defecto salvo que actives `ALTER TABLE ... FORCE ROW LEVEL SECURITY` (o que la app use un rol distinto al dueño de las migraciones, que es la práctica recomendada).
- Exige **TLS (`sslmode=verify-full`)** en las conexiones entre aplicación y base de datos fuera de redes privadas completamente aisladas.

## Checklist de revisión

- [ ] ¿La app se conecta con el rol `postgres` / `SUPERUSER` o `service_role` saltándose RLS en código accesible al usuario?
- [ ] ¿Hay tablas multi-tenant o expuestas por API (Supabase/PostgREST) sin `ENABLE ROW LEVEL SECURITY`?
- [ ] ¿Falta `WITH CHECK` en políticas RLS de `INSERT`/`UPDATE` o falta el envoltorio `(SELECT ...)` en funciones de contexto?
- [ ] ¿Usa `SET app.tenant_id = ...` a nivel de sesión en vez de `SET LOCAL` con connection pooling?
- [ ] ¿Crea funciones `SECURITY DEFINER` sin `SET search_path = ''`?
