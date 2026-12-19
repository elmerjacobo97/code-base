---
title: PostgreSQL
description: Modelado relacional, tipos de datos, índices, EXPLAIN ANALYZE, transacciones, JSONB, migraciones seguras, RLS y operación.
order: 0
---

PostgreSQL es la base de datos relacional estándar para aplicaciones modernas (Laravel, Node.js, Next.js, Supabase). Los errores de modelado, índices ausentes o migraciones bloqueantes rara vez se notan con 100 filas en local, pero son los más caros de arreglar en producción.

## Ruta recomendada

1. **Modelado y consultas**: tipos de datos y modelado → consultas, joins y paginación → `JSONB` y búsqueda.
2. **Rendimiento e índices**: índices y claves → `EXPLAIN ANALYZE` y optimización → transacciones, locks y concurrencia.
3. **Operación y seguridad**: migraciones sin downtime → seguridad y RLS → conexiones, backups y operación.
