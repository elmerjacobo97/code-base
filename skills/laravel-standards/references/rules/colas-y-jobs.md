# Colas y jobs

Referencia: https://codebase.elmerjacobo.dev/laravel/colas/colas-y-jobs/

## Buenas prácticas

- Haz los jobs **idempotentes**: si se ejecutan dos veces (reintento), el resultado debe ser el mismo.
- Pasa IDs o modelos, no objetos enormes ni closures con estado.
- Define `tries`, `backoff` y `timeout`; los valores por defecto rara vez encajan con APIs externas.
- Supervisa los workers (Supervisor, Laravel Horizon) y reinícialos en cada deploy con `php artisan queue:restart`.

## Seguridad y rendimiento

- Los workers no recargan el código: tras un deploy siguen ejecutando la versión anterior hasta `queue:restart`.
- Revisa `failed_jobs` (`php artisan queue:failed`) y alerta cuando crezca; un job fallido en silencio es un email que nunca llegó.
- No pongas datos sensibles en el payload si la cola no está cifrada; implementa `ShouldBeEncrypted` si hace falta.
- Separa colas por prioridad (`->onQueue('emails')`) para que un lote masivo no bloquee lo urgente.

## Checklist de revisión

- [ ] ¿Hace llamadas lentas (email, APIs, PDFs) dentro de la petición?
- [ ] ¿Los jobs despachados dentro de transacciones usan `afterCommit()`?
- [ ] ¿El `handle()` es idempotente ante reintentos?
- [ ] ¿Define intentos, backoff y manejo de `failed()`?
- [ ] ¿El deploy incluye `queue:restart`?
