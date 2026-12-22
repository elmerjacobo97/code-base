# Ciclo de vida de una petición

Referencia: https://codebase.elmerjacobo.dev/laravel/fundamentos/ciclo-de-vida/

## Buenas prácticas

- Mantén `register()` puro: solo bindings al container, nunca consultas a base de datos ni llamadas a otros servicios.
- Si un provider solo registra bindings pesados que no se usan en todas las peticiones, implementa `DeferrableProvider` con `provides()` para cargarlo solo cuando se resuelva.
- Usa `config()` en lugar de `env()` fuera de `config/*.php`: al ejecutar `php artisan config:cache`, `env()` devuelve `null`.

## Seguridad y rendimiento

- En producción ejecuta `php artisan optimize` (cachea configuración, rutas, vistas y eventos) para ahorrar I/O y parseo en cada petición.
- Si despliegas con **Laravel Octane**, la aplicación se arranca una vez y se reutiliza entre peticiones: cualquier estado mutable en `boot()` o en singletons puede filtrarse entre usuarios.

## Checklist de revisión

- [ ] ¿La IA intenta editar `app/Http/Kernel.php` o `RouteServiceProvider` en un proyecto Laravel 11+? Debe usar `bootstrap/app.php`.
- [ ] ¿Hay llamadas a `env()` fuera de la carpeta `config/`?
- [ ] ¿Se resuelven servicios o modelos Eloquent dentro de `register()` en lugar de `boot()`?
- [ ] ¿Se realizan consultas costosas en `AppServiceProvider::boot()` que penalizan cada petición y comando Artisan?
