---
title: Conexiones, backups y operación
description: Por qué las conexiones son caras en Postgres, connection pooling (PgBouncer/Supavisor), pg_stat_statements y backups probados.
level: intermedio
tags: [postgresql, pooling, pgbouncer, backups, pg-stat-statements, operacion]
updatedOn: 2026-12-19
order: 3
---

## Qué es

En PostgreSQL **cada conexión TCP abre un proceso completo del sistema operativo** (~5–10 MB de RAM + coste de cambios de contexto). Sin **connection pooling** ni observabilidad (`pg_stat_statements`), un pico de tráfico en funciones serverless o varios workers agota `max_connections` y tumba la base de datos aunque la CPU esté casi libre.

## Cómo funciona

Un **pooler** (PgBouncer, Supavisor o el pool integrado de tu backend) multiplexa miles de clientes ligeros sobre unas pocas decenas de conexiones reales a PostgreSQL:

```mermaid
flowchart LR
  A["App / Serverless / Workers<br/>(500 clientes concurrentes)"] --> P{"Connection Pooler<br/>(PgBouncer / Supavisor)"}
  P -- "Modo transaction (20–50 conexiones reales)" --> OK["PostgreSQL estable<br/>baja RAM y alta concurrencia"]:::ok
  A -. "Conexión directa sin pooler (500 procesos)" .-> ERR["Agota max_connections y RAM"]:::err
```

## Uso correcto

Activar **`pg_stat_statements`** para ver en segundos qué consultas consumen más tiempo total real en producción (no adivinar a ciegas):

```sql
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;

-- Top 10 queries by total execution time
SELECT
	calls,
	round(total_exec_time::numeric, 1) AS total_ms,
	round(mean_exec_time::numeric, 1) AS avg_ms,
	rows,
	left(query, 120) AS query_sample
FROM pg_stat_statements
ORDER BY total_exec_time DESC
LIMIT 10;
```

## Ejemplo real

Backup lógico en formato personalizado (comprimido y con restauración paralela) y verificación en una base de datos de prueba — **un backup que nunca se ha restaurado no es un backup**:

```bash
# Backup in custom format (compressed, supports selective and parallel restore)
pg_dump --format=custom --no-owner --no-acl "$DATABASE_URL" --file=backup_$(date +%F).dump

# Verify restore periodically against an isolated test database
pg_restore --clean --if-exists --no-owner --jobs=4 --dbname="$TEST_DATABASE_URL" backup_2026-12-19.dump
```

## Buenas prácticas

- Usa un **connection pooler** (PgBouncer / Supavisor en **transaction pooling**) siempre que conectes aplicaciones serverless (Vercel, Cloudflare Workers, Lambda) o múltiples réplicas de backend; en servidores persistentes, acota el tamaño del pool de tu ORM/driver.
- En modo **transaction pooling**, no dependas de estado de sesión entre queries (tablas temporales de sesión, `LISTEN/NOTIFY`, `SET` sin `LOCAL`, ni _prepared statements_ sin soporte explícito del pooler). Usa una conexión directa separada para **migraciones**.
- Mantén **`pg_stat_statements`** activado en producción y revisa regularmente el top de `total_exec_time` (consultas medianas llamadas 100 000 veces suelen doler más que una lenta llamada 2 veces).
- Combina **backups diarios automatizados + PITR** (_Point-in-Time Recovery_ con archivado de WAL) en bases de datos críticas, y **prueba la restauración** periódicamente en un entorno aislado.
- Configura timeouts defensivos por rol (`statement_timeout`, `idle_in_transaction_session_timeout`) para que una consulta descontrolada nunca bloquee al resto.

## Errores comunes

```ts
// Bad: creating a new pg.Pool or PrismaClient inside every HTTP/serverless handler leaks connections
export async function handler() {
	const pool = new Pool({ connectionString: process.env.DATABASE_URL });
	const res = await pool.query('SELECT 1');
	return res.rows; // pool is never closed and exhausts max_connections
}

// Good: instantiate the client/pool once at module scope (and point serverless apps to a pooler URL)
export const pool = new Pool({
	connectionString: env.DATABASE_POOL_URL,
	max: 10,
	idleTimeoutMillis: 30_000,
});
```

```bash
# Bad: raising max_connections to 2000 instead of adding a connection pooler
# Good: keep max_connections modest (e.g. 100–200) and put PgBouncer/Supavisor in front
```

## Seguridad y rendimiento

- Cifra los archivos de backup en reposo y guárdalos en una cuenta o región distinta a la de producción (regla 3-2-1): un fallo de cuenta o ransomware en el mismo servidor borraría también los backups locales.
- Monitorea cuatro métricas básicas: uso de conexiones (`pg_stat_activity`), espacio en disco, lag de replicación y tasa de _cache hit_ (`shared_blks_hit` vs `shared_blks_read`).

## Al revisar código de IA

- [ ] ¿Instancia un `new Pool()`, `new Client()` o `new PrismaClient()` dentro de cada petición HTTP en lugar de reutilizar una instancia compartida?
- [ ] ¿Recomienda subir `max_connections` a miles en lugar de usar un connection pooler?
- [ ] ¿Corre migraciones DDL a través de un pooler en modo transaction en lugar de usar la conexión directa?
- [ ] ¿Depende de variables `SET` de sesión o `LISTEN` a través de PgBouncer en modo transaction?
- [ ] ¿Faltan `statement_timeout` e `idle_in_transaction_session_timeout` en la configuración de producción?

## Referencias

- [PostgreSQL Documentation: pg_stat_statements](https://www.postgresql.org/docs/current/pgstatstatements.html)
- [PostgreSQL Documentation: Backup and Restore](https://www.postgresql.org/docs/current/backup.html)
- [PgBouncer Documentation](https://www.pgbouncer.org/features.html)
