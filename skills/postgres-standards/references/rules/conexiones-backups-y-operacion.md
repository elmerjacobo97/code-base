# Conexiones, backups y operación

Referencia: https://codebase.elmerjacobo.dev/postgresql/operacion/conexiones-backups-y-operacion/

## Buenas prácticas

- Usa un **connection pooler** (PgBouncer / Supavisor en **transaction pooling**) siempre que conectes aplicaciones serverless (Vercel, Cloudflare Workers, Lambda) o múltiples réplicas de backend; en servidores persistentes, acota el tamaño del pool de tu ORM/driver.
- En modo **transaction pooling**, no dependas de estado de sesión entre queries (tablas temporales de sesión, `LISTEN/NOTIFY`, `SET` sin `LOCAL`, ni _prepared statements_ sin soporte explícito del pooler). Usa una conexión directa separada para **migraciones**.
- Mantén **`pg_stat_statements`** activado en producción y revisa regularmente el top de `total_exec_time` (consultas medianas llamadas 100 000 veces suelen doler más que una lenta llamada 2 veces).
- Combina **backups diarios automatizados + PITR** (_Point-in-Time Recovery_ con archivado de WAL) en bases de datos críticas, y **prueba la restauración** periódicamente en un entorno aislado.
- Configura timeouts defensivos por rol (`statement_timeout`, `idle_in_transaction_session_timeout`) para que una consulta descontrolada nunca bloquee al resto.

## Seguridad y rendimiento

- Cifra los archivos de backup en reposo y guárdalos en una cuenta o región distinta a la de producción (regla 3-2-1): un fallo de cuenta o ransomware en el mismo servidor borraría también los backups locales.
- Monitorea cuatro métricas básicas: uso de conexiones (`pg_stat_activity`), espacio en disco, lag de replicación y tasa de _cache hit_ (`shared_blks_hit` vs `shared_blks_read`).

## Checklist de revisión

- [ ] ¿Instancia un `new Pool()`, `new Client()` o `new PrismaClient()` dentro de cada petición HTTP en lugar de reutilizar una instancia compartida?
- [ ] ¿Recomienda subir `max_connections` a miles en lugar de usar un connection pooler?
- [ ] ¿Corre migraciones DDL a través de un pooler en modo transaction en lugar de usar la conexión directa?
- [ ] ¿Depende de variables `SET` de sesión o `LISTEN` a través de PgBouncer en modo transaction?
- [ ] ¿Faltan `statement_timeout` e `idle_in_transaction_session_timeout` en la configuración de producción?
