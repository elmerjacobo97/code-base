---
title: Manejo de errores asíncronos
description: Dónde y cómo capturar errores en código con promesas y async/await.
level: intermedio
tags: [errores, async, try-catch]
updatedOn: 2026-12-18
order: 4
---

## Qué es

Un error en código asíncrono se convierte en una **promesa rechazada**. Si nadie la maneja, se pierde o tumba el proceso. Manejar errores bien significa decidir **en qué capa** se captura cada error y qué se hace con él.

## Cómo funciona

```mermaid
flowchart BT
  R["Repositorio<br/>lanza error técnico"] --> S["Servicio<br/>traduce a error de dominio"]
  S --> C["Controlador / UI<br/>(borde)<br/>decide respuesta: 404, toast, reintento"]
  C --> L[Log / monitorización]
```

El error **sube** por la cadena de `await` hasta el primer `try/catch`. Las capas internas lo dejan pasar o lo enriquecen; el **borde** (controlador HTTP, manejador de UI) lo convierte en una respuesta.

## Uso correcto

```js
// Inner layer: add context, keep the original cause
async function findOrder(orderId) {
	try {
		return await database.orders.findById(orderId);
	} catch (error) {
		throw new Error(`Failed to load order ${orderId}`, { cause: error });
	}
}

// Boundary: decide what the user sees
async function handleShowOrder(request, response) {
	try {
		response.json(await findOrder(request.params.id));
	} catch (error) {
		logger.error(error);
		response.status(500).json({ message: 'No se pudo cargar el pedido' });
	}
}
```

## Ejemplo real

Reintento con espera exponencial para un servicio inestable:

```js
async function withRetry(operation, { attempts = 3, baseDelayMs = 200 } = {}) {
	for (let attempt = 1; ; attempt++) {
		try {
			return await operation();
		} catch (error) {
			if (attempt >= attempts) throw error;
			await new Promise((resolve) => setTimeout(resolve, baseDelayMs * 2 ** attempt));
		}
	}
}

const rates = await withRetry(() => fetchExchangeRates());
```

## Buenas prácticas

- Captura en el **borde**; en capas internas, solo para añadir contexto (`{ cause }`) o recuperarte.
- Lanza siempre instancias de `Error` (o subclases), nunca strings: pierdes el stack trace.
- Registra un manejador global como red de seguridad (`unhandledrejection` en navegador, `process.on('unhandledRejection')` en Node).

## Errores comunes

```js
// Bad: swallowing the error: the bug disappears silently
try {
	await saveSettings(settings);
} catch {}

// Good: handle it or let it propagate
try {
	await saveSettings(settings);
} catch (error) {
	showToast('No se pudieron guardar los cambios');
	throw error;
}
```

```js
// Bad: throwing strings
throw 'User not found';

// Good
throw new NotFoundError('User');
```

## Seguridad y rendimiento

- Nunca devuelvas `error.message` o el stack trace al cliente en producción: puede filtrar rutas, consultas SQL o secretos.
- Limita los reintentos, usa espera exponencial con jitter y **reintenta solo operaciones idempotentes** (`GET`/lecturas o peticiones con _idempotency key_, nunca un `POST` de creación o pago sin protección).

## Al revisar código de IA

- [ ] ¿Hay `catch` vacíos o que solo hacen `console.log`?
- [ ] ¿Se envían mensajes de error internos al cliente?
- [ ] ¿Cada función tiene su propio `try/catch` redundante en lugar de capturar en el borde?
- [ ] ¿Los reintentos tienen límite?

## Referencias

- [MDN: Error cause](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/cause)
- [MDN: unhandledrejection](https://developer.mozilla.org/en-US/docs/Web/API/Window/unhandledrejection_event)
