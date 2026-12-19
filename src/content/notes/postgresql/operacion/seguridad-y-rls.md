---
title: Seguridad y Row Level Security (RLS)
description: Consultas parametrizadas, mínimo privilegio, políticas RLS multi-tenant, optimización con (SELECT ...) y trampas comunes.
level: intermedio
tags: [postgresql, seguridad, rls, multi-tenant, sql-injection, permisos]
updatedOn: 2026-12-19
order: 2
---

## Qué es

La seguridad en PostgreSQL opera en tres niveles: **cómo envías las consultas** (siempre parametrizadas), **con qué rol te conectas** (mínimo privilegio, nunca `SUPERUSER`) y **qué filas puede ver cada usuario/tenant** mediante **Row Level Security (RLS)**, el estándar en arquitecturas multi-tenant y en plataformas como Supabase.

## Cómo funciona

Al activar **RLS** en una tabla (`ENABLE ROW LEVEL SECURITY`), PostgreSQL **deniega todo acceso por defecto** a los roles no propietarios y aplica las cláusulas `USING` (en lecturas, `UPDATE` y `DELETE`) y `WITH CHECK` (en `INSERT` y `UPDATE`) automáticamente a cada consulta.

```mermaid
flowchart TD
  Q["Consulta del rol de app sobre tabla con RLS"] --> R{"¿Rol es SUPERUSER o BYPASSRLS?"}
  R -- "Sí (ej. rol postgres)" --> ERR["Se salta TODAS las políticas RLS"]:::err
  R -- "No (rol restringido)" --> P{"¿Política usa (SELECT fn())<br/>+ índice en tenant_id?"}
  P -- "Sí" --> OK["Evalúa fn() 1 vez por query (initPlan)<br/>y filtra por índice"]:::ok
  P -- "No (fn() directa sin SELECT)" --> SLOW["Evalúa la función fila por fila (lento)"]:::info
```

## Uso correcto

Política RLS multi-tenant rápida (envuelve `current_setting(...)` o `auth.uid()` dentro de `(SELECT ...)` para forzar un _initPlan_ cacheado una sola vez por consulta, y crea índice en la columna de aislamiento):

```sql
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

CREATE INDEX CONCURRENTLY invoices_tenant_id_idx ON invoices (tenant_id);

-- Separate policies per action with explicit USING and WITH CHECK
CREATE POLICY invoices_select_tenant ON invoices
	FOR SELECT
	USING (tenant_id = (SELECT current_setting('app.tenant_id', true)::bigint));

CREATE POLICY invoices_insert_tenant ON invoices
	FOR INSERT
	WITH CHECK (tenant_id = (SELECT current_setting('app.tenant_id', true)::bigint));

CREATE POLICY invoices_update_tenant ON invoices
	FOR UPDATE
	USING (tenant_id = (SELECT current_setting('app.tenant_id', true)::bigint))
	WITH CHECK (tenant_id = (SELECT current_setting('app.tenant_id', true)::bigint));
```

## Ejemplo real

Separar el rol de **migraciones** (dueño del esquema) del rol de **aplicación** (sin privilegios DDL ni `BYPASSRLS`), y pasar siempre contexto por transacción con `SET LOCAL` (seguro con connection pooling):

```sql
-- Dedicated runtime role: no superuser, no schema DDL, obeys RLS
CREATE ROLE app_user LOGIN PASSWORD '...';
REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO app_user;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_user;
```

```sql
-- Inside each request transaction: SET LOCAL resets automatically on COMMIT/ROLLBACK
BEGIN;
SELECT set_config('app.tenant_id', $1, true);
SELECT id, total_cents FROM invoices ORDER BY created_at DESC LIMIT 20;
COMMIT;
```

## Buenas prácticas

- **Nunca conectes tu aplicación en runtime con `postgres` ni con un rol `SUPERUSER` o `BYPASSRLS`**: crea un rol dedicado (`app_user`) con solo `SELECT, INSERT, UPDATE, DELETE` sobre las tablas necesarias.
- Usa siempre **consultas parametrizadas** (`$1`, `$2`) para valores y una lista blanca explícita en el servidor si interpolas nombres de columnas o tablas (que PDO/`pg` no pueden parametrizar).
- En tablas con **RLS**, indexa siempre las columnas usadas en la política (`tenant_id`, `user_id`) y envuelve funciones de contexto en **`(SELECT auth.uid())` / `(SELECT current_setting(...))`** para evitar evaluarlas en cada fila.
- Define tanto **`USING`** (qué filas puedes leer/tocar) como **`WITH CHECK`** (qué filas puedes insertar o a qué estado puedes cambiarlas) para impedir que un usuario mueva un registro a otro `tenant_id`.
- Cuando uses **connection pooling**, establece contexto de sesión siempre con `SET LOCAL` (o `set_config(..., true)`) dentro de una transacción, nunca `SET` a nivel de sesión (se filtraría a la siguiente petición de otro usuario).
- Si usas `SECURITY DEFINER` en funciones SQL/PLpgSQL, fija siempre `SET search_path = ''` y califica nombres con el esquema (`public.orders`) para prevenir secuestro de `search_path`.

## Errores comunes

```sql
-- Bad: missing WITH CHECK lets a user UPDATE a row's tenant_id to another tenant, and lacks (SELECT ...)
CREATE POLICY invoices_all ON invoices
	FOR ALL
	USING (tenant_id = current_setting('app.tenant_id')::bigint);

-- Good: explicit USING + WITH CHECK and cached initPlan via (SELECT ...)
CREATE POLICY invoices_update ON invoices
	FOR UPDATE
	USING (tenant_id = (SELECT current_setting('app.tenant_id', true)::bigint))
	WITH CHECK (tenant_id = (SELECT current_setting('app.tenant_id', true)::bigint));
```

```sql
-- Bad: SECURITY DEFINER without locked search_path allows object-shadowing attacks
CREATE FUNCTION public.mark_paid(order_id bigint) RETURNS void
LANGUAGE sql SECURITY DEFINER AS $$
	UPDATE orders SET status = 'paid' WHERE id = order_id;
$$;

-- Good: lock search_path and schema-qualify every object
CREATE FUNCTION public.mark_paid(order_id bigint) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
	UPDATE public.orders SET status = 'paid' WHERE id = order_id;
$$;
```

## Seguridad y rendimiento

- Recuerda que el **dueño de la tabla** se salta RLS por defecto salvo que actives `ALTER TABLE ... FORCE ROW LEVEL SECURITY` (o que la app use un rol distinto al dueño de las migraciones, que es la práctica recomendada).
- Exige **TLS (`sslmode=verify-full`)** en las conexiones entre aplicación y base de datos fuera de redes privadas completamente aisladas.

## Al revisar código de IA

- [ ] ¿La app se conecta con el rol `postgres` / `SUPERUSER` o `service_role` saltándose RLS en código accesible al usuario?
- [ ] ¿Hay tablas multi-tenant o expuestas por API (Supabase/PostgREST) sin `ENABLE ROW LEVEL SECURITY`?
- [ ] ¿Falta `WITH CHECK` en políticas RLS de `INSERT`/`UPDATE` o falta el envoltorio `(SELECT ...)` en funciones de contexto?
- [ ] ¿Usa `SET app.tenant_id = ...` a nivel de sesión en vez de `SET LOCAL` con connection pooling?
- [ ] ¿Crea funciones `SECURITY DEFINER` sin `SET search_path = ''`?

## Referencias

- [PostgreSQL Documentation: Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)
- [Supabase: RLS Performance Best Practices](https://supabase.com/docs/guides/database/postgres/row-level-security)
