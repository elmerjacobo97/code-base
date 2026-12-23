---
name: postgres-standards
description: Apply and audit opinionated PostgreSQL standards from Code Base when designing schemas, writing SQL queries, creating migrations, tuning indexes or EXPLAIN plans, handling transactions/locks, configuring Row Level Security (RLS), or setting up connection pooling (PgBouncer/Supavisor, Supabase, Prisma, Drizzle, Laravel, Node). Use for PostgreSQL schema design, SQL reviews, migration safety checks, and database performance audits (revisión de PostgreSQL, buenas prácticas SQL, migraciones seguras, RLS).
---

# PostgreSQL Standards (Code Base)

Opinionated PostgreSQL modeling, querying, indexing, migration, and security standards distilled from [Code Base](https://codebase.elmerjacobo.dev/postgresql/). Applies across raw SQL, Supabase, Drizzle, Prisma, TypeORM, and Laravel/Eloquent backed by Postgres. Reply in the same language as the user.

## Rules source

1. Read `references/index.md` (next to this file): it lists every topic with a one-line description. Then open only the `references/rules/<topic>.md` files that match the code you are touching. Do not load every topic unless the user asks for a full audit.
2. If the user explicitly asks for the latest published version or the local file is missing, fetch `https://codebase.elmerjacobo.dev/rules/postgresql.md` (every topic in one file).

## Blocking rules (never ship in production)

- **Schema & data types:** never store money as `float`/`real`/`double precision` (use `bigint` cents or `numeric(p, s)`); never use `timestamp` without timezone (always `timestamptz` for instants, `date` for calendar dates); never use 32-bit `int` or `serial` for growing primary keys (use `bigint GENERATED ALWAYS AS IDENTITY`, or UUIDv7 for public non-sequential IDs); enforce `NOT NULL`, `CHECK`, and `REFERENCES ... ON DELETE` in the database, not only in app code.
- **SQL injection, roles & RLS:** always use parameterized queries (`$1`, `$2`) and server-side allowlists for dynamic identifiers (`ORDER BY`). Never connect production app code as `postgres` / `SUPERUSER` / `BYPASSRLS` (use a least-privilege role). On RLS tables, enable RLS, define both `USING` and `WITH CHECK`, wrap context helpers in `(SELECT ...)` (`(SELECT auth.uid())`, `(SELECT current_setting(..., true))`), index the tenant/user column, use `SET LOCAL` inside transactions (never session `SET` under pooling), and lock `SET search_path = ''` on every `SECURITY DEFINER` function.
- **Concurrency & transactions:** never do `SELECT` → app check → `UPDATE` on balances/inventory/coupons without an atomic conditional `UPDATE ... WHERE` or `BEGIN + SELECT ... FOR UPDATE`; never perform external HTTP calls or email sending inside an open transaction; acquire multi-row locks in deterministic order (`ORDER BY id ASC`) to prevent deadlocks; use `FOR UPDATE SKIP LOCKED` for SQL-backed queues; never run `EXPLAIN ANALYZE` on `UPDATE`/`DELETE` without `BEGIN ... ROLLBACK`.
- **Zero-downtime migrations:** set `SET lock_timeout = '2s'` (or `5s`) before DDL such as `ALTER TABLE`; use `CREATE INDEX CONCURRENTLY` / `DROP INDEX CONCURRENTLY` on live tables, with `SET lock_timeout = 0` and `SET statement_timeout = 0` (they wait for other transactions without blocking traffic, and a timeout leaves an `INVALID` index); add `CHECK`/`FOREIGN KEY`/`NOT NULL` on large tables via `NOT VALID` + `VALIDATE CONSTRAINT`; never rename/drop live columns in one deploy (use Expand → Migrate → Contract) and never backfill millions of rows in a single transaction.
- **Connection management:** never instantiate a new `Pool`/`Client`/`PrismaClient` per HTTP request; use a connection pooler (PgBouncer/Supavisor in transaction mode) for serverless/multi-replica apps instead of cranking `max_connections` to thousands, and run migrations over a direct (non-pooled) connection.

## Day-to-day conventions (preferred defaults)

- **Indexing discipline:** always index foreign key columns (Postgres does not create them automatically); order composite B-tree columns **equality (`=`) first, range (`>`, `<`, `ORDER BY`) last**; avoid redundant prefix indexes (`(a)` when `(a, b)` exists); use partial indexes (`WHERE deleted_at IS NULL` / `WHERE status = 'pending'`) and covering `INCLUDE (...)` indexes when hot queries benefit.
- **Efficient queries:** list explicit columns (avoid `SELECT *`), prefer **keyset / cursor pagination** over deep `OFFSET` (and `LIMIT N + 1` instead of redundant `COUNT(*)`), use `NOT EXISTS` instead of `NOT IN (SELECT ...)` (NULL-safe), use `INSERT ... ON CONFLICT` for atomic upserts, and keep `WHERE` predicates sargable (no functions/casts on indexed columns without a matching functional index).
- **JSONB & search:** use `jsonb` (never `json`) only for truly variable metadata, keeping relational keys/amounts/statuses as typed columns; index `jsonb` with `GIN (col jsonb_path_ops)` for `@>` queries or a functional B-tree for single-key lookups; use generated `tsvector` + `GIN` + `websearch_to_tsquery()` (or `pg_trgm`) instead of unindexed leading-wildcard `ILIKE '%...%'`.
- **Measure & operate:** verify query changes with `EXPLAIN (ANALYZE, BUFFERS)` on realistic data volumes, keep `pg_stat_statements` and `autovacuum` enabled, configure `statement_timeout` and `idle_in_transaction_session_timeout`, and regularly test `pg_restore` against isolated test databases.

## Pragmatic scope

- Apply full zero-downtime migration rules (`CONCURRENTLY`, `NOT VALID`, Expand–Contract) on existing production tables; on brand-new empty tables inside a fresh initial migration, direct `CREATE TABLE` + `CREATE INDEX` is fine.
- Respect the target repo's ORM/migration tool (Laravel migrations, Prisma, Drizzle, raw SQL) and stay within the touched diff without rewriting unrelated schemas.

## Mode 1 — Designing schemas, queries, or migrations

Apply all **Blocking rules** and **Day-to-day conventions** proactively when writing SQL, ORM schemas, migrations, or RLS policies.

## Mode 2 — Reviewing or auditing PostgreSQL

When asked to review SQL, migrations, schemas, or RLS policies:

1. Read `references/index.md`, open the topics relevant to the touched files, and run through their `Checklist de revisión` items.
2. Inspect the actual code (`git diff` or target files) before reporting anything.
3. Report **only concrete findings**, grouped into two tiers:
   - **Blocking** (`float` money, `timestamp` without TZ, SQLi, `SUPERUSER`/bypassed RLS, missing `WITH CHECK` or `SET search_path = ''`, session `SET` under pooling, lock-heavy migrations without `CONCURRENTLY`/`lock_timeout`/`NOT VALID`, HTTP inside transaction, check-then-act race conditions, per-request `Pool` leaks).
   - **Suggestion** (missing FK indexes, wrong composite index column order, redundant indexes, non-sargable predicates, deep `OFFSET`, `NOT IN` NULL trap, `SELECT *`, `ILIKE '%...%'` without index, uncached RLS `(SELECT ...)`).
4. For each finding, give `path/to/file:line`, the violated rule, why it matters, and the minimal fix. Add the matching `Referencia:` link from the topic file when useful for learning.
5. Skip praise and irrelevant checklist items. If nothing violates the standards, state that concisely.
6. In review-only requests, report findings first without editing files unless asked to fix them.
