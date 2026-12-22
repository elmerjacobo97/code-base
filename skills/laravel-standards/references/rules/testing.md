# Testing en Laravel

Referencia: https://codebase.elmerjacobo.dev/laravel/testing/testing/

## Buenas prácticas

- Respeta el runner configurado en `composer.json` (**Pest** o **PHPUnit**); en proyectos nuevos, propón **Pest**.
- Prioriza **Feature tests** para endpoints y flujos de negocio: prueban rutas, middleware, validación, Policies y SQL real en un solo paso. Reserva Unit tests para cálculos o reglas de dominio puras.
- Activa `Http::preventStrayRequests()` en tus tests (o en `TestCase::setUp()`) para fallar inmediatamente si algún código intenta hacer una petición HTTP real por accidente.
- Usa **Model Factories** con estados expresivos (`Order::factory()->paid()->create()`) en lugar de construir arrays manuales duplicados en cada test.
- Prueba siempre tres caminos en cada endpoint importante: éxito (`200`/`201`), entrada inválida (`422`) y falta de permisos (`401`/`403`).

## Seguridad y rendimiento

- **Base de datos de pruebas aislada**: verifica en `phpunit.xml` que `DB_CONNECTION` / `DB_DATABASE` apunten a una base de datos de test; ejecutar `RefreshDatabase` contra una base local compartida borrará tus datos.
- Si tu app usa características propias de Postgres o MySQL (JSONB, `lockForUpdate`, índices parciales), ejecuta la suite de CI contra el mismo motor que producción, no solo SQLite.
- Ejecuta la suite en paralelo con `php artisan test --parallel` cuando crezca.

## Checklist de revisión

- [ ] ¿La IA solo escribió el caso feliz (`200`) y omitió probar autorización (`403`) y validación (`422`)?
- [ ] ¿Mockeó modelos Eloquent innecesariamente en lugar de usar `RefreshDatabase` y factories?
- [ ] ¿Falta `Queue::fake()`, `Mail::fake()` o `Http::fake()` en un test que dispara efectos externos?
- [ ] ¿El test solo comprueba `assertStatus(200)` sin verificar cambios en base de datos (`assertDatabaseHas`) ni el cuerpo de la respuesta?
