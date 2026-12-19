---
title: HTTP y diseño de APIs
description: Métodos HTTP e idempotencia, códigos de estado precisos, paginación por cursor, errores estructurados y rate limiting.
level: fundamento
tags: [http, rest, apis, status-codes, idempotencia]
updatedOn: 2026-12-18
order: 5
---

## Qué es

**HTTP** es el protocolo sobre el que conversan clientes y servidores. Diseñar bien una API significa respetar la semántica de los **métodos**, devolver **códigos de estado precisos**, estructurar errores consistentes y proteger los endpoints con paginación e **idempotencia**.

## Cómo funciona

Cada método HTTP promete garantías concretas que proxies, navegadores y clientes de reintento asumen:

| Método   | Seguro (sin cambios) | Idempotente (repetirlo = mismo estado) | Uso                             |
| -------- | -------------------- | -------------------------------------- | ------------------------------- |
| `GET`    | Sí                   | Sí                                     | Leer un recurso o colección     |
| `POST`   | No                   | No                                     | Crear recurso o ejecutar acción |
| `PUT`    | No                   | Sí                                     | Reemplazar recurso completo     |
| `PATCH`  | No                   | Depende                                | Actualización parcial           |
| `DELETE` | No                   | Sí                                     | Eliminar recurso                |

```mermaid
flowchart TD
  A["Petición HTTP"] --> B{"Autenticación / Permisos"}
  B -- "Sin credenciales" --> C1["401 Unauthorized"]:::err
  B -- "Sin permiso" --> C2["403 Forbidden"]:::err
  B -- "Autorizado" --> D{"Validación y recurso"}
  D -- "Datos inválidos" --> C3["422 Unprocessable Content"]:::err
  D -- "No existe" --> C4["404 Not Found"]:::err
  D -- "Conflicto de estado" --> C5["409 Conflict"]:::err
  D -- "OK" --> OK["200 OK / 201 Created / 204 No Content"]:::ok
```

## Uso correcto

Respuestas consistentes de error (inspiradas en **RFC 9457 Problem Details**) y creación de recursos con `201 Created`:

```http
POST /api/v1/orders HTTP/1.1
Content-Type: application/json
Idempotency-Key: 9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d
```

```json
{
	"type": "https://api.example.com/errors/validation",
	"title": "Validation failed",
	"status": 422,
	"errors": {
		"email": ["The email field must be a valid email address."]
	}
}
```

## Ejemplo real

Paginación basada en **cursor** (estable incluso cuando se insertan filas nuevas y constante en coste SQL) frente a `OFFSET` en tablas grandes:

```http
GET /api/v1/orders?limit=25&cursor=eyJpZCI6MTA0Mn0 HTTP/1.1
```

```json
{
	"data": [{ "id": 1041, "status": "paid", "totalCents": 4900 }],
	"meta": {
		"nextCursor": "eyJpZCI6MTAxNn0",
		"hasMore": true
	}
}
```

Y cabeceras de rate limiting cuando un cliente excede la cuota (`429 Too Many Requests`):

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 30
```

## Buenas prácticas

- Nunca uses `GET` para operaciones que modifican estado (crear, borrar, cerrar sesión): los bots, prefetches del navegador y enlaces compartidos disparan `GET` automáticamente.
- Distingue siempre **`401`** (no estás autenticado) de **`403`** (estás autenticado, pero no tienes permiso).
- Usa **claves de idempotencia** (`Idempotency-Key`) en operaciones críticas con `POST` (cobros, envíos, creación de pedidos) para que un reintento por red lenta no duplique la acción.
- Aplica límites explícitos de página (`limit` máximo, por ejemplo `100`) y usa un contrato de error uniforme en toda la API (RFC 9457 _Problem Details_ o `{ error: { code, message, requestId } }`).

## Errores comunes

```jsonc
// Bad: returning HTTP 200 OK with an error buried in the body breaks HTTP clients, caches and monitoring
{ "ok": false, "error": "User not found" }
```

```http
# Good: match the HTTP status code to the real outcome
HTTP/1.1 404 Not Found
Content-Type: application/problem+json
```

```http
# Bad: verbs in URLs with GET mutating server state
GET /api/deleteOrder?id=42

# Good: resource-oriented URL + proper HTTP method
DELETE /api/v1/orders/42
```

## Seguridad y rendimiento

- **Compresión y campos acotados**: evita devolver tablas enteras o campos internos (`password_hash`, `internal_notes`) serializando modelos crudos; usa DTOs o Resources explícitos.
- **No expongas stack traces en `500`**: registra el detalle completo en logs con un `request_id` y devuelve al cliente solo un mensaje genérico junto a ese ID para soporte.
- Configura timeouts y rate limits por IP/usuario para evitar que un cliente lento o abusivo agote los workers del servidor.

## Al revisar código de IA

- [ ] ¿Devuelve `200 OK` con `{ success: false }` en lugar de `4xx`/`5xx` reales?
- [ ] ¿Usa `GET` para una acción que modifica o borra datos?
- [ ] ¿Confunde `401` (sin sesión) con `403` (sin permisos) o `400` con `422`?
- [ ] ¿Hay endpoints de listado sin paginación ni límite máximo de resultados?
- [ ] ¿Se filtran mensajes de excepciones internas o SQL en respuestas `500`?

## Referencias

- [MDN: HTTP Response Status Codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status)
- [RFC 9457: Problem Details for HTTP APIs](https://www.rfc-editor.org/rfc/rfc9457)
