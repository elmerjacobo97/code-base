# Manejo de errores asíncronos

Referencia: https://codebase.elmerjacobo.dev/javascript/asincronia/errores-asincronos/

## Buenas prácticas

- Captura en el **borde**; en capas internas, solo para añadir contexto (`{ cause }`) o recuperarte.
- Lanza siempre instancias de `Error` (o subclases), nunca strings: pierdes el stack trace.
- Registra un manejador global como red de seguridad (`unhandledrejection` en navegador, `process.on('unhandledRejection')` en Node).

## Seguridad y rendimiento

- Nunca devuelvas `error.message` o el stack trace al cliente en producción: puede filtrar rutas, consultas SQL o secretos.
- Limita los reintentos, usa espera exponencial con jitter y **reintenta solo operaciones idempotentes** (`GET`/lecturas o peticiones con _idempotency key_, nunca un `POST` de creación o pago sin protección).

## Checklist de revisión

- [ ] ¿Hay `catch` vacíos o que solo hacen `console.log`?
- [ ] ¿Se envían mensajes de error internos al cliente?
- [ ] ¿Cada función tiene su propio `try/catch` redundante en lugar de capturar en el borde?
- [ ] ¿Los reintentos tienen límite?
