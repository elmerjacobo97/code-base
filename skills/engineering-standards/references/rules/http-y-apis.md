# HTTP y diseño de APIs

Referencia: https://codebase.elmerjacobo.dev/conceptos/http-y-apis/

## Buenas prácticas

- Nunca uses `GET` para operaciones que modifican estado (crear, borrar, cerrar sesión): los bots, prefetches del navegador y enlaces compartidos disparan `GET` automáticamente.
- Distingue siempre **`401`** (no estás autenticado) de **`403`** (estás autenticado, pero no tienes permiso).
- Usa **claves de idempotencia** (`Idempotency-Key`) en operaciones críticas con `POST` (cobros, envíos, creación de pedidos) para que un reintento por red lenta no duplique la acción.
- Aplica límites explícitos de página (`limit` máximo, por ejemplo `100`) y usa un contrato de error uniforme en toda la API (RFC 9457 _Problem Details_ o `{ error: { code, message, requestId } }`).

## Seguridad y rendimiento

- **Compresión y campos acotados**: evita devolver tablas enteras o campos internos (`password_hash`, `internal_notes`) serializando modelos crudos; usa DTOs o Resources explícitos.
- **No expongas stack traces en `500`**: registra el detalle completo en logs con un `request_id` y devuelve al cliente solo un mensaje genérico junto a ese ID para soporte.
- Configura timeouts y rate limits por IP/usuario para evitar que un cliente lento o abusivo agote los workers del servidor.

## Checklist de revisión

- [ ] ¿Devuelve `200 OK` con `{ success: false }` en lugar de `4xx`/`5xx` reales?
- [ ] ¿Usa `GET` para una acción que modifica o borra datos?
- [ ] ¿Confunde `401` (sin sesión) con `403` (sin permisos) o `400` con `422`?
- [ ] ¿Hay endpoints de listado sin paginación ni límite máximo de resultados?
- [ ] ¿Se filtran mensajes de excepciones internas o SQL en respuestas `500`?
